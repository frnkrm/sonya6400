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
const tabs = Array.from(document.querySelectorAll('#nav [role="tab"]'));
const directTab = hash => tabs.find(link => link.hash === hash)?.dataset.t;
const plainClick = event => !event.defaultPrevented && !event.button && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
let viewingLink = false;
let slotView;
let compassSlot = null;

let restoring = false;
let tipSource = null;
const activeTab = () => document.querySelector('.tab.on')?.id;
const tabExists = id => tabs.some(button => button.dataset.t === id);

function showTab(id) {
  if (!tabExists(id)) id = 't2';
  for (const section of document.querySelectorAll('.tab')) section.classList.toggle('on', section.id === id);
  for (const button of tabs) {
    const active = button.dataset.t === id;
    button.classList.toggle('on', active);
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  }
  window.scrollTo(0, 0);
  S.set('tab', id);
  if (id === 't3') TipsUI.renderSetup(personalOptics);
}

function descriptor(item) {
  if (!item) return null;
  const {plan, id} = item;
  return {id, schema: plan.archived ? 1 : 2, intent: plan.intent, selection: plan.selection};
}

function storeHistory(method = 'replaceState', url = location.href) {
  if (restoring) return;
  const hash = new URL(url, location.href).hash;
  history[method]({tab:activeTab(), hash, slotView:descriptor(slotView.current()),
    compassView:{slot:descriptor(compassSlot), selection:st, autoLight, linked:viewingLink}, tipSource}, '', url);
}

function visitTab(id, {picker = false, focus = true, slug = ''} = {}) {
  const previous = activeTab();
  if (previous !== 't4') tipSource = previous;
  const previousHash = location.hash;
  const cameFromLink = viewingLink;
  let hash = tabs.find(tab => tab.dataset.t === id).hash;
  if (id === 't4') hash = '#tipps' + (slug ? '/' + slug : '');
  if (id === 't1' && previous === 't2') {
    const current = slotView.current();
    if (current) useInCompass(current.id, current.plan);
  }
  if (picker) slotView.picker();
  if (id !== 't4') {
    tipSource = null;
    viewingLink = cameFromLink && !picker;
    const item = id === 't2' ? slotView.current() : compassSlot;
    if (viewingLink && ['t1','t2'].includes(id)) {
      hash = new URL(shareUrl(item?.plan.selection || st, item?.id, item?.plan)).hash;
    }
  }
  showTab(id);
  const title = id === 't4' ? showTips(slug) : $('main');
  const url = new URL(location.href);
  url.hash = hash;
  storeHistory(previous === id && previousHash === hash ? 'replaceState' : 'pushState', url);
  if (focus) title?.focus();
}
function activateTab(link) {
  visitTab(link.dataset.t, {picker:link.dataset.t === 't2', focus:false});
  link.focus();
}
for (const [i, link] of tabs.entries()) {
  link.addEventListener('click', event => {
    if (!plainClick(event)) return;
    event.preventDefault();
    activateTab(link);
  });
  link.addEventListener('keydown', event => {
    const next = {ArrowRight:(i + 1) % tabs.length, ArrowLeft:(i + tabs.length - 1) % tabs.length,
      Home:0, End:tabs.length - 1, ' ':i}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    activateTab(tabs[next]);
  });
}

/* ---------- Kompass-Daten ---------- */
var LENS = LegacyCompass.profiles;
var OPT={
 lens:[],
 motiv:[["portrait","Porträt"],["gruppe","Gruppe"],["street","Straße"],["city","Stadt & Architektur"],["landscape","Landschaft"]],
 licht:[["tag","Sonne"],["wolke","Bewölkt"],["daemm","Dämmerung / Raumlicht"],["nacht","Nacht"]],
 bew:[["steh","Steht still"],["geh","Geht"],["act","Schnell"]],
 look:[["bokeh","Weicher Hintergrund"],["sweet","Mehr Schärfentiefe"]]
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
 if (slotView && !restoring) {
   const url = viewingLink && activeTab() === 't1' ? shareUrl(st, compassSlot?.id, compassSlot?.plan) : location.href;
   storeHistory('replaceState',url);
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
const initialSelection = {...st};
function rememberOptics({lens, mm}) {
 if (!bag.includes(lens)) return;
 personalOptics = {lens, mm};
 S.set('optics', JSON.stringify(personalOptics));
}

function sameSelection(left, right) {
 return Object.keys(left).length === Object.keys(right).length && Object.keys(left).every(key => left[key] === right[key]);
}
function matchSlot(next) {
 if (!compassSlot) return;
 const id = compassSlot.id;
 const current = compassSlot.plan;
 const input = {...current.selection, ...next};
 if (next.lens !== current.selection.lens || next.mm !== current.selection.mm) delete input.displayOpen;
 const candidate = slotView.resolve(id, input, current.archived);
 if (candidate && sameSelection(normalizeState(next), normalizeState(candidate.selection))) compassSlot = {id, plan:candidate};
 else {
   compassSlot = null;
   toast('Freie Einstellungen aktiviert.');
 }
}

function changeSelection(patch){
 const input={...st,...patch};
 if(patch.lens&&patch.lens!==st.lens&&!Object.hasOwn(patch,"mm"))delete input.mm;
 const next = normalizeState(input);
 if (sameSelection(next, normalizeState(st)) && !Object.hasOwn(patch, 'licht')) return;
 matchSlot(next);
 st = compassSlot ? {...compassSlot.plan.selection} : next;
 if(Object.hasOwn(patch,"licht")){
  cancelWeather();
  autoLight=false;
  WX.textContent="Licht manuell gewählt: "+LN[st.licht]+".";
 }
 saveSelection();
 render();
}
function calc(selection){
 return CameraGuide.recommend(selection);
}
function render() {
 // Geteilte Objektive gehören zur aktuellen Aufnahme. Nur der Bag-Dialog ändert die persönliche Liste.
 const visibleLenses = bag.includes(st.lens) ? bag : [...bag, st.lens];
 OPT.lens = visibleLenses.map(id => [id, LENS[id].n.replace(/(\d)\.(\d)/g, "$1,$2")]);
 for (const [key, options] of Object.entries(OPT)) {
   const select = $("compass-" + key);
   const signature = JSON.stringify(options);
   if (select.dataset.options !== signature) {
     select.replaceChildren(...options.map(([id, name]) => new Option(name, id)));
     select.dataset.options = signature;
   }
   select.value = st[key];
   UIControls.syncChoice(select, $("label-" + key));
 }
 var o=compassSlot?.plan.recommendation || calc(st),L=LENS[st.lens];
 $("compass-title").textContent = compassSlot ? "Slot " + compassSlot.id + " im Kompass" : "Freie Einstellungen";
 $("compass-abgleich").hidden = !compassSlot;
 if (compassSlot) {
   $("compass-abgleich").textContent = compassSlot.plan.confirmed ? "Zur Slotansicht" : "Zum Profilabgleich";
   $("compass-abgleich").href = shareUrl(compassSlot.plan.selection, compassSlot.id, compassSlot.plan);
 }
 const node = (tag, text, cls) => {
   const result = document.createElement(tag);
   if (text !== undefined) result.textContent = UIControls.displayValue(text);
   if (cls) result.className = cls;
   return result;
 };
 $("subject-style").hidden = st.motiv === "landscape" || Boolean(st.technique);
 $("shooting-warnings").replaceChildren(...o.w.map(text => node("div", "⚠ " + text, "warn")));
 const head = node("div", undefined, "hh");
 head.append(node("span", o.slot, "pill"), node("span", L.n, "mu"));
 const viewfinder = node("div", undefined, "evf");
 const info = node("div", undefined, "bd");
 info.append(...[o.focus, o.field, o.formatLabel, o.drive].map(value => node("i", value)));
 const exposure = node("div", undefined, "ex");
 const time = o.shutter.kind === "minAutoStandard" ? "Standard" : o.t;
 for (const value of [o.mode, time, "f/" + o.f, o.iso, o.evn !== null ? o.ev : ""]) {
   if (value) exposure.append(node("span", value));
 }
 const timing = o.shutter.kind === "fixed" ? "Feste Belichtungszeit" :
   o.shutter.kind === "metered" ? "Die Kamera misst die Belichtungszeit." :
   "ISO AUTO Min. VS · Die Kamera misst die Belichtungszeit. Am ISO-Limit kann sie länger werden.";
 viewfinder.append(info, exposure, node("div", timing, "mu"));
 $("readout").replaceChildren(head, viewfinder);
 const list = node("dl", undefined, "settings-list");
 const rows = [...exposureRows(o), ["Brennweite", o.fl], ["Zeit einstellen", o.how]];
 const states = {ready:"Nach dem Abruf bereit", setup:"Einmal einrichten", change:"Diesen Wert ändern", check:"Am Display prüfen"};
 for (const [label, value] of rows) {
   const description = node("dd", value);
   const target = compassSlot?.plan.targetSettings.find(row => row.label === label);
   const status = states[target?.status] || (label === "Zeit einstellen" ? "Bedienhinweis" :
     label === "Belichtungszeit" && o.mode === "A" ? "Kameramessung" : "Startwert");
   description.append(node("small", status, "setting-status"));
   list.append(node("dt", label), description);
 }
 $("shooting-settings").replaceChildren(list);
 if(st.motiv!=="landscape"){
  for(const text of o.tip){
   const note=document.createElement("p");
   note.textContent=text;
   $("shooting-settings").append(note);
  }
 }
 const timeLabel = o.shutter.kind === "fixed" ? "Feste Zeit " :
   o.shutter.kind === "metered" ? "Belichtungszeit nach Kameramessung. " : "ISO AUTO Min. VS ";
 $("sr").textContent = o.slot + ", Modus " + o.mode + ", Blende f/" + UIControls.displayValue(o.f) + ", " + timeLabel +
   (o.shutter.kind === "metered" ? "" : time + ", ") + "ISO " + o.iso + ".";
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
 TransferUI.render($("transfer"), o.profile, Boolean(compassSlot), o.transferNote || "");

}
function useInCompass(id, plan) {
  cancelWeather();
  autoLight = false;
  st = {...plan.selection};
  compassSlot = {id, plan};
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
      if(worker.state==="installed") toast("Eine neue Version ist bereit. Lade die Seite bei Gelegenheit neu.");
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
function makeNode(tag, text, attrs = {}) {
 const item = document.createElement(tag);
 if (text !== null && text !== undefined) item.textContent = text;
 for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
 return item;
}

function openMd(title, ...content) {
 opener = document.activeElement;
 $("mdt").textContent = title;
 $("mdb").replaceChildren(...content);
 MD.hidden = false;
 setInert(true);
 MD.querySelector(".sh").focus();
}
function closeMd() {
 MD.hidden = true;
 setInert(false);
 if (opener?.isConnected) opener.focus();
 opener = null;
}
MD.addEventListener("keydown", event => {
 if (event.key === "Escape") { closeMd(); return; }
 if (event.key !== "Tab") return;
 const controls = Array.from(MD.querySelectorAll("button, input, select, textarea, a[href]"))
   .filter(el => !el.disabled && el.getClientRects().length);
 if (!controls.length) return;
 const first = controls[0];
 const last = controls[controls.length - 1];
 if (event.shiftKey && [first, MD.querySelector(".sh")].includes(document.activeElement)) {
   event.preventDefault(); last.focus();
 } else if (!event.shiftKey && document.activeElement === last) {
   event.preventDefault(); first.focus();
 }
});
$("mdx").addEventListener("click", closeMd);
MD.addEventListener("click", event => { if (event.target === MD) closeMd(); });

function openBag() {
 const savedBag = savedJSON("bag");
 const customized = Array.isArray(savedBag) && savedBag.some(id => allowed("lens",id));
 const hint = makeNode("p", (customized ? "" : "Drei Beispiele sind vorausgewählt. ") +
   "Wähle deine Objektive. Für mehrere Einträge hältst du am Computer Strg oder ⌘ gedrückt.", {id:"bag-help"});
 const label = makeNode("label", "Objektive für deinen Kompass", {for:"bag-lenses"});
 const select = makeNode("select", null, {id:"bag-lenses", multiple:"", size:"9", "aria-describedby":"bag-help bag-note"});
 for (const [id,lens] of Object.entries(LENS)) {
   const option = new Option(lens.n.replace(/(\d)\.(\d)/g, "$1,$2"), id);
   option.selected = bag.includes(id);
   select.add(option);
 }
 const save = makeNode("button", "Objektivauswahl speichern", {type:"button", id:"bag-save", class:"slot-primary-button"});
 const note = makeNode("p", "", {id:"bag-note", role:"status", "aria-live":"polite"});
 const selected = () => Array.from(select.selectedOptions, option => option.value);
 function validateBag() {
   const next = selected();
   const same = next.length === bag.length && next.every(id => bag.includes(id));
   save.disabled = !next.length || (customized && same);
   select.setAttribute("aria-invalid", String(!next.length));
   note.textContent = !next.length ? "Wähle mindestens ein Objektiv." : customized && same ?
     "Deine gespeicherte Auswahl ist aktuell." : next.length + (next.length === 1 ? " Objektiv ausgewählt." : " Objektive ausgewählt.");
 }
 select.addEventListener("change", validateBag);
 save.addEventListener("click", () => {
   const next = selected();
   if (!next.length || save.disabled) return;
   const previous = bag;
   bag = next;
   S.set("bag", JSON.stringify(bag));
   if (!bag.includes(personalOptics.lens)) {
     const replacement = normalizeState({...st, lens:bag[0], mm:undefined});
     rememberOptics(replacement);
   }
   if (previous.includes(st.lens) && !bag.includes(st.lens)) changeSelection({lens:bag[0]});
   else render();
   const slotLens = slotView.current()?.plan.selection.lens;
   slotView.refreshBag(previous.includes(slotLens) && !bag.includes(slotLens) ? slotLens : null);
   closeMd();
   const openedFromSlot = activeTab() === 't2';
   const feedback = openedFromSlot ? $("slot-bag-feedback") : $("bag-feedback");
   if (feedback) feedback.textContent = "Deine Objektivauswahl ist übernommen.";
 });
 openMd("Welche Objektive nutzt du?", label, hint, select, save, note);
 validateBag();
}
$("bagb").addEventListener("click", openBag);

/* ---------- Teilen ---------- */
var MN={portrait:"Porträt",gruppe:"Gruppe",street:"Street",city:"City Lights",landscape:"Landschaft"},LN={tag:"Tag / Sonne",wolke:"Bewölkt",daemm:"Dämmerung / Raumlicht",nacht:"Nacht"},BN={steh:"Stehend",geh:"Gehend",act:"Action"},KN={bokeh:"Max Bokeh",sweet:"Mehr Schärfentiefe"};
function shareUrl(selection, slotId, plan){
 const params=new URLSearchParams();
 params.set("s",coreKeys.map(key=>selection[key]).join("."));
 for(const [key,value] of Object.entries(selection)){
  if(!coreKeys.includes(key)&&value!=null)params.set(key,String(value));
 }
 if (slotId && plan) {
   params.set("slot", slotId);
   if (!plan.archived) {
     params.set("schema", "2");
     params.set("intent", plan.intent);
   }
 }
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
 return {params, input};
}
function exposureRows(o) {
 const result = [["Modus", o.mode], ["Blende", "f/" + o.f]];
 if (o.shutter.kind === 'fixed') result.push(["Belichtungszeit (fest)", o.t]);
 else {
   result.push(["Belichtungszeit", "Nach Kameramessung"]);
   if (o.shutter.kind === 'minAuto' || o.shutter.kind === 'minAutoStandard') {
     result.push(["ISO AUTO Min. VS", o.shutter.kind === 'minAutoStandard' ? "Standard" : o.t]);
   }
 }
 result.push(["ISO", o.iso], ["Belichtungskorrektur", o.ev], ["Messmodus", o.metering || o.meter || "Multi"],
   ["Fokusmodus", o.focus], ["Fokusfeld", o.field], ["Bildfolge", o.drive],
   ["Weißabgleich", o.wb], ["Dateiformat", o.formatLabel]);
 return result;
}

function drawCard(canvas, {selection, recommendation:r, plan}) {
 const width = 1080;
 const margin = 64;
 const x = canvas.getContext("2d");
 const lines = [];
 let y = 55;
 function block(text, {size=32, weight=500, color="#f4f4f2", left=margin, right=width-margin} = {}) {
   x.font = weight + " " + size + "px system-ui, sans-serif";
   const font = x.font;
   let line = "";
   for (const word of UIControls.displayValue(text).split(/\s+/)) {
     const next = line ? line + " " + word : word;
     if (line && x.measureText(next).width > right - left) {
       lines.push({text:line, left, y, font, color});
       y += Math.ceil(size * 1.32);
       line = word;
     } else line = next;
   }
   if (line) {
     lines.push({text:line, left, y, font, color});
     y += Math.ceil(size * 1.32);
   }
 }
 const translated = key => CameraGuide.options[key].find(([id]) => id === selection[key])?.[1];
 block("Sony α6400  /  Spickzettel", {size:32, color:"#ffa972", weight:700});
 y += 20;
 block(plan ? plan.slot.name : MN[selection.motiv] + " · " + LN[selection.licht], {size:65, weight:750});
 if (plan) {
   const variant = plan.slot.options.flatMap(option => option.choices
     .filter(([id]) => id === selection[option.key] && id !== "base").map(([,name]) => name));
   block([plan.archived ? "Frühere Belegung" : "Aufnahmeprofil", "MR " + plan.slot.id, ...variant].join(" · "));
 } else if (selection.motiv === "landscape") {
   const labels = [translated("scene"), r.tripod ? "Stativ" : "Aus der Hand"];
   if (selection.scene !== "stars") labels.push(translated("wind"), translated("depth"));
   if (selection.scene === "water") {
     labels.push(translated("water"));
     if (selection.water === "soft" && selection.wind !== "calm") labels.push("Vorrang: " + translated("priority"));
   }
   block(labels.join(" · "));
 } else block(selection.technique ? r.slot : [BN[selection.bew], KN[selection.look]].join(" · "));
 block(LENS[selection.lens].n, {size:30, color:"#bbc3be"});
 y += 36;
 let rows = exposureRows(r);
 if (plan) {
   rows = plan.targetSettings.map(row => [row.label, row.value]);
   if (r.mode === "A") rows.push(["Belichtungszeit", "Nach Kameramessung"]);
   if (!rows.some(([key]) => key === "Messmodus")) rows.push(["Messmodus", r.metering || r.meter || "Multi"]);
 }
 rows.push(["Brennweite", selection.mm + " mm"]);
 const rules = [];
 for (const [label, value] of rows) {
   block(label, {size:48, color:"#b8c5bd"});
   block(value, {size:54, weight:650});
   y += 8;
   rules.push(y);
   y += 12;
 }

 canvas.width = width;
 canvas.height = y + margin;
 x.fillStyle = "#141a17";
 x.fillRect(0, 0, width, canvas.height);
 x.fillStyle = "#354039";
 for (const pos of rules) x.fillRect(margin, pos, width - 2*margin, 2);
 x.textBaseline = "top";
 for (const line of lines) {
   x.font = line.font;
   x.fillStyle = line.color;
   x.fillText(line.text, line.left, line.y);
 }
}
let shareContext;
function openShare(slotId, plan){
 shareContext = {slotId, plan, selection: plan?.selection || st, recommendation: plan?.recommendation || calc(st)};
 const canvas = makeNode("canvas", "", {id:"cv", class:"cv", role:"img", "aria-label":"Vorschau der PNG-Karte mit den gewählten Aufnahmewerten"});
 const link = makeNode("button", "Link kopieren", {id:"shl", type:"button", class:"slot-primary-button"});
 const image = makeNode("button", "PNG-Karte speichern", {id:"shd", type:"button", class:"chip"});
 const share = makeNode("button", "System-Teilen öffnen", {id:"shs", type:"button", class:"chip"});
 share.hidden = typeof navigator.share !== "function";
 const note = makeNode("p", "", {id:"shm", role:"status", "aria-live":"polite"});
 const fallbackLabel = makeNode("label", "Link zum Kopieren", {for:"share-link-fallback",id:"share-link-label"});
 const fallback = makeNode("input", null, {id:"share-link-fallback",type:"text",readonly:"", "aria-describedby":"shm"});
 fallbackLabel.hidden = fallback.hidden = true;
 const preview = makeNode("details");
 preview.append(makeNode("summary", "PNG-Karte ansehen"), canvas);
 openMd("Wie möchtest du die Einstellung teilen?", link, image, share, note, fallbackLabel, fallback, preview);
 drawCard($("cv"),shareContext);
}
function cardBlob(cb){drawCard($("cv"),shareContext);$("cv").toBlob(cb,"image/png")}
$("shb").addEventListener("click",()=>openShare(compassSlot?.id,compassSlot?.plan));
$("mdb").addEventListener("click",function(e){
 const button=e.target.closest("button");
 if(!button||!["shs","shd","shl"].includes(button.id))return;
 const id=button.id;
 const st=shareContext.selection;
 const sharedLink=shareUrl(st,shareContext.slotId,shareContext.plan);
 var m=$("shm");
 if (id === "shl") {
   const fallback = () => {
     const field = $("share-link-fallback");
     if (!field) return;
     $("share-link-label").hidden = field.hidden = false;
     field.value = sharedLink;
     m.textContent = "Du kannst den Link hier markieren und selbst kopieren.";
     field.focus(); field.select();
   };
   try {
     navigator.clipboard.writeText(sharedLink).then(() => {
       if (m.isConnected) {
         $("share-link-fallback").hidden = $("share-link-label").hidden = true;
         m.textContent = "Link kopiert.";
       }
     }, fallback);
   } catch { fallback(); }
   return;
 }
 const plan = shareContext.plan;
 const title = "Sony α6400 · " + (plan?.slot.name || MN[st.motiv]);
 function handoff(file) {
   const data = {title, url:sharedLink};
   if (file && navigator.canShare?.({files:[file]})) data.files = [file];
   navigator.share(data).then(() => { m.textContent = "An die gewählte App übergeben."; },
     error => { m.textContent = error.name === "AbortError" ? "Du hast das Teilen abgebrochen." :
       "Dein Gerät hat das Teilen abgelehnt. Wähle „Link kopieren“ oder „PNG-Karte speichern“."; });
 }
 if (id === "shs" && !navigator.canShare?.({files:[new File([], "karte.png", {type:"image/png"})]})) {
   handoff();
   return;
 }
 cardBlob(function(bl){
  if (!bl) { m.textContent = "Die PNG-Karte fehlt. Versuch es erneut."; return; }
  const slug = plan ? (plan.archived ? "archiv-" : "") + "mr-" + plan.slot.id.toLowerCase() + "-" + plan.slot.name :
    MN[st.motiv] + "-" + LN[st.licht];
  const filename = slug.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue")
    .replace(/ß/g,"ss").replace(/[^a-z0-9]+/g,"-").replace(/-$/,"");
  const f = new File([bl], "sonya6400-" + filename + ".png", {type:"image/png"});
  if (id === "shs") {
    handoff(f);
    return;
  }
  const a = document.createElement("a");
  const downloadUrl = URL.createObjectURL(bl);
  a.href = downloadUrl;
  a.download = f.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  m.textContent="Der PNG-Download wurde angefordert.";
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
 st=compassSlot ? {...compassSlot.plan.selection} : next;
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
 WX.textContent="Lädt … Dein Standort wird für die Lichtschätzung geprüft.";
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
  if (restoring || !slotView || activeTab() !== 't2') return;
  const item = slotView.current();
  const url = new URL(location.href);
  if (viewingLink) {
    url.hash = item ? new URL(shareUrl(item.plan.selection, item.id, item.plan)).hash : '';
    if (!item) viewingLink = false;
  }
  const last = history.state?.slotView;
  const firstOpen = item && (!last || last.id !== item.id || last.schema !== (item.plan.archived ? 1 : 2));
  storeHistory(firstOpen ? 'pushState' : 'replaceState', url);
}

slotView = SlotUI.mount({
  store: S, lensState: () => personalOptics, rememberOptics, getBag: () => bag,
  openBag, changed: rememberSlot, share: openShare, linkFor:(id, plan) => shareUrl(plan.selection, id, plan),
  inspect() { visitTab('t1'); }
});

function knownSlot(id, schema, intent) {
  if (schema === 2) return SlotGuide.slots.some(slot => slot.id === id && slot.intent === intent);
  return schema === 1 && SlotGuide.archiveSlots.some(slot => slot.id === id);
}

function restoreSlot(item) {
  if (!item) return false;
  const schema = item.schema ?? 1;
  if (!knownSlot(item.id, schema, item.intent)) return false;
  return schema === 2 ? slotView.open(item.id, item.selection) : slotView.openArchive(item.id, item.selection);
}

function restoreCompass(item) {
  compassSlot = null;
  if (!item || !item.selection) return;
  st = normalizeState(item.selection);
  const slot = item.slot;
  if (slot && knownSlot(slot.id, slot.schema ?? 1, slot.intent)) {
    const plan = slotView.resolve(slot.id, slot.selection, slot.schema !== 2);
    if (plan) {
      compassSlot = {id:slot.id, plan};
      st = {...plan.selection};
    }
  }
  viewingLink = item.linked === true;
  if (typeof item.autoLight === "boolean") autoLight = item.autoLight;
}

$('compass-abgleich').addEventListener('click', event => {
  if (!compassSlot || !plainClick(event)) return;
  event.preventDefault();
  restoreSlot(descriptor(compassSlot));
  visitTab('t2', {focus:false});
  $('slot-title').focus();
});

function showTips(slug) {
  const item = tipSource === 't2' ? slotView.current() : tipSource === 't1' ? compassSlot : null;
  const selection = item?.plan.selection || st;
  const result = item?.plan.recommendation || (tipSource === 't1' ? calc(st) : null);
  const context = result ? {mode:result.mode, isoKind:result.isoTarget.kind,
    slotId:item?.id, archived:item?.plan.archived, lens:selection.lens, mm:selection.mm, shutter:result.shutter} : {};
  const heading = TipsUI.render(slug, context);
  if (item) $('tips-back-slot').href = shareUrl(item.plan.selection, item.id, item.plan);
  return heading;
}

$('tips-back-slot').addEventListener('click', event => {
  if (!plainClick(event)) return;
  event.preventDefault();
  if (tipSource === 't1' && compassSlot) restoreSlot(descriptor(compassSlot));
  visitTab('t2', {focus:false});
  $('slot-title').focus();
});

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#tipps"]');
  if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  visitTab('t4', {slug:link.hash.slice('#tipps/'.length)});
});

function restorePage() {
  const entry = history.state;
  const hasEntry = entry?.hash === location.hash;
  const last = hasEntry ? entry.tab : S.get('tab');
  const tipRoute = /^#tipps(?:\/([^/]*))?$/.exec(location.hash);
  let tab = directTab(location.hash) || (tabExists(last) ? last : 't2');
  let slug = '';
  restoring = true;
  try {
    viewingLink = false;
    compassSlot = null;
    tipSource = hasEntry ? entry.tipSource : null;
    cancelWeather();
    if (!MD.hidden) closeMd();
    const link = readHash();
    if (link) {
      const {params, input} = link;
      const schema = params.has('schema') ? Number(params.get('schema')) : 1;
      const slotId = params.get('slot');
      const recipe = {id:slotId, schema, intent:params.get('intent'), selection:{...input, ...st}};
      const bound = restoreSlot(recipe) && coreKeys.every(key => slotView.current().plan.selection[key] === st[key]) &&
        (schema !== 2 || !params.has('variant') || slotView.current().plan.selection.variant === params.get('variant'));
      if (bound) {
        compassSlot = slotView.current();
        st = {...compassSlot.plan.selection};
      } else slotView.picker();
      tab = hasEntry && tabExists(entry.tab) ? entry.tab : bound ? 't2' : 't1';
      WX.textContent = slotId && !bound ? 'Geteiltes Motiv im freien Kompass. Die angegebene Slotbelegung ist für dieses Ziel unklar.' :
        'Geteilte Einstellung geladen: ' + MN[st.motiv] + ' · ' + LN[st.licht] + '.';
    } else {
      const legacy = storedState?.slot ? {id:storedState.slot, schema:storedState.slotSchema ?? 1,
        intent:storedState.intent, selection:storedState} : null;
      restoreCompass(hasEntry && entry.compassView ? entry.compassView : {slot:legacy, selection:initialSelection});
      if (!restoreSlot(hasEntry ? entry.slotView : null)) slotView.picker();
      if (tipRoute || (!location.hash && last === 't5')) {
        tab = 't4';
        slug = tipRoute?.[1] || (last === 't5' ? 'lightroom' : '');
        if (!tipRoute) history.replaceState(entry, '', '#tipps/' + slug);
      }
      if (!autoLight) WX.textContent = 'Gespeicherte Lichtwahl: ' + LN[st.licht] + '.';
    }
    render();
    showTab(tab);
    if (tab === 't4') showTips(slug);
  } finally { restoring = false; }
  storeHistory();
}

for (const key of Object.keys(OPT)) {
  $("compass-" + key).addEventListener("change", event => changeSelection({[key]:event.target.value}));
}
restorePage();
window.addEventListener('popstate', () => {
  if (location.hash !== '#main') restorePage();
});
})();
