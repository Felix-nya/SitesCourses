using Microsoft.Data.Sqlite;
using System.Text;
using System.Text.Json;

var dir=Directory.CreateTempSubdirectory();
try {
    var db=new Inbox(dir.FullName);
    foreach(var message in new[]{"Тест <b>текст</b>\nвторая строка",string.Concat(Enumerable.Repeat("😀",1000)),
        new string('Я',2000),string.Concat(Enumerable.Repeat("слово тест ",175)), ""}) {
        db.Insert("zilesharp.ru",new Entry(Guid.NewGuid(),"bug",4,message,"linq",14,"ru",true,"PRIVATE_ATTACHMENT"));
        var received="";
        int parts=0;
        while(db.Next() is {} item) {
            var text=item.Text;
            if(++parts>6 || item!=db.Next() || text.Length>500 || text.Contains("PRIVATE_ATTACHMENT") ||
               JsonSerializer.SerializeToUtf8Bytes(new {chat_id=123L,text}).Length>4096)
                throw new Exception("Invalid delivery");
            new UTF8Encoding(false,true).GetByteCount(text);
            if(message.Length>0) received+=text.Split("\n\n",2)[1];
            db.Sent(item);
            db=new Inbox(dir.FullName);
        }
        if(received!=message.Trim() || parts==0) throw new Exception("Message mismatch");
    }
    Console.WriteLine("Notification tests passed");
} finally {
    SqliteConnection.ClearAllPools();
    dir.Delete(true);
}
record Entry(Guid Id,string? Kind,int? Rating,string? Message,string? Course,int? Level,string? Language,bool Attach,string? Code);
