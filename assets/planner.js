
(function(){
"use strict";
const MODELS = [{id:"pro",name:"Node Pro",network:"Ethernet",ports:8,capacity:[6400,2048,2000],planned:false},{id:"mini",name:"Node Mini",network:"WLAN",ports:2,capacity:[2000,1024,500],planned:true},{id:"pixel",name:"Pixel Hybrid / Hybrid EXT",ports:4,planned:false,userAssumption:true}];
const EN=typeof document!=="undefined"&&document.documentElement.lang==="en";
const t=(de,en)=>EN?en:de;
const networkLabel=n=>n==="WLAN"?t("WLAN","Wi-Fi"):n;
const PROFILES = [{label:t("Dauerlicht / ruhige Szenen","Static / calm scenes"),fps:""},{label:t("Lokale Effekte","Local effects"),fps:t("25–35 fps (Ziel)","25–35 fps (target)")},{label:t("Musikshow / Streaming","Music show / streaming"),fps:t("30–40 fps (Ziel)","30–40 fps (target)")}];
const MAX_ZONES=12,MAX_PIXELS=100000;
const fmt=n=>n.toLocaleString(EN?"en-IE":"de-DE");
function calculate(zones,reserve,includeMini,hybrid={}){
 if(!Array.isArray(zones)||zones.length<1||zones.length>MAX_ZONES)throw new Error(t("Bitte zwischen 1 und 12 Zonen eingeben.","Enter between 1 and 12 zones."));
 if(!Number.isInteger(reserve)||reserve<0||reserve>40)throw new Error(t("Ungültige Planungsreserve.","Invalid planning reserve."));
 const results=[],totals=Object.fromEntries(MODELS.map(m=>[m.id,0]));
 for(const z of zones){
  const pixels=Number(z.pixels),mode=Number(z.mode),network=z.network==="auto"?"Ethernet":z.network;
  if(!Number.isInteger(pixels)||pixels<1||pixels>MAX_PIXELS)throw new Error(t("Je Zone sind 1 bis 100.000 ganze RGB-Pixel zulässig.","Each zone requires 1 to 100,000 whole RGB pixels."));
  if(![0,1,2].includes(mode)||!["Ethernet","WLAN"].includes(network)||!["auto","Ethernet","WLAN"].includes(z.network))throw new Error(t("Ungültige Betriebsart oder Netzwerkoption.","Invalid operating profile or network option."));
  const custom=hybrid[network]?.[mode];
  if(custom!==undefined&&custom!==null&&(!Number.isInteger(custom)||custom<1||custom>MAX_PIXELS))throw new Error(t("Hybrid-Annahmen müssen ganze RGB-Pixel zwischen 1 und 100.000 sein.","Hybrid assumptions must be whole RGB pixel counts between 1 and 100,000."));
  const candidates=MODELS.filter(m=>!m.userAssumption&&m.network===network&&(!m.planned||includeMini)).map(m=>({...m,usable:Math.floor(m.capacity[mode]*(100-reserve)/100)}));
  if(custom!=null)candidates.push({...MODELS.find(m=>m.id==="pixel"),network,usable:Math.floor(custom*(100-reserve)/100)});
  const valid=candidates.filter(m=>m.usable>0).sort((a,b)=>b.usable-a.usable||b.ports-a.ports);
  if(!valid.length)throw new Error(t("Für diese Zone fehlt ein nutzbarer Kapazitätsansatz. Wähle Ethernet, aktiviere Mini für WLAN oder trage eine eigene Hybrid-Annahme für das gewählte Profil ein.","This zone has no usable capacity estimate. Choose Ethernet, enable Mini for Wi-Fi, or enter your own Hybrid assumption for the selected profile."));
  const large=valid[0], small=valid[valid.length-1], n=Math.ceil(pixels/large.usable);
  let largeCount=n,smallCount=0;
  if(large.id!==small.id){
   if(large.usable===small.usable){largeCount=0;smallCount=n;}
   else {largeCount=Math.max(0,Math.min(n,Math.ceil((pixels-n*small.usable)/(large.usable-small.usable))));smallCount=n-largeCount;}
  }
  const allocations=[{model:large,count:largeCount}, ...(small.id!==large.id?[{model:small,count:smallCount}]:[])].filter(a=>a.count>0);
  for(const {model,count} of allocations)totals[model.id]+=count;
  const capacity=allocations.reduce((sum,a)=>sum+a.count*a.model.usable,0);
  if(capacity<pixels)throw new Error(t("Plan konnte nicht berechnet werden.","The plan could not be calculated."));
  results.push({name:(z.name||"").trim()||t("Lichtzone ","Lighting zone ")+(results.length+1),pixels,mode,network,allocations,capacity,n});
 }
 const totalPixels=results.reduce((n,z)=>n+z.pixels,0),totalNodes=Object.values(totals).reduce((n,c)=>n+c,0);
 return {results,totals,totalPixels,totalNodes,masters:1,reserve,usesWlan:results.some(z=>z.network==="WLAN"),usesWlanShow:results.some(z=>z.network==="WLAN"&&z.mode===2),usesMini:totals.mini>0,usesHybrid:totals.pixel>0};
}
function start(){
 const form=document.getElementById("planner-form");if(!form)return;
 const zonesEl=document.getElementById("zones"), results=document.getElementById("planner-result"),template=document.getElementById("zone-template"),add=document.getElementById("add-zone"),reserve=document.getElementById("reserve"),includeMini=document.getElementById("include-mini"),print=document.getElementById("print-plan"),reset=document.getElementById("reset-plan"),copy=document.getElementById("copy-plan"),copyStatus=document.getElementById("copy-status");
 let id=0,lastPlan=null;
 const $=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;return el};
 function updateZoneControls(){
  const cards=[...zonesEl.querySelectorAll(".zone-card")];
  cards.forEach((card,i)=>{card.querySelector(".zone-number").textContent="ZONE "+String(i+1).padStart(2,"0");const remove=card.querySelector(".zone-remove");remove.disabled=cards.length===1;remove.setAttribute("aria-label",t("Zone "+(i+1)+" entfernen","Remove zone "+(i+1)));});
  add.disabled=cards.length>=MAX_ZONES;
 }
 function addZone(z={name:"",pixels:500,mode:"0",network:"auto"},focus=false){
  if(zonesEl.children.length>=MAX_ZONES)return;
  const frag=template.content.cloneNode(true),card=frag.querySelector(".zone-card"),key=++id;
  for(const field of ["name","pixels","mode","network"]){
   const input=card.querySelector('[data-field="'+field+'"]'),label=card.querySelector('[data-label="'+field+'"]');input.id="zone-"+key+"-"+field;label.htmlFor=input.id;input.value=z[field];
  }
  card.querySelector(".zone-remove").addEventListener("click",()=>{if(zonesEl.children.length<=1)return;card.remove();updateZoneControls();render();add.focus();});
  zonesEl.appendChild(frag);updateZoneControls();if(focus)card.querySelector('[data-field="name"]').focus();
 }
 function readZones(){return [...zonesEl.querySelectorAll(".zone-card")].map(card=>Object.fromEntries(["name","pixels","mode","network"].map(field=>[field,card.querySelector('[data-field="'+field+'"]').value])));}
 function metrics(value,label){const el=$("div","metric");el.append($("strong","",value),$("span","",label));return el;}
 function moduleRow(label,count,url){const el=$("div","module-count"),name=$("a","",label);name.href=url;el.append(name,$("strong","",count+" ×"));return el;}
 function planText(plan){const lines=[t("LightKauz Systemplaner – unverbindliche Konzeptrechnung","LightKauz planner – provisional concept calculation"), t("1 Standort / ","1 site / ")+fmt(plan.totalPixels)+t(" RGB-Pixel / "," RGB pixels / ")+plan.reserve+t(" % rechnerische Reserve","% calculated reserve"),"1 × Master",...MODELS.filter(m=>plan.totals[m.id]).map(m=>plan.totals[m.id]+" × "+m.name),"",t("Zonen:","Zones:")];
  for(const z of plan.results)lines.push(z.name+": "+fmt(z.pixels)+t(" RGB-Pixel; "," RGB pixels; ")+PROFILES[z.mode].label+"; "+networkLabel(z.network)+"; "+z.allocations.map(a=>a.count+" × "+a.model.name+t(" (Ansatz "," (estimate ")+fmt(a.model.usable)+t(" Pixel/Board)"," pixels/board)")).join(", "));
  lines.push(t("Kapazitäten: ungemessene Entwicklungsziele oder eigene Hybrid-Annahmen. Keine Bestellung, keine Freigabe, keine Netz- oder Stromversorgungsplanung.","Capacity: unmeasured design targets or your own Hybrid assumptions. No orders, release, network or electrical planning."));return lines.join("\n");
 }
 function render(){
  results.replaceChildren();copyStatus.textContent="";lastPlan=null;print.disabled=true;copy.disabled=true;
  try{
   const hybrid=Object.fromEntries(["Ethernet","WLAN"].map(net=>[net,[0,1,2].map(m=>{const v=document.getElementById("hybrid-"+net+"-"+m).value;return v===""?null:Number(v);})]));
   const plan=calculate(readZones(),Number(reserve.value),includeMini.checked,hybrid);lastPlan=plan;print.disabled=false;copy.disabled=false;
   const met=$("div","metrics");met.append(metrics(fmt(plan.totalPixels),t("RGB-Pixel","RGB pixels")),metrics(fmt(plan.totalNodes),"Nodes"),metrics("1",t("Master (Standort)","Master (site)")));results.append(met);
   results.append($("h3","",t("Modulübersicht","Module overview")));
   const list=$("div","result-modules");list.append(moduleRow("LightKauz Master",1,"produkte/master.html"));
   for(const model of MODELS){if(plan.totals[model.id])list.append(moduleRow("LightKauz "+model.name+(model.planned?t(" (geplant)"," (planned)"):""),plan.totals[model.id],"produkte/"+model.id+".html"));}
   results.append(list,$("h3","",t("Aufteilung je Lichtzone","Allocation by lighting zone")));
   const rows=$("div","result-rows");
   for(const z of plan.results){
    const el=$("article","result-zone");el.append($("h3","",z.name),$("p","",fmt(z.pixels)+t(" RGB-Pixel · "," RGB pixels · ")+PROFILES[z.mode].label+" · "+networkLabel(z.network)));
    const counts=$("p");counts.append($("strong","",z.allocations.map(a=>a.count+" × "+a.model.name).join(" + ")));el.append(counts);
    el.append($("p","",z.allocations.map(a=>a.model.name+": "+fmt(a.model.usable)+t(" Pixel/Board"," pixels/board")).join(" · ")+t(" (nach Reserve)"," (after reserve)")));
    rows.append(el);
   }
   results.append(rows,$("p","small-note",t("Rechnerische Planungsreserve: "+plan.reserve+" %. Jede Zone wird separat geplant; freie Kapazität wird nicht mit anderen Zonen verrechnet.","Calculated reserve: "+plan.reserve+"%. Each zone is planned independently; unused capacity is not shared across zones.")));
   if(plan.usesWlan)results.append($("p","result-warning",t("WLAN: Funkqualität, gleichzeitige Übertragung und tatsächliche Leistung müssen vor Ort geprüft werden.","Wi-Fi: radio quality, simultaneous transmission and actual performance require on-site testing.")));
   if(plan.usesWlanShow)results.append($("p","result-warning",t("Für zusammenhängende, zeitkritische Shows ist kabelgebundenes Ethernet bevorzugt.","Wired Ethernet is preferred for coordinated, timing-critical shows.")));
   if(plan.usesHybrid)results.append($("p","result-warning",t("Pixel Hybrid: ausschließlich eigene Annahmen, keine gemessenen oder projektseitig festgelegten Kapazitätswerte.","Pixel Hybrid: user assumptions only, not measured or project-defined capacity values.")));
   if(plan.usesMini)results.append($("p","result-warning",t("Node Mini ist ein geplantes Modul ohne qualifizierten Hardwareentwurf.","Node Mini is a planned module without qualified hardware design.")));
   results.append($("div","notice",t("Unverbindlicher Konzeptvorschlag. Die errechnete Gesamtkapazität ist keine gemessene Systemleistung. Master, Netzwerk, Ausgänge, LED-Typ und Stromversorgung separat qualifizieren.","Provisional concept suggestion. Calculated total capacity is not measured system performance. Qualify master, network, outputs, LED type and power supply separately.")));
  }catch(err){results.append($("p","plan-error",err.message));}
 }
 function defaults(){zonesEl.replaceChildren();reserve.value="20";includeMini.checked=false;document.querySelectorAll(".hybrid-fields input").forEach(i=>i.value="");addZone({name:t("Fassade","Façade"),pixels:1500,mode:"2",network:"auto"});addZone({name:t("Garten","Garden"),pixels:650,mode:"0",network:"Ethernet"});render();}
 form.addEventListener("submit",e=>{e.preventDefault();render();});
 form.addEventListener("input",render);form.addEventListener("change",render);
 add.addEventListener("click",()=>{addZone(undefined,true);render();});
 reset.addEventListener("click",defaults);print.addEventListener("click",()=>{if(lastPlan)window.print();});
 copy.addEventListener("click",async()=>{if(!lastPlan)return;const text=planText(lastPlan);try{await navigator.clipboard.writeText(text);copyStatus.textContent=t("Plan als Text kopiert.","Plan copied as text.");}catch{copyStatus.textContent=t("Kopieren nicht verfügbar. Bitte die Druckansicht nutzen.","Copy unavailable. Please use print view.");}});
 defaults();
}
if(typeof module==="object"&&module.exports){module.exports={calculate,MODELS,PROFILES};}else start();
})();
