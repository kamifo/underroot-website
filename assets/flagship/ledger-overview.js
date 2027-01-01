// Community overview reads the public, validated, aggregated archive only.
import {$,el,number,metres,percent,cause,available,shareHref,alias,td,status,fetchJSON,bars} from './ledger-common.js';
const KPI=[['runs','Shared runs'],['longest','Longest recorded survival',' days'],['blocks','Tiles excavated'],['souls','Recorded villager deaths']];
const RECORDS=[
  ['lineage','Longest lineage','gen',' generations'],['unbroken','Longest first life','unbroken_days',' days'],['tiles','Most tiles excavated','blocks',' tiles'],
  ['discoveries','Most discoveries','discoveries',' discoveries'],['generous_count','Village requests fulfilled','tasks_fulfilled',' requests'],['rituals_most','Most Astrolabe rituals','astrolabe_uses',' rituals'],
];
function renderKpis(totals){const root=$('ledger-kpis');root.replaceChildren();for(const [key,label,suffix=''] of KPI){const value=number(totals[key]);const card=el('article',undefined,'ledger-kpi');card.append(el('span',label,'ledger-label'),el('strong',value+(available(totals[key])?suffix:''),'ledger-value'));root.append(card);}}
function renderRecords(superlatives){const root=$('ledger-records');root.replaceChildren();for(const [key,label,field,suffix] of RECORDS){const r=superlatives[key],href=shareHref(r),card=el(href?'a':'article',undefined,'ledger-record');if(href)card.href=href;const value=r&&available(r[field]);card.append(el('span',label,'ledger-label'),el('strong',value?number(r[field])+suffix:'—','ledger-value'));const who=el('span',r?.digger_name||'Not yet recorded','ledger-who');if(href)who.append(el('span','Open chronicle →','ledger-arrow'));card.append(who);root.append(card);}}
function renderLineages(rows){const t=$('ledger-lineages');t.replaceChildren();for(const [i,r] of rows.slice(0,5).entries()){const tr=el('tr'),name=el('td');name.append(alias(r));tr.append(td(i+1,'number'),name,td(number(r.gen),'number'),td(number(r.days),'number'),td(metres(r.depth),'number'),td(cause(r.cause)));t.append(tr);}if(!rows.length){const tr=el('tr'),cell=td('No shared records yet.');cell.colSpan=6;tr.append(cell);t.append(tr);}}
function renderInsights(data){
  const causes=Array.isArray(data.causes)?data.causes.filter(r=>available(r.n)&&Number(r.n)>0):[];
  const total=causes.reduce((sum,r)=>sum+Number(r.n),0);
  bars($('ledger-causes'),causes.map(r=>({label:cause(r.cause),text:number(r.n)+' · '+percent(Number(r.n)/total),fraction:Number(r.n)/total})));
  const survival=Array.isArray(data.charts?.survival)?data.charts.survival.filter(r=>Array.isArray(r)&&available(r[0])&&available(r[1])):[];
  // Sample only exact returned points, evenly spaced from the first to last available day.
  const selected=survival.filter((_,i)=>i===0||i===survival.length-1||i%Math.max(1,Math.ceil(survival.length/5))===0);
  bars($('ledger-survival'),selected.map(([d,p])=>({label:'Day '+number(d),text:percent(p),fraction:Number(p)})),'jade');
  const g=Number(data.totals?.tasks_granted),d=Number(data.totals?.tasks_denied),reqTotal=g+d;
  bars($('ledger-requests'),Number.isFinite(reqTotal)&&reqTotal>0?[{label:'Fulfilled',text:number(g)+' · '+percent(g/reqTotal),fraction:g/reqTotal},{label:'Denied',text:number(d)+' · '+percent(d/reqTotal),fraction:d/reqTotal}]:[],'jade');
}
let pending=false;
async function load(){
  if(pending)return;pending=true;$('ledger-retry').hidden=true;status($('ledger-status'),'Loading the community archive…');
  try {
    const data=await fetchJSON('/api/stats');
    if(!data||typeof data.totals!=='object'||!available(data.totals.runs))throw Error('Unexpected archive response');
    if(Number(data.totals.runs)===0){$('ledger-content').hidden=true;status($('ledger-status'),'No shared runs have been recorded yet. Share a run from the game to begin the archive.');return;}
    renderKpis(data.totals);renderRecords(data.superlatives||{});renderLineages(Array.isArray(data.ledger)?data.ledger:[]);renderInsights(data);
    $('ledger-content').hidden=false;status($('ledger-status'),'Archive loaded · '+number(data.totals.runs)+' shared runs. Records are refreshed periodically.');
  }catch(e){status($('ledger-status'),'The archive is temporarily unavailable. Please try again.',true);$('ledger-retry').hidden=false;}
  finally{pending=false;}
}
$('ledger-retry').addEventListener('click',load);load();
