import AppKit
import WebKit
let app = NSApplication.shared
let view = WKWebView(frame:NSRect(x:0,y:0,width:400,height:300))
view.load(URLRequest(url:URL(string:CommandLine.arguments[1])!))
DispatchQueue.main.asyncAfter(deadline:.now()+45){app.terminate(nil)}
app.run()
