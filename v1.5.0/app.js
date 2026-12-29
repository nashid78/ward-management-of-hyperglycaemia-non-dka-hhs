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
const tiles=[['review','◎','BM & insulin review','Stack insulins & diabetes meds with BMs for dose advice'],['products','⊕','Insulin & injectables','Fiasp, Trulicity, Tresiba and more'],['assess','☷','Admission assessment','Structured risk and medication checks'],['trend','▥','Glucose patterns','Enter a 24-hour profile'],['meds','✚','Non-insulin medicines','Hold, review and restart considerations'],['emergency','!','Emergency pathways','Hypo, DKA, HHS and IV insulin'],['scenarios','↔','Ward scenarios','Fasting, steroids, AKI, frailty and feeding'],['basal','∑','Basal–bolus guide','Understand regimen and existing doses'],['frail','♡','Older adults & frailty','Individualised goals and discharge'],['sources','↗','Guidelines & safety','JBDS, NICE, product guidance'],['sickday','▦','AKI & sick-day meds','One table: which diabetes medicines to hold'],['eol','☾','End-of-life hyperglycaemia','Relaxed targets and simplified insulin'],['steroidguide','☀','Steroid hyperglycaemia','JBDS 08 quick card']];
function go(p,back=false){if(p!==page&&!back)trail.push(page);page=p;render();window.scrollTo(0,0)}
window.appBack=()=>{go(trail.pop()||'home',true)};
function render(){
 nav.innerHTML=[['home','⌂','Home'],['review','◎','BM review'],['products','⊕','Drugs'],['emergency','!','Urgent']].map(x=>'<button onclick="go(\''+x[0]+'\')" class="'+(page===x[0]?'active':'')+'"><span>'+x[1]+'</span>'+x[2]+'</button>').join('');
 const views={home,products:productView,review:reviewView,sickday:sickDayView,eol:eolView,steroidguide:steroidGuideView,assess:assessment,trend:trendView,meds:medView,emergency:emergencyView,scenarios:scenarioView,basal:basalView,frail:frailView,sources:sourceView};
 main.innerHTML=(views[page]||home)();if(page==='review')renderMedStack();
}
function home(){let daily=['review','products','scenarios','emergency'];return '<div class="hero"><h1>Ward diabetes,<br>made simpler.</h1><p>Choose a task to get started.</p></div><div class="grid">'+daily.map(id=>{let x=tiles.find(t=>t[0]===id);return '<button class="tile" onclick="go(\''+x[0]+'\')"><span class="emoji">'+x[1]+'</span><b>'+x[2]+'</b><small>'+x[3]+'</small></button>'}).join('')+'</div><details class="card" open><summary>More tools & reference</summary><div class="grid">'+tiles.filter(x=>!daily.includes(x[0])).map(x=>'<button class="tile" onclick="go(\''+x[0]+'\')"><span class="emoji">'+x[1]+'</span><b>'+x[2]+'</b><small>'+x[3]+'</small></button>').join('')+'</div></details>'+note('<b>Educational review build.</b> Use fictional cases; not validated for prescribing. Follow local HSC guidance.')} 
function productView(){return heading('Insulin & injectables','Search a brand or generic name. See action, duration and ward precautions.')+guideLinks()+'<input class="search" id="query" placeholder="Search Fiasp, Trulicity, Lantus…" oninput="filterProducts()" aria-label="Search medications"><div id="productList">'+productItems('')+'</div>'+note('Action durations are approximate and dose/product dependent. Check exact pen, concentration, SmPC and availability.','info')}
function productItems(q){let a=products.filter(x=>x.join(' ').toLowerCase().includes(q.toLowerCase()));return a.length?a.map(x=>'<details class="card" '+(a.length===1?'open':'')+'><summary>'+esc(x[0])+'<span style="display:block;font-size:12px;color:#536a6a;font-weight:500;margin:4px 0">'+esc(x[1])+' · '+esc(x[2])+'</span></summary><p>'+esc(x[3])+'</p><div class="ref"><a href="'+x[4]+'">Product / clinical reference ↗</a></div></details>').join(''):'<p class="empty">No matching medicine. Try a generic or brand name.</p>'}
function filterProducts(){document.getElementById('productList').innerHTML=productItems(V('query'))}

/* ===== v1.4.1 stackable multi-modality medication builder ===== */
const MED_GROUPS=[
 {label:'Basal insulins',cls:'basal',items:[
  {id:'lantus',name:'Lantus (glargine U100)',short:'Lantus'},
  {id:'toujeo',name:'Toujeo (glargine U300)',short:'Toujeo',ss:'Toujeo (glargine U300) takes 2–4 days to reach steady state — do not adjust more frequently than every 3 days.'},
  {id:'levemir',name:'Levemir (detemir)',short:'Levemir'},
  {id:'tresiba',name:'Tresiba (degludec)',short:'Tresiba',ss:'Tresiba (degludec) has an ultra-long half-life and takes 3–4 days to reach steady state — do not adjust more frequently than every 3 days.'},
  {id:'nph',name:'Humulin I / Insulatard (NPH)',short:'Humulin I / Insulatard'},
  {id:'glargbio',name:'Abasaglar / Semglee (glargine biosimilar)',short:'Abasaglar / Semglee'}]},
 {label:'Rapid / Short-acting bolus insulins',cls:'bolus',items:[
  {id:'novorapid',name:'NovoRapid (aspart)',short:'NovoRapid'},
  {id:'humalog',name:'Humalog (lispro)',short:'Humalog'},
  {id:'fiasp',name:'Fiasp (faster aspart)',short:'Fiasp'},
  {id:'apidra',name:'Apidra (glulisine)',short:'Apidra'},
  {id:'soluble',name:'Actrapid / Humulin S (soluble)',short:'Actrapid / Humulin S'}]},
 {label:'Premixed insulins',cls:'premix',items:[
  {id:'novomix30',name:'NovoMix 30',short:'NovoMix 30'},
  {id:'mix25',name:'Humalog Mix25',short:'Humalog Mix25'},
  {id:'mix50',name:'Humalog Mix50',short:'Humalog Mix50'},
  {id:'m3',name:'Humulin M3',short:'Humulin M3'}]},
 {label:'Insulin pump',cls:'pump',items:[
  {id:'pump',name:'Insulin pump (CSII)',short:'Insulin pump (CSII)'}]},
 {label:'Sulfonylureas',cls:'su',items:[
  {id:'gliclazide',name:'Gliclazide (standard / MR)',short:'Gliclazide'},
  {id:'glimepiride',name:'Glimepiride',short:'Glimepiride'},
  {id:'glipizide',name:'Glipizide',short:'Glipizide'}]},
 {label:'Biguanide',cls:'metformin',items:[
  {id:'metformin',name:'Metformin (standard / MR)',short:'Metformin'}]},
 {label:'SGLT2 inhibitors',cls:'sglt2',items:[
  {id:'empa',name:'Empagliflozin',short:'Empagliflozin'},
  {id:'dapa',name:'Dapagliflozin',short:'Dapagliflozin'},
  {id:'cana',name:'Canagliflozin',short:'Canagliflozin'},
  {id:'ertu',name:'Ertugliflozin',short:'Ertugliflozin'}]},
 {label:'DPP-4 inhibitors',cls:'dpp4',items:[
  {id:'lina',name:'Linagliptin',short:'Linagliptin'},
  {id:'sita',name:'Sitagliptin',short:'Sitagliptin'},
  {id:'alo',name:'Alogliptin',short:'Alogliptin'},
  {id:'saxa',name:'Saxagliptin',short:'Saxagliptin'},
  {id:'vilda',name:'Vildagliptin',short:'Vildagliptin'}]},
 {label:'GLP-1 / GIP receptor agonists',cls:'glp1',items:[
  {id:'sema',name:'Semaglutide (Ozempic / Rybelsus)',short:'Semaglutide'},
  {id:'dula',name:'Dulaglutide (Trulicity)',short:'Dulaglutide'},
  {id:'lira',name:'Liraglutide (Victoza)',short:'Liraglutide'},
  {id:'tirz',name:'Tirzepatide (Mounjaro)',short:'Tirzepatide'}]},
 {label:'Thiazolidinedione',cls:'tzd',items:[
  {id:'pio',name:'Pioglitazone',short:'Pioglitazone'}]},
 {label:'Meglitinide',cls:'meglitinide',items:[
  {id:'repag',name:'Repaglinide',short:'Repaglinide'}]}
];
const MED_BY_ID={};
MED_GROUPS.forEach(g=>g.items.forEach(it=>{MED_BY_ID[it.id]={...it,cls:g.cls,group:g.label};}));
const TIMINGS=['Pre-breakfast / Morning','Pre-lunch / Midday','Pre-dinner / Evening','Bedtime / Night','Twice daily (Morning + Evening)','Three times daily (With meals)','Once weekly','Continuous (Pump)'];
const TIMING_SHORT=['Morning','Midday','Evening','Bedtime','BD','TDS','Weekly','Pump'];
const INSULIN_CLS=['basal','bolus','premix','pump'];
const PRESETS={
 basalbolus:[['lantus','3'],['novorapid','0'],['novorapid','1'],['novorapid','2']],
 premix:[['novomix30','0'],['novomix30','2']],
 basalorals:[['lantus','3'],['metformin','4']],
 orals:[['metformin','4'],['gliclazide','0']]
};
let medStack=PRESETS.basalbolus.map(x=>({med:x[0],dose:'',time:x[1]}));
let medSeq=0;
function medOptions(sel){
 return '<option value="">Select insulin or diabetes medicine…</option>'+MED_GROUPS.map(g=>'<optgroup label="'+esc(g.label)+'">'+g.items.map(it=>'<option value="'+it.id+'"'+(it.id===sel?' selected':'')+'>'+esc(it.name)+'</option>').join('')+'</optgroup>').join('');
}
function unitFor(med){const m=MED_BY_ID[med];if(!m)return '';return INSULIN_CLS.includes(m.cls)?'u':'mg';}
function placeholderFor(med){const m=MED_BY_ID[med];if(!m)return 'e.g. dose';if(INSULIN_CLS.includes(m.cls))return 'e.g. 12';if(m.cls==='metformin')return 'e.g. 1000';if(m.cls==='su')return 'e.g. 80';if(m.cls==='glp1')return 'e.g. 1';return 'e.g. 10';}
function medRowHtml(r,i){
 const u=unitFor(r.med);
 return '<div class="med-row" data-idx="'+i+'">'
  +'<div class="med-row-head"><span class="med-row-num">Medicine '+(i+1)+'</span><button type="button" class="rm-btn" aria-label="Remove medicine '+(i+1)+'" title="Remove" onclick="removeMed('+i+')">×</button></div>'
  +'<label for="medDrug'+i+'">Medication / modality</label>'
  +'<select id="medDrug'+i+'" class="med-drug" onchange="onMedChange('+i+')">'+medOptions(r.med)+'</select>'
  +'<div class="row med-row-fields"><div><label for="medDose'+i+'">Usual dose</label><div class="dose-wrap"><input id="medDose'+i+'" class="med-dose" type="number" inputmode="decimal" step="any" min="0" placeholder="'+placeholderFor(r.med)+'" value="'+esc(r.dose)+'" oninput="onDoseInput('+i+')"><span class="unit-suffix" id="medUnit'+i+'">'+u+'</span></div></div>'
  +'<div><label for="medTime'+i+'">Timing</label><select id="medTime'+i+'" class="med-time" onchange="onTimeChange('+i+')">'+TIMINGS.map((t,k)=>'<option value="'+k+'"'+(String(k)===String(r.time)?' selected':'')+'>'+t+'</option>').join('')+'</select></div></div>'
  +'</div>';
}
function renderMedStack(){
 const box=document.getElementById('medStack');
 if(!box)return;
 box.innerHTML=medStack.length?medStack.map(medRowHtml).join(''):'<p class="empty med-empty">No medicines added. Tap a quick-fill preset or <b>+ Add insulin or diabetes med</b> to build the regimen.</p>';
}
function syncStackFromDom(){
 medStack.forEach((r,i)=>{
  const d=document.getElementById('medDrug'+i),o=document.getElementById('medDose'+i),t=document.getElementById('medTime'+i);
  if(d)r.med=d.value;if(o)r.dose=o.value;if(t)r.time=t.value;
 });
}
function onMedChange(i){
 syncStackFromDom();
 const r=medStack[i];
 const u=document.getElementById('medUnit'+i);if(u)u.textContent=unitFor(r.med);
 const o=document.getElementById('medDose'+i);if(o)o.placeholder=placeholderFor(r.med);
 const m=MED_BY_ID[r.med];
 const t=document.getElementById('medTime'+i);
 if(m&&t){
  if(m.cls==='pump'){t.value='7';r.time='7';}
  else if(m.cls==='glp1'&&['sema','dula'].includes(m.id)&&r.time!=='6'){/* weekly agents may also be daily oral semaglutide; leave timing editable */}
 }
}
function onDoseInput(i){const o=document.getElementById('medDose'+i);if(o&&medStack[i])medStack[i].dose=o.value;}
function onTimeChange(i){
 const t=document.getElementById('medTime'+i);if(t&&medStack[i])medStack[i].time=t.value;
 syncStackFromDom();
 const r=medStack[i]; if(!r)return;
 const m=MED_BY_ID[r.med]; if(!m)return;
 const multi=(m.cls==='bolus'&&String(r.time)==='5')||((m.cls==='basal'||m.cls==='premix')&&String(r.time)==='4');
 if(!multi)return;
 const before=medStack.length;
 medStack=medStack.filter((x,j)=>j===i||!(MED_BY_ID[x.med]&&MED_BY_ID[x.med].cls===m.cls&&String(x.dose??'').trim()===''));
 if(medStack.length!==before)renderMedStack();
}
function addMed(){
 syncStackFromDom();
 medStack.push({med:'',dose:'',time:'0'});
 renderMedStack();
 const el=document.getElementById('medDrug'+(medStack.length-1));if(el)el.focus();
}
function removeMed(i){
 syncStackFromDom();
 medStack.splice(i,1);
 renderMedStack();
}
function applyPreset(name){
 if(name==='clear')medStack=[];
 else medStack=(PRESETS[name]||[]).map(x=>({med:x[0],dose:'',time:x[1]}));
 renderMedStack();
 const res=document.getElementById('result');if(res)res.innerHTML='';
}
function syncRegimen(){renderMedStack();}
function clearReview(){medStack=PRESETS.basalbolus.map(x=>({med:x[0],dose:'',time:x[1]}));go('review',true);}
function reviewView(){
 return heading('BM & insulin review','Stack every insulin and diabetes medicine the patient takes, with usual doses and timings, then enter timed BMs to see which medicines to adjust and by how much.')
  +card('1 · Patient & Current Diabetes Medicines',
   '<div>'+sel('dtype','Diabetes type',['Type 2','Type 1','Other / uncertain'])+'</div>'
   +'<label style="margin-top:14px">Quick-fill presets</label>'
   +'<div class="preset-row">'
   +'<button type="button" class="preset-btn" onclick="applyPreset(\'basalbolus\')">Basal–bolus</button>'
   +'<button type="button" class="preset-btn" onclick="applyPreset(\'premix\')">Premix BD</button>'
   +'<button type="button" class="preset-btn" onclick="applyPreset(\'basalorals\')">Basal + Orals</button>'
   +'<button type="button" class="preset-btn" onclick="applyPreset(\'orals\')">Orals only</button>'
   +'<button type="button" class="preset-btn preset-clear" onclick="applyPreset(\'clear\')">Clear</button>'
   +'</div>'
   +'<p class="mini">Add every insulin and oral / injectable diabetes medicine as its own row. For separate meal doses, enter one row per timing (e.g. NovoRapid at breakfast, lunch and dinner). If the same dose is given with every meal, choose <b>Three times daily (With meals)</b> on one bolus row; for a basal or premixed insulin given morning and evening, choose <b>Twice daily (Morning + Evening)</b>. Each dose is then advised separately, in units.</p>'
   +'<div id="medStack" class="med-stack"></div>'
   +'<button type="button" class="secondary add-med-btn" onclick="addMed()">+ Add insulin or diabetes med</button>')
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
   +check('sick','Severe acute illness / sepsis / vomiting / unstable')
   +check('hyp','Recent hypoglycaemia (<4.0)')
   +check('aki','AKI / eGFR <30')
   +check('st','Steroid therapy (prednisolone / dex)')
   +check('sg','Taking SGLT2 inhibitor')
   +check('frail','Frailty / elderly / high hypo risk')
   +'</div>'
   +'<div class="btn-row"><button class="primary" onclick="review()">Get dose advice</button><button class="secondary" onclick="clearReview()">Clear</button></div>')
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
const unitWord=(n,unit)=>unit==='u'?(n===1?'unit':'units'):unit;
function upText(dose,s,unit='u'){
 const delta=s.minInc===s.maxInc?'+'+s.minInc+' '+unitWord(s.minInc,unit):'+'+s.minInc+' to +'+s.maxInc+' '+unitWord(s.maxInc,unit);
 const range=s.newMin===s.newMax?String(s.newMin):s.newMin+'–'+s.newMax;
 return 'Increase by '+delta+' ('+dose+' '+unit+' → '+range+' '+unit+')';
}
function downText(dose,s,unit='u'){
 const delta=s.minDec===s.maxDec?'−'+s.minDec+' '+unitWord(s.minDec,unit):'−'+s.minDec+' to −'+s.maxDec+' '+unitWord(s.maxDec,unit);
 const range=s.newLow===s.newHigh?String(s.newLow):s.newLow+'–'+s.newHigh;
 return 'Reduce by '+delta+' ('+dose+' '+unit+' → '+range+' '+unit+')';
}
const ENTER_DOSE_TXT='Enter current dose (units) above to get exact unit adjustment';
function fmtUp(dose,s,unit='u'){
 if(!s)return '<div class="dose-change">'+ENTER_DOSE_TXT+'</div>';
 let range=s.newMin===s.newMax?s.newMin+' '+unit:s.newMin+'–'+s.newMax+' '+unit;
 let delta=s.minInc===s.maxInc?'+'+s.minInc+' '+unit+(s.minInc===1?'':'s').replace('mgs','mg'):'+'+s.minInc+' to +'+s.maxInc+' '+unit+(unit==='u'?'s':'');
 if(unit==='u')delta=s.minInc===s.maxInc?'+'+s.minInc+' unit'+(s.minInc===1?'':'s'):'+'+s.minInc+' to +'+s.maxInc+' units';
 return '<div class="dose-change">'+dose+' '+unit+' &rarr; '+range+' <span class="delta d-up">'+delta+'</span></div>';
}
function fmtDown(dose,s,unit='u'){
 if(!s)return '<div class="dose-change">'+ENTER_DOSE_TXT+'</div>';
 let range=s.newLow===s.newHigh?s.newLow+' '+unit:s.newLow+'–'+s.newHigh+' '+unit;
 let delta=unit==='u'?(s.minDec===s.maxDec?'−'+s.minDec+' unit'+(s.minDec===1?'':'s'):'−'+s.minDec+' to −'+s.maxDec+' units'):(s.minDec===s.maxDec?'−'+s.minDec+' '+unit:'−'+s.minDec+' to −'+s.maxDec+' '+unit);
 return '<div class="dose-change">'+dose+' '+unit+' &rarr; '+range+' <span class="delta d-down">'+delta+'</span></div>';
}
function bmStrip(bms,target){
 let labels=[['Fasting',bms.f],['Pre-lunch',bms.l],['Pre-dinner',bms.d],['Bedtime',bms.b],['Overnight',bms.o]];
 return '<div class="bm-strip">'+labels.filter(x=>x[1]!==null).map(x=>{
  let cls=x[1]<4?'bm-low':x[1]>target?'bm-high':'bm-ok';
  return '<div class="bm-chip '+cls+'"><b>'+x[1].toFixed(1)+'</b><small>'+x[0]+'</small></div>';
 }).join('')+'</div>';
}


function review(){
 syncStackFromDom();
 const dtype=+V('dtype'),pattern=+V('pattern'),intake=+V('intake');
 const bms={f:N('bmF'),l:N('bmL'),d:N('bmD'),b:N('bmB'),o:N('bmO')};
 const ket=N('ket');
 const rawTarget=N('upperTarget');
 const target=rawTarget===null?10:rawTarget;
 const sick=C('sick'),hyp=C('hyp'),aki=C('aki'),st=C('st'),sg=C('sg'),frail=C('frail');
 const allBms=Object.values(bms).filter(x=>x!==null);
 const res=document.getElementById('result');
 const show=()=>{res.scrollIntoView({behavior:'smooth'});};
 if(!allBms.length||allBms.some(x=>invalid(x,0,100))||invalid(ket,0,20)||invalid(target,6,18)){
  res.innerHTML=note('Enter at least one plausible BM (0–100 mmol/L), upper target (6–18 mmol/L) and valid optional ketones (0–20 mmol/L).','urgent');
  return;
 }
 // Build stacked medication list
 const rows=[];
 let badDose=false,missingMed=false;
 medStack.forEach((r,i)=>{
  const m=MED_BY_ID[r.med];
  const doseStr=String(r.dose??'').trim();
  const dose=doseStr===''?null:Number(doseStr);
  if(!m){ if(doseStr!=='')missingMed=true; return; }
  if(dose!==null&&(!Number.isFinite(dose)||dose<0||dose>2000))badDose=true;
  const t=String(r.time);
  rows.push({i,med:r.med,m,cls:m.cls,short:m.short,name:m.name,dose,time:t,unit:INSULIN_CLS.includes(m.cls)?'u':'mg',
   label:m.short+' — '+TIMING_SHORT[+t],action:null,reasons:[],change:''});
 });
 if(missingMed){res.innerHTML=note('A row has a dose but no medicine selected. Choose the medication / modality for every row, or remove the empty row.','urgent');return;}
 if(badDose){res.innerHTML=note('Check doses — enter a number between 0 and 2000 for each medicine.','urgent');return;}
 if(!rows.length){res.innerHTML=note('Add at least one insulin or diabetes medicine in section 1 (use a quick-fill preset or <b>+ Add insulin or diabetes med</b>).','urgent');return;}

 const insulinEntered=rows.some(r=>INSULIN_CLS.includes(r.cls));
 const allInsulinBlank=insulinEntered&&rows.filter(r=>INSULIN_CLS.includes(r.cls)).every(r=>r.dose===null);
 const anyDoseEntered=rows.some(r=>r.dose!==null);
 if(anyDoseEntered||allInsulinBlank){
  for(let k=rows.length-1;k>=0;k--){ if(INSULIN_CLS.includes(rows[k].cls)&&rows[k].dose===null) rows.splice(k,1); }
 }
 {
  const expanded=[];
  rows.forEach(r=>{
   if(r.dose!==null&&r.cls==='bolus'&&r.time==='5'){
    [['0','Breakfast'],['1','Lunch'],['2','Dinner']].forEach(([t,nm])=>expanded.push({...r,time:t,srcTime:'5',reasons:[],change:'',action:null,label:r.short+' — '+nm+' ('+r.dose+' u)'}));
   }else if(r.dose!==null&&(r.cls==='basal'||r.cls==='premix')&&r.time==='4'){
    [['0','Morning'],[r.cls==='basal'?'3':'2','Evening']].forEach(([t,nm])=>expanded.push({...r,time:t,srcTime:'4',reasons:[],change:'',action:null,label:r.short+' — '+nm+' ('+r.dose+' u)'}));
   }else expanded.push(r);
  });
  rows.length=0; expanded.forEach(x=>rows.push(x));
 }
 const dosePrompt=allInsulinBlank?note('<b>Enter the patient\'s current insulin dose(s) in units above to calculate exact unit adjustments.</b>','urgent'):'';
 if(!rows.length){
  res.innerHTML=dosePrompt||note('Add at least one insulin or diabetes medicine in section 1 (use a quick-fill preset or <b>+ Add insulin or diabetes med</b>).','urgent');
  return;
 }

 const disc='<p class="mini" style="margin-top:12px">Educational reference — verify against local HSCNI / Trust insulin chart and diabetes team advice before prescribing.</p>';
 let out=dosePrompt+bmStrip(bms,target);
 const maxBm=Math.max(...allBms),minBm=Math.min(...allBms);
 const insulinRows=rows.filter(r=>INSULIN_CLS.includes(r.cls));
 const nonInsulin=rows.filter(r=>!INSULIN_CLS.includes(r.cls));
 const hasInsulin=insulinRows.length>0;
 const hasBasal=rows.some(r=>r.cls==='basal');
 const hasBolus=rows.some(r=>r.cls==='bolus');
 const hasPremix=rows.some(r=>r.cls==='premix');
 const hasPump=rows.some(r=>r.cls==='pump');
 const hypoNow=minBm<4.0||hyp;
 const nbm=intake===2, reduced=intake===1;
 const ketRaised=ket!==null&&ket>=0.6;
 const sgltStacked=rows.some(r=>r.cls==='sglt2');
 const sgltPresent=sg||sgltStacked;
 const anyBmOver11=allBms.some(x=>x>11.0);
 const ketMidUnwell=ket!==null&&ket>=1.5&&ket<3.0&&sick;
 const euglyDka=sgltPresent&&sick&&ketRaised&&!anyBmOver11;
 const emergency=(ket!==null&&ket>=3.0)||ketMidUnwell||maxBm>=30.0||(sick&&(anyBmOver11||ketRaised));
 const ketoneHold=!emergency&&ket!==null&&ket>=0.6&&ket<3.0;
 const sickDay=sick&&!emergency&&!ketoneHold;
 const setA=(r,a,reason,change)=>{r.action=a;if(reason)r.reasons.push(reason);if(change)r.change=change;};
 const doseTxt=r=>r.dose!==null?r.dose+' '+r.unit:'dose not entered';

 // ---- Non-insulin safety holds (always evaluated, including during emergency / ketone holds) ----
 function safetyForNonInsulin(){
  nonInsulin.forEach(r=>{
   const c=r.cls;
   if(c==='sglt2'){
    const why=[];
    if(sick)why.push('severe acute illness / sepsis / vomiting');
    if(nbm||reduced)why.push(nbm?'nil by mouth / vomiting':'reduced oral intake');
    if(aki)why.push('AKI / eGFR <30');
    if(ketRaised)why.push('blood ketones '+ket.toFixed(1)+' mmol/L (≥0.6)');
    if(why.length)setA(r,'HOLD','HOLD '+r.short+' immediately: '+why.join(', ')+' — SGLT2 inhibitors carry a risk of euglycaemic DKA. Check ketones and follow local sick-day rules; restart only when eating and drinking normally and recovered.');
    else if(hypoNow)setA(r,'KEEP','Low intrinsic hypoglycaemia risk. No change; review alongside the hypoglycaemia plan.');
    else setA(r,'KEEP','No sick-day hold criteria met. SGLT2 inhibitors are not used for acute inpatient dose titration; continue only if the patient is well, eating and drinking, and renal function is stable.');
   }else if(c==='metformin'){
    const why=[];
    if(aki)why.push('AKI / eGFR <30');
    if(sick)why.push('severe acute illness / sepsis / vomiting');
    if(nbm)why.push('nil by mouth');
    if(why.length)setA(r,'HOLD','HOLD '+r.short+': '+why.join(', ')+' — risk of lactic acidosis. Review renal function before restarting.');
    else if(reduced)setA(r,'REVIEW','Reduced / unpredictable intake: review metformin (GI tolerance, hydration, renal function) and hold if intake remains poor or the patient deteriorates.');
    else setA(r,'KEEP','No hold criteria (AKI, acute illness or nil by mouth). Metformin is not rapidly titrated for acute inpatient hyperglycaemia — keep the usual dose.');
   }else if(c==='su'||c==='meglitinide'){
    const why=[];
    if(minBm<4.0||hyp)why.push('hypoglycaemia');
    if(nbm)why.push('nil by mouth');
    if(reduced)why.push('reduced oral intake');
    if(aki)why.push('AKI / eGFR <30');
    if(frail&&minBm<6.0)why.push('frailty with low-normal BMs');
    if(why.length){
     const verb=(minBm<4.0||hyp)?'HOLD / REDUCE':'HOLD';
     setA(r,verb==='HOLD'?'HOLD':'REDUCE',verb+' '+r.short+': '+why.join(', ')+' — sulfonylureas / meglitinides can cause prolonged hypoglycaemia, especially with renal impairment or poor intake.');
    }else if(sick){
     setA(r,'REVIEW','Severe acute illness / sepsis / vomiting: review '+r.short+'. Hold or reduce if oral intake is reduced, the patient is nil by mouth, or there is hypoglycaemia or AKI — sulfonylureas can cause prolonged hypoglycaemia.');
    }
   }else if(c==='glp1'){
    if(nbm||reduced)setA(r,'HOLD','HOLD '+r.short+': '+(nbm?'nil by mouth / vomiting':'reduced intake')+' — GLP-1 / GIP receptor agonists slow gastric emptying and worsen nausea; hold while intake is poor or with acute GI illness.');
    else if(sick)setA(r,'REVIEW','Acutely unwell: review '+r.short+' (hydration, nausea, renal function). Not used for acute inpatient dose titration.');
    else setA(r,'KEEP','No rapid inpatient titration of '+r.short+' — keep the usual dose and timing; not used for acute inpatient glucose correction.');
   }else if(c==='tzd'){
    setA(r,'KEEP','Pioglitazone has a slow onset and is not used for acute inpatient titration. Caution or hold if fluid overload / heart failure.');
   }else if(c==='dpp4'){
    const renal=['sita','alo','saxa','vilda'].includes(r.med);
    if(aki&&renal)setA(r,'REVIEW','Renal dose adjustment: reduce '+r.short+' in eGFR <30 (check SmPC). Low hypoglycaemia risk.');
    else if(aki)setA(r,'KEEP','Linagliptin requires no renal dose adjustment. Low hypoglycaemia risk — keep unchanged.');
    else setA(r,'KEEP','Low hypoglycaemia risk; DPP-4 inhibitors are not rapidly titrated for inpatient hyperglycaemia — keep unchanged.'+(renal?' Check renal function (dose reduction if eGFR <30).':''));
   }
  });
 }

 const lowTimes=[];
 if(bms.o!==null&&bms.o<4.0)lowTimes.push(['o','Overnight',bms.o]);
 if(bms.f!==null&&bms.f<4.0)lowTimes.push(['f','Pre-breakfast',bms.f]);
 if(bms.l!==null&&bms.l<4.0)lowTimes.push(['l','Pre-lunch',bms.l]);
 if(bms.d!==null&&bms.d<4.0)lowTimes.push(['d','Pre-dinner',bms.d]);
 if(bms.b!==null&&bms.b<4.0)lowTimes.push(['b','Bedtime',bms.b]);

 function summaryHtml(title){
  const badge={ENTER:['b-review','Enter dose'],INCREASE:['b-up','Increase'],REDUCE:['b-down','Reduce'],HOLD:['b-hold','Hold'],HOLDVR:['b-hold','Hold / VRIII'],REVIEW:['b-review','Review / consider'],SWITCH:['b-switch','Switch / review'],ADJUST:['b-switch','Review / adjust'],CONTINUE:['b-cont','Continue basal'],KEEP:['b-same','Keep unchanged']};
  return '<section class="card med-summary"><h3>'+title+'</h3><div class="med-actions">'+rows.map(r=>{
   const b=badge[r.action]||badge.KEEP;
   return '<div class="med-action ma-'+String(r.action||'KEEP').toLowerCase()+'"><div class="med-action-top"><b>'+esc(r.label)+'</b><span class="badge '+b[0]+'">'+b[1]+'</span></div>'
    +'<div class="mini">Usual dose: '+esc(doseTxt(r))+' · '+esc(TIMINGS[+r.time]||'')+'</div>'
    +(r.change?'<div class="dose-change">'+r.change+'</div>':'')
    +(r.reasons.length?'<ul>'+r.reasons.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')
    +'</div>';
  }).join('')+'</div></section>';
 }


 const BASAL_CONTINUE_TXT='Continue usual long-acting basal insulin (including alongside VRIII / DKA protocol) — do NOT omit basal insulin unless active/imminent hypoglycaemia.';
 function markBasalContinue(r,extra){
  r.action='CONTINUE';
  r.change='';
  if(!r.reasons.includes(BASAL_CONTINUE_TXT)) r.reasons.unshift(BASAL_CONTINUE_TXT);
  if(extra&&!r.reasons.includes(extra)) r.reasons.push(extra);
  if(dtype===1){const t='Type 1 diabetes: never stop or omit basal insulin — reduce rather than omit if there is hypoglycaemia.'; if(!r.reasons.includes(t)) r.reasons.push(t);}
 }
 function premixSwitchReasons(r){
  const bits=[
   'Do not simply omit all insulin while BMs are high (risk of worsening hyperglycaemia / ketosis), and do not escalate a fixed premix while intake is unpredictable (risk of delayed hypoglycaemia, including wide swings such as 18.0 falling to 6.0).',
   'Option 1 — convert temporarily to basal–bolus: continue basal insulin safely, give rapid-acting bolus only when eating, and add correction doses for high BMs.',
   'Option 2 — start VRIII if nil by mouth, vomiting, or persistent marked hyperglycaemia (for example above 14–16 mmol/L) with poor intake, and continue basal insulin alongside VRIII.',
   'Option 3 — reduce the premix dose if eating small amounts (a smaller unit dose, guided by the inpatient diabetes team) and add correction-dose rapid-acting insulin, with inpatient diabetes team review.'
  ];
  if(r.dose!==null&&r.dose>0){
   const lo=Math.max(1,Math.round(r.dose*0.5)), hi=Math.max(lo,Math.round(r.dose*0.8));
   bits[3]='Option 3 — if eating small amounts, reduce '+r.short+' from '+r.dose+' u to about '+lo+'–'+hi+' u, add correction-dose rapid-acting insulin, and ask the inpatient diabetes team to review.';
  }
  return bits;
 }
 function markPremixSwitch(r){
  r.action='SWITCH'; r.change='';
  premixSwitchReasons(r).forEach(x=>{if(!r.reasons.includes(x)) r.reasons.push(x);});
 }
 function markBolusAdjust(r,nbmNow){
  if(nbmNow){
   setA(r,'HOLDVR','Nil by mouth / vomiting — pause this mealtime bolus while not eating or while moving to VRIII. Continue long-acting basal insulin. Do not omit all insulin if BMs are high; use the VRIII / correction plan.');
  }else{
   setA(r,'ADJUST','Reduced / unpredictable oral intake: give the mealtime bolus in proportion to what the patient actually eats, and use prescribed correction doses for high BMs. Do not escalate the usual mealtime dose, and never hold long-acting basal insulin.');
  }
 }
 function protectBasal(){
  rows.forEach(r=>{ if(r.cls==='basal' && (r.action==='HOLD'||r.action==='HOLDVR')) markBasalContinue(r); });
 }

 // ================= 1. EMERGENCY OVERRIDE =================
 if(emergency){
  safetyForNonInsulin();
  rows.forEach(r=>{
   if(r.action) return;
   if(r.cls==='basal'){ markBasalContinue(r); return; }
   if(r.cls==='pump'){ setA(r,'REVIEW','Insulin pump: do not stop insulin delivery without an alternative plan. Continue basal insulin delivery if the pump is safe, or give subcutaneous basal, and contact the diabetes specialist team. Never omit basal insulin in Type 1 diabetes.'); return; }
   if(r.cls==='premix'){
    if(nbm) setA(r,'HOLDVR','Nil by mouth / vomiting or moving to VRIII — pause premixed insulin and use the DKA / HHS / VRIII pathway. Continue any long-acting basal insulin. Do not simply omit all insulin while BMs are high.');
    else markPremixSwitch(r);
    return;
   }
   if(r.cls==='bolus'){
    if(nbm) setA(r,'HOLDVR','Nil by mouth / vomiting or moving to VRIII — pause mealtime bolus insulin. Continue long-acting basal insulin, including alongside VRIII / DKA treatment.');
    else setA(r,'ADJUST','Do not escalate mealtime bolus doses during emergency assessment. Give bolus insulin with intake and prescribed correction doses; continue long-acting basal insulin.');
    return;
   }
   setA(r,'REVIEW','Review during acute illness.');
  });
  protectBasal();
  let reasons=[];
  if(ket!==null&&ket>=3.0)reasons.push('Blood ketones '+ket.toFixed(1)+' mmol/L (≥3.0 — DKA risk).');
  if(ketMidUnwell)reasons.push('Blood ketones '+ket.toFixed(1)+' mmol/L (1.5–2.9) with severe acute illness — assess for DKA.');
  if(maxBm>=30.0)reasons.push('Severe hyperglycaemia '+maxBm.toFixed(1)+' mmol/L (≥30.0 — HHS/DKA risk).');
  if(sick&&anyBmOver11)reasons.push('Severe acute illness / sepsis / vomiting / unstable with a BM above 11.0 mmol/L.');
  if(sick&&ketRaised&&!(ket!==null&&ket>=3.0)&&!ketMidUnwell)reasons.push('Severe acute illness / sepsis / vomiting / unstable with blood ketones '+ket.toFixed(1)+' mmol/L (≥0.6).');
  if(euglyDka)reasons.push('Euglycaemic DKA warning: SGLT2 inhibitor with severe acute illness / vomiting and blood ketones '+ket.toFixed(1)+' mmol/L, even though BMs are not above 11.0 mmol/L. Check venous pH / bicarbonate.');
  reasons.push('Check VBG (pH/bicarbonate), blood ketones, U&Es and calculated osmolality; follow local DKA/HHS/VRIII pathway immediately.');
  reasons.push('Continue usual long-acting basal insulin, including alongside VRIII / DKA protocol — do NOT omit basal insulin unless active/imminent hypoglycaemia.');
  if(dtype===1&&hasInsulin)reasons.push('Type 1 diabetes: NEVER stop or omit basal insulin.');
  if(sg||sgltStacked)reasons.push('SGLT2 inhibitor: hold immediately and assess for euglycaemic DKA.');
  out+=note('<b>DKA / HHS / VRIII EMERGENCY ASSESSMENT — STOP ROUTINE TITRATION</b><br>Do not use routine scheduled dose escalation. Assess immediately for DKA, HHS or acute sepsis. <b>Continue long-acting basal insulin</b> — do not hold basal insulin unless there is active or imminent hypoglycaemia. Safety holds for non-insulin medicines still apply (see summary).','urgent')
   +card('Immediate actions',list(reasons)+button('Open emergency pathways','emergency','primary danger')+refs('dka','hhs','vr'))
   +summaryHtml('Per-medication action summary')
   +disc;
  res.innerHTML=out;show();return;
 }


 // ================= 2. RAISED KETONES 0.6–2.9 =================
 if(ketoneHold){
  safetyForNonInsulin();
  rows.forEach(r=>{
   if(r.action) return;
   if(r.cls==='basal'){ markBasalContinue(r,'Raised ketones — do not increase basal now, but continue the usual long-acting dose.'); return; }
   if(r.cls==='pump'){ setA(r,'REVIEW','Raised ketones on an insulin pump: check the infusion set and delivery. Never leave the patient without insulin.'); return; }
   if(r.cls==='premix'){
    if(nbm) setA(r,'HOLDVR','Raised ketones and nil by mouth / vomiting — pause premix only as part of the VRIII / DKA assessment. Continue basal insulin. Do not simply omit all insulin.');
    else if(reduced) markPremixSwitch(r);
    else setA(r,'REVIEW','Raised ketones — routine premix increases are withheld pending urgent clinical review. Do not simply omit insulin while BMs are high.');
    return;
   }
   if(r.cls==='bolus'){
    if(nbm) setA(r,'HOLDVR','Raised ketones and nil by mouth / vomiting — pause mealtime bolus while moving to VRIII. Continue long-acting basal insulin.');
    else setA(r,'ADJUST','Raised ketones — routine bolus increases are withheld. Give mealtime insulin with intake and prescribed corrections; continue basal insulin.');
    return;
   }
   setA(r,'REVIEW','Review during ketone assessment.');
  });
  protectBasal();
  let pts=[
   'Blood ketones '+ket.toFixed(1)+' mmol/L (0.6–2.9 mmol/L): urgent medical assessment required before any routine insulin titration.',
   'Repeat blood ketones and BM in 1–2 hours; assess hydration, acute infection/illness, and missed or interrupted insulin doses.',
   'Follow local HSCNI / JBDS sick-day or escalation pathway (do not apply routine scheduled dose increases while ketotic).',
   'Continue usual long-acting basal insulin — do NOT omit basal insulin unless active/imminent hypoglycaemia.'
  ];
  if(dtype===1)pts.push('Type 1 diabetes: maintain basal insulin — never omit basal coverage; assess for supplementary correction / IV fluids per local protocol.');
  if(sg||sgltStacked)pts.push('SGLT2 inhibitor: hold SGLT2i immediately and evaluate for euglycaemic DKA.');
  if(intake>0)pts.push('Reduced oral intake / vomiting with ketosis increases progression risk — assess early for IV fluids and VRIII.');
  out+=note('<b>RAISED BLOOD KETONES ('+ket.toFixed(1)+' mmol/L) — NO ROUTINE DOSE INCREASES</b><br>Urgent clinical review required. Routine scheduled dose increases are withheld. Continue long-acting basal insulin.','urgent')
   +card('Ketone escalation checklist',list(pts)+button('Open emergency pathways','emergency','primary danger')+refs('dka','sglt','jbds'))
   +summaryHtml('Per-medication action summary')
   +disc;
  res.innerHTML=out;show();return;
 }


 // ================= 3. HYPOGLYCAEMIA PRIORITY =================
 if(hypoNow){
  safetyForNonInsulin();
  const culprit=new Set();
  const mark=(r,reason)=>{ if(!r)return; culprit.add(r); if(!r.reasons.includes(reason))r.reasons.push(reason); };
  const basalRows=rows.filter(r=>r.cls==='basal');
  const eveningBasal=basalRows.filter(r=>['2','3','4'].includes(r.time));
  const morningBasal=basalRows.filter(r=>['0','5'].includes(r.time));
  const bolusAt=t=>rows.filter(r=>r.cls==='bolus'&&(r.time===t||r.time==='5'));
  const premixAm=rows.filter(r=>r.cls==='premix'&&['0','4','5'].includes(r.time));
  const premixPm=rows.filter(r=>r.cls==='premix'&&['2','3','4'].includes(r.time));
  const suRows=rows.filter(r=>r.cls==='su'||r.cls==='meglitinide');
  lowTimes.forEach(([k,name,v])=>{
   const why=name+' BM '+v.toFixed(1)+' mmol/L (<4.0)';
   if(k==='o'||k==='f'){
    if(eveningBasal.length)eveningBasal.forEach(r=>mark(r,why+' indicates excessive overnight basal effect.'));
    else if(basalRows.length)basalRows.forEach(r=>mark(r,why+' indicates excessive overnight basal effect.'));
    if(premixPm.length)premixPm.forEach(r=>mark(r,why+': reduce the evening premix.'));
    if(!eveningBasal.length&&!basalRows.length&&!premixPm.length)suRows.forEach(r=>mark(r,why+': review evening sulfonylurea.'));
   }else if(k==='l'){
    if(bolusAt('0').length)bolusAt('0').forEach(r=>mark(r,why+' points to excessive breakfast bolus.'));
    else if(premixAm.length)premixAm.forEach(r=>mark(r,why+': reduce the morning premix.'));
    else if(morningBasal.length)morningBasal.forEach(r=>mark(r,why+': review morning basal.'));
    suRows.filter(r=>['0','4','5'].includes(r.time)).forEach(r=>mark(r,why+': morning sulfonylurea may contribute.'));
   }else if(k==='d'){
    if(bolusAt('1').length)bolusAt('1').forEach(r=>mark(r,why+' points to excessive lunch bolus.'));
    else if(premixAm.length)premixAm.forEach(r=>mark(r,why+': reduce the morning premix.'));
    suRows.forEach(r=>mark(r,why+': sulfonylurea may contribute to afternoon lows.'));
   }else if(k==='b'){
    if(bolusAt('2').length)bolusAt('2').forEach(r=>mark(r,why+' points to excessive dinner bolus.'));
    else if(premixPm.length)premixPm.forEach(r=>mark(r,why+': reduce the evening premix.'));
   }
  });
  if(!lowTimes.length&&hyp){
   // recent hypo flagged without a recorded low: review culprit by regimen
  }
  rows.forEach(r=>{
   if(culprit.has(r)){
    if(INSULIN_CLS.includes(r.cls)){
     const s=calcDown(r.dose);
     r.action='REDUCE';
     if(s)r.change=downText(r.dose,s,'u'); else {r.action='ENTER'; r.change=ENTER_DOSE_TXT;}
    }else{
     r.action=r.action||'HOLD';
    }
   }
  });
  rows.forEach(r=>{
   if(r.action)return;
   if(INSULIN_CLS.includes(r.cls))setA(r,'KEEP','Not identified as the culprit for the low reading. Do NOT increase any dose while hypoglycaemia is unresolved.');
   else setA(r,'KEEP','No change indicated from the hypoglycaemia review.');
  });
  protectBasal();
  rows.forEach(r=>{ if(r.cls==='basal' && r.action!=='REDUCE'){ markBasalContinue(r, dtype===1?'Type 1 diabetes: reduce basal rather than omit it.':'If basal is contributing to hypoglycaemia, reduce the dose rather than omit it.'); } });

  out+=note('<b>HYPOGLYCAEMIA PRIORITY — FIX LOWS FIRST</b><br>'+(minBm<4.0?'Current low BM ('+lowTimes.map(x=>x[1]+' '+x[2].toFixed(1)).join(', ')+' mmol/L): treat immediately per local hypo pathway. ':'Recent hypoglycaemia flagged. ')+'<b>Do NOT increase any insulin or glucose-lowering medicine</b> while hypoglycaemia is unresolved'+(maxBm>target?' — subsequent high readings ('+maxBm.toFixed(1)+' mmol/L) may reflect rebound or over-treatment and must not be chased with dose increases':'')+'.','urgent');
  if(!culprit.size)out+=card('<span class="badge b-down">Review culprit medicine</span><br>Identify time of recent hypoglycaemia','<p>Reduce the insulin or sulfonylurea acting immediately before the low reading (typically by 1–3 units for usual ward doses; enter the current dose above for the exact unit reduction) and resolve the cause (missed meal, renal impairment, steroid taper) before any dose increases.</p>','rec-card rec-down');
  out+=summaryHtml('Per-medication action summary');
  let hypoNotes=['Treat any BM <4.0 mmol/L immediately (15–20 g fast-acting carbohydrate if conscious; recheck in 15 minutes; follow with long-acting carb).'];
  if(dtype===1)hypoNotes.push('Type 1 diabetes: NEVER stop or omit basal insulin completely — reduce the basal dose instead.');
  rows.filter(r=>r.m.ss).forEach(r=>{if(!hypoNotes.includes(r.m.ss))hypoNotes.push(r.m.ss);});
  if(aki)hypoNotes.push('AKI / eGFR <30 reduces renal insulin clearance and prolongs hypoglycaemia risk — monitor BMs closely.');
  if(frail)hypoNotes.push('Frailty / elderly: consider relaxing individual upper target (e.g. 10–12 mmol/L) to prevent recurrent hypos.');
  out+=card('Hypoglycaemia safety checks',list(hypoNotes)+button('Open emergency pathways','emergency','secondary')+refs('hypo','frail'))+disc;
  res.innerHTML=out;show();return;
 }

 // ================= 4. ROUTINE REVIEW =================
 safetyForNonInsulin();
 const sickDayMode=sickDay;
 let conservative=frail||aki||dtype===1;
 let consReasons=[];
 if(frail)consReasons.push('frailty / high hypo risk');
 if(aki)consReasons.push('AKI / eGFR <30');
 if(dtype===1)consReasons.push('Type 1 diabetes');

 if(pattern===1){
  out+=note('<b>SINGLE / FIRST HIGH READING — VERIFY BEFORE CHANGING SCHEDULED DOSES</b><br>Check for missed/delayed doses, injection site lipohypertrophy, new infection, steroids or IV dextrose. Never stack rapid-acting correction doses within 4 hours. Conditional scheduled adjustments are shown below <b>only if this pattern repeats over 24 hours</b>.','');
 }
 if(conservative){
  out+=note('<b>Conservative smaller step applied</b> due to '+consReasons.join(', ')+'. Monitor BMs closely for hypoglycaemia.','info');
 }
 if(sickDayMode){
  out+=note('<b>Sick-day &amp; acute illness precautions</b><br>Severe acute illness / sepsis / vomiting / unstable is flagged, but entered BMs are not above 11.0 mmol/L and ketones are not raised. This is <b>not</b> a DKA / HHS emergency stop. Apply sick-day holds: <b>hold metformin</b>; <b>hold SGLT2 inhibitors</b> (euglycaemic DKA risk if vomiting or unwell — check ketones); <b>hold or review sulfonylurea</b> if intake is reduced. <b>Continue long-acting basal insulin</b> — do not omit basal unless there is active or imminent hypoglycaemia. Avoid escalating routine doses while acutely unstable. Monitor BMs and ketones 4-hourly.','');
 }

 if(reduced){
  out+=note('<b>Reduced / unpredictable oral intake:</b> Avoid escalating mealtime bolus or premix doses until intake stabilises; review meal coverage and consider diabetes team input.','');
 }
 if(nbm){
  out+=note('<b>NIL BY MOUTH / VOMITING — DO NOT ESCALATE MEALTIME DOSES</b><br>Hold mealtime bolus / premix increases while fasting or vomiting. Maintain basal insulin'+(dtype===1?' — NEVER omit basal in Type 1 diabetes':'')+'. If missing >1 meal or BMs remain persistently >12 mmol/L while NBM, consider VRIII per JBDS 09.','');
 }

 const upChange=(r,bm)=>{
  const s=calcUp(r.dose,bm,conservative);
  if(!s)return ENTER_DOSE_TXT;
  return upText(r.dose,s,'u');
 };
 const hi=(v)=>v!==null&&v>target;
 const anyHigh=allBms.some(x=>x>target);
 const persistentHigh=allBms.some(x=>x>Math.max(target,12));

 // Insulin mapping
 const basalRows=rows.filter(r=>r.cls==='basal');
 insulinRows.forEach(r=>{
  const t=r.time;
  if(r.cls==='pump'){
   setA(r,'REVIEW','Insulin pump (CSII): routine scheduled titration does not apply. Check infusion set, cannula, delivery history and ketones if unexpectedly high; contact the diabetes specialist team.');
   return;
  }
  if(r.cls==='basal'){
   const coversOvernight=['1','2','3','4','0','5'].includes(t);
   const dayHighs=[['Pre-lunch',bms.l],['Pre-dinner',bms.d],['Bedtime',bms.b]].filter(x=>x[1]!==null&&x[1]>target);
   if(bms.f!==null&&bms.f>target){
    if(t==='1'){
     setA(r,'REVIEW','Midday basal timing is unusual — confirm timing. Fasting BM '+bms.f.toFixed(1)+' mmol/L is above target; overnight basal coverage is usually given in the evening or at bedtime.');
    }else if(bms.b!==null&&bms.b>14.0&&bms.f<=bms.b+1.0&&hasBolus){
     setA(r,'KEEP','Bedtime BM ('+bms.b.toFixed(1)+') was already markedly elevated and fasting BM ('+bms.f.toFixed(1)+') did not rise overnight — hold overnight basal steady and prioritise the dinner bolus.');
    }else if(t==='0'&&basalRows.some(x=>['2','3'].includes(x.time))){
     setA(r,'KEEP','Fasting BM '+bms.f.toFixed(1)+' mmol/L is above target, but this is the morning basal of a BD regimen — the evening / bedtime basal covers overnight. Review morning basal only for daytime highs.');
    }else{
     setA(r,'INCREASE','Fasting BM '+bms.f.toFixed(1)+' mmol/L (above target '+target.toFixed(1)+') reflects insufficient overnight basal coverage.',upChange(r,bms.f));
     if(r.m.ss)r.reasons.push(r.m.ss);
    }
   }else if(bms.f!==null){
    if(!hasBolus&&!hasPremix&&dayHighs.length){
     setA(r,'REVIEW','Fasting BM ('+bms.f.toFixed(1)+' mmol/L) is in target, while daytime BMs ('+dayHighs.map(x=>x[0]+' '+x[1].toFixed(1)).join(', ')+') are elevated. Do NOT blindly increase basal insulin (risk of overnight hypoglycaemia) — review mealtime bolus addition, oral therapy or refer to the inpatient diabetes team.');
    }else{
     setA(r,'KEEP','Fasting BM '+bms.f.toFixed(1)+' mmol/L is in target — keep basal unchanged.');
    }
   }else if(dayHighs.length){
    setA(r,'REVIEW','Fasting BM not entered. Obtain a pre-breakfast reading before escalating basal insulin for daytime highs.');
   }else{
    setA(r,'KEEP','No fasting high recorded.');
   }
   return;
  }
  if(r.cls==='bolus'){
   let key=null,label='',prev=null,prevLabel='';
   if(t==='0'){key='l';label='Pre-lunch';prev=bms.f;prevLabel='fasting';}
   else if(t==='1'){key='d';label='Pre-dinner';prev=bms.l;prevLabel='pre-lunch';}
   else if(t==='2'){key='b';label='Bedtime';prev=bms.d;prevLabel='pre-dinner';}
   else if(t==='3'){
    if(bms.o!==null&&bms.o<4.0){setA(r,'KEEP','Bedtime bolus — check overnight readings.');}
    else setA(r,'REVIEW','Bolus given at bedtime: not a routine meal dose. Review correction-dose practice; do not stack corrections within 4 hours.');
    return;
   }else{
    setA(r,'REVIEW','Bolus timing is '+TIMINGS[+t]+'. Enter the mealtime dose in units to get separate unit advice for breakfast, lunch and dinner.');
    return;
   }
   const v=bms[key];
   if(v!==null&&v>target){
    if(prev!==null&&prev>target+2&&v<=prev-3.0&&v<=target+2.0){
     setA(r,'KEEP',label+' BM ('+v.toFixed(1)+') fell markedly from '+prevLabel+' ('+prev.toFixed(1)+'); fixing the earlier high first avoids hypoglycaemia later.');
    }else if(nbm){
     markBolusAdjust(r,true); r.reasons.unshift(label+' BM '+v.toFixed(1)+' mmol/L is elevated, but the patient is nil by mouth / vomiting.');
    }else if(reduced){
     markBolusAdjust(r,false); r.reasons.unshift(label+' BM '+v.toFixed(1)+' mmol/L is elevated, but oral intake is reduced / unpredictable — do not escalate the usual mealtime dose.');
    }else{
     const notes=label+' BM '+v.toFixed(1)+' mmol/L (above target '+target.toFixed(1)+') reflects the preceding mealtime bolus.';
     setA(r,'INCREASE',notes,upChange(r,v));
     if(st&&t==='1')r.reasons.push('Steroid therapy (JBDS 08): morning steroids typically cause an afternoon / pre-dinner peak 4–8 hours after dosing — lunch bolus increase or morning NPH (Humulin I) may be appropriate; step down when steroids are tapered.');
    }
   }else if(v!==null){
    setA(r,'KEEP',label+' BM '+v.toFixed(1)+' mmol/L is in target.');
   }else{
    setA(r,'KEEP',label+' BM not entered — no change without a reading.');
   }
   return;
  }
  if(r.cls==='premix'){
   const morning=['0','1'].includes(t);
   const evening=['2','3'].includes(t);
   const bd=['4','5'].includes(t);
   const amTriggers=[];
   if(hi(bms.l))amTriggers.push('Pre-lunch '+bms.l.toFixed(1));
   if(hi(bms.d))amTriggers.push('Pre-dinner '+bms.d.toFixed(1));
   const carryBed=bms.d!==null&&bms.d>target+2&&bms.b!==null&&bms.b<=bms.d-3.0&&bms.b<=target+2.0;
   const pmFast=hi(bms.f);
   const pmBed=hi(bms.b)&&bms.f===null&&!carryBed;
   if(morning||bd){
    if(amTriggers.length){
     if(nbm||reduced){markPremixSwitch(r); r.reasons.unshift('Daytime BMs are elevated ('+amTriggers.join(', ')+'), but intake is '+(nbm?'nil by mouth / vomiting':'reduced / unpredictable')+' — do not escalate the premix, and do not omit all insulin.');}
     else{
      const peak=Math.max(...[bms.l,bms.d].filter(x=>x!==null&&x>target));
      setA(r,'INCREASE',amTriggers.join(' and ')+' mmol/L (above target '+target.toFixed(1)+') are covered by the morning premix dose.',upChange(r,peak));
      if(st&&hi(bms.d))r.reasons.push('Steroid therapy (JBDS 08): afternoon / pre-dinner hyperglycaemia is classic with morning steroids — adjust the morning premix and step down when steroids are tapered or stopped.');
     }
    }else if(bms.l!==null||bms.d!==null){
     setA(r,'KEEP','Daytime pre-lunch / pre-dinner readings are in target.');
    }else setA(r,'KEEP','No daytime readings entered.');
   }
   if(evening){
    if(pmFast||pmBed){
     if(nbm||reduced){markPremixSwitch(r); r.reasons.unshift('Fasting / bedtime BM is elevated, but intake is '+(nbm?'nil by mouth / vomiting':'reduced / unpredictable')+' — do not escalate the evening premix, and do not omit all insulin.');}
     else setA(r,'INCREASE',pmFast?'Fasting BM '+bms.f.toFixed(1)+' mmol/L (above target '+target.toFixed(1)+') is covered by the evening premix dose.':'Bedtime BM '+bms.b.toFixed(1)+' mmol/L is elevated (confirm fasting BM before further evening escalation).',upChange(r,pmFast?bms.f:bms.b));
    }else if(bms.f!==null){
     setA(r,'KEEP','Fasting BM '+bms.f.toFixed(1)+' mmol/L is in target — increasing the evening premix risks nocturnal hypoglycaemia.');
    }else setA(r,'KEEP','Fasting BM not entered — confirm before changing the evening premix.');
   }
   if(bd){
    if(pmFast)r.reasons.push('Fasting BM '+bms.f.toFixed(1)+' mmol/L is also above target — the evening component of a BD premix may need review; enter morning and evening doses as separate rows for component-specific advice.');
    else if(bms.f!==null)r.reasons.push('Fasting BM '+bms.f.toFixed(1)+' mmol/L is in target — do not increase the evening component.');
   }
   if(!r.action)setA(r,'REVIEW','Premix timing is '+TIMINGS[+t]+' — confirm morning / evening timing.');
   return;
  }
 });

 // Non-insulin titration notes (only when not already held/reviewed by safety)
 nonInsulin.forEach(r=>{
  if(r.action)return;
  if(r.cls==='su'||r.cls==='meglitinide'){
   const dayHigh=hi(bms.l)||hi(bms.d)||hi(bms.b)||hi(bms.f);
   const submax=r.dose===null||(r.med==='gliclazide'?r.dose<240:true);
   if(dayHigh&&!hasInsulin&&dtype!==1){
    setA(r,'REVIEW',(submax?'Submaximal ':'')+r.short+' '+doseTxt(r)+': with persistent inpatient hyperglycaemia, normal intake and stable renal function, consider titrating '+r.short+(r.med==='gliclazide'?' (JBDS 08; maximum 240 mg/day standard or 320 mg/day with caution, MR maximum 120 mg/day)':'')+' if appropriate, or add inpatient basal insulin. Do not rely on oral agents alone for acute control.');
   }else if(dayHigh&&st){
    setA(r,'REVIEW','Steroid hyperglycaemia: review '+r.short+' — morning sulfonylurea titration may help daytime / afternoon peaks (JBDS 08) alongside insulin adjustment.');
   }else if(dayHigh){
    setA(r,'REVIEW','BMs remain above target — review '+r.short+' with the insulin plan; avoid stacking increases of several agents at once.');
   }else{
    setA(r,'KEEP','BMs in target — keep '+r.short+' unchanged.');
   }
  }else{
   setA(r,'KEEP','Keep unchanged.');
  }
 });

 if(!anyHigh){
  out+=note('<b>All entered BMs are within target (4.0–'+target.toFixed(1)+' mmol/L)</b> — no scheduled insulin change required. Continue current medicines and routine monitoring.','info');
 }

 // Non-insulin only escalation
 if(!hasInsulin&&persistentHigh){
  const pts=[
   'Oral / non-insulin agents alone are usually insufficient for acute inpatient hyperglycaemia when BMs remain persistently above 12–14 mmol/L.',
   'Consider starting inpatient basal insulin (typically 0.1–0.2 units/kg, lower in frailty / renal impairment) or a basal–bolus regimen, guided by the inpatient diabetes team and local chart.',
  ];
  if(st)pts.push('Steroid hyperglycaemia (JBDS 08): morning NPH insulin (Humulin I) given with morning steroids targets the afternoon peak; review as steroids are tapered.');
  if(pattern===1)pts.push('Confirm the pattern is repeated over ≥24 hours before starting insulin.');
  out+=note('<b>NON-INSULIN THERAPY ONLY — CONSIDER INPATIENT INSULIN</b><br>'+pts.join(' '),'notice');
 }

 if(hasPump){
  out+=card('<span class="badge b-hold">Specialist pump pathway</span><br>Insulin pump (CSII) review',list([
   'Check infusion set, cannula site, tubing, battery and pump delivery history.',
   'Check blood ketones whenever BM is unexpectedly high (pump interruption can cause rapid DKA in Type 1 diabetes).',
   'If pump failure is suspected, give a subcutaneous correction via pen and contact the diabetes specialist team; never leave Type 1 diabetes without insulin.'
  ])+refs('jbds','nice1'));
 }

 rows.forEach(r=>{ if(INSULIN_CLS.includes(r.cls)&&(r.dose===null||r.dose<=0)&&(r.action==='INCREASE'||r.action==='REDUCE')){ r.action='ENTER'; r.change=ENTER_DOSE_TXT; } });
 if(sickDayMode){
  rows.forEach(r=>{
   if(r.cls==='basal'){
    markBasalContinue(r,'Severe acute illness / sepsis / vomiting / unstable: avoid escalating the basal dose while the patient is acutely unstable. Monitor BMs and ketones 4-hourly.');
    return;
   }
   if(r.action==='INCREASE'){
    r.action=(r.cls==='bolus'||r.cls==='premix')?'KEEP':'REVIEW';
    r.change='';
    r.reasons.unshift('Severe acute illness / sepsis / vomiting / unstable: avoid escalating routine doses while acutely unstable.');
   }
  });
  protectBasal();
 }
 out+=summaryHtml('Per-medication action summary');

 const increases=rows.filter(r=>r.action==='INCREASE');
 if(increases.length>1&&hasBasal&&hasBolus){
  out+=note('<b>Basal-first clinical pearl:</b> When both fasting and daytime BMs are high, fixing basal insulin first often improves daytime readings too — avoid over-escalating every dose at once.','info');
 }
 if(increases.length>1&&hasPremix){
  out+=note('Premixed insulin alters both rapid and intermediate components simultaneously — avoid aggressive simultaneous increases to both morning and evening doses.','info');
 }

 let flags=[];
 if(dtype===1)flags.push('Type 1 diabetes: always maintain basal insulin coverage; check blood ketones if BMs remain >14 mmol/L or patient becomes unwell.');
 if(dtype===2)flags.push('Uncertain diabetes type: clarify diagnosis early and do not assume Type 2 if lean or ketosis-prone.');
 if(ket===null&&(dtype===1||sg||sgltStacked||maxBm>=15))flags.push('Blood ketones not entered — check capillary blood ketones whenever BM is persistently high, in Type 1 diabetes, or on an SGLT2 inhibitor.');
 if((sg||sgltStacked)&&!nonInsulin.some(r=>r.cls==='sglt2'&&r.action==='HOLD'))flags.push('SGLT2 inhibitor: hold during acute illness, dehydration or reduced intake and monitor blood ketones (euglycaemic DKA risk).');
 if(sg&&!sgltStacked)flags.push('SGLT2 inhibitor flagged but not listed in the medication stack — add it as a row so hold advice is shown for that medicine.');
 if(aki)flags.push('AKI / eGFR <30: impaired renal insulin clearance increases hypoglycaemia risk; review metformin / sulfonylureas and recheck BMs closely.');
 if(frail)flags.push('Frailty / elderly: prioritise avoiding hypoglycaemia; confirm an individualised upper target (often 10–12 mmol/L per JBDS 15).');
 if(st)flags.push('Steroid therapy (JBDS 08): morning prednisolone typically causes an afternoon / pre-dinner peak 4–8 hours after dosing; remember to step insulin back down when steroids are tapered or stopped.');
 rows.filter(r=>r.m.ss).forEach(r=>{if(!flags.includes(r.m.ss))flags.push(r.m.ss);});
 if(flags.length)out+=card('Clinical & safety considerations',list(flags)+refs('jbds','titration','belfast'));
 out+=disc;
 res.innerHTML=out;
 show();
}


const GUIDE_NOTE='JBDS-IP UK inpatient guidance — check local NI / Trust intranet for Trust-specific charts.';
function guideBanner(){return note('<b>'+GUIDE_NOTE+'</b> These cards summarise national JBDS-IP standards. They do not replace the local NI Trust chart.','info');}
function guideLinks(){return '<div class="card"><h3>Clinical reference guides</h3><p class="mini">'+GUIDE_NOTE+'</p><button class="secondary" onclick="go(\'sickday\')">AKI &amp; sick-day meds to consider holding</button><button class="secondary" onclick="go(\'eol\')">End-of-life hyperglycaemia</button><button class="secondary" onclick="go(\'steroidguide\')">Steroid-induced hyperglycaemia</button><button class="secondary" onclick="go(\'emergency\')">VRIII, DKA &amp; hypoglycaemia quick cards</button></div>';}
function sickDayTableHtml(){
 const rows=[
  ['Metformin','Hold','Hold if sepsis, vomiting, dehydration or NBM','Risk of lactic acidosis. Restart only when renal function and intake have recovered.'],
  ['SGLT2 inhibitors','Hold','Hold','Euglycaemic DKA risk. Check blood ketones even if BM is not high. Restart only when well and eating and drinking.'],
  ['Sulfonylureas (gliclazide / glimepiride)','Hold or reduce','Hold or review if intake is reduced or NBM','Prolonged hypoglycaemia risk, especially with poor intake or renal impairment.'],
  ['GLP-1 / GIP receptor agonists','Review','Hold if vomiting, poor intake or NBM','Nausea, vomiting and dehydration. Not for acute glucose correction.'],
  ['DPP-4 inhibitors','Linagliptin: no renal dose adjustment. Sitagliptin, alogliptin and saxagliptin: reduce dose','Usually continue','Low hypoglycaemia risk. Check the individual agent if eGFR <30.'],
  ['Pioglitazone','Review if fluid overload','Review','Not used for acute inpatient titration. Caution in heart failure.'],
  ['Long-acting basal insulin','CONTINUE — never omit','CONTINUE — never omit','Continue usual basal insulin, including alongside VRIII / DKA care, unless active or imminent hypoglycaemia. In Type 1 diabetes, reduce rather than omit.'],
  ['Mealtime bolus / premix','Review with intake','Switch / review if intake is poor; pause mealtime doses only if NBM and moving to VRIII','Do not treat “do not increase” as stopping all insulin. Use basal–bolus plus corrections, VRIII, or a reduced premix plus corrections.']
 ];
 return '<section class="card" id="sickday-table"><h3>AKI &amp; sick-day — meds to consider holding</h3><p class="mini">'+GUIDE_NOTE+'</p><div class="table-wrap"><table class="guide-table"><thead><tr><th>Drug / Class</th><th>In AKI / eGFR &lt;30</th><th>In Sepsis / Vomiting / NBM</th><th>Key Inpatient Action</th></tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="mini"><b>SADMANS sick-day reminder:</b> consider holding Sulfonylureas, ACE inhibitors, Diuretics, Metformin, ARBs, NSAIDs and SGLT2 inhibitors during dehydrating illness. This does <b>not</b> include long-acting basal insulin, which should be continued.</p></section>';
}
function sickDayView(){return heading('AKI & sick-day medicines','One scannable table of diabetes medicines to hold, review or continue.')+guideBanner()+sickDayTableHtml()+refs('jbds','sglt','bnf');}
function eolView(){return heading('End-of-life hyperglycaemia','JBDS-IP End of Life Diabetes Care — comfort, not tight control.')+guideBanner()+note('Cross-check the Belfast / NI Trust end-of-life diabetes guideline on the Trust intranet. No local document number is reproduced here.','info')+card('Relaxed glucose target',list([
 'Aim for BM 6–15 mmol/L.',
 'Avoid symptomatic hyperglycaemia and hypoglycaemia. Do not pursue tight control.',
 'Stop oral hypoglycaemic drugs.',
 'Stop routine frequent capillary testing where it is burdensome.'
]))+card('Simplify insulin',list([
 'If insulin is still needed, simplify to once-daily morning basal insulin (for example Humulin I or Lantus).',
 'This is especially important in Type 1 diabetes, to prevent symptomatic ketosis / DKA.',
 'Never stop basal insulin abruptly in Type 1 diabetes until the person is truly dying / death is imminent.',
 'Give a small rapid-acting correction dose only if there is symptomatic hyperglycaemia (for example BM >15–20 mmol/L) or ketones.'
])+refs('jbds','frail'));}
function steroidGuideView(){return heading('Steroid-induced hyperglycaemia','JBDS 08 quick card for morning prednisolone or dexamethasone.')+guideBanner()+card('Pattern and monitoring',list([
 'Morning prednisolone or dexamethasone typically causes an afternoon / evening glucose peak.',
 'Monitor pre-lunch and pre-dinner BMs, not only the fasting BM.'
]))+card('Treatment options',list([
 'Morning NPH insulin (Humulin I / Insulatard), starting at about 0.1–0.2 units/kg (for example 10 units once daily), then titrate in units.',
 'Morning gliclazide if mild / moderate Type 2 diabetes: start 40 mg in the morning; maximum 240 mg in the morning, or 320 mg/day.',
 'Mandatory step-down of insulin or gliclazide as steroids are tapered or stopped, to prevent rebound hypoglycaemia.'
])+refs('steroid','jbds'));}
function quickEmergencyCards(){
 return card('Hypoglycaemia quick card (<4.0 mmol/L)','<span class="pill">JBDS 01</span>'+list([
  'Conscious and able to swallow: give 15–20 g fast-acting carbohydrate, recheck BM in 15 minutes, then give long-acting carbohydrate.',
  'Impaired consciousness, unsafe swallow or NBM: IV 10% glucose 150–200 mL, or IM glucagon 1 mg, and get urgent help.',
  'Review the cause and the insulin or sulfonylurea given before the low. Do not omit basal insulin in Type 1 diabetes; reduce it if it caused the hypo.'
 ])+refs('hypo'))
 +card('DKA quick card','<span class="pill">JBDS 02</span>'+list([
  'Diagnostic triad: glucose >11.0 mmol/L or known diabetes, ketones ≥3.0 mmol/L (or significant ketonuria), and venous pH <7.3 or bicarbonate <15 mmol/L.',
  'SGLT2 inhibitor DKA can occur with a near-normal glucose — check ketones and acid–base status.',
  'Fixed-rate IV insulin infusion 0.1 units/kg/hour, with IV fluids and potassium replacement, using the local DKA chart.',
  'Continue usual long-acting basal insulin alongside the DKA protocol. Do not omit basal insulin.'
 ])+refs('dka'))
 +card('VRIII quick card','<span class="pill">JBDS 09</span>'+list([
  'Indications: selected medical inpatients who are nil by mouth, vomiting, or severely ill, when subcutaneous insulin is not sufficient. VRIII is not the fixed-rate DKA infusion.',
  'Substrate fluid: 0.45% NaCl + 5% glucose + KCl, using the approved local chart.',
  'ALWAYS continue long-acting basal insulin alongside VRIII.',
  'Step off VRIII when the patient is eating and drinking, clinically stable, and a subcutaneous regimen is prescribed, with overlap so there is no insulin gap.'
 ])+refs('vr'))
 +card('HHS reminder','<span class="pill">JBDS 06</span>'+list([
  'Consider HHS with marked hyperglycaemia, dehydration and high osmolality, usually without significant ketosis.',
  'Urgent senior review. Fluid replacement is the mainstay; insulin is introduced cautiously per the local HHS pathway.',
  'Continue long-acting basal insulin unless there is active or imminent hypoglycaemia.'
 ])+refs('hhs'));
}

function assessment(){return heading('Admission assessment','Use the structured checklist for simulated or teaching cases.')+card('Patient context',sel('at','Diabetes type',['Unknown','Type 1','Type 2','Other'])+input('age','Age (years)','Optional','1')+input('eg','eGFR (mL/min/1.73 m²)','Optional','1')+sel('cfs','Clinical Frailty Scale',['Not assessed','1–3','4–5','6–7','8–9'])+check('aa','AKI / acute illness')+check('ai','Reduced intake / NBM')+check('as','SGLT2 inhibitor')+check('ag','GLP-1 / tirzepatide')+check('ap','Insulin pump')+check('ah','Hypoglycaemia history'))+'<button class="primary" onclick="assessResult()">Generate review checklist</button><div id="result"></div>'}
function assessResult(){let a=N('age'),e=N('eg');if(invalid(a,18,120)||invalid(e,0,200)){document.getElementById('result').innerHTML=note('Adult age or eGFR outside supported range.','urgent');return}let x=['Confirm exact medication names, devices, doses and last administration times.','Review BM trend, hydration and ketone testing needs.','Agree individual glucose target, monitoring frequency and escalation plan.'];if(+V('at')===1)x.push('Protect type 1 basal insulin coverage; check ketones when clinically indicated.');if(+V('at')===0)x.push('Clarify diabetes type; do not assume adult diabetes is type 2.');if(C('aa')||e!==null&&e<30)x.push('Review acute illness and renal drug dosing with pharmacy and local policy.');if(C('ai'))x.push('Risk of insulin/food mismatch: review meal dosing and fasting protocol.');if(C('as'))x.push('SGLT2: interrupt during major surgery/serious acute illness; check blood ketones.');if(C('ag'))x.push('GLP-1/GIP: assess nausea, intake, last dose and aspiration risk.');if(C('ap'))x.push('Pump: confirm safe self-management and alternative insulin coverage if removed.');if(C('ah')||+V('cfs')>=2)x.push('Prioritise avoiding hypoglycaemia; consider frailty, cognition, carers and treatment burden.');document.getElementById('result').innerHTML=card('Admission review',list(x)+refs('jbds','frail','sglt','glp'))}
function trendView(){return heading('24-hour glucose pattern','Enter timed BMs. Missing readings can be left blank.')+card('Day profile',input('f','Before breakfast','6.8')+input('l','Before lunch','13.5')+input('d','Before dinner','7.4')+input('b','Bedtime','8.2')+input('o','Overnight (optional)','')+input('target','Upper individual review threshold (mmol/L)','Required, e.g. 10')+'<button class="primary" onclick="trend()">Analyse pattern</button><button class="secondary" onclick="example()">Load fictional example</button>')+'<div id="result"></div>'}
function example(){['f','l','d','b','o','target'].forEach((id,i)=>document.getElementById(id).value=[6.8,13.5,7.4,8.2,'',10][i]);trend()}
function trend(){let a=['f','l','d','b','o'].map(N),t=N('target');if(a.every(x=>x===null)||a.some(x=>invalid(x,0,100))||t===null||invalid(t,4,30)){document.getElementById('result').innerHTML=note('Enter at least one BM and a plausible individual upper review threshold.','urgent');return}let names=['Fasting','Lunch','Dinner','Bedtime','Night'],focus=['Overnight basal and prior nocturnal readings','Breakfast bolus and intake','Lunch bolus and steroids','Dinner bolus and intake','Evening bolus and basal overlap'],x=[];a.forEach((v,i)=>{if(v!==null&&v<4)x.push(names[i]+': hypo priority; review treatment and preceding doses.');else if(v!==null&&v>t)x.push(names[i]+': investigate '+focus[i]+'.')});let max=Math.max(10,...a.filter(x=>x!==null));document.getElementById('result').innerHTML=card('Glucose profile','<div class="chart">'+a.map((v,i)=>'<div class="bar"><b>'+(v===null?'—':v.toFixed(1))+'</b><i style="height:'+(v===null?0:Math.max(3,v/max*100))+'px;background:'+(v!==null&&v<4?'#af2639':v!==null&&v>t?'#b27a20':'#087d70')+'"></i><small>'+names[i]+'</small></div>').join('')+'</div>')+card('Pattern prompts',list(x.length?x:['No entered reading crosses the chosen thresholds. Review missing data, trends and clinical context.'])+'<p class="mini">Basal–bolus example only. Confirm repeated patterns, actual insulin administration, meal timing and local plan. Premix and pump require separate review.</p>')}
function medView(){return heading('Non-insulin medications','Search class or generic name; use individual SmPC for dosing.')+sickDayTableHtml()+'<input id="mq" class="search" placeholder="Search metformin, SGLT2, GLP-1…" oninput="filterMeds()"><div id="ml">'+medItems('')+'</div>'}
function medItems(q){return meds.filter(x=>x.join(' ').toLowerCase().includes(q.toLowerCase())).map(x=>card(x[0],'<span class="pill">'+esc(x[1])+'</span><p><b>Admission review:</b> '+esc(x[2])+'</p><p><b>Ongoing plan:</b> '+esc(x[3])+'</p>'+refs(x[4],'emc'))).join('')||'<p class="empty">No results.</p>'}
function filterMeds(){document.getElementById('ml').innerHTML=medItems(V('mq'))}
function scenarioView(){return heading('Ward scenarios','Select a pathway and use the linked national/local guidance.')+guideLinks()+scenarios.map(x=>'<details class="card"><summary>'+esc(x[0])+'</summary><span class="pill">'+esc(x[1])+'</span>'+list(x[3])+refs(x[2])+'</details>').join('')}
function emergencyView(){return heading('Emergency pathways','JBDS-IP UK inpatient quick cards. Use the current approved local emergency chart immediately.')+note('<b>Do not delay urgent clinical assessment to complete the app.</b> This reference does not generate IV insulin, fluid or electrolyte prescriptions.','urgent')+guideBanner()+quickEmergencyCards()+guideLinks()}
function basalView(){return heading('Basal–bolus guide','Understand the components and calculate the total of an existing prescription.')+card('Basal vs bolus','<b>Basal insulin:</b> background glucose control, including overnight.<p><b>Bolus insulin:</b> meal coverage and selected corrections per prescribed plan.</p>'+note('Type 1 diabetes requires continuous insulin coverage. Never leave a patient without basal coverage when interrupting a pump or meal insulin.','info')+refs('nhs','nice1'))+card('Existing prescribed daily insulin (units)',input('ba','Basal dose total','0')+input('bb','Breakfast bolus','0')+input('bl','Lunch bolus','0')+input('bd','Dinner bolus','0')+input('bc','Other established daily insulin','0')+'<button class="primary" onclick="tot()">Calculate existing total</button><div id="result"></div>')+card('Before adjusting',list(['Reconcile dose actually administered and current product, brand and concentration.','Review 24–48 hour glucose trends and hypoglycaemia before changing.','Premixes are not a basal–bolus regimen; do not apply the same adjustment rules.','Follow local insulin initiation, conversion and titration charts.']))}
function tot(){let a=['ba','bb','bl','bd','bc'].map(N);if(a.every(x=>x===null)||a.some(x=>invalid(x,0,1000))){document.getElementById('result').innerHTML=note('Enter existing prescribed doses in units.','urgent');return}a=a.map(x=>x||0);let sum=a.reduce((s,x)=>s+x,0);let p=sum?100*a[0]/sum:0;document.getElementById('result').innerHTML='<div class="card"><div class="stat">'+Number(sum.toFixed(2))+' units/day</div><b>Existing prescribed total (not a recommendation)</b><div class="split"><i style="width:'+p+'%"></i><i style="width:'+(100-p)+'%"></i></div><p>Basal '+p.toFixed(0)+'% • Other '+(100-p).toFixed(0)+'%</p></div>'}
function frailView(){return heading('Frailty and older adults','Review goals, treatment burden and safe transition of care.')+scenarios.filter(x=>/Frailty|End of life|Discharge|AKI/.test(x[0])).map(x=>card(x[0],list(x[3])+refs(x[2]))).join('')}
function sourceView(){return heading('Sources & governance','Reference snapshot: 28 December 2026.')+note('<b>Version 1.5.0 – educational prototype.</b> No clinical validation or regulatory clearance; not intended for live prescribing, emergencies or patient-specific clinical decisions. No patient records are stored or transmitted. Use fictional entries only.')+card('Official references',Object.values(SOURCES).map(x=>'<p><a href="'+x[1]+'">'+esc(x[0])+' ↗</a></p>').join(''))+card('Scope and limits',list(['Adult non-critical care reference only. Excludes pregnancy, paediatrics and critical care prescribing.','BM review flags are conservative educational prompts; absence of a flag does not exclude an emergency.','Local HSC formulary, approved insulin titration charts, specialist pharmacy review and clinical safety testing are required before deployment. Numerical examples use a published NHS Trust reference; no Belfast-specific dose algorithm has been verified.','Drug availability and guideline revisions must be monitored. Product action durations are approximate.','All input remains in memory; changing screens or closing the app clears the case. External links open in your browser.']));
}
render();
