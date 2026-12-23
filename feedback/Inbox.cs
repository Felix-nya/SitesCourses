using Microsoft.Data.Sqlite;

sealed class Inbox
{
    readonly string connection;
    public string BotFile { get; }
    public Inbox(string dir)
    {
        BotFile=Path.Combine(dir,"telegram.json");
        connection=new SqliteConnectionStringBuilder { DataSource=Path.Combine(dir,"feedback.db") }.ToString();
        using var c=Open();
        Command(c,"""
            PRAGMA journal_mode=WAL;
            CREATE TABLE IF NOT EXISTS reviews (
              id INTEGER PRIMARY KEY, site TEXT NOT NULL, nonce TEXT NOT NULL,
              created TEXT DEFAULT CURRENT_TIMESTAMP, kind TEXT, rating INTEGER, message TEXT,
              course TEXT, level INTEGER, language TEXT, code TEXT, status TEXT DEFAULT 'new',
              notified INTEGER DEFAULT 0, UNIQUE(site,nonce)
            );
            CREATE INDEX IF NOT EXISTS pending ON reviews(notified,id);
            CREATE TABLE IF NOT EXISTS telegram_progress (
              review_id INTEGER PRIMARY KEY, sent_chars INTEGER NOT NULL
            );
            -- Keep IDs unique across deletions without rebuilding the existing reviews table.
            CREATE TABLE IF NOT EXISTS review_sequence (
              singleton INTEGER PRIMARY KEY CHECK(singleton=1), last_id INTEGER NOT NULL
            );
            INSERT OR IGNORE INTO review_sequence VALUES(1,0);
            UPDATE review_sequence SET last_id=max(last_id,coalesce((SELECT max(id) FROM reviews),0));
            CREATE TRIGGER IF NOT EXISTS advance_review_id AFTER INSERT ON reviews BEGIN
              UPDATE review_sequence SET last_id=max(last_id,NEW.id);
            END;
            """).ExecuteNonQuery();
    }
    SqliteConnection Open() {
        var c=new SqliteConnection(connection);
        c.Open();
        return c;
    }
    static SqliteCommand Command(SqliteConnection c,string sql,params object?[] values) {
        var cmd=c.CreateCommand();
        cmd.CommandText=sql;
        for(int i=0;i<values.Length;i++) cmd.Parameters.AddWithValue("$p"+i,values[i]??DBNull.Value);
        return cmd;
    }
    public void Insert(string site, Entry e) {
        using var c=Open();
        Command(c,"""
            INSERT INTO reviews(id,site,nonce,kind,rating,message,course,level,language,code)
            VALUES((SELECT last_id+1 FROM review_sequence),$p0,$p1,$p2,$p3,$p4,$p5,$p6,$p7,$p8)
            ON CONFLICT(site,nonce) DO NOTHING
            """,site,e.Id.ToString(),e.Kind,e.Rating,e.Message?.Trim(),e.Course,e.Level,e.Language,e.Code).ExecuteNonQuery();
    }
    public bool Update(int id,string status) {
        using var c=Open();
        return Command(c,"UPDATE reviews SET status=$p0 WHERE id=$p1",status,id).ExecuteNonQuery()==1;
    }
    public bool Delete(int id) {
        using var c=Open();
        using var tx=c.BeginTransaction();
        using var delete=Command(c,"DELETE FROM reviews WHERE id=$p0",id);
        delete.Transaction=tx;
        if(delete.ExecuteNonQuery()!=1) return false;
        using var progress=Command(c,"DELETE FROM telegram_progress WHERE review_id=$p0",id);
        progress.Transaction=tx;
        progress.ExecuteNonQuery();
        tx.Commit();
        return true;
    }
    static List<Dictionary<string,object?>> Rows(SqliteCommand cmd) {
        using var r=cmd.ExecuteReader();
        var rows=new List<Dictionary<string,object?>>();
        while(r.Read()) rows.Add(Enumerable.Range(0,r.FieldCount).ToDictionary(r.GetName,i=>r.IsDBNull(i)?null:r.GetValue(i)));
        return rows;
    }
    public object List(string? status,string? kind,string? course,string? site,string? q,int page) {
        using var c=Open();
        const string filter="""
             FROM reviews WHERE ($p0='' OR status=$p0) AND ($p1='' OR kind=$p1)
               AND ($p2='' OR course=$p2) AND ($p3='' OR site=$p3)
               AND ($p4='' OR instr(message,$p4)>0 OR CAST(id AS TEXT)=$p4)
            """;
        object[] args=[status??"",kind??"",course??"",site??"",q?.Trim()??""];
        var stats=Rows(Command(c,"SELECT count(*) total, round(avg(rating),1) average, count(rating) rated "+filter,args))[0];
        var rows=Rows(Command(c,"SELECT id,site,created,kind,rating,message,course,level,language,code,status,notified "+filter+
            " ORDER BY id DESC LIMIT 20 OFFSET $p5",[..args,page*20]));
        return new { stats,rows, sites=Rows(Command(c,"SELECT DISTINCT site FROM reviews ORDER BY site")),
            pending=Command(c,"SELECT count(*) FROM reviews WHERE notified=0").ExecuteScalar(),configured=File.Exists(BotFile) };
    }
    public record Notification(long Id,string Text,int? NextOffset);
    public Notification? Next() {
        using var c=Open();
        using var r=Command(c,"""
            SELECT id,site,kind,rating,course,level,message,coalesce(sent_chars,0)
            FROM reviews LEFT JOIN telegram_progress ON review_id=id
            WHERE notified=0 ORDER BY id LIMIT 1
            """).ExecuteReader();
        if (!r.Read()) return null;
        var kind=r.GetString(2) switch { "idea"=>"Идея","bug"=>"Ошибка",_=>"Отзыв" };
        var body=$"{r[1]} | {kind} #{r[0]}";
        if (!r.IsDBNull(4)) body+=$"\nКурс {r[4]}";
        if (!r.IsDBNull(5)) body+=$", уровень {r[5]}";
        if (!r.IsDBNull(3)) body+=$"\nОценка {r[3]}/5";
        var id=r.GetInt64(0);
        var message=r.IsDBNull(6)?"":r.GetString(6);
        var offset=r.GetInt32(7);
        if (message.Length==0) return new(id,body,null);
        var header=offset==0 ? body+"\n\n" : $"{r[1]} | {kind} #{id} (продолжение)\n\n";
        // The deployed Worker accepts 500 UTF-16 units, including the header.
        var end=Math.Min(message.Length,offset+500-header.Length);
        if(end<message.Length) {
            var split=message.LastIndexOfAny([' ','\n','\t'],end-1,Math.Min(80,end-offset));
            if(split>=offset) end=split+1;
            if(char.IsHighSurrogate(message[end-1])) end--;
        }
        return new(id,header+message[offset..end],end<message.Length?end:null);
    }
    public void Sent(Notification item) {
        using var c=Open();
        if(item.NextOffset is int offset) {
            Command(c,"INSERT OR REPLACE INTO telegram_progress SELECT id,$p1 FROM reviews WHERE id=$p0",item.Id,offset).ExecuteNonQuery();
            return;
        }
        using var tx=c.BeginTransaction();
        using var cmd=Command(c,"UPDATE reviews SET notified=1 WHERE id=$p0; DELETE FROM telegram_progress WHERE review_id=$p0",item.Id);
        cmd.Transaction=tx;
        cmd.ExecuteNonQuery();
        tx.Commit();
    }
}
