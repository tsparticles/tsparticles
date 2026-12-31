"""Run SVG-1 against installed macOS browsers. Each run uses its own loopback server and profile."""
import argparse
import json
import platform
import plistlib
import subprocess
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

tools = Path(__file__).resolve().parent
fixture = (tools / "worker-svg-decode.html").read_bytes()
result = {}
parser=argparse.ArgumentParser()
parser.add_argument("browser",choices=["chromium","firefox","webkit"])
parser.add_argument("firefox_app",nargs="?")
parser.add_argument("--hardware",type=Path,required=True,help="Owner-supplied JSON with exact model, cpu, memory and gpu")
parser.add_argument("--run",required=True,help="Unique build/hardware/run key")
parser.add_argument("--audit", type=Path, default=tools.parent / "worker-audit/diagnostics.json",
                    help="Diagnostics for the audited source revision")
parser.add_argument("--finding-id", action="append", default=[],
                    help="Exact waiverFindings[].id exercised by this run; repeat for each proved finding")
args=parser.parse_args()
audit=json.loads(args.audit.read_text())
known_ids={row["id"] for row in audit["waiverFindings"]}
if set(args.finding_id) - known_ids:
    parser.error("unknown --finding-id for audit revision " + audit["commit"])
hardware=json.loads(args.hardware.read_text())
browser=args.browser
apps = {
    "chromium": ("/Applications/Google Chrome.app", "Google Chrome"),
    "firefox": ("/Applications/Firefox.app", "firefox"),
    "webkit": ("/System/Library/Frameworks/WebKit.framework", None),
}
bundle, binary = apps[browser]
if args.firefox_app and browser == "firefox":
    bundle = args.firefox_app
plist = Path(bundle) / ("Contents/Info.plist" if binary else "Resources/Info.plist")
with plist.open("rb") as stream:
    version = plistlib.load(stream)["CFBundleShortVersionString" if binary else "CFBundleVersion"]
received = threading.Event()


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.end_headers()
        self.wfile.write(fixture + b"""<script>window.fixtureResult.then(x=>fetch('/result',{method:'POST',body:JSON.stringify(x)}))</script>""")

    def do_POST(self):
        result.update(json.loads(self.rfile.read(int(self.headers["Content-Length"]))))
        self.send_response(204)
        self.end_headers()
        received.set()

    def log_message(self, *_):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server, tempfile.TemporaryDirectory() as profile:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    if binary:
        browser_args = ["--headless", "--no-remote", "--profile", profile] if browser == "firefox" else [
            "--headless", "--no-first-run", "--disable-extensions", "--user-data-dir=" + profile]
        command = [str(Path(bundle) / "Contents/MacOS" / binary), *browser_args, url]
    else:
        command = ["swift", str(tools / "worker-svg-webkit.swift"), url]
    with tempfile.TemporaryFile() as logs:
        proc = subprocess.Popen(command, stderr=logs, stdout=logs)
        try:
            for _ in range(60):
                if received.wait(1) or proc.poll() is not None:
                    break
        finally:
            proc.terminate()
            try:
                proc.wait(5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
        if not received.is_set():
            logs.seek(0)
            result["runnerError"] = logs.read().decode(errors="replace")[-1500:]
    server.shutdown()
result.update(browser=browser, version=version, executed=received.is_set(),
              os=subprocess.check_output(["sw_vers", "-productVersion"], text=True).strip(),
              osBuild=subprocess.check_output(["sw_vers", "-buildVersion"], text=True).strip(),
              architecture=platform.machine(),
              runner={"webkit": "system WebKit framework via Swift WKWebView", "chromium": "installed branded Google Chrome headless", "firefox": "branded Firefox headless, disposable profile"}[browser])
result.update(fixtureId="SVG-1@"+args.run, hardware=hardware, revision=audit["commit"],
              findingIds=args.finding_id if received.is_set() else [])
result.setdefault("results", [])
print(json.dumps(result, indent=2))
sys.exit(0 if received.is_set() else 2)
