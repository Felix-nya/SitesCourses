"""Run after dotnet build feedback. Uses only a temporary database."""
import json, os, subprocess, tempfile, time, uuid
from pathlib import Path
from urllib.request import build_opener, ProxyHandler, Request
from urllib.error import HTTPError

http = build_opener(ProxyHandler({}))
def request(path, status, data=None, key="", admin=False, method=None, origin="http://127.0.0.1:8745"):
    port=19147 if admin else 5187
    req=Request(f"http://127.0.0.1:{port}"+path, None if data is None else json.dumps(data).encode(),
                {"Origin": origin,"Content-Type":"application/json","Authorization":"Bearer "+key},method=method)
    try:
        response=http.open(req,timeout=3)
    except HTTPError as exc:
        response=exc
    with response:
        assert response.status==status,(path,response.status,status)
        return response.read()

with tempfile.TemporaryDirectory() as tmp:
    p=subprocess.Popen(["dotnet","feedback/bin/Debug/net10.0/Feedback.dll"],
                       env=dict(os.environ,FEEDBACK_TEST="1",FEEDBACK_DATA=tmp,DOTNET_ENVIRONMENT="Development"))
    try:
        key=Path(tmp)/"admin.key"
        for _ in range(80):
            assert p.poll() is None
            if key.exists():
                try:
                    request("/",200,admin=True)
                    break
                except OSError:
                    pass
            time.sleep(.1)
        token=key.read_text()
        path="/api/feedback"
        review=dict(consent="2026-12-23",id=str(uuid.uuid4()),kind="bug",course="linq",level=14,language="ru",
                    code="foo()",message="<script>alert(1)</script>",attach=True)
        request("/admin/list",404)
        request("/admin/list",401,admin=True)
        request(path,403,review,origin="https://invalid.example")
        request(path,400,dict(review,consent=None))
        request(path,400,dict(review,attach=False))
        request(path,400,dict(review,level=44))
        request(path,204,review)
        request(path,204,review)
        request(path,204,dict(id=str(uuid.uuid4()),kind="review",consent="2026-12-23",rating=5,language="en"))
        def read(query):
            return json.loads(request("/admin/list?"+query,200,key=token,admin=True))
        assert read("")["stats"]["total"]==2
        record=read("status=new&kind=bug&course=linq&site=test.local&q=alert")["rows"][0]
        assert record["code"]==review["code"]
        request("/admin/1/done",204,key=token,admin=True,method="PUT")
        assert read("status=done")["stats"]["total"]==1
        assert read("status=new")["stats"]["average"]==5
        request("/admin/2",404,key=token,method="DELETE")
        request("/admin/2",401,admin=True,method="DELETE")
        assert read("")["stats"]["total"]==2
        request("/admin/2",204,key=token,admin=True,method="DELETE")
        request("/admin/2",404,key=token,admin=True,method="DELETE")
        remaining=read("")
        assert remaining["stats"]==dict(total=1,average=None,rated=0)
        assert remaining["pending"]==1 and remaining["rows"][0]["id"]==1
        request("/admin/1",204,key=token,admin=True,method="DELETE")
        assert read("")["pending"]==0 and not read("")["rows"]
        for _ in range(2):request(path,204,review)
        assert [row["id"] for row in read("")["rows"]]==[3]
        request(path,429,review)
        print("Feedback integration OK")
    finally:
        p.terminate()
        p.wait()
