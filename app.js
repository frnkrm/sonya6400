(function(){
"use strict";
// Ein fehlgeschlagener Schreibzugriff kann einen alten Wert weiterhin lesbar lassen.
const pendingWrites=new Map();
const S={
 get(key){
  if(pendingWrites.has(key))return pendingWrites.get(key);
  try{return localStorage.getItem(key)}catch(error){return null}
 },
 set(key,value){
  const text=String(value);
  try{
   localStorage.setItem(key,text);
   pendingWrites.delete(key);
  }catch(error){pendingWrites.set(key,text)}
 }
};
var $=function(i){return document.getElementById(i)};

/* ---------- Navigation ---------- */
const tabs = Array.from(document.querySelectorAll('nav button[data-t]'));
const moreNav = $('more-nav');
let viewingLink = false;
let slotView;
let compassSlot = null;

function showTab(id, fromNavigation = false) {
  const selectedTab = tabs.find(button => button.dataset.t === id);
  if (!selectedTab) return;
  const previous = document.querySelector('.tab.on');
  if (fromNavigation && id === 't1' && previous.id === 't2') {
    const current = slotView.current();
    if (current) useInCompass(current.id, current.plan);
    else if (!viewingLink) changeSelection(personalOptics);
  }
  if (id === 't2' && fromNavigation) slotView.picker();
  for (const section of document.querySelectorAll('.tab')) section.classList.toggle('on', section.id === id);
  for (const button of tabs) {
    const active = button === selectedTab;
    button.classList.toggle('on', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  moreNav.classList.toggle('active', moreNav.contains(selectedTab));
  moreNav.open = false;
  window.scrollTo(0, 0);
  S.set('tab', id);
  history.replaceState({...history.state, tab: id, hash: location.hash}, '');
  if (id === 't2' && fromNavigation) rememberSlot();
  if (fromNavigation && moreNav.contains(selectedTab)) $('main').focus();
}
for (const button of tabs) button.addEventListener('click', () => showTab(button.dataset.t, true));
document.addEventListener('pointerdown', event => {
  if (!moreNav.contains(event.target)) moreNav.open = false;
});
moreNav.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    moreNav.open = false;
    moreNav.querySelector('summary').focus();
  }
});

/* ---------- Kompass-Daten ---------- */
var LENS = LegacyCompass.profiles;
var OPT={
 lens:[],
 motiv:[["portrait","🧑 Porträt"],["gruppe","👥 Gruppe"],["street","🚶 Street"],["city","🌃 City Lights / Architektur"],["landscape","🏔️ Landschaft"]],
 licht:[["tag","☀️ Tag / Sonne"],["wolke","☁️ Bewölkt"],["daemm","🌆 Dämmerung / Raumlicht"],["nacht","🌙 Nacht"]],
 bew:[["steh","🧍 Stehend"],["geh","🚶 Gehend"],["act","🏃 Action"]],
 look:[["bokeh","🔮 Max Bokeh"],["sweet","🎯 Mehr Schärfentiefe"]]
};
var defaults={lens:"tam",motiv:"street",licht:"tag",bew:"geh",look:"sweet"};
var coreKeys=["motiv","licht","bew","look","lens"];
function savedJSON(key){
 try{return JSON.parse(S.get(key))}catch(error){return null}
}
function allowed(key,value){
 if(key==="lens")return typeof value==="string"&&Object.hasOwn(LENS,value);
 return OPT[key].some(option=>option[0]===value);
}
function normalizeState(raw){
 const input=raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{};
 const core={};
 for(const key of coreKeys){
  core[key]=allowed(key,input[key])?input[key]:defaults[key];
 }
 const extras=CameraGuide.normalize(input,core);
 return {...extras,...core};
}
const storedState=savedJSON("st");
var st=normalizeState(storedState);
// Alte Speicherstände enthalten keine Herkunft. Eine vorhandene Lichtwahl gilt als bewusst gewählt.
let autoLight=!storedState||!allowed("licht",storedState.licht)||storedState.autoLight===true;
function saveSelection(){
 S.set("st",JSON.stringify({...st,autoLight,slot:compassSlot?.id}));
 if(viewingLink){
  const url=new URL(shareUrl());
  const tab=document.querySelector(".tab.on").id;
  history.replaceState({tab,hash:url.hash},"",url);
 }
}
var storedBag=savedJSON("bag");
var bag=Array.isArray(storedBag)?[...new Set(storedBag.filter(k=>allowed("lens",k)))]:[];
if(!bag.length)bag=["tam","s50","t210"];
if(!bag.includes(st.lens))st=normalizeState({...st,lens:bag[0],mm:undefined});

const storedOptics = savedJSON('optics');
let personalOptics = {lens: st.lens, mm: st.mm};
if (storedOptics && bag.includes(storedOptics.lens)) {
 const fresh = normalizeState({...st, lens: storedOptics.lens, mm: storedOptics.mm});
 personalOptics = {lens: fresh.lens, mm: fresh.mm};
 st = fresh;
}
function rememberOptics({lens, mm}) {
 if (!bag.includes(lens)) return;
 personalOptics = {lens, mm};
 S.set('optics', JSON.stringify(personalOptics));
}

function sameSelection(left, right) {
 return Object.keys(left).every(key => left[key] === right[key]);
}
function matchSlot(next) {
 if (!compassSlot) return;
 const id = compassSlot.id;
 const candidate = SlotGuide.plan(id, next, savedJSON('slot.baseline.' + id));
 if (sameSelection(next, candidate.selection)) compassSlot = {id, plan: candidate};
 else {
   compassSlot = null;
   toast('Freie Einstellungen aktiviert.');
 }
}

function changeSelection(patch){
 const input={...st,...patch};
 if(patch.lens&&patch.lens!==st.lens&&!Object.hasOwn(patch,"mm"))delete input.mm;
 const next = normalizeState(input);
 if (sameSelection(next, st) && !Object.hasOwn(patch, 'licht')) return;
 matchSlot(next);
 st = next;
 if (Object.hasOwn(patch, 'lens') || Object.hasOwn(patch, 'mm')) rememberOptics(st);
 if(Object.hasOwn(patch,"licht")){
  cancelWeather();
  autoLight=false;
  WX.textContent="Licht manuell gewählt: "+LN[st.licht]+".";
 }
 saveSelection();
 render();
}
function calc(selection){
 const legacy = selection.motiv === "landscape" ? null : LegacyCompass.calculate(selection);
 return CameraGuide.recommend(selection, legacy);
}
function btn(cls,txt){var b=document.createElement("button");b.className="chip "+cls;b.type="button";b.setAttribute("aria-label",txt.replace(/^[^\p{L}\p{N}]+/u,""));var sp=document.createElement("span");sp.textContent=txt;b.appendChild(sp);return b}
function render(){
 // Ein Link kann vorübergehend ein fremdes Objektiv zeigen. Nur der Bag-Dialog ändert den Besitz.
 const visibleLenses=bag.includes(st.lens)?bag:[...bag,st.lens];
 OPT.lens=visibleLenses.map(k=>[k,LENS[k].s]);
 for(const [key,options] of Object.entries(OPT)){
  const box=$("f-"+key);
  // Auswahlknöpfe behalten ihren DOM-Knoten und damit den Tastaturfokus.
  const ids=options.map(([id])=>id).join(" ");
  if(box.dataset.options!==ids){
   box.replaceChildren();
   for(const [id,label] of options){
    const button=btn("",label);
    button.dataset.value=id;
    button.addEventListener("click",()=>changeSelection({[key]:id}));
    box.appendChild(button);
   }
   box.dataset.options=ids;
  }
  for(const button of box.children){
   const active=button.dataset.value===st[key];
   button.classList.toggle("on",active);
   button.setAttribute("aria-pressed",String(active));
  }
 }
 var o=compassSlot?.plan.recommendation || calc(st),L=LENS[st.lens];
 $("compass-title").textContent = compassSlot ? "Slot " + compassSlot.id + " im Kompass" : "Freie Einstellungen";
 $("compass-abgleich").hidden = !compassSlot;
 if (compassSlot) $("compass-abgleich").textContent = compassSlot.plan.confirmed ? "Zur Slotansicht" : "Zum Profilabgleich";
 var N=o.aperture,F=st.mm;
 var pct=Math.max(0,Math.min(100,Math.round(100*Math.log((F*F/N)/50)/Math.log(100))));
 var evs=o.evn===null?"":o.evn>0?"+"+o.evn.toFixed(1):o.evn<0?o.evn.toFixed(1):"±0.0";
 $("subject-style").hidden=st.motiv==="landscape";
 $("shooting-warnings").replaceChildren(...o.w.map(text=>{
  const note=document.createElement("div");
  note.className="warn";
  note.textContent=text;
  return note;
 }));
 $("readout").innerHTML='<div class="hh"><span class="pill">'+o.slot+'</span><span class="mu">'+L.n+'</span></div>'+
 '<div class="evf"><div class="bd"><b>'+o.mode+'</b><i>'+o.focus.replace(" oder AF-S","")+'</i><i>[●] '+o.fs+'</i><i>'+o.formatLabel+'</i>'+(st.motiv==="portrait"?'<i>👁 Auge</i>':'')+'<i>'+o.drs+'</i></div>'+
 '<div class="ex"><span>'+o.mode+'</span><span>'+o.t+'</span><span>F'+o.f.split(" ")[0]+'</span><span>ISO '+o.iso.split(" ")[0].toUpperCase()+'</span>'+(evs?'<span>'+evs+'</span>':'')+'</div>'+
 (evs?'<div class="rl"><span style="left:'+(50+o.evn/3*50)+'%"></span></div>':'')+
 (st.motiv==="landscape" ? "" : '<div class="bk"><div class="bt"><span>Bokeh / Unschärfe</span><b>'+pct+' %</b></div><div class="tr"><i style="width:'+pct+'%"></i></div><div class="mu">'+Math.round(F)+' mm bei f/'+N.toFixed(1)+' (relativ, gleicher Motivabstand)</div></div>')+'</div>';
 $("shooting-settings").innerHTML=
 '<table><tr><td>Zeit einstellen</td><td>'+o.how+'</td></tr><tr><td>Blende</td><td>f/'+o.f+'</td></tr><tr><td>ISO</td><td>'+o.iso+'</td></tr><tr><td>Brennweite</td><td>'+o.fl+'</td></tr><tr><td>Fokusmodus</td><td>'+o.focus+'</td></tr><tr><td>Fokusfeld</td><td>'+o.field+'</td></tr><tr><td>EV-Korrektur</td><td>'+o.ev+'</td></tr><tr><td>Weißabgleich</td><td>'+o.wb+'</td></tr><tr><td>Drive</td><td>'+o.drive+'</td></tr></table>';
 if(st.motiv!=="landscape"){
  for(const text of o.tip){
   const note=document.createElement("p");
   note.textContent=text;
   $("shooting-settings").append(note);
  }
 }
 $("sr").textContent="Empfehlung: "+o.slot+", Modus "+o.mode+", Blende f/"+o.f+", Zeit "+o.t+", ISO "+o.iso+".";
 const instructions = o.steps;
 $("steps-heading").hidden = !instructions.length;
 $("steps").hidden = !instructions.length;
 $("steps").replaceChildren(...instructions.map(text=>{
  const item=document.createElement("li");
  item.textContent=text;
  return item;
 }));
 GuideUI.render(st, o, bag, changeSelection);
 PhotoTools.render($("photo-tools"), st, o, changeSelection);
 TransferUI.render($("transfer"), o.profile, Boolean(compassSlot));

}
function useInCompass(id, plan) {
  cancelWeather();
  autoLight = false;
  st = {...plan.selection};
  compassSlot = {id, plan};
  saveSelection();
  WX.textContent = 'Werte aus Speicherplatz ' + id + ' übernommen.';
  render();
}

/* ---------- PWA: Service Worker (nur über https oder localhost) ---------- */
if(new URL(location.href).searchParams.has("app-update")){
 var cleanUrl=new URL(location.href);
 cleanUrl.searchParams.delete("app-update");
 history.replaceState(history.state,"",cleanUrl.href);
}
try{
 if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){
  window.addEventListener("load",function(){
   navigator.serviceWorker.register("sw.js", {updateViaCache:"none"}).then(function(registration){
    registration.addEventListener("updatefound",function(){
     var worker=registration.installing;
     if(worker && navigator.serviceWorker.controller) worker.addEventListener("statechange",function(){
      if(worker.state==="installed") toast("Neue Version verfügbar. Die Seite wird aktualisiert.");
     });
    });
   }).catch(function(){});
  });
 }
}catch(e){}
function toast(m){var d=document.createElement("div");d.className="toast";d.setAttribute("role","status");d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},2600)}

/* ---------- Modal: Bag + App-Installation ---------- */
var MD=$("md");
var opener=null;
function setInert(v){["header","main","nav"].forEach(function(s){var e=document.querySelector(s);if(e){if(v)e.setAttribute("inert","");else e.removeAttribute("inert")}})}
function openMd(ti,h){opener=moreNav.contains(document.activeElement)?moreNav.querySelector('summary'):document.activeElement;moreNav.open=false;$("mdt").textContent=ti;$("mdb").innerHTML=h;MD.hidden=false;setInert(true);MD.querySelector(".sh").focus()}
function closeMd(){MD.hidden=true;setInert(false);if(opener&&opener.focus)opener.focus();opener=null}
MD.addEventListener("keydown",function(e){
 if(e.key==="Escape"){closeMd();return}
 if(e.key!=="Tab")return;
 var sh=MD.querySelector(".sh"),f=[].slice.call(sh.querySelectorAll("button,input"));if(!f.length)return;
 var a=f[0],z=f[f.length-1],cur=document.activeElement;
 if(e.shiftKey&&(cur===a||cur===sh)){e.preventDefault();z.focus()}
 else if(!e.shiftKey&&cur===z){e.preventDefault();a.focus()}
});
$("mdx").addEventListener("click",closeMd);
MD.addEventListener("click",function(e){if(e.target===MD)closeMd()});
$("appb").addEventListener("click",function(){openMd("App installieren","<ol><li><b>iOS Safari:</b> Teilen → Zum Home-Bildschirm</li><li><b>Android Chrome:</b> Menü (⋮) → App installieren (oder Zum Startbildschirm hinzufügen)</li></ol><p class='mu'>Dann startet der Spickzettel wie eine App im Vollbild, ohne Adressleiste.</p>")});
function openBag(){
 var h='<p class="mu">Blende die Objektive ein, die du besitzt. Die Auswahl wird gespeichert.</p>';
 Object.keys(LENS).forEach(function(k){h+='<label class="ck"><input type="checkbox" data-l="'+k+'"'+(bag.indexOf(k)>=0?" checked":"")+'><span>'+LENS[k].n+'</span></label>'});
 openMd("Meine Objektive",h);
}
$("bagb").addEventListener("click",openBag);
$("mdb").addEventListener("change",function(e){
 var i=e.target;if(!i.dataset||!i.dataset.l)return;
 var k=i.dataset.l,nb=Object.keys(LENS).filter(function(x){return x===k?i.checked:bag.indexOf(x)>=0});
 if(!nb.length){i.checked=true;return}
 bag=nb;S.set("bag",JSON.stringify(bag));
 if (!bag.includes(personalOptics.lens)) {
   const replacement = normalizeState({...st, lens: bag[0], mm: undefined});
   rememberOptics(replacement);
 }
 if(k===st.lens&&!i.checked)changeSelection({lens:bag[0]});else render();
 slotView.refreshBag(i.checked ? null : k);
});

/* ---------- Teilen ---------- */
var MN={portrait:"Porträt",gruppe:"Gruppe",street:"Street",city:"City Lights",landscape:"Landschaft"},LN={tag:"Tag / Sonne",wolke:"Bewölkt",daemm:"Dämmerung / Raumlicht",nacht:"Nacht"},BN={steh:"Stehend",geh:"Gehend",act:"Action"},KN={bokeh:"Max Bokeh",sweet:"Mehr Schärfentiefe"};
function shareUrl(selection = st, slotId = compassSlot?.id){
 const params=new URLSearchParams();
 params.set("s",coreKeys.map(key=>selection[key]).join("."));
 for(const [key,value] of Object.entries(selection)){
  if(!coreKeys.includes(key)&&value!=null)params.set(key,String(value));
 }
 if(slotId) params.set("slot",slotId);
 return location.href.split("#")[0]+"#"+params.toString();
}
function readHash(){
 const params=new URLSearchParams(location.hash.slice(1));
 const fields=(params.get("s")||"").split(".");
 if(fields.length!==coreKeys.length||!coreKeys.every((key,i)=>allowed(key,fields[i])))return false;
 const input=Object.fromEntries(params);
 coreKeys.forEach((key,i)=>{input[key]=fields[i]});
 st=normalizeState(input);
 autoLight=false;
 viewingLink=true;
 return true;
}
function fit(x,txt,w,px,wt){do{x.font=wt+" "+px+"px system-ui,'DejaVu Sans',sans-serif";px-=2}while(x.measureText(txt).width>w&&px>14);return txt}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function drawCard(c, context){
 const {selection: st, recommendation: o, slotId} = context;
 var L=LENS[st.lens],W=1080,H=1350,x=c.getContext("2d");c.width=W;c.height=H;
 var g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,"#0b0c10");g.addColorStop(.6,"#15171d");g.addColorStop(1,"#2e1606");x.fillStyle=g;x.fillRect(0,0,W,H);
 var ag=x.createLinearGradient(0,0,110,110);ag.addColorStop(0,"#ff6b00");ag.addColorStop(1,"#ff9a3d");
 x.fillStyle=ag;rr(x,70,70,100,100,28);x.fill();
 x.fillStyle="#120800";x.font="800 70px system-ui,'DejaVu Sans',sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("α",120,122);
 x.textAlign="left";x.textBaseline="alphabetic";
 x.fillStyle="#f3f4f8";x.font="700 44px system-ui,'DejaVu Sans',sans-serif";x.fillText("Sony α6400",196,112);
 x.fillStyle="#9aa1b0";x.font="400 30px system-ui,'DejaVu Sans',sans-serif";x.fillText("Spickzettel",196,156);
 x.fillStyle="#f3f4f8";x.fillText(fit(x,(slotId ? SlotGuide.slots.find(item => item.id === slotId).name : MN[st.motiv]+" · "+LN[st.licht]),940,76,"800"),70,290);
 x.fillStyle="#9aa1b0";x.font="400 32px system-ui,'DejaVu Sans',sans-serif";
 const label = key => CameraGuide.options[key].find(([id])=>id===st[key])[1];
 const landscape = st.motiv==="landscape";
 const situation = landscape ? label("scene") : BN[st.bew]+" · "+KN[st.look];
 x.fillText(fit(x,situation+" · "+L.s,940,32,"400"),70,345);
 if(landscape){
  const choices=[o.tripod?"Stativ":"Aus der Hand"];
  if(st.scene!=="stars")choices.push(label("wind"),label("depth"));
  if(st.scene==="water"){
   choices.push(label("water"));
   if(st.water==="soft"&&st.wind!=="calm")choices.push("Vorrang: "+label("priority"));
  }
  x.fillText(fit(x,choices.join(" · "),940,28,"500"),70,389);
 }
 var vals=[["Blende","f/"+o.f.split(" (")[0]],[(o.mode==="A"&&o.iso.startsWith("Auto"))?"ISO-Schwelle":"Zeit",o.t],["ISO",o.iso]];
 var bw=290,gap=25;
 vals.forEach(function(v,i){var bx=70+i*(bw+gap),by=410;x.fillStyle="rgba(255,255,255,.06)";rr(x,bx,by,bw,200,32);x.fill();
  x.fillStyle="#9aa1b0";x.font="400 28px system-ui,'DejaVu Sans',sans-serif";x.textAlign="center";x.fillText(v[0],bx+bw/2,by+52);
  x.fillStyle="#ff9a3d";x.fillText(fit(x,v[1],bw-30,58,"800"),bx+bw/2,by+138);x.textAlign="left"});
 var rows=[["Modus",o.mode+(o.tripod?" (Stativ)":"")],["Setup",o.slot],["Fokus",o.focus+" · "+o.fs],["EV",o.ev.split(" (")[0]],["Drive",o.drive.split(" (")[0]],["Brennweite",o.fl],["Format",o.formatLabel]];
 rows.forEach(function(r,i){var y=625+i*73;x.fillStyle="rgba(255,255,255,.08)";x.fillRect(70,y+50,940,2);
  x.fillStyle="#9aa1b0";x.font="400 30px system-ui,'DejaVu Sans',sans-serif";x.fillText(r[0],70,y+36);
  x.fillStyle="#f3f4f8";x.textAlign="right";x.fillText(fit(x,r[1],620,32,"600"),1010,y+36);x.textAlign="left"});
 x.font="500 26px system-ui,sans-serif";x.fillStyle="#f3f4f8";
 let line="",y=1170;
 for(const word of o.reason.split(/\s+/)){
  const next=line?line+" "+word:word;
  if(line&&x.measureText(next).width>940){
   x.fillText(line,70,y);y+=33;line=word;
  }else line=next;
 }
 x.fillText(line,70,y,940);
 x.fillStyle=ag;rr(x,70,1250,940,2,1);x.fill();
 x.fillStyle="#9aa1b0";x.font="400 28px system-ui,'DejaVu Sans',sans-serif";
 x.fillText("Gemacht mit dem α6400 Spickzettel"+(/^https?:$/.test(location.protocol)?" · "+location.host:""),70,1305);
}
let shareContext;
function openShare(slotId, plan){
 shareContext = {slotId, selection: plan?.selection || st, recommendation: plan?.recommendation || calc(st)};
 openMd("📤 Einstellung teilen",'<canvas id="cv" class="cv" role="img" aria-label="Vorschaubild der gewählten Einstellung zum Teilen"></canvas><button class="chip on" type="button" id="shs"><span>Teilen (Instagram, WhatsApp …)</span></button><button class="chip" type="button" id="shd"><span>Bild speichern</span></button><button class="chip" type="button" id="shl"><span>Link kopieren</span></button><p class="mu" id="shm">Der Link öffnet die App mit genau dieser Einstellung.</p>');
 drawCard($("cv"),shareContext);
}
function cardBlob(cb){drawCard($("cv"),shareContext);$("cv").toBlob(cb,"image/png")}
$("shb").addEventListener("click",()=>openShare(compassSlot?.id,compassSlot?.plan));
$("mdb").addEventListener("click",function(e){
 const button=e.target.closest("button");
 if(!button||!["shs","shd","shl"].includes(button.id))return;
 const id=button.id;
 const st=shareContext.selection;
 const sharedLink=shareUrl(st,shareContext.slotId || null);
 var m=$("shm");
 if(id==="shl"){var u=sharedLink;
  var done=function(){m.textContent="Link kopiert."},fail=function(){m.textContent=u};
  try{navigator.clipboard.writeText(u).then(done,fail)}catch(er){fail()}return}
 cardBlob(function(bl){
  if(!bl){m.textContent="Bild konnte nicht erstellt werden.";return}
  var f=new File([bl],"a6400-"+st.motiv+"-"+st.licht+".png",{type:"image/png"});
  if(id==="shs"&&navigator.share){
   var d={title:"Sony α6400 Spickzettel",text:MN[st.motiv]+" · "+LN[st.licht]+": meine α6400-Einstellung "+sharedLink};
   if(navigator.canShare&&navigator.canShare({files:[f]}))d.files=[f];else d.url=sharedLink;
   navigator.share(d).catch(function(){});return}
  var a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download=f.name;document.body.appendChild(a);a.click();a.remove();
  m.textContent=id==="shs"?"Teilen wird hier nicht unterstützt. Das Bild wurde gespeichert.":"Bild gespeichert.";
 });
});

/* ---------- Auto-Licht per Standort + Wetter ---------- */
var WX=$("wx");
const weatherNames=new Map([
 [[0],"☀️ Klar"],[[1,2],"🌤️ Heiter"],[[3],"☁️ Bedeckt"],[[45,48],"🌫️ Nebel"],
 [[51,53,55],"🌦️ Nieselregen"],[[56,57],"Gefrierender Nieselregen"],
 [[61,63,65],"🌧️ Regen"],[[66,67],"Gefrierender Regen"],[[71,73,75],"❄️ Schnee"],
 [[77],"Schneegriesel"],[[80,81,82],"🌧️ Regenschauer"],[[85,86],"❄️ Schneeschauer"],
 [[95,96,99],"⛈️ Gewitter"]
].flatMap(([codes,name])=>codes.map(code=>[code,name])));
let weatherGeneration=0, weatherController=null;
function cancelWeather(){
 weatherGeneration++;
 if(weatherController)weatherController.abort();
 weatherController=null;
}
function setLight(light,text){
 const next = {...st, licht:light};
 matchSlot(next);
 st=next;
 autoLight=true;
 saveSelection();
 WX.textContent=text+" Automatisch gewählt: "+LN[light]+".";
 render();
}
function byClock(){var h=new Date().getHours();return h<6||h>=21?"nacht":(h<8||h>=19)?"daemm":"tag"}
function weatherReading(data){
 const current=data?.current;
 const daily=data?.daily;
 if(!Number.isFinite(current?.temperature_2m)||!Number.isInteger(current.weather_code)||
    !Number.isFinite(current.cloud_cover)||current.cloud_cover<0||current.cloud_cover>100||
    !Array.isArray(daily?.sunrise)||!Array.isArray(daily.sunset))
  throw new Error("Unvollständige Wetterdaten");
 const dates=[current.time,daily.sunrise[0],daily.sunset[0]];
 if(!dates.every(value=>typeof value==="string"&&Number.isFinite(Date.parse(value))))
  throw new Error("Ungültige Wetterzeiten");
 const [now,rise,set]=dates.map(Date.parse);
 if(rise>=set)throw new Error("Ungültige Sonnenzeiten");
 const twilight=45*60*1000;
 let light="tag";
 if(now<rise-twilight||now>set+twilight)light="nacht";
 else if(now<rise+twilight||now>set-twilight)light="daemm";
 else if(current.cloud_cover>70||(weatherNames.has(current.weather_code)&&current.weather_code>=45))light="wolke";
 const name=weatherNames.get(current.weather_code)||"Wettercode unbekannt";
 return {light,text:name+" · "+Math.round(current.temperature_2m)+" °C · "+current.cloud_cover+" % Wolken."};
}
function detect(){
 cancelWeather();
 const generation=weatherGeneration;
 WX.textContent="Standort wird geprüft …";
 function fallback(why){
  if(generation===weatherGeneration)setLight(byClock(),why+" Schätzung nach Uhrzeit.");
 }
 if(!navigator.geolocation){fallback("Kein Standort verfügbar.");return}
 navigator.geolocation.getCurrentPosition(async position=>{
  if(generation!==weatherGeneration)return;
  const controller=new AbortController();
  weatherController=controller;
  const timer=setTimeout(()=>controller.abort(),8000);
  try{
   const params=new URLSearchParams({latitude:position.coords.latitude.toFixed(3),
    longitude:position.coords.longitude.toFixed(3),current:"temperature_2m,weather_code,cloud_cover",
    daily:"sunrise,sunset",timezone:"auto",forecast_days:"1"});
   const response=await fetch("https://api.open-meteo.com/v1/forecast?"+params,{signal:controller.signal});
   if(!response.ok)throw new Error("Wetterdienst nicht erreichbar");
   const reading=weatherReading(await response.json());
   if(generation===weatherGeneration)setLight(reading.light,reading.text);
  }catch(error){
   fallback(controller.signal.aborted?"Wetterabfrage abgelaufen.":"Wetterdaten nicht verfügbar.");
  }finally{
   clearTimeout(timer);
   if(weatherController===controller)weatherController=null;
  }
 },error=>fallback(error.code===1?"Standort nicht freigegeben.":"Standort nicht verfügbar."),
 {timeout:8000,maximumAge:600000});
}
$("wxb").addEventListener("click",detect);

function rememberSlot() {
  const current = slotView.current();
  const entry = {...history.state};
  if (current) entry.slotView = {id: current.id, selection: current.plan.selection};
  else delete entry.slotView;
  if (viewingLink && $('t2').classList.contains('on')) {
    if (current) {
      const url = new URL(shareUrl(current.plan.selection, current.id));
      entry.hash = url.hash;
      history.replaceState(entry, '', url);
      return;
    }
    const url = new URL(location.href);
    url.hash = '';
    entry.hash = '';
    viewingLink = false;
    history.replaceState(entry, '', url);
    return;
  }
  history.replaceState(entry, '');
}

slotView = SlotUI.mount({
  store: S, lensState: () => personalOptics, rememberOptics, getBag: () => bag,
  openBag, changed: rememberSlot, share: openShare,
  inspect(id, plan) {
    useInCompass(id, plan);
    showTab('t1');
    $('main').focus();
  }
});

$('compass-abgleich').addEventListener('click', () => {
  if (!compassSlot) return;
  slotView.open(compassSlot.id, st);
  showTab('t2');
  rememberSlot();
  $('slot-title').focus();
});

function openLinkedSelection() {
  if (!readHash()) return false;
  cancelWeather();
  if (!MD.hidden) closeMd();
  const slotId = new URLSearchParams(location.hash.slice(1)).get('slot');
  const bound = slotView.open(slotId, st);
  compassSlot = bound ? slotView.current() : null;
  if (bound) st = {...compassSlot.plan.selection};
  else slotView.picker();
  render();
  WX.textContent = 'Geteilte Einstellung geladen: ' + MN[st.motiv] + ' · ' + LN[st.licht] + '.';
  const entry = history.state;
  const last = entry?.hash === location.hash ? entry.tab : null;
  const linkedTab = last === 't6' ? 't2' : tabs.some(tab => tab.dataset.t === last) ? last : bound ? 't2' : 't1';
  showTab(linkedTab);
  return true;
}
if (!openLinkedSelection()) {
  if (storedState?.slot && slotView.open(storedState.slot, st)) {
    const restored = slotView.current();
    if (sameSelection(st, restored.plan.selection)) compassSlot = restored;
  }
  const detail = history.state?.slotView;
  if (!detail || !slotView.open(detail.id, detail.selection)) slotView.picker();
  render();
  if (!autoLight) WX.textContent = 'Gespeicherte Lichtwahl: ' + LN[st.licht] + '.';
  const last = S.get('tab');
  showTab(tabs.some(tab => tab.dataset.t === last) ? last : 't2');
}
window.addEventListener('hashchange', () => {
  viewingLink = false;
  openLinkedSelection();
});
})();
