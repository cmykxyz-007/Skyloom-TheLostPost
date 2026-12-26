// Swift/macOS only. Ephemeral WebKit host, never ordered on screen, no Safari or real saves.
import AppKit
import WebKit
import Foundation
import CryptoKit
let args=CommandLine.arguments
if args.count < 4 {print("usage: verify GAME_PATH TRACE_JSON EXPECTED_NAME [WIDTH HEIGHT]");exit(2)}
let file=URL(fileURLWithPath:args[1]).standardizedFileURL
let bytes=try Data(contentsOf:file)
let digest=SHA256.hash(data:bytes).map{String(format:"%02x",$0)}.joined()
let trace=try JSONSerialization.jsonObject(with:Data(contentsOf:URL(fileURLWithPath:args[2]))) as! [[Any]]
let name=args[3],w=args.count>4 ? Double(args[4])! : 1120,h=args.count>5 ? Double(args[5])! : 690
let app=NSApplication.shared;app.setActivationPolicy(.prohibited)
let config=WKWebViewConfiguration();config.websiteDataStore = .nonPersistent()
let watch="""
window.qa={bad:[],routes:[],sinks:0,guard:false,t:0,clock:[],requests:[],trusted:0,draws:0};
window.addEventListener('error',e=>qa.bad.push(String(e.message)));
window.addEventListener('unhandledrejection',e=>qa.bad.push(String(e.reason)));
window.addEventListener('pointerdown',e=>{if(e.isTrusted)qa.trusted++},true);
const orig=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>f.name==='frame'?qa.clock.push(f):orig(f);
if(typeof AudioNode==='function'){
  const wire=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(to,...a){
    if(to===this.context.destination&&!(this.context instanceof OfflineAudioContext)){
      let zero=this.context.createGain();zero.gain.value=0;wire.call(zero,to);qa.sinks++;
      return wire.call(this,zero,...a);
    }return wire.call(this,to,...a);
  };qa.guard=true;
}
function advance(n){do{const d=Math.min(5,n);n-=d;qa.t+=d*1000/60;const batch=qa.clock.splice(0);if(batch.length!==1)throw Error('missing frame '+batch.length);batch[0](qa.t);qa.draws++}while(n>0)}
function check(ok,n){if(!ok)throw Error(n+': '+JSON.stringify(document.body.dataset)+' '+qa.bad.join(';'))}
function deliver(rows){
 const view=document.body.dataset;
 function key(t,k){window.dispatchEvent(new KeyboardEvent(t,{code:k,key:k,bubbles:true,cancelable:true}))}
 for(const [op,a,b] of rows){
  if(op==='click'){
    const e=document.querySelector(a);check(e&&!e.disabled&&e.getClientRects().length,'not clickable '+a);e.click();advance(0);
  }else if(op==='flight'){
   let held=[];
   for(const turn of a){
     const want=[];if(turn.dx)want.push(turn.dx>0?'ArrowRight':'ArrowLeft');if(turn.hold)want.push('Space');if(turn.sew)want.push('KeyX');
     for(const k of held)if(!want.includes(k))key('keyup',k);
     for(const k of want)if(!held.includes(k))key('keydown',k);
     held=want;advance(turn.n);
   }
   for(const k of held)key('keyup',k);
  }else if(op==='assert')check(view[a]===b,'wanted '+a+'='+b);
  else if(op==='reply'){
   if(a===15)check(document.querySelector('#heading').textContent==='Dear '+view.for+',','address');
   if(!qa.routes.includes(a))qa.routes.push(a);
  }
  check(!qa.bad.length,'page error');
 }
 return JSON.stringify({where:view.scene,count:view.count,pins:view.collected,errors:qa.bad,guard:qa.guard,sinks:qa.sinks,trusted:qa.trusted,draws:qa.draws,routes:qa.routes,identity:view.for});
}
"""
config.userContentController.addUserScript(WKUserScript(source:watch,injectionTime:.atDocumentStart,forMainFrameOnly:true))
let web=WKWebView(frame:NSRect(x:0,y:0,width:w,height:h),configuration:config)
let host=NSWindow(contentRect:NSRect(x:0,y:0,width:w,height:h),styleMask:.borderless,backing:.buffered,defer:false)
host.contentView=web
func fail(_ why:String)->Never{print("FAIL",why);exit(3)}
func js(_ code:String,_ after:@escaping (Any?)->Void){web.evaluateJavaScript(code){out,error in if let error=error{fail("\(error)")};after(out)}}
var index=0
func batch(){
 var rows=[[Any]]()
 while index<trace.count{let r=trace[index];index+=1;if (r.first as? String)=="break"{break};rows.append(r)}
 let json=String(data:try! JSONSerialization.data(withJSONObject:rows),encoding:.utf8)!
 js("deliver(\(json))"){result in
   let summary=result as? String ?? "";if index<trace.count{batch();return}
   guard let d=try? JSONSerialization.jsonObject(with:Data(summary.utf8)) as? [String:Any],
    d["identity"] as? String==name,d["count"] as? String=="17",d["pins"] as? String=="34",d["routes"] as? [Int]==Array(0...16),
    d["where"] as? String=="cover",d["guard"] as? Bool==true, (d["errors"] as? [String])?.count==0,
    (d["sinks"] as? Int ?? 0)>0,(d["trusted"] as? Int ?? 0)>0 else{fail(summary)}
   print("PASS system WebKit offline",Int(w),Int(h),file.path,digest,summary);exit(0)
 }
}
func mouse(_ type:NSEvent.EventType,_ x:Double,_ y:Double)->NSEvent{
 NSEvent.mouseEvent(with:type,location:NSPoint(x:x,y:h-y),modifierFlags:[],timestamp:ProcessInfo.processInfo.systemUptime,windowNumber:host.windowNumber,context:nil,eventNumber:0,clickCount:1,pressure:type == .leftMouseUp ? 0 : 1)!
}
final class Observer:NSObject,WKNavigationDelegate {
 func webView(_ v:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping(WKNavigationActionPolicy)->Void){
   guard action.request.url?.standardizedFileURL==file else{decisionHandler(.cancel);fail("unexpected navigation")};decisionHandler(.allow)
 }
 func webView(_ v:WKWebView,didFinish n:WKNavigation!){
   guard v.url?.standardizedFileURL==file else{fail("wrong file")}
   js("(()=>{check(qa.guard,'sink');advance(0);check(document.querySelector('#world').toDataURL().length>18000,'blank canvas');const r=document.getElementById('guide').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()") { pair in
     guard let xy=pair as? [Double] else{fail("no control")}
     web.mouseDown(with:mouse(.leftMouseDown,xy[0],xy[1]));web.mouseUp(with:mouse(.leftMouseUp,xy[0],xy[1]))
     DispatchQueue.main.asyncAfter(deadline:.now()+0.35){
       js("(()=>{check(document.body.dataset.scene==='guide','native click');document.getElementById('back').click();return true})()") {_ in batch()}
     }
   }
 }
 func webView(_ v:WKWebView,didFail n:WKNavigation!,withError e:Error){fail(e.localizedDescription)}
 func webView(_ v:WKWebView,didFailProvisionalNavigation n:WKNavigation!,withError e:Error){fail(e.localizedDescription)}
 func webViewWebContentProcessDidTerminate(_ v:WKWebView){fail("process exited")}
}
let observer=Observer();web.navigationDelegate=observer
web.loadFileURL(file,allowingReadAccessTo:file)
DispatchQueue.main.asyncAfter(deadline:.now()+180){fail("timeout")}
RunLoop.main.run()
