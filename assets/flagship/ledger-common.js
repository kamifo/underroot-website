// Shared archive presentation helpers. Player-provided strings use textContent.
export const $ = id => document.getElementById(id);
export function el(tag, text, cls) { const n=document.createElement(tag); if (text!==undefined) n.textContent=String(text); if(cls)n.className=cls; return n; }
export function available(v) {return v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));}
export const number=v=>available(v)?Number(v).toLocaleString('en-US'):'—';
export const metres=v=>available(v)?number(Math.round(Number(v)*1.5))+' m':'—';
export const percent=v=>available(v)?Math.round(Number(v)*100)+'%':'—';
export const CAUSE_LABELS={maw_breach:'The Maw breached the base',starvation:'Starvation',dehydration:'Dehydration',starvation_dehydration:'Starvation & dehydration',starvation_away:'Starved while away',dehydration_away:'Dehydrated while away',starvation_dehydration_away:'Starved & dehydrated while away',abandoned:'Run abandoned',other:'Unknown fate'};
export const cause=v=>v?CAUSE_LABELS[v]??'Other recorded fate':'—';
export const safeShareId=v=>typeof v==='string'&&/^[a-f0-9]{12}$/.test(v);
export const shareHref=r=>safeShareId(r?.share_id)?'/r/'+r.share_id:null;
export function alias(r){const href=shareHref(r);const n=el(href?'a':'span',r?.digger_name||'Unnamed digger','ledger-alias');if(href)n.href=href;return n;}
export function td(value,cls){return el('td',value,cls);}
export function status(node,message,error=false){node.textContent=message;node.classList.toggle('error',error);}
export async function fetchJSON(url,signal){const response=await fetch(url,{headers:{Accept:'application/json'},signal});if(!response.ok)throw Error('HTTP '+response.status);return response.json();}
export function bars(container,entries,theme=''){
  container.replaceChildren();
  if(!entries.length){container.append(el('p','No qualifying records yet.','ledger-note'));return;}
  const list=el('ul',undefined,'ledger-bar-list '+theme);
  for(const entry of entries){
    const row=el('li');const labels=el('div',undefined,'ledger-bar-label');labels.append(el('span',entry.label),el('strong',entry.text));
    const track=el('div',undefined,'ledger-bar-track');track.setAttribute('aria-hidden','true');const fill=el('div',undefined,'ledger-bar-fill');fill.style.width=Math.max(0,Math.min(100,entry.fraction*100))+'%';track.append(fill);
    row.append(labels,track);list.append(row);
  }
  container.append(list);
}
