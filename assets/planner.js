
(function(){
"use strict";
const MODELS = [{"id":"pixel","name":"Node Pixel","network":"WLAN","ports":4,"capacity":[4000,2048,1000],"planned":false},{"id":"lan","name":"Node LAN","network":"Ethernet","ports":4,"capacity":[2000,1024,1000],"planned":false},{"id":"pro","name":"Node Pro","network":"Ethernet","ports":8,"capacity":[6400,2048,2000],"planned":false},{"id":"mini","name":"Node Mini","network":"WLAN","ports":2,"capacity":[2000,1024,500],"planned":true}];
const PROFILES = [{label:"Dauerlicht / ruhige Szenen",fps:""},{label:"Lokale Effekte",fps:"25–35 fps (Ziel)"},{label:"Musikshow / Streaming",fps:"30–40 fps (Ziel)"}];
const MAX_ZONES=12,MAX_PIXELS=100000;
const fmt=n=>n.toLocaleString("de-DE");
function calculate(zones,reserve,includeMini){
 if(!Array.isArray(zones)||zones.length<1||zones.length>MAX_ZONES)throw new Error("Bitte zwischen 1 und 12 Zonen eingeben.");
 if(!Number.isInteger(reserve)||reserve<0||reserve>40)throw new Error("Ungültige Planungsreserve.");
 const results=[],totals=Object.fromEntries(MODELS.map(m=>[m.id,0]));
 for(const z of zones){
  const pixels=Number(z.pixels),mode=Number(z.mode),network=z.network==="auto"?"Ethernet":z.network;
  if(!Number.isInteger(pixels)||pixels<1||pixels>MAX_PIXELS)throw new Error("Je Zone sind 1 bis 100.000 ganze RGB-Pixel zulässig.");
  if(![0,1,2].includes(mode)||!["Ethernet","WLAN"].includes(network)||!["auto","Ethernet","WLAN"].includes(z.network))throw new Error("Ungültige Betriebsart oder Netzwerkoption.");
  const candidates=MODELS.filter(m=>m.network===network&&(!m.planned||includeMini)).map(m=>({...m,usable:Math.floor(m.capacity[mode]*(100-reserve)/100)})).sort((a,b)=>b.usable-a.usable||b.ports-a.ports);
  const large=candidates[0], small=candidates[candidates.length-1], n=Math.ceil(pixels/large.usable);
  let largeCount=n,smallCount=0;
  if(large.id!==small.id){
   if(large.usable===small.usable){largeCount=0;smallCount=n;}
   else {largeCount=Math.max(0,Math.min(n,Math.ceil((pixels-n*small.usable)/(large.usable-small.usable))));smallCount=n-largeCount;}
  }
  const allocations=[{model:large,count:largeCount}, ...(small.id!==large.id?[{model:small,count:smallCount}]:[])].filter(a=>a.count>0);
  for(const {model,count} of allocations)totals[model.id]+=count;
  const capacity=allocations.reduce((sum,a)=>sum+a.count*a.model.usable,0);
  if(capacity<pixels)throw new Error("Plan konnte nicht berechnet werden.");
  results.push({name:(z.name||"").trim()||"Lichtzone "+(results.length+1),pixels,mode,network,allocations,capacity,n});
 }
 const totalPixels=results.reduce((n,z)=>n+z.pixels,0),totalNodes=Object.values(totals).reduce((n,c)=>n+c,0);
 return {results,totals,totalPixels,totalNodes,masters:1,reserve,usesWlan:results.some(z=>z.network==="WLAN"),usesWlanShow:results.some(z=>z.network==="WLAN"&&z.mode===2),usesMini:totals.mini>0};
}
function start(){
 const form=document.getElementById("planner-form");if(!form)return;
 const zonesEl=document.getElementById("zones"), results=document.getElementById("planner-result"),template=document.getElementById("zone-template"),add=document.getElementById("add-zone"),reserve=document.getElementById("reserve"),includeMini=document.getElementById("include-mini"),print=document.getElementById("print-plan"),reset=document.getElementById("reset-plan"),copy=document.getElementById("copy-plan"),copyStatus=document.getElementById("copy-status");
 let id=0,lastPlan=null;
 const $=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;return el};
 function updateZoneControls(){
  const cards=[...zonesEl.querySelectorAll(".zone-card")];
  cards.forEach((card,i)=>{card.querySelector(".zone-number").textContent="ZONE "+String(i+1).padStart(2,"0");const remove=card.querySelector(".zone-remove");remove.disabled=cards.length===1;remove.setAttribute("aria-label","Zone "+(i+1)+" entfernen");});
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
 function planText(plan){const lines=["LightKauz Systemplaner – unverbindliche Konzeptrechnung", "1 Standort / "+fmt(plan.totalPixels)+" RGB-Pixel / "+plan.reserve+" % rechnerische Reserve","1 × Master",...MODELS.filter(m=>plan.totals[m.id]).map(m=>plan.totals[m.id]+" × "+m.name),"","Zonen:"];
  for(const z of plan.results)lines.push(z.name+": "+fmt(z.pixels)+" RGB-Pixel; "+PROFILES[z.mode].label+"; "+z.network+"; "+z.allocations.map(a=>a.count+" × "+a.model.name+" (Ansatz "+fmt(a.model.usable)+" Pixel/Board)").join(", "));
  lines.push("Alle Kapazitäten sind ungemessene Entwicklungsziele. Keine Bestellung, keine Freigabe, keine Netz- oder Stromversorgungsplanung.");return lines.join("\n");
 }
 function render(){
  results.replaceChildren();copyStatus.textContent="";lastPlan=null;print.disabled=true;copy.disabled=true;
  try{
   const plan=calculate(readZones(),Number(reserve.value),includeMini.checked);lastPlan=plan;print.disabled=false;copy.disabled=false;
   const met=$("div","metrics");met.append(metrics(fmt(plan.totalPixels),"RGB-Pixel"),metrics(fmt(plan.totalNodes),"Nodes"),metrics("1","Master (Standort)"));results.append(met);
   results.append($("h3","","Modulübersicht"));
   const list=$("div","result-modules");list.append(moduleRow("LightKauz Master",1,"produkte/master.html"));
   for(const model of MODELS){if(plan.totals[model.id])list.append(moduleRow("LightKauz "+model.name+(model.planned?" (geplant)":""),plan.totals[model.id],"produkte/"+model.id+".html"));}
   results.append(list,$("h3","","Aufteilung je Lichtzone"));
   const rows=$("div","result-rows");
   for(const z of plan.results){
    const el=$("article","result-zone");el.append($("h3","",z.name),$("p","",fmt(z.pixels)+" RGB-Pixel · "+PROFILES[z.mode].label+" · "+z.network));
    const counts=$("p");counts.append($("strong","",z.allocations.map(a=>a.count+" × "+a.model.name).join(" + ")));el.append(counts);
    el.append($("p","",z.allocations.map(a=>a.model.name+": "+fmt(a.model.usable)+" Pixel/Board").join(" · ")+" (nach Reserve)"));
    rows.append(el);
   }
   results.append(rows,$("p","small-note","Rechnerische Planungsreserve: "+plan.reserve+" %. Jede Zone wird separat geplant; freie Kapazität wird nicht mit anderen Zonen verrechnet."));
   if(plan.usesWlan)results.append($("p","result-warning","WLAN: Funkqualität, gleichzeitige Übertragung und tatsächliche Leistung müssen vor Ort geprüft werden."));
   if(plan.usesWlanShow)results.append($("p","result-warning","Für zusammenhängende, zeitkritische Shows ist kabelgebundenes Ethernet bevorzugt."));
   if(plan.usesMini)results.append($("p","result-warning","Node Mini ist ein geplantes Modul ohne qualifizierten Hardwareentwurf."));
   results.append($("div","notice","Unverbindlicher Konzeptvorschlag. Die errechnete Gesamtkapazität ist keine gemessene Systemleistung. Master, Netzwerk, Ausgänge, LED-Typ und Stromversorgung separat qualifizieren."));
  }catch(err){results.append($("p","plan-error",err.message));}
 }
 function defaults(){zonesEl.replaceChildren();reserve.value="20";includeMini.checked=false;addZone({name:"Fassade",pixels:1500,mode:"2",network:"auto"});addZone({name:"Garten",pixels:650,mode:"0",network:"WLAN"});render();}
 form.addEventListener("submit",e=>{e.preventDefault();render();});
 form.addEventListener("input",render);form.addEventListener("change",render);
 add.addEventListener("click",()=>{addZone(undefined,true);render();});
 reset.addEventListener("click",defaults);print.addEventListener("click",()=>{if(lastPlan)window.print();});
 copy.addEventListener("click",async()=>{if(!lastPlan)return;const text=planText(lastPlan);try{await navigator.clipboard.writeText(text);copyStatus.textContent="Plan als Text kopiert.";}catch{copyStatus.textContent="Kopieren nicht verfügbar. Bitte die Druckansicht nutzen.";}});
 defaults();
}
if(typeof module==="object"&&module.exports){module.exports={calculate,MODELS,PROFILES};}else start();
})();
