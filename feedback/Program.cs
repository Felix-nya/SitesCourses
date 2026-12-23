using Microsoft.Data.Sqlite;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Logging.AddSimpleConsole();
builder.Logging.SetMinimumLevel(LogLevel.Warning);
var adminPort = builder.Environment.IsDevelopment() && Environment.GetEnvironmentVariable("FEEDBACK_TEST")=="1" ? 19147 : 9147;
builder.WebHost.ConfigureKestrel(k => {
    k.AddServerHeader = false;
    k.Limits.MaxRequestBodySize = 98304;
    k.Listen(IPAddress.Loopback, 5187);
    k.Listen(IPAddress.Loopback, adminPort);
});
var dir = Environment.GetEnvironmentVariable("FEEDBACK_DATA") ??
    Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".local/share/zilecode");
Directory.CreateDirectory(dir);
if (!OperatingSystem.IsWindows()) File.SetUnixFileMode(dir, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute);
var keyFile = Path.Combine(dir, "admin.key");
if (!File.Exists(keyFile)) File.WriteAllText(keyFile, Convert.ToHexString(RandomNumberGenerator.GetBytes(32)));
var secret = Encoding.UTF8.GetBytes("Bearer " + File.ReadAllText(keyFile).Trim());
if (secret.Length != 71) throw new InvalidOperationException("Invalid admin key");
var db = new Inbox(dir);
db.PurgeExpired();
builder.Services.AddSingleton(db);
builder.Services.AddHostedService<Retention>();
builder.Services.AddHostedService<Notifier>();
var app = builder.Build();
var sites = new Dictionary<string,string> { ["https://zilesharp.ru"]="zilesharp.ru" };
if (app.Environment.IsDevelopment()) sites["http://127.0.0.1:8745"]="test.local";
var courses = new Dictionary<string,int> { ["linq"]=43, ["types"]=18, ["signals"]=15, ["reflection"]=16, ["async"]=17 };
using var limits = PartitionedRateLimiter.Create<string,string>(ip =>
    RateLimitPartition.GetFixedWindowLimiter(ip, _ => new FixedWindowRateLimiterOptions {
        PermitLimit=8, Window=TimeSpan.FromMinutes(5), QueueLimit=0
    }));
app.Use(async (ctx,next) => {
    var r = ctx.Request;
    var h = ctx.Response.Headers;
    h.CacheControl = "no-store";
    h.XContentTypeOptions = "nosniff";
    h.ContentSecurityPolicy = "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
    if (ctx.Connection.LocalPort == 5187) {
        if (r.Path != "/api/feedback" || r.Method != "POST") { ctx.Response.StatusCode=404; return; }
        if (!sites.TryGetValue(r.Headers.Origin.ToString(),out var site) ||
            (site!="test.local" && r.Host.Host!=site)) { ctx.Response.StatusCode=403; return; }
        ctx.Items["site"]=site;
        var last = r.Headers["X-Forwarded-For"].ToString().Split(',').Last().Trim();
        using var lease = limits.AttemptAcquire(IPAddress.TryParse(last,out var ip) ? ip.ToString() : "local");
        if (!lease.IsAcquired) { ctx.Response.StatusCode=429; return; }
    } else {
        if (r.Host.Value!=$"127.0.0.1:{adminPort}" || r.Path=="/api/feedback") { ctx.Response.StatusCode=404; return; }
        if (r.Path.StartsWithSegments("/admin") && !CryptographicOperations.FixedTimeEquals(secret,
            Encoding.UTF8.GetBytes(r.Headers.Authorization.ToString()))) { ctx.Response.StatusCode=401; return; }
    }
    await next();
});
app.MapPost("/api/feedback", (HttpContext ctx, Entry e) => {
    if (e.Consent!="2026-12-23" || e.Kind is not ("bug" or "idea" or "review") || e.Language is not ("ru" or "en")
        || e.Id==Guid.Empty || e.Rating is <1 or >5 || e.Message?.Length>2000 || e.Code?.Length>8000
        || (string.IsNullOrWhiteSpace(e.Message) && (e.Kind!="review" || e.Rating==null))
        || (e.Code!=null && (e.Kind!="bug" || e.Level==null || !e.Attach))
        || (e.Course!=null && !courses.ContainsKey(e.Course))
        || (e.Level!=null && (e.Course==null || e.Level<1 || e.Level>courses[e.Course])))
        return Results.BadRequest();
    db.Insert((string)ctx.Items["site"]!,e);
    return Results.NoContent();
});
foreach (var file in new[]{"index.html","admin.css","admin.js"}) {
    var mime = file.EndsWith(".js") ? "text/javascript" : file.EndsWith(".css") ? "text/css" : "text/html";
    app.MapGet(file=="index.html" ? "/" : "/"+file, () => Results.File(Path.Combine(AppContext.BaseDirectory,"Admin",file),mime+"; charset=utf-8"));
}
app.MapGet("/admin/list", (string? status,string? kind,string? course,string? site,string? q,int? page) =>
    db.List(status,kind,course,site,q,Math.Clamp(page??0,0,100000)));
app.MapPut("/admin/{id:int}/{status}", (int id,string status) =>
    status is "new" or "working" or "done" && db.Update(id,status) ? Results.NoContent() : Results.BadRequest());
app.MapDelete("/admin/{id:int}", (int id) =>
    db.Delete(id) ? Results.NoContent() : Results.NotFound());
app.Run();

record Entry(Guid Id,string? Kind,int? Rating,string? Message,string? Course,int? Level,string? Language,bool Attach,string? Code,string? Consent);
sealed class Retention(Inbox inbox, ILogger<Retention> log):BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct) {
        using var timer=new PeriodicTimer(TimeSpan.FromHours(1));
        while(await timer.WaitForNextTickAsync(ct)) {
            try { inbox.PurgeExpired(); }
            catch(SqliteException ex) { log.LogError("Retention failed (SQLite {Code})",ex.SqliteErrorCode); }
        }
    }
}
