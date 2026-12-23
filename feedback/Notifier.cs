using System.Text.Json;
using System.Text.RegularExpressions;
using System.Net.Sockets;

sealed class Notifier(Inbox db,ILogger<Notifier> log):BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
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
                using var result=await client.PostAsJsonAsync($"https://api.telegram.org/bot{token}/sendMessage",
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
}
