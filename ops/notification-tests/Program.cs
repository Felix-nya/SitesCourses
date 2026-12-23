using Microsoft.Data.Sqlite;

var dir=Directory.CreateTempSubdirectory();
try {
    var db=new Inbox(dir.FullName);
    foreach(var kind in new[]{"bug","idea","review"}) {
        db.Insert("zilesharp.ru",new Entry(Guid.NewGuid(),kind,4,"PRIVATE","linq",14,"ru",true,"PRIVATE_ATTACHMENT","2026-12-23"));
        var item=db.Next() ?? throw new Exception("Missing notification");
        if(item.Text!=(kind switch {"bug"=>"Ошибка #1","idea"=>"Идея #2",_=>"Отзыв #3"}))
            throw new Exception("Unexpected notification content");
        db.Sent(item);
    }
    using var c=new SqliteConnection("Data Source="+Path.Combine(dir.FullName,"feedback.db"));
    c.Open();
    using var cmd=c.CreateCommand();
    cmd.CommandText="UPDATE reviews SET created=datetime('now','-13 months') WHERE id=1; INSERT INTO telegram_progress VALUES(1,1)";
    cmd.ExecuteNonQuery();
    db.PurgeExpired();
    cmd.CommandText="SELECT count(*) FROM reviews WHERE id IN (2,3) AND NOT EXISTS(SELECT 1 FROM reviews WHERE id=1) AND NOT EXISTS(SELECT 1 FROM telegram_progress)";
    if(Convert.ToInt32(cmd.ExecuteScalar())!=2) throw new Exception("Retention error");
    Console.WriteLine("Notification minimization and retention passed");
} finally {
    SqliteConnection.ClearAllPools();
    dir.Delete(true);
}
record Entry(Guid Id,string? Kind,int? Rating,string? Message,string? Course,int? Level,string? Language,bool Attach,string? Code,string? Consent);
