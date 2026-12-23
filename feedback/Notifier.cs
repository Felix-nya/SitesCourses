using System.Text.Json;
using System.Text.RegularExpressions;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;

sealed class Notifier(Inbox db,ILogger<Notifier> log):BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        using var worker=new HttpClient(new SocketsHttpHandler { AllowAutoRedirect=false, UseProxy=false })
            { Timeout=TimeSpan.FromSeconds(20) };
        var route=Path.ChangeExtension(db.BotFile,"worker");
        // Optional loopback SSH forward. TLS still authenticates api.telegram.org.
        using var client=new HttpClient(new SocketsHttpHandler {
            AllowAutoRedirect=false, UseProxy=false,
            ConnectCallback=async (ctx,ct) => {
                var relay=new TcpClient();
                try {
                    await relay.ConnectAsync("127.0.0.1",19443,ct);
                    return relay.GetStream();
                } catch(SocketException) { relay.Dispose(); }
                var direct=new TcpClient();
                try {
                    await direct.ConnectAsync(ctx.DnsEndPoint.Host,ctx.DnsEndPoint.Port,ct);
                    return direct.GetStream();
                } catch { direct.Dispose(); throw; }
            }
        }) { Timeout=TimeSpan.FromSeconds(15) };
        int delay=0, retry=10;
        while(!ct.IsCancellationRequested) {
            await Task.Delay(TimeSpan.FromSeconds(delay),ct);
            delay=5;
            try {
                if (!File.Exists(db.BotFile) || db.Next() is not {} item) continue;
                using var settings=JsonDocument.Parse(await File.ReadAllTextAsync(db.BotFile,ct));
                var token=settings.RootElement.GetProperty("token").GetString()!;
                if(!Regex.IsMatch(token,@"\A[0-9]+:[a-zA-Z0-9_-]+\z")) throw new FormatException();
                var chat_id=settings.RootElement.GetProperty("chat_id").GetInt64();
                using var result=File.Exists(route)
                    ? await ViaWorker(worker,(await File.ReadAllTextAsync(route,ct)).Trim(),token,chat_id,item.Text,ct)
                    : await client.PostAsJsonAsync($"https://api.telegram.org/bot{token}/sendMessage",
                        new {chat_id,text=item.Text,link_preview_options=new {is_disabled=true}},ct);
                result.EnsureSuccessStatusCode();
                using var body=JsonDocument.Parse(await result.Content.ReadAsStringAsync(ct));
                if (!body.RootElement.GetProperty("ok").GetBoolean()) throw new InvalidOperationException();
                db.Sent(item.Id);
                retry=10;
                delay=3;
            } catch(Exception) when(!ct.IsCancellationRequested) {
                // Transport exceptions can contain the bot token.
                log.LogWarning("Telegram delivery pending. Retrying in {Seconds}s.",retry);
                delay=retry;
                retry=Math.Min(600,retry*2);
            }
        }
    }

    static async Task<HttpResponseMessage> ViaWorker(HttpClient client,string host,string token,long chat_id,string text,CancellationToken ct)
    {
        if(!Regex.IsMatch(host,@"\A[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\z")) throw new FormatException();
        var raw=JsonSerializer.Serialize(new {chat_id,text});
        var stamp=DateTimeOffset.UtcNow.ToUnixTimeSeconds().ToString(System.Globalization.CultureInfo.InvariantCulture);
        var mac=HMACSHA256.HashData(Encoding.UTF8.GetBytes(token),Encoding.UTF8.GetBytes($"zilecode-v1\n{stamp}\n{raw}"));
        using var req=new HttpRequestMessage(HttpMethod.Post,$"https://{host}/notify");
        req.Content=new StringContent(raw,Encoding.UTF8,"application/json");
        req.Headers.Add("X-Time",stamp);
        req.Headers.Add("X-Signature",Convert.ToHexString(mac));
        return await client.SendAsync(req,ct);
    }
}
