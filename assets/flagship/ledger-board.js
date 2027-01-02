// Rankings are requested from the server with a defined achievement and scope.
import {$,el,number,metres,cause,alias,td,status,fetchJSON} from './ledger-common.js';
const BOARDS={
 lineage:{title:'Longest lineage',description:'Most recorded generations in a shared run.',label:'Generations',field:'gen'},
 unbroken:{title:'The Unbroken',description:'Days survived by the original digger before their first recorded death.',label:'First-life days',field:'days'},
 days:{title:'Longest survival',description:'Total days survived in a shared run.',label:'Days survived',field:'days'},
 depth:{title:'Deepest expedition',description:'Greatest recorded mining depth, converted from layers of tiles to metres.',label:'Depth',field:'depth',format:metres},
 tiles:{title:'Tiles excavated',description:'Cumulative reported tiles dug in a shared run.',label:'Tiles excavated',field:'blocks'},
 discoveries:{title:'Discoveries',description:'Number of discoveries reported in a shared run, without revealing what they were.',label:'Discoveries',field:'discoveries'},
 rituals:{title:'Astrolabe rituals',description:'Number of rituals reported, without revealing their consequences.',label:'Rituals',field:'astrolabe_uses'},
 population:{title:'Peak population',description:'Highest recorded settlement population during a shared run.',label:'Peak population',field:'peak_population'},
 machines:{title:'Machines built',description:'Machine construction count reported in a shared run.',label:'Machines built',field:'machines_built'},
 requests:{title:'Village requests fulfilled',description:'Number of fulfilled village requests reported in a shared run.',label:'Requests fulfilled',field:'tasks_fulfilled'},
};
const params=new URLSearchParams(location.search);
$('board').value=Object.hasOwn(BOARDS,params.get('board'))?params.get('board'):'lineage';
$('period').value=['30','90'].includes(params.get('period'))?params.get('period'):'all';
$('board-q').value=(params.get('q')||'').slice(0,40);
let scope=null,offset=0,controller=null,busy=false,hasMore=false;
function selected(){return {board:$('board').value,period:$('period').value,q:$('board-q').value.trim().slice(0,40)};}
function header(board){
 const b=BOARDS[board],tr=el('tr'),cols=[['Rank','number'],['Digger'],[b.label,'number']];
 if(board!=='days'&&board!=='unbroken')cols.push(['Days','number']);
 if(board!=='depth')cols.push([board==='unbroken'?'First-life depth':'Depth','number']);
 if(board!=='unbroken')cols.push(['Fate']);
 cols.push(['Game version']);
 for(const [label,cls] of cols){const th=el('th',label,cls);th.scope='col';tr.append(th);}
 $('board-head').replaceChildren(tr);
}
function row(item,index,board){
 const b=BOARDS[board],tr=el('tr'),name=el('td');name.append(alias(item));tr.append(td(index,'number'),name,td((b.format||number)(item[b.field]),'number'));
 if(board!=='days'&&board!=='unbroken')tr.append(td(number(item.days),'number'));
 if(board!=='depth')tr.append(td(metres(item.depth),'number'));
 if(board!=='unbroken')tr.append(td(cause(item.cause)));
 tr.append(td(item.game_version||'—'));
 return tr;
}
function reset(){
 if(controller)controller.abort();controller=null;busy=false;hasMore=false;offset=0;scope=selected();
 const p=new URLSearchParams({board:scope.board});if(scope.period!=='all')p.set('period',scope.period);if(scope.q)p.set('q',scope.q);history.replaceState(null,'','?'+p.toString());
 $('ranking-title').textContent=BOARDS[scope.board].title;$('board-description').textContent=BOARDS[scope.board].description+(scope.q?' Results matching the alias.':'')+(scope.period!=='all'?' Records updated in the last '+scope.period+' days.':'');
 $('board-body').replaceChildren();$('board-table').hidden=true;header(scope.board);load();
}
async function load(){
 if(busy)return;busy=true;const c=new AbortController();controller=c;
 $('board-more').disabled=true;$('board-retry').hidden=true;
 status($('board-status'),offset?'Loading more records…':'Loading records…');
 try{
   const p=new URLSearchParams({board:scope.board,offset:String(offset),period:scope.period});if(scope.q)p.set('q',scope.q);
   const data=await fetchJSON('/api/leaderboard?'+p.toString(),c.signal);
   if(controller!==c)return;
   if(data.board!==scope.board||!Array.isArray(data.rows)||Number(data.offset)!==offset)throw Error('Unexpected leaderboard scope');
   // Older API responses are accepted only for old unfiltered boards.
   if((scope.q&&data.search!==scope.q)||(scope.period!=='all'&&Number(data.period)!==Number(scope.period)))throw Error('Filter not supported');
   const results=data.rows,frag=document.createDocumentFragment();for(const [i,item] of results.entries())frag.append(row(item,offset+i+1,scope.board));$('board-body').append(frag);offset+=results.length;
   $('board-table').hidden=offset===0;hasMore=results.length===Number(data.limit)&&offset<=100000;$('board-more').hidden=!hasMore;
   status($('board-status'),offset?(number(offset)+' records loaded'+(hasMore?' · More available.':'.')):'No qualifying shared records in this scope.');
 }catch(e){if(c.signal.aborted||controller!==c)return;status($('board-status'),offset?'Could not load additional records. Existing results are still shown.':'The ranking is temporarily unavailable. Please try again.',true);$('board-retry').hidden=false;$('board-more').hidden=true;}
 finally{if(controller===c){busy=false;$('board-more').disabled=false;}}
}
$('board-controls').addEventListener('submit',e=>{e.preventDefault();reset();});
$('board-more').addEventListener('click',load);$('board-retry').addEventListener('click',load);reset();

$('reset-ranks').onclick=()=>{$('period').value='all';$('board-q').value='';reset();$('rank-note').textContent=''};
$('share-ranks').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('rank-note').textContent='Displayed ranking link copied.'}catch{$('rank-note').textContent='Copy this page’s address from your browser.'}};
$('board-controls').addEventListener('submit',()=>{$('rank-note').textContent=''});
