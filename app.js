const $=id=>document.getElementById(id);
let settings={type:"hls",url:"",bridge:""};
let clipUrls=[];
let motionPoll=null;
let lastMotionAt=0;
let notificationEnabled=false;
const toast=(s)=>{const t=$("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)};
function setStatus(ok){$("status").innerHTML=ok?"<i style='background:#72d6bd'></i> Verbonden":"<i></i> Niet verbonden";$("liveTag").textContent=ok?"LIVE":"OFFLINE";$("liveTag").style.color=ok?"#72d6bd":""}
$("settingsOpen").onclick=()=>{$("streamType").value=settings.type;$("streamUrl").value=settings.url;$("bridgeUrl").value=settings.bridge;$("settings").showModal()};
$("saveSettings").onclick=e=>{e.preventDefault();settings={type:$("streamType").value,url:$("streamUrl").value.trim(),bridge:$("bridgeUrl").value.trim()};localStorage.setItem("lsc-settings",JSON.stringify(settings));$("settings").close();toast("Instellingen opgeslagen")};
try{settings={...settings,...JSON.parse(localStorage.getItem("lsc-settings")||"{}")}}catch{}
async function connect(){if(!settings.url){$("settings").showModal();toast("Vul eerst de stream-URL in");return}
 const v=$("video"),m=$("mjpeg"),placeholder=document.querySelector(".screen-content");
 v.hidden=true;m.hidden=true;v.pause();v.removeAttribute("src");m.removeAttribute("src");
 if(settings.type==="mjpeg"){m.src=settings.url;m.hidden=false;m.onload=()=>{placeholder.hidden=true;setStatus(true)};m.onerror=()=>{placeholder.hidden=false;setStatus(false);toast("Stream niet bereikbaar of niet toegestaan")};}
 else{v.src=settings.url;v.hidden=false;v.onloadedmetadata=()=>{placeholder.hidden=true;setStatus(true);v.play().catch(()=>toast("Tik op afspelen in de videospeler"))};v.onerror=()=>{placeholder.hidden=false;setStatus(false);toast("HLS-stream niet geladen. Controleer URL/CORS.")};}
}
$("connect").onclick=connect;
$("fullscreen").onclick=()=>{const el=$("video").hidden? $("mjpeg"):$("video");if(el.requestFullscreen)el.requestFullscreen();else toast("Volledig scherm niet beschikbaar")};
$("motion").onchange=e=>{
  $("motionState").textContent=e.target.checked?"AAN":"UIT";
  if(e.target.checked) startMotionPolling(); else stopMotionPolling();
  toast(e.target.checked?"Detectie ingeschakeld":"Detectie uitgeschakeld");
};
$("enableNotifications").onclick=async()=>{
  if(!("Notification" in window)){toast("Meldingen worden niet ondersteund in deze browser");return;}
  const permission=await Notification.requestPermission();
  if(permission==="granted"){notificationEnabled=true;$("notifications").checked=true;toast("Meldingen toegestaan op dit toestel");}
  else{notificationEnabled=false;$("notifications").checked=false;toast("Meldingstoestemming niet verleend");}
};
$("notifications").onchange=async e=>{
  if(e.target.checked){
    if(!("Notification" in window)){e.target.checked=false;toast("Meldingen niet ondersteund");return;}
    const permission=Notification.permission==="granted"?"granted":await Notification.requestPermission();
    notificationEnabled=permission==="granted";e.target.checked=notificationEnabled;
    if(!notificationEnabled)toast("Geef meldingen toestemming in iPhone-instellingen");
  }else notificationEnabled=false;
};
function showMotionNotification(){
  if(!notificationEnabled || Notification.permission!=="granted")return;
  const now=Date.now();if(now-lastMotionAt<30000)return;lastMotionAt=now;
  const title="Beweging gedetecteerd";
  if(navigator.serviceWorker?.controller || navigator.serviceWorker){
    navigator.serviceWorker.ready.then(reg=>reg.showNotification(title,{body:"Je LSC-camera heeft beweging waargenomen.",icon:"./icons/icon-192.png",badge:"./icons/icon-192.png",tag:"lsc-motion",renotify:false,data:{url:"./index.html"}})).catch(()=>new Notification(title,{body:"Je LSC-camera heeft beweging waargenomen."}));
  }else new Notification(title,{body:"Je LSC-camera heeft beweging waargenomen."});
}
function startMotionPolling(){
  stopMotionPolling();
  if(!settings.bridge){toast("Voor echte detectie is een camera-bridge nodig");return;}
  const poll=async()=>{try{const r=await fetch(settings.bridge.replace(/\/$/,"")+"/motion",{cache:"no-store"});if(!r.ok)throw Error();const data=await r.json();if(data.motion===true || data.detected===true)showMotionNotification();}catch{/* bridge offline of endpoint nog niet ingericht */}};
  poll();motionPoll=setInterval(poll,5000);
}
function stopMotionPolling(){if(motionPoll){clearInterval(motionPoll);motionPoll=null;}}
$("stop").onclick=()=>ptz("stop");
async function ptz(dir){if(!settings.bridge){toast("PTZ vereist een compatibele lokale bridge");return}try{const r=await fetch(settings.bridge.replace(/\/$/,"")+"/ptz",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({direction:dir})});if(!r.ok)throw Error();toast("PTZ-commando verzonden")}catch{toast("Bridge niet bereikbaar of PTZ niet ingesteld")}}
document.querySelectorAll("[data-dir]").forEach(b=>b.onclick=()=>ptz(b.dataset.dir));
$("clearClips").onclick=()=>{clipUrls.forEach(URL.revokeObjectURL);clipUrls=[];$("clips").innerHTML="<p class='muted'>Opnamelijst gewist.</p>"};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
