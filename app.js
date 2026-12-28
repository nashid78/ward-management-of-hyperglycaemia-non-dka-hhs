const main=document.getElementById('main'),nav=document.getElementById('nav');
let page='home',trail=[];
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const refs=(...ids)=>'<div class="ref">'+ids.map(i=>'<a href="'+SOURCES[i][1]+'">'+SOURCES[i][0]+'</a>').join('<br>')+'</div>';
const list=a=>'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
const card=(title,html,cls='')=>'<section class="card '+cls+'"><h3>'+title+'</h3>'+html+'</section>';
const note=(html,cls='')=>'<div class="notice '+cls+'">'+html+'</div>';
const heading=(t,s)=>'<div class="eyebrow">Adult inpatient diabetes</div><h1 class="sectiontitle">'+t+'</h1><p class="subtitle">'+s+'</p>';
const input=(id,label,ph='',step='0.1')=>'<label for="'+id+'">'+label+'</label><input id="'+id+'" type="number" inputmode="decimal" step="'+step+'" min="0" placeholder="'+ph+'">';
const sel=(id,label,opts)=>'<label for="'+id+'">'+label+'</label><select id="'+id+'">'+opts.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select>';
const check=(id,label)=>'<label class="check"><input type="checkbox" id="'+id+'">'+label+'</label>';
const V=id=>document.getElementById(id).value;
const N=id=>String(V(id)).trim()===''?null:Number(V(id));
const C=id=>document.getElementById(id).checked;
const invalid=(x,min,max)=>x!==null&&(!Number.isFinite(x)||x<min||x>max);
const button=(t,id,cls='primary')=>'<button class="'+cls+'" onclick="go(\''+id+'\')">'+t+'</button>';
const tiles=[['review','◎','BM & insulin review','Enter insulin regimen & BMs for dose advice'],['products','⊕','Insulin & injectables','Fiasp, Trulicity, Tresiba and more'],['assess','☷','Admission assessment','Structured risk and medication checks'],['trend','▥','Glucose patterns','Enter a 24-hour profile'],['meds','✚','Non-insulin medicines','Hold, review and restart considerations'],['emergency','!','Emergency pathways','Hypo, DKA, HHS and IV insulin'],['scenarios','↔','Ward scenarios','Fasting, steroids, AKI, frailty and feeding'],['basal','∑','Basal–bolus guide','Understand regimen and existing doses'],['frail','♡','Older adults & frailty','Individualised goals and discharge'],['sources','↗','Guidelines & safety','JBDS, NICE, product guidance']];
function go(p,back=false){if(p!==page&&!back)trail.push(page);page=p;render();window.scrollTo(0,0)}
window.appBack=()=>{go(trail.pop()||'home',true)};
function render(){
 nav.innerHTML=[['home','⌂','Home'],['review','◎','BM review'],['products','⊕','Drugs'],['emergency','!','Urgent']].map(x=>'<button onclick="go(\''+x[0]+'\')" class="'+(page===x[0]?'active':'')+'"><span>'+x[1]+'</span>'+x[2]+'</button>').join('');
 const views={home,products:productView,review:reviewView,assess:assessment,trend:trendView,meds:medView,emergency:emergencyView,scenarios:scenarioView,basal:basalView,frail:frailView,sources:sourceView};
 main.innerHTML=(views[page]||home)();if(page==='review')syncRegimen();
}
function home(){let daily=['review','products','scenarios','emergency'];return '<div class="hero"><h1>Ward diabetes,<br>made simpler.</h1><p>Choose a task to get started.</p></div><div class="grid">'+daily.map(id=>{let x=tiles.find(t=>t[0]===id);return '<button class="tile" onclick="go(\''+x[0]+'\')"><span class="emoji">'+x[1]+'</span><b>'+x[2]+'</b><small>'+x[3]+'</small></button>'}).join('')+'</div><details class="card" open><summary>More tools & reference</summary><div class="grid">'+tiles.filter(x=>!daily.includes(x[0])).map(x=>'<button class="tile" onclick="go(\''+x[0]+'\')"><span class="emoji">'+x[1]+'</span><b>'+x[2]+'</b><small>'+x[3]+'</small></button>').join('')+'</div></details>'+note('<b>Educational review build.</b> Use fictional cases; not validated for prescribing. Follow local HSC guidance.')} 
function productView(){return heading('Insulin & injectables','Search a brand or generic name. See action, duration and ward precautions.')+'<input class="search" id="query" placeholder="Search Fiasp, Trulicity, Lantus…" oninput="filterProducts()" aria-label="Search medications"><div id="productList">'+productItems('')+'</div>'+note('Action durations are approximate and dose/product dependent. Check exact pen, concentration, SmPC and availability.','info')}
function productItems(q){let a=products.filter(x=>x.join(' ').toLowerCase().includes(q.toLowerCase()));return a.length?a.map(x=>'<details class="card" '+(a.length===1?'open':'')+'><summary>'+esc(x[0])+'<span style="display:block;font-size:12px;color:#536a6a;font-weight:500;margin:4px 0">'+esc(x[1])+' · '+esc(x[2])+'</span></summary><p>'+esc(x[3])+'</p><div class="ref"><a href="'+x[4]+'">Product / clinical reference ↗</a></div></details>').join(''):'<p class="empty">No matching medicine. Try a generic or brand name.</p>'}
function filterProducts(){document.getElementById('productList').innerHTML=productItems(V('query'))}
const BASAL_LIST=[
 {name:'Lantus (glargine U100)',short:'Lantus',longAct:false},
 {name:'Levemir (detemir)',short:'Levemir',longAct:false},
 {name:'Abasaglar (glargine U100)',short:'Abasaglar',longAct:false},
 {name:'Semglee (glargine U100)',short:'Semglee',longAct:false},
 {name:'Toujeo (glargine U300)',short:'Toujeo',longAct:true,ss:'Toujeo (glargine U300) takes 2–4 days to reach steady state — do not adjust more frequently than every 3 days.'},
 {name:'Tresiba (degludec)',short:'Tresiba',longAct:true,ss:'Tresiba (degludec) has an ultra-long half-life and takes 3–4 days to reach steady state — do not adjust more frequently than every 3 days.'},
 {name:'Humulin I (isophane NPH)',short:'Humulin I',longAct:false},
 {name:'Insulatard (isophane NPH)',short:'Insulatard',longAct:false}
];
const BOLUS_LIST=[
 {name:'NovoRapid (aspart)',short:'NovoRapid'},
 {name:'Fiasp (faster aspart)',short:'Fiasp'},
 {name:'Humalog (lispro)',short:'Humalog'},
 {name:'Apidra (glulisine)',short:'Apidra'},
 {name:'Actrapid / Humulin S (soluble)',short:'Actrapid / Humulin S'}
];
const PREMIX_LIST=[
 {name:'NovoMix 30 (biphasic aspart)',short:'NovoMix 30'},
 {name:'Humalog Mix25 (biphasic lispro)',short:'Humalog Mix25'},
 {name:'Humalog Mix50 (biphasic lispro)',short:'Humalog Mix50'},
 {name:'Humulin M3 (biphasic human)',short:'Humulin M3'}
];
function basalDoseFields(sched){
 return sched===1
  ?'<div class="row"><div>'+input('basalAm','Morning basal (units)','e.g. 12','1')+'</div><div>'+input('basalPm','Evening basal (units)','e.g. 12','1')+'</div></div>'
  :input('basalDose','Basal dose (units)','e.g. 24','1');
}
function syncBasalSched(){
 let el=document.getElementById('basalDoseWrap');
 if(el)el.innerHTML=basalDoseFields(+V('basalSched'));
}
function syncRegimen(){
 let r=+V('reg'),box=document.getElementById('regFields');
 if(!box)return;
 if(r===0){
  box.innerHTML=
   '<div class="subbox"><h4>Basal (background) insulin</h4>'
   +'<div class="row"><div>'+sel('basalDrug','Basal insulin',BASAL_LIST.map(x=>x.name))+'</div>'
   +'<div><label for="basalSched">Schedule</label><select id="basalSched" onchange="syncBasalSched()"><option value="0">Once daily (OD)</option><option value="1">Twice daily (BD)</option></select></div></div>'
   +'<div id="basalDoseWrap">'+basalDoseFields(0)+'</div></div>'
   +'<div class="subbox"><h4>Mealtime bolus insulin</h4>'
   +sel('bolusDrug','Bolus insulin',BOLUS_LIST.map(x=>x.name))
   +'<div class="row3"><div>'+input('bolusB','Breakfast bolus (u)','e.g. 8','1')+'</div>'
   +'<div>'+input('bolusL','Lunch bolus (u)','e.g. 8','1')+'</div>'
   +'<div>'+input('bolusD','Dinner bolus (u)','e.g. 10','1')+'</div></div></div>';
 }else if(r===1){
  box.innerHTML=
   '<div class="subbox"><h4>Basal (background) insulin</h4>'
   +'<div class="row"><div>'+sel('basalDrug','Basal insulin',BASAL_LIST.map(x=>x.name))+'</div>'
   +'<div><label for="basalSched">Schedule</label><select id="basalSched" onchange="syncBasalSched()"><option value="0">Once daily (OD)</option><option value="1">Twice daily (BD)</option></select></div></div>'
   +'<div id="basalDoseWrap">'+basalDoseFields(0)+'</div></div>';
 }else if(r===2){
  box.innerHTML=
   '<div class="subbox"><h4>Premixed twice-daily insulin</h4>'
   +sel('premixDrug','Premix insulin',PREMIX_LIST.map(x=>x.name))
   +'<div class="row"><div>'+input('premixAm','Morning (pre-breakfast) dose (u)','e.g. 22','1')+'</div>'
   +'<div>'+input('premixPm','Evening (pre-dinner) dose (u)','e.g. 18','1')+'</div></div></div>';
 }else if(r===3){
  box.innerHTML=note('<b>Insulin pump (CSII):</b> Routine scheduled titration does not apply. Enter BMs and safety flags below for emergency/ketone checks and pump troubleshooting guidance.','info');
 }else{
  box.innerHTML=note('<b>Non-insulin / no current insulin:</b> Oral/non-insulin agents are not used for immediate inpatient correction. Enter BMs and safety flags below for escalation and supervised insulin initiation guidance.','info');
 }
}
function reviewView(){
 return heading('BM & insulin review','Enter the patient\'s current insulin regimen, usual doses and timed BMs to identify which insulin to adjust and by how many units.')
  +card('1 · Patient & Current Insulin Regimen',
   '<div class="row"><div>'+sel('dtype','Diabetes type',['Type 2','Type 1','Other / uncertain'])+'</div>'
   +'<div><label for="reg">Current insulin regimen</label><select id="reg" onchange="syncRegimen()">'
   +'<option value="0">Basal–bolus</option>'
   +'<option value="1">Basal only</option>'
   +'<option value="2">Premixed twice daily (BD)</option>'
   +'<option value="3">Insulin pump (CSII)</option>'
   +'<option value="4">Non-insulin / no insulin</option>'
   +'</select></div></div>'
   +'<div id="regFields"></div>')
  +card('2 · Timed BMs (24h profile, mmol/L)',
   '<p class="mini" style="margin-top:0">Leave blank any timepoint not measured.</p>'
   +'<div class="row"><div>'+input('bmF','Pre-breakfast (Fasting)','e.g. 15.2')+'</div><div>'+input('bmL','Pre-lunch','e.g. 9.4')+'</div></div>'
   +'<div class="row"><div>'+input('bmD','Pre-dinner','e.g. 16.4')+'</div><div>'+input('bmB','Bedtime','e.g. 10.2')+'</div></div>'
   +'<div class="row"><div>'+input('bmO','Overnight / 03:00 (optional)','e.g. 6.5')+'</div><div>'+input('ket','Blood ketones (mmol/L, optional)','e.g. 0.2')+'</div></div>'
   +'<div class="row3"><div>'+sel('pattern','Pattern',['Repeated pattern (≥24h)','Single / first high reading'])+'</div>'
   +'<div><label for="upperTarget">Upper BM target (mmol/L)</label><input id="upperTarget" type="number" inputmode="decimal" step="0.5" min="6" max="18" value="10"></div>'
   +'<div>'+sel('intake','Oral intake',['Normal','Reduced / unpredictable','Nil by mouth / vomiting'])+'</div></div>'
   +'<label style="margin-top:14px">Clinical & safety flags</label>'
   +'<div class="checks-grid">'
   +check('sick','Acutely unwell / sepsis / dehydrated')
   +check('hyp','Recent hypoglycaemia (<4.0)')
   +check('aki','AKI / eGFR <30')
   +check('st','Steroid therapy (prednisolone / dex)')
   +check('sg','Taking SGLT2 inhibitor')
   +check('frail','Frailty / elderly / high hypo risk')
   +'</div>'
   +'<div class="btn-row"><button class="primary" onclick="review()">Get insulin dose advice</button><button class="secondary" onclick="go(\'review\',true)">Clear</button></div>')
  +'<div id="result"></div>';
}
function calcUp(dose,bm,conservative){
 if(dose===null||dose<=0)return null;
 if(conservative||bm<=14.0){
  let inc=Math.max(1,Math.round(dose*0.10));
  if(conservative&&inc>4)inc=4;
  return {minInc:inc,maxInc:inc,newMin:dose+inc,newMax:dose+inc,pct:conservative?'+10% (conservative)':'+10%'};
 }
 let minInc=Math.max(1,Math.round(dose*0.10));
 let maxInc=Math.max(minInc+1,Math.round(dose*0.20));
 return {minInc,maxInc,newMin:dose+minInc,newMax:dose+maxInc,pct:'+10–20%'};
}
function calcDown(dose){
 if(dose===null||dose<=0)return null;
 let minDec=Math.max(1,Math.round(dose*0.10));
 let maxDec=Math.max(minDec,Math.round(dose*0.20));
 let newLow=Math.max(0,dose-maxDec),newHigh=Math.max(0,dose-minDec);
 return {minDec,maxDec,newLow,newHigh};
}
function fmtUp(dose,s){
 if(!s)return '<div class="dose-change">Enter current dose to calculate units</div>';
 let range=s.newMin===s.newMax?s.newMin+' u':s.newMin+'–'+s.newMax+' u';
 let delta=s.minInc===s.maxInc?'+'+s.minInc+' unit'+(s.minInc===1?'':'s'):'+'+s.minInc+' to +'+s.maxInc+' units';
 return '<div class="dose-change">'+dose+' u &rarr; '+range+' <span class="delta d-up">'+delta+'</span></div><p class="mini" style="margin:0">'+s.pct+' scheduled step</p>';
}
function fmtDown(dose,s){
 if(!s)return '<div class="dose-change">Reduce by 10–20% (enter current dose for exact units)</div>';
 let range=s.newLow===s.newHigh?s.newLow+' u':s.newLow+'–'+s.newHigh+' u';
 let delta=s.minDec===s.maxDec?'−'+s.minDec+' unit'+(s.minDec===1?'':'s'):'−'+s.minDec+' to −'+s.maxDec+' units';
 return '<div class="dose-change">'+dose+' u &rarr; '+range+' <span class="delta d-down">'+delta+'</span></div><p class="mini" style="margin:0">−10–20% hypo reduction</p>';
}
function bmStrip(bms,target){
 let labels=[['Fasting',bms.f],['Pre-lunch',bms.l],['Pre-dinner',bms.d],['Bedtime',bms.b],['Overnight',bms.o]];
 return '<div class="bm-strip">'+labels.filter(x=>x[1]!==null).map(x=>{
  let cls=x[1]<4?'bm-low':x[1]>target?'bm-high':'bm-ok';
  return '<div class="bm-chip '+cls+'"><b>'+x[1].toFixed(1)+'</b><small>'+x[0]+'</small></div>';
 }).join('')+'</div>';
}
function review(){
 const dtype=+V('dtype'),reg=+V('reg'),pattern=+V('pattern'),intake=+V('intake');
 const bms={f:N('bmF'),l:N('bmL'),d:N('bmD'),b:N('bmB'),o:N('bmO')};
 const ket=N('ket');
 const rawTarget=N('upperTarget');
 const target=rawTarget===null?10:rawTarget;
 const sick=C('sick'),hyp=C('hyp'),aki=C('aki'),st=C('st'),sg=C('sg'),frail=C('frail');
 const allBms=Object.values(bms).filter(x=>x!==null);
 if(!allBms.length||allBms.some(x=>invalid(x,0,100))||invalid(ket,0,20)||invalid(target,6,18)){
  document.getElementById('result').innerHTML=note('Enter at least one plausible BM (0–100 mmol/L), upper target (6–18 mmol/L) and valid optional ketones (0–20 mmol/L).','urgent');
  return;
 }
 // Gather active regimen data & validate doses
 let basalObj=null,basalSched=0,basalDose=null,basalAm=null,basalPm=null;
 let bolusObj=null,bolusB=null,bolusL=null,bolusD=null;
 let premixObj=null,premixAm=null,premixPm=null;
 let doseCheck=[];
 if(reg===0||reg===1){
  basalObj=BASAL_LIST[+V('basalDrug')];
  basalSched=+V('basalSched');
  if(basalSched===0){basalDose=N('basalDose');doseCheck.push(basalDose);}
  else{basalAm=N('basalAm');basalPm=N('basalPm');doseCheck.push(basalAm,basalPm);}
 }
 if(reg===0){
  bolusObj=BOLUS_LIST[+V('bolusDrug')];
  bolusB=N('bolusB');bolusL=N('bolusL');bolusD=N('bolusD');
  doseCheck.push(bolusB,bolusL,bolusD);
 }
 if(reg===2){
  premixObj=PREMIX_LIST[+V('premixDrug')];
  premixAm=N('premixAm');premixPm=N('premixPm');
  doseCheck.push(premixAm,premixPm);
 }
 if(doseCheck.some(x=>invalid(x,0,500))){
  document.getElementById('result').innerHTML=note('Check insulin doses — enter whole units between 0 and 500.','urgent');
  return;
 }
 const disc='<p class="mini" style="margin-top:12px">Educational reference — verify against local HSCNI / Trust insulin chart before prescribing.</p>';
 let out=bmStrip(bms,target);
 const maxBm=Math.max(...allBms),minBm=Math.min(...allBms);

 // 1. HARD EMERGENCY OVERRIDES
 if((ket!==null&&ket>=3.0)||maxBm>=30.0||sick){
  let reasons=[];
  if(ket!==null&&ket>=3.0)reasons.push('Blood ketones '+ket.toFixed(1)+' mmol/L (≥3.0 — DKA risk).');
  if(maxBm>=30.0)reasons.push('Severe hyperglycaemia '+maxBm.toFixed(1)+' mmol/L (≥30.0 — HHS/DKA risk).');
  if(sick)reasons.push('Patient flagged as acutely unwell / sepsis / dehydrated.');
  reasons.push('Check VBG (pH/bicarbonate), blood ketones, U&Es and calculated osmolality; follow local DKA/HHS/VRIII pathway immediately.');
  if(dtype===1)reasons.push('Type 1 diabetes: NEVER stop or omit basal insulin.');
  if(sg)reasons.push('SGLT2 inhibitor: hold immediately and assess for euglycaemic DKA.');
  out+=note('<b>URGENT CLINICAL ASSESSMENT — STOP ROUTINE TITRATION</b><br>Do not use routine scheduled dose escalation. Assess immediately for DKA, HHS or acute sepsis.','urgent')
   +card('Immediate actions',list(reasons)+button('Open emergency pathways','emergency','primary danger')+refs('dka','hhs','vr'))
   +disc;
  document.getElementById('result').innerHTML=out;document.getElementById('result').scrollIntoView({behavior:'smooth'});return;
 }

 if(ket!==null&&ket>=0.6){
  let pts=[
   'Blood ketones '+ket.toFixed(1)+' mmol/L (0.6–2.9 mmol/L): urgent medical assessment required before any routine insulin titration.',
   'Repeat blood ketones and BM in 1–2 hours; assess hydration, acute infection/illness, and missed or interrupted insulin doses.',
   'Follow local HSCNI / JBDS sick-day or escalation pathway (do not apply routine scheduled dose increases while ketotic).'
  ];
  if(dtype===1)pts.push('Type 1 diabetes: maintain basal insulin — never omit basal coverage; assess for supplementary correction / IV fluids per local protocol.');
  if(sg)pts.push('SGLT2 inhibitor: hold SGLT2i immediately and evaluate for euglycaemic DKA.');
  if(intake>0)pts.push('Reduced oral intake / vomiting with ketosis increases progression risk — assess early for IV fluids and VRIII.');
  out+=note('<b>RAISED BLOOD KETONES ('+ket.toFixed(1)+' mmol/L) — HOLD ROUTINE TITRATION</b><br>Urgent clinical review required. Routine scheduled dose increases are withheld.','urgent')
   +card('Ketone escalation checklist',list(pts)+button('Open emergency pathways','emergency','primary danger')+refs('dka','sglt','jbds'))
   +disc;
  document.getElementById('result').innerHTML=out;document.getElementById('result').scrollIntoView({behavior:'smooth'});return;
 }

 // 2. HYPOGLYCAEMIA PRIORITY
 if(minBm<4.0||hyp){
  let lowTimes=[];
  if(bms.o!==null&&bms.o<4.0)lowTimes.push('Overnight '+bms.o.toFixed(1));
  if(bms.f!==null&&bms.f<4.0)lowTimes.push('Pre-breakfast '+bms.f.toFixed(1));
  if(bms.l!==null&&bms.l<4.0)lowTimes.push('Pre-lunch '+bms.l.toFixed(1));
  if(bms.d!==null&&bms.d<4.0)lowTimes.push('Pre-dinner '+bms.d.toFixed(1));
  if(bms.b!==null&&bms.b<4.0)lowTimes.push('Bedtime '+bms.b.toFixed(1));
  out+=note('<b>HYPOGLYCAEMIA PRIORITY — FIX LOWS FIRST</b><br>'+(minBm<4.0?'Current low BM ('+lowTimes.join(', ')+' mmol/L): treat immediately per local hypo pathway. ':'Recent hypoglycaemia flagged. ')+'<b>Do NOT increase any insulin</b> while hypoglycaemia is unresolved'+(maxBm>target?' — subsequent high readings ('+maxBm.toFixed(1)+' mmol/L) may reflect rebound or over-treatment and must not be chased with dose increases':'')+'.','urgent');
  let reds=[];
  const addRed=(key,title,dose,reason)=>{
   let ex=reds.find(x=>x.key===key);
   if(ex){ex.reasons.push(reason);return;}
   reds.push({key,title,dose,reasons:[reason]});
  };
  if(reg===0||reg===1){
   let bTitle=basalSched===0?basalObj.short+' (Basal)':basalObj.short+' (Evening basal)';
   let bDose=basalSched===0?basalDose:basalPm;
   if(bms.o!==null&&bms.o<4.0)addRed('basal',bTitle,bDose,'Overnight BM '+bms.o.toFixed(1)+' mmol/L (<4.0) indicates excessive overnight basal effect.');
   if(bms.f!==null&&bms.f<4.0)addRed('basal',bTitle,bDose,'Pre-breakfast BM '+bms.f.toFixed(1)+' mmol/L (<4.0) indicates excessive overnight basal effect.');
   if(reg===0){
    if(bms.l!==null&&bms.l<4.0)addRed('bolusB',bolusObj.short+' — Breakfast bolus',bolusB,'Pre-lunch BM '+bms.l.toFixed(1)+' mmol/L (<4.0) points to excessive breakfast bolus.');
    if(bms.d!==null&&bms.d<4.0)addRed('bolusL',bolusObj.short+' — Lunch bolus',bolusL,'Pre-dinner BM '+bms.d.toFixed(1)+' mmol/L (<4.0) points to excessive lunch bolus'+(basalSched===1?' (also review morning basal)':'')+'.');
    if(bms.b!==null&&bms.b<4.0)addRed('bolusD',bolusObj.short+' — Dinner bolus',bolusD,'Bedtime BM '+bms.b.toFixed(1)+' mmol/L (<4.0) points to excessive dinner bolus.');
   }else{
    let dayTitle=basalSched===0?basalObj.short+' (Basal)':basalObj.short+' (Morning basal)';
    let dayDose=basalSched===0?basalDose:basalAm;
    if(bms.l!==null&&bms.l<4.0)addRed('basalDay',dayTitle,dayDose,'Pre-lunch BM '+bms.l.toFixed(1)+' mmol/L (<4.0): reduce basal and review oral agents / meal intake.');
    if(bms.d!==null&&bms.d<4.0)addRed('basalDay',dayTitle,dayDose,'Pre-dinner BM '+bms.d.toFixed(1)+' mmol/L (<4.0): reduce basal and review oral agents / meal intake.');
    if(bms.b!==null&&bms.b<4.0)addRed('basalDay',dayTitle,dayDose,'Bedtime BM '+bms.b.toFixed(1)+' mmol/L (<4.0): reduce basal and review oral agents / meal intake.');
   }
  }else if(reg===2){
   if(bms.o!==null&&bms.o<4.0)addRed('pm',premixObj.short+' — Evening (pre-dinner) dose',premixPm,'Overnight BM '+bms.o.toFixed(1)+' mmol/L (<4.0): reduce evening premix.');
   if(bms.f!==null&&bms.f<4.0)addRed('pm',premixObj.short+' — Evening (pre-dinner) dose',premixPm,'Pre-breakfast BM '+bms.f.toFixed(1)+' mmol/L (<4.0): reduce evening premix.');
   if(bms.b!==null&&bms.b<4.0)addRed('pm',premixObj.short+' — Evening (pre-dinner) dose',premixPm,'Bedtime BM '+bms.b.toFixed(1)+' mmol/L (<4.0): reduce evening premix.');
   if(bms.l!==null&&bms.l<4.0)addRed('am',premixObj.short+' — Morning (pre-breakfast) dose',premixAm,'Pre-lunch BM '+bms.l.toFixed(1)+' mmol/L (<4.0): reduce morning premix.');
   if(bms.d!==null&&bms.d<4.0)addRed('am',premixObj.short+' — Morning (pre-breakfast) dose',premixAm,'Pre-dinner BM '+bms.d.toFixed(1)+' mmol/L (<4.0): reduce morning premix.');
  }
  if(reds.length){
   out+=reds.map(r=>card('<span class="badge b-down">Reduce dose</span><br>Reduce '+esc(r.title),fmtDown(r.dose,calcDown(r.dose))+list(r.reasons),'rec-card rec-down')).join('');
  }else{
   out+=card('<span class="badge b-down">Review culprit insulin</span><br>Identify time of recent hypoglycaemia','<p>Reduce the insulin acting immediately before the low reading by <b>10–20%</b> and resolve the cause (missed meal, renal impairment, steroid taper) before any dose increases.</p>','rec-card rec-down');
  }
  let hypoNotes=['Treat any BM <4.0 mmol/L immediately (15–20 g fast-acting carbohydrate if conscious; recheck in 15 minutes; follow with long-acting carb).'];
  if(dtype===1)hypoNotes.push('Type 1 diabetes: NEVER stop or omit basal insulin completely — reduce the basal dose instead.');
  if(basalObj&&basalObj.longAct)hypoNotes.push(basalObj.ss);
  if(aki)hypoNotes.push('AKI / eGFR <30 reduces renal insulin clearance and prolongs hypoglycaemia risk — monitor BMs closely.');
  if(frail)hypoNotes.push('Frailty / elderly: consider relaxing individual upper target (e.g. 10–12 mmol/L) to prevent recurrent hypos.');
  out+=card('Hypoglycaemia safety checks',list(hypoNotes)+button('Open emergency pathways','emergency','secondary')+refs('hypo','frail'))+disc;
  document.getElementById('result').innerHTML=out;document.getElementById('result').scrollIntoView({behavior:'smooth'});return;
 }

 // 3. PUMP / NON-INSULIN PATHWAYS
 if(reg===3){
  out+=card('<span class="badge b-hold">Specialist pump pathway</span><br>Insulin pump (CSII) review',list([
   'Check infusion set, cannula site, tubing, battery and pump delivery history.',
   'Check blood ketones whenever BM is unexpectedly high (pump interruption can cause rapid DKA in Type 1 diabetes).',
   'If pump failure is suspected, give a subcutaneous correction via pen and contact the diabetes specialist team; never leave Type 1 diabetes without insulin.'
  ])+refs('jbds','nice1'))+disc;
  document.getElementById('result').innerHTML=out;document.getElementById('result').scrollIntoView({behavior:'smooth'});return;
 }
 if(reg===4){
  out+=card('<span class="badge b-hold">Non-insulin regimen</span><br>Review oral therapy & supervised insulin initiation',list([
   'Non-insulin medicines do not provide immediate inpatient glucose correction.',
   'Review acute illness, steroid therapy, renal function (eGFR), HbA1c and missed home medications.',
   'If BMs remain persistently above '+target.toFixed(1)+' mmol/L, follow local HSCNI / JBDS guidance for supervised insulin initiation or refer to the inpatient diabetes team.'
  ])+refs('jbds','nice'))+disc;
  document.getElementById('result').innerHTML=out;document.getElementById('result').scrollIntoView({behavior:'smooth'});return;
 }

 // 4. NBM / VOMITING GUARD
 if(intake===2){
  let nbmPts=[];
  if(reg===0){
   nbmPts.push('Hold mealtime '+bolusObj.short+' boluses while nil by mouth or vomiting.');
   nbmPts.push('Maintain '+basalObj.short+' basal insulin'+(dtype===1?' — NEVER omit basal in Type 1 diabetes':' (in Type 2 diabetes / prolonged fasting, follow local NBM chart — often continued or reduced by ~20% if hypo risk)')+'.');
  }else if(reg===1){
   nbmPts.push('Maintain '+basalObj.short+' basal insulin'+(dtype===1?' — NEVER omit basal in Type 1 diabetes':' (consider ~20% reduction in prolonged fasting per local NBM protocol)')+'.');
  }else if(reg===2){
   nbmPts.push(premixObj.short+' contains fixed rapid and intermediate insulin and carries high hypoglycaemia risk when nil by mouth. Do NOT increase doses — seek prompt medical/diabetes review to hold or reduce premix and follow local NBM / VRIII protocol.');
  }
  nbmPts.push('If missing >1 meal or BMs remain persistently >12 mmol/L while NBM, consider Variable Rate Intravenous Insulin Infusion (VRIII) per JBDS 09.');
  out+=note('<b>NIL BY MOUTH / VOMITING — DO NOT ESCALATE SCHEDULED DOSES</b><br>Routine mealtime or scheduled dose increases are unsafe while fasting or vomiting.','notice')
   +card('Fasting / NBM plan',list(nbmPts)+refs('vr','jbds'))+disc;
  document.getElementById('result').innerHTML=out;document.getElementById('result').scrollIntoView({behavior:'smooth'});return;
 }

 // 5. SAFE-TO-TITRATE HYPERGLYCAEMIA ENGINE
 let conservative=frail||aki||dtype===1;
 let consReasons=[];
 if(frail)consReasons.push('frailty / high hypo risk');
 if(aki)consReasons.push('AKI / eGFR <30');
 if(dtype===1)consReasons.push('Type 1 diabetes');

 if(pattern===1){
  out+=note('<b>SINGLE / FIRST HIGH READING — VERIFY BEFORE CHANGING SCHEDULED DOSES</b><br>Check for missed/delayed doses, injection site lipohypertrophy, new infection, steroids or IV dextrose. Never stack rapid-acting correction doses within 4 hours. Conditional scheduled adjustments are shown below <b>only if this pattern repeats over 24 hours</b>.','');
 }
 if(conservative){
  out+=note('<b>Conservative 10% step applied</b> due to '+consReasons.join(', ')+'. Monitor BMs closely for hypoglycaemia.','info');
 }
 if(intake===1){
  out+=note('<b>Reduced / unpredictable oral intake:</b> Avoid escalating mealtime bolus or premix doses until intake stabilises; review meal coverage and consider diabetes team input.','');
 }

 let actions=[],holds=[],unchanged=[],flags=[];
 if(dtype===1)flags.push('Type 1 diabetes: always maintain basal insulin coverage; check blood ketones if BMs remain >14 mmol/L or patient becomes unwell.');
 if(dtype===2)flags.push('Uncertain diabetes type: clarify diagnosis early and do not assume Type 2 if lean or ketosis-prone.');
 if(ket===null&&(dtype===1||sg||maxBm>=15))flags.push('Blood ketones not entered — check capillary blood ketones whenever BM is persistently high, in Type 1 diabetes, or on an SGLT2 inhibitor.');
 if(sg)flags.push('SGLT2 inhibitor: hold during acute illness, dehydration or reduced intake and monitor blood ketones (euglycaemic DKA risk).');
 if(aki)flags.push('AKI / eGFR <30: impaired renal insulin clearance increases hypoglycaemia risk; review metformin/sulfonylureas and recheck BMs closely.');
 if(frail)flags.push('Frailty / elderly: prioritise avoiding hypoglycaemia; confirm an individualised upper target (often 10–12 mmol/L per JBDS 15).');
 if(st)flags.push('Steroid therapy (JBDS 08): morning prednisolone typically causes an afternoon / pre-dinner peak 4–8 hours after dosing; remember to step insulin back down when steroids are tapered or stopped.');
 if(basalObj&&basalObj.longAct)flags.push(basalObj.ss);

 const anyHigh=allBms.some(x=>x>target);
 if(!anyHigh){
  out+=note('<b>All entered BMs are within target (4.0–'+target.toFixed(1)+' mmol/L)</b> — no scheduled insulin change required. Continue current regimen and routine monitoring.','info');
 }else if(reg===0){
  // BASAL-BOLUS
  let bTitle=basalSched===0?basalObj.short+' (Basal)':basalObj.short+' (Evening basal)';
  let bDose=basalSched===0?basalDose:basalPm;
  // 1) Fasting
  if(bms.f!==null&&bms.f>target){
   if(bms.b!==null&&bms.b>14.0&&bms.f<=bms.b+1.0){
    holds.push({title:bTitle,reason:'Bedtime BM ('+bms.b.toFixed(1)+') was already markedly elevated and fasting BM ('+bms.f.toFixed(1)+') did not rise overnight — overnight basal held steady. Prioritise increasing Dinner '+bolusObj.short+' first before escalating basal.'});
   }else{
    let notes=['Fasting BM '+bms.f.toFixed(1)+' mmol/L (above target '+target.toFixed(1)+') reflects insufficient overnight basal coverage.'];
    if(basalObj.longAct)notes.push(basalObj.ss);
    actions.push({priority:1,title:bTitle,dose:bDose,step:calcUp(bDose,bms.f,conservative),notes});
   }
  }else if(bms.f!==null){
   unchanged.push(bTitle+(bDose!==null?' ('+bDose+' u)':'')+' — fasting BM '+bms.f.toFixed(1)+' mmol/L is in target.');
  }
  // 2) Pre-lunch -> Breakfast bolus
  if(bms.l!==null&&bms.l>target){
   if(bms.f!==null&&bms.f>target+2&&bms.l<=bms.f-3.0&&bms.l<=target+2.0){
    unchanged.push('Breakfast '+bolusObj.short+(bolusB!==null?' ('+bolusB+' u)':'')+' — pre-lunch BM ('+bms.l.toFixed(1)+') fell sharply from elevated fasting ('+bms.f.toFixed(1)+'); fix fasting basal first.');
   }else if(intake===1){
    holds.push({title:'Breakfast '+bolusObj.short,reason:'Pre-lunch BM '+bms.l.toFixed(1)+' mmol/L is elevated, but oral intake is reduced/unpredictable — hold bolus escalation until intake stabilises.'});
   }else{
    actions.push({priority:2,title:'Breakfast '+bolusObj.short,dose:bolusB,step:calcUp(bolusB,bms.l,conservative),notes:['Pre-lunch BM '+bms.l.toFixed(1)+' mmol/L (above target '+target.toFixed(1)+') is driven by breakfast mealtime coverage.']});
   }
  }else if(bms.l!==null){
   unchanged.push('Breakfast '+bolusObj.short+(bolusB!==null?' ('+bolusB+' u)':'')+' — pre-lunch BM '+bms.l.toFixed(1)+' mmol/L is in target.');
  }
  // 3) Pre-dinner -> Lunch bolus
  if(bms.d!==null&&bms.d>target){
   if(bms.l!==null&&bms.l>target+2&&bms.d<=bms.l-3.0&&bms.d<=target+2.0){
    unchanged.push('Lunch '+bolusObj.short+(bolusL!==null?' ('+bolusL+' u)':'')+' — pre-dinner BM ('+bms.d.toFixed(1)+') fell sharply from elevated pre-lunch ('+bms.l.toFixed(1)+'); fix breakfast bolus first.');
   }else if(intake===1){
    holds.push({title:'Lunch '+bolusObj.short,reason:'Pre-dinner BM '+bms.d.toFixed(1)+' mmol/L is elevated, but oral intake is reduced/unpredictable — hold bolus escalation until intake stabilises.'});
   }else{
    let notes=['Pre-dinner BM '+bms.d.toFixed(1)+' mmol/L (above target '+target.toFixed(1)+') is driven by lunch mealtime coverage.'];
    if(basalSched===1)notes.push('On BD basal ('+basalObj.short+'), also review morning basal ('+(basalAm!==null?basalAm+' u':'dose not entered')+') if afternoon highs persist.');
    if(st)notes.push('Steroid therapy: classic afternoon/pre-dinner steroid peak — consider increasing lunch bolus or adding morning NPH (Humulin I) per JBDS 08.');
    actions.push({priority:2,title:'Lunch '+bolusObj.short,dose:bolusL,step:calcUp(bolusL,bms.d,conservative),notes});
   }
  }else if(bms.d!==null){
   unchanged.push('Lunch '+bolusObj.short+(bolusL!==null?' ('+bolusL+' u)':'')+' — pre-dinner BM '+bms.d.toFixed(1)+' mmol/L is in target.');
  }
  // 4) Bedtime -> Dinner bolus
  if(bms.b!==null&&bms.b>target){
   if(bms.d!==null&&bms.d>target+2&&bms.b<=bms.d-3.0&&bms.b<=target+2.0){
    unchanged.push('Dinner '+bolusObj.short+(bolusD!==null?' ('+bolusD+' u)':'')+' — bedtime BM ('+bms.b.toFixed(1)+') fell markedly from pre-dinner ('+bms.d.toFixed(1)+'); fixing the pre-dinner high first will bring bedtime into target without risking nocturnal hypo.');
   }else if(intake===1){
    holds.push({title:'Dinner '+bolusObj.short,reason:'Bedtime BM '+bms.b.toFixed(1)+' mmol/L is elevated, but oral intake is reduced/unpredictable — hold bolus escalation until intake stabilises.'});
   }else{
    actions.push({priority:2,title:'Dinner '+bolusObj.short,dose:bolusD,step:calcUp(bolusD,bms.b,conservative),notes:['Bedtime BM '+bms.b.toFixed(1)+' mmol/L (above target '+target.toFixed(1)+') is driven by dinner mealtime coverage.']});
   }
  }else if(bms.b!==null){
   unchanged.push('Dinner '+bolusObj.short+(bolusD!==null?' ('+bolusD+' u)':'')+' — bedtime BM '+bms.b.toFixed(1)+' mmol/L is in target.');
  }
 }else if(reg===2){
  // PREMIX BD
  let amTriggers=[];
  if(bms.l!==null&&bms.l>target)amTriggers.push({name:'Pre-lunch',v:bms.l});
  if(bms.d!==null&&bms.d>target)amTriggers.push({name:'Pre-dinner',v:bms.d});
  if(amTriggers.length){
   if(intake===1){
    holds.push({title:'Morning '+premixObj.short,reason:'Daytime BMs are elevated ('+amTriggers.map(x=>x.name+' '+x.v.toFixed(1)).join(', ')+'), but oral intake is reduced/unpredictable — hold premix increase due to hypoglycaemia risk.'});
   }else{
    let peak=Math.max(...amTriggers.map(x=>x.v));
    let notes=[amTriggers.map(x=>x.name+' '+x.v.toFixed(1)).join(' and ')+' mmol/L (above target '+target.toFixed(1)+') are covered by the morning pre-breakfast premix dose.'];
    if(st&&bms.d!==null&&bms.d>target)notes.push('Steroid therapy: marked afternoon/pre-dinner hyperglycaemia is classic with morning steroids — adjust morning premix and review JBDS 08 steroid guidance.');
    actions.push({priority:1,title:'Morning '+premixObj.short+' (pre-breakfast)',dose:premixAm,step:calcUp(premixAm,peak,conservative),notes});
   }
  }else if(bms.l!==null||bms.d!==null){
   unchanged.push('Morning '+premixObj.short+(premixAm!==null?' ('+premixAm+' u)':'')+' — daytime pre-lunch/pre-dinner readings are in target.');
  }
  // Evening premix
  let pmDrivenByFasting=bms.f!==null&&bms.f>target;
  let pmDrivenByBedtime=bms.b!==null&&bms.b>target&&bms.f===null&&!(bms.d!==null&&bms.d>target+2&&bms.b<=bms.d-3.0&&bms.b<=target+2.0);
  if(pmDrivenByFasting||pmDrivenByBedtime){
   if(intake===1){
    holds.push({title:'Evening '+premixObj.short,reason:'Fasting/bedtime BM is elevated, but oral intake is reduced/unpredictable — hold premix increase due to nocturnal hypoglycaemia risk.'});
   }else{
    let peak=pmDrivenByFasting?bms.f:bms.b;
    let notes=[pmDrivenByFasting?'Fasting BM '+bms.f.toFixed(1)+' mmol/L (above target '+target.toFixed(1)+') is covered by the evening pre-dinner premix dose.':'Bedtime BM '+bms.b.toFixed(1)+' mmol/L is elevated (confirm fasting BM before further evening escalation).'];
    actions.push({priority:1,title:'Evening '+premixObj.short+' (pre-dinner)',dose:premixPm,step:calcUp(premixPm,peak,conservative),notes});
   }
  }else if(bms.f!==null){
   let extra=bms.b!==null&&bms.b>target?' (bedtime '+bms.b.toFixed(1)+' fell from pre-dinner '+(bms.d!==null?bms.d.toFixed(1):'—')+' — escalating evening premix risks nocturnal hypoglycaemia)':' — escalating evening premix risks nocturnal hypoglycaemia';
   unchanged.push('Evening '+premixObj.short+(premixPm!==null?' ('+premixPm+' u)':'')+' — fasting BM '+bms.f.toFixed(1)+' mmol/L is in target'+extra+'.');
  }
  if(actions.length>1){
   flags.push('Premixed insulin alters both rapid and intermediate components simultaneously — avoid aggressive simultaneous increases to both morning and evening doses.');
  }
 }else if(reg===1){
  // BASAL ONLY
  let bTitle=basalSched===0?basalObj.short+' (Basal)':basalObj.short+' (Evening basal)';
  let bDose=basalSched===0?basalDose:basalPm;
  let dayHighs=[['Pre-lunch',bms.l],['Pre-dinner',bms.d],['Bedtime',bms.b]].filter(x=>x[1]!==null&&x[1]>target);
  if(bms.f!==null&&bms.f>target){
   let notes=['Fasting BM '+bms.f.toFixed(1)+' mmol/L (above target '+target.toFixed(1)+') indicates insufficient overnight basal coverage.'];
   if(dayHighs.length)notes.push('Daytime readings ('+dayHighs.map(x=>x[0]+' '+x[1].toFixed(1)).join(', ')+') are also elevated — improving fasting glucose with basal titration often lowers the whole daytime baseline.');
   if(basalObj.longAct)notes.push(basalObj.ss);
   actions.push({priority:1,title:bTitle,dose:bDose,step:calcUp(bDose,bms.f,conservative),notes});
  }else if(bms.f!==null&&dayHighs.length){
   holds.push({title:bTitle+(bDose!==null?' ('+bDose+' u)':''),reason:'Fasting BM ('+bms.f.toFixed(1)+' mmol/L) is in target, while daytime BMs ('+dayHighs.map(x=>x[0]+' '+x[1].toFixed(1)).join(', ')+') are elevated. Do NOT blindly increase basal insulin (risk of overnight hypoglycaemia) — review mealtime bolus addition, oral therapy or refer to the inpatient diabetes team.'});
  }else if(bms.f===null&&dayHighs.length){
   holds.push({title:bTitle,reason:'Fasting BM not entered. Obtain a pre-breakfast reading before escalating basal insulin for daytime highs ('+dayHighs.map(x=>x[0]+' '+x[1].toFixed(1)).join(', ')+') to avoid overnight hypoglycaemia.'});
  }
 }

 // Render actions in priority order
 if(actions.length){
  if(pattern===1)out+='<p class="eyebrow" style="margin:14px 0 4px">Conditional — if this pattern repeats over 24 hours</p>';
  actions.sort((a,b)=>a.priority-b.priority);
  actions.forEach((a,idx)=>{
   let badgeLabel=(actions.length>1?'Priority '+(idx+1)+' · ':'')+(pattern===1?'Conditional increase':'Increase dose');
   out+=card('<span class="badge b-up">'+badgeLabel+'</span><br>Increase '+esc(a.title),fmtUp(a.dose,a.step)+list(a.notes),'rec-card');
  });
  if(actions.length>1&&reg===0){
   out+=note('<b>Basal-first clinical pearl:</b> When both fasting and daytime BMs are high, fixing basal insulin first often improves daytime readings too — avoid over-escalating every dose at once.','info');
  }
 }
 if(holds.length){
  out+=holds.map(h=>card('<span class="badge b-hold">Hold / review</span><br>'+esc(h.title),'<p>'+esc(h.reason)+'</p>','rec-card rec-hold')).join('');
 }
 if(unchanged.length){
  out+=card('<span class="badge b-same">Leave unchanged</span><br>Doses to keep unchanged',list(unchanged),'rec-card rec-same');
 }
 if(flags.length){
  out+=card('Clinical & safety considerations',list(flags)+refs('jbds','titration','belfast'));
 }
 out+=disc;
 document.getElementById('result').innerHTML=out;
 document.getElementById('result').scrollIntoView({behavior:'smooth'});
}
function assessment(){return heading('Admission assessment','Use the structured checklist for simulated or teaching cases.')+card('Patient context',sel('at','Diabetes type',['Unknown','Type 1','Type 2','Other'])+input('age','Age (years)','Optional','1')+input('eg','eGFR (mL/min/1.73 m²)','Optional','1')+sel('cfs','Clinical Frailty Scale',['Not assessed','1–3','4–5','6–7','8–9'])+check('aa','AKI / acute illness')+check('ai','Reduced intake / NBM')+check('as','SGLT2 inhibitor')+check('ag','GLP-1 / tirzepatide')+check('ap','Insulin pump')+check('ah','Hypoglycaemia history'))+'<button class="primary" onclick="assessResult()">Generate review checklist</button><div id="result"></div>'}
function assessResult(){let a=N('age'),e=N('eg');if(invalid(a,18,120)||invalid(e,0,200)){document.getElementById('result').innerHTML=note('Adult age or eGFR outside supported range.','urgent');return}let x=['Confirm exact medication names, devices, doses and last administration times.','Review BM trend, hydration and ketone testing needs.','Agree individual glucose target, monitoring frequency and escalation plan.'];if(+V('at')===1)x.push('Protect type 1 basal insulin coverage; check ketones when clinically indicated.');if(+V('at')===0)x.push('Clarify diabetes type; do not assume adult diabetes is type 2.');if(C('aa')||e!==null&&e<30)x.push('Review acute illness and renal drug dosing with pharmacy and local policy.');if(C('ai'))x.push('Risk of insulin/food mismatch: review meal dosing and fasting protocol.');if(C('as'))x.push('SGLT2: interrupt during major surgery/serious acute illness; check blood ketones.');if(C('ag'))x.push('GLP-1/GIP: assess nausea, intake, last dose and aspiration risk.');if(C('ap'))x.push('Pump: confirm safe self-management and alternative insulin coverage if removed.');if(C('ah')||+V('cfs')>=2)x.push('Prioritise avoiding hypoglycaemia; consider frailty, cognition, carers and treatment burden.');document.getElementById('result').innerHTML=card('Admission review',list(x)+refs('jbds','frail','sglt','glp'))}
function trendView(){return heading('24-hour glucose pattern','Enter timed BMs. Missing readings can be left blank.')+card('Day profile',input('f','Before breakfast','6.8')+input('l','Before lunch','13.5')+input('d','Before dinner','7.4')+input('b','Bedtime','8.2')+input('o','Overnight (optional)','')+input('target','Upper individual review threshold (mmol/L)','Required, e.g. 10')+'<button class="primary" onclick="trend()">Analyse pattern</button><button class="secondary" onclick="example()">Load fictional example</button>')+'<div id="result"></div>'}
function example(){['f','l','d','b','o','target'].forEach((id,i)=>document.getElementById(id).value=[6.8,13.5,7.4,8.2,'',10][i]);trend()}
function trend(){let a=['f','l','d','b','o'].map(N),t=N('target');if(a.every(x=>x===null)||a.some(x=>invalid(x,0,100))||t===null||invalid(t,4,30)){document.getElementById('result').innerHTML=note('Enter at least one BM and a plausible individual upper review threshold.','urgent');return}let names=['Fasting','Lunch','Dinner','Bedtime','Night'],focus=['Overnight basal and prior nocturnal readings','Breakfast bolus and intake','Lunch bolus and steroids','Dinner bolus and intake','Evening bolus and basal overlap'],x=[];a.forEach((v,i)=>{if(v!==null&&v<4)x.push(names[i]+': hypo priority; review treatment and preceding doses.');else if(v!==null&&v>t)x.push(names[i]+': investigate '+focus[i]+'.')});let max=Math.max(10,...a.filter(x=>x!==null));document.getElementById('result').innerHTML=card('Glucose profile','<div class="chart">'+a.map((v,i)=>'<div class="bar"><b>'+(v===null?'—':v.toFixed(1))+'</b><i style="height:'+(v===null?0:Math.max(3,v/max*100))+'px;background:'+(v!==null&&v<4?'#af2639':v!==null&&v>t?'#b27a20':'#087d70')+'"></i><small>'+names[i]+'</small></div>').join('')+'</div>')+card('Pattern prompts',list(x.length?x:['No entered reading crosses the chosen thresholds. Review missing data, trends and clinical context.'])+'<p class="mini">Basal–bolus example only. Confirm repeated patterns, actual insulin administration, meal timing and local plan. Premix and pump require separate review.</p>')}
function medView(){return heading('Non-insulin medications','Search class or generic name; use individual SmPC for dosing.')+'<input id="mq" class="search" placeholder="Search metformin, SGLT2, GLP-1…" oninput="filterMeds()"><div id="ml">'+medItems('')+'</div>'}
function medItems(q){return meds.filter(x=>x.join(' ').toLowerCase().includes(q.toLowerCase())).map(x=>card(x[0],'<span class="pill">'+esc(x[1])+'</span><p><b>Admission review:</b> '+esc(x[2])+'</p><p><b>Ongoing plan:</b> '+esc(x[3])+'</p>'+refs(x[4],'emc'))).join('')||'<p class="empty">No results.</p>'}
function filterMeds(){document.getElementById('ml').innerHTML=medItems(V('mq'))}
function scenarioView(){return heading('Ward scenarios','Select a pathway and use the linked national/local guidance.')+scenarios.map(x=>'<details class="card"><summary>'+esc(x[0])+'</summary><span class="pill">'+esc(x[1])+'</span>'+list(x[3])+refs(x[2])+'</details>').join('')}
function emergencyView(){return heading('Emergency pathways','Use the current approved local emergency chart immediately.')+note('<b>Do not delay urgent clinical assessment to complete the app.</b> This reference does not generate IV insulin, fluid or electrolyte prescriptions.','urgent')+emergency.map(x=>card(x[0],'<b>'+esc(x[1])+'</b>'+list(x[3])+refs(x[2]))).join('')}
function basalView(){return heading('Basal–bolus guide','Understand the components and calculate the total of an existing prescription.')+card('Basal vs bolus','<b>Basal insulin:</b> background glucose control, including overnight.<p><b>Bolus insulin:</b> meal coverage and selected corrections per prescribed plan.</p>'+note('Type 1 diabetes requires continuous insulin coverage. Never leave a patient without basal coverage when interrupting a pump or meal insulin.','info')+refs('nhs','nice1'))+card('Existing prescribed daily insulin (units)',input('ba','Basal dose total','0')+input('bb','Breakfast bolus','0')+input('bl','Lunch bolus','0')+input('bd','Dinner bolus','0')+input('bc','Other established daily insulin','0')+'<button class="primary" onclick="tot()">Calculate existing total</button><div id="result"></div>')+card('Before adjusting',list(['Reconcile dose actually administered and current product, brand and concentration.','Review 24–48 hour glucose trends and hypoglycaemia before changing.','Premixes are not a basal–bolus regimen; do not apply the same adjustment rules.','Follow local insulin initiation, conversion and titration charts.']))}
function tot(){let a=['ba','bb','bl','bd','bc'].map(N);if(a.every(x=>x===null)||a.some(x=>invalid(x,0,1000))){document.getElementById('result').innerHTML=note('Enter existing prescribed doses in units.','urgent');return}a=a.map(x=>x||0);let sum=a.reduce((s,x)=>s+x,0);let p=sum?100*a[0]/sum:0;document.getElementById('result').innerHTML='<div class="card"><div class="stat">'+Number(sum.toFixed(2))+' units/day</div><b>Existing prescribed total (not a recommendation)</b><div class="split"><i style="width:'+p+'%"></i><i style="width:'+(100-p)+'%"></i></div><p>Basal '+p.toFixed(0)+'% • Other '+(100-p).toFixed(0)+'%</p></div>'}
function frailView(){return heading('Frailty and older adults','Review goals, treatment burden and safe transition of care.')+scenarios.filter(x=>/Frailty|End of life|Discharge|AKI/.test(x[0])).map(x=>card(x[0],list(x[3])+refs(x[2]))).join('')}
function sourceView(){return heading('Sources & governance','Reference snapshot: 28 December 2026.')+note('<b>Version 1.3 – educational prototype.</b> No clinical validation or regulatory clearance; not intended for live prescribing, emergencies or patient-specific clinical decisions. No patient records are stored or transmitted. Use fictional entries only.')+card('Official references',Object.values(SOURCES).map(x=>'<p><a href="'+x[1]+'">'+esc(x[0])+' ↗</a></p>').join(''))+card('Scope and limits',list(['Adult non-critical care reference only. Excludes pregnancy, paediatrics and critical care prescribing.','BM review flags are conservative educational prompts; absence of a flag does not exclude an emergency.','Local HSC formulary, approved insulin titration charts, specialist pharmacy review and clinical safety testing are required before deployment. Numerical examples use a published NHS Trust reference; no Belfast-specific dose algorithm has been verified.','Drug availability and guideline revisions must be monitored. Product action durations are approximate.','All input remains in memory; changing screens or closing the app clears the case. External links open in your browser.']));
}
render();
