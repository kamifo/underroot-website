(()=>{const links=[['The Game','game.html'],['The World','world.html'],['Chronicles','story.html'],['Maw’s Ledger','stats.html'],['Field Guide','guide.html'],['Music','music.html'],['Updates','updates.html']];const current=location.pathname.split('/').pop()||'index.html';const nav=links.map(([label,href])=>'<a href="'+href+'"'+(href===current?' aria-current="page"':'')+'>'+label+'</a>').join('');const header=document.querySelector('[data-header]');if(header){header.outerHTML='<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><a class="site-brand" href="index.html" aria-label="Underroot home"><img src="assets/flagship/logo.webp" alt="Underroot" width="1080" height="344"></a><nav class="site-nav" aria-label="Main navigation">'+nav+'</nav><div class="nav-right"><a class="support-link" href="support.html">Support</a><button type="button" class="button small menu-button" aria-expanded="false" aria-controls="mobile-menu">Menu</button><a class="button small primary" href="https://play.underroot.se">Play on desktop</a></div><nav id="mobile-menu" class="mobile-nav" aria-label="Mobile navigation" hidden>'+nav+'<a href="support.html">Support Underroot</a></nav></header>';const toggle=document.querySelector('.menu-button'),menu=document.querySelector('#mobile-menu');const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false')};toggle.addEventListener('click',()=>{menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden))});menu.addEventListener('click',close);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){close();toggle.focus()}})}const footer=document.querySelector('[data-footer]');if(footer)footer.outerHTML='<footer class="site-footer"><div class="wrap"><div class="foot-layout"><div class="foot-brand"><a href="index.html"><img src="assets/flagship/logo.webp" alt="Underroot"></a><p>Every layer buys time. An independent game by a family of four creators.</p></div><div><h3>Explore</h3><a href="game.html">The game</a><a href="world.html">The world</a><a href="guide.html">Field Guide</a><a href="story.html">Chronicles</a><a href="music.html">Soundtrack</a></div><div><h3>Community</h3><a href="stats.html">Maw’s Ledger</a><a href="leaderboard.html">Rankings</a><a href="updates.html">Updates</a><a href="presskit.html">Press kit</a><a href="support.html">Support</a></div><div><h3>Play</h3><a href="https://play.underroot.se">Desktop browser</a><a href="https://kamifo.itch.io/underroot">Desktop downloads</a><a href="privacy.html">Privacy</a><a href="eula.html">EULA</a></div></div><div class="foot-bottom"><span>A Swavvy AB game · © 2027 Swavvy AB</span><span>Free to play. Development previews may differ from the live release.</span></div></div></footer>';const main=document.querySelector('main');if(main&&!main.id)main.id='main';})();

;(()=>{
const mobile=matchMedia('(max-width:760px), (pointer:coarse) and (hover:none)')
const panel=document.createElement('dialog')
panel.className='handoff'
panel.setAttribute('aria-labelledby','desktop-heading')
panel.innerHTML='<form method="dialog"><button class="close" aria-label="Close">×</button></form><p class="eyebrow">Free solo game</p><h2 id="desktop-heading">Play on a computer</h2><p>Underroot needs a desktop browser, keyboard and mouse. Send yourself the game link to play later.</p><input aria-label="Desktop game link" readonly value="https://play.underroot.se/"><div class="actions"><button class="button primary" id="copy-play">Copy game link</button><button class="button" id="share-play">Share</button></div><p role="status"></p><a class="text-link" href="/index.html#trailer">Watch gameplay →</a><br><a class="text-link" href="https://play.underroot.se/" id="launch-anyway">I have desktop controls · Launch game</a>'
document.body.append(panel)
const message=panel.querySelector('[role=status]'),input=panel.querySelector('input'),share=panel.querySelector('#share-play')
if(!navigator.share)share.remove()
share.onclick=()=>navigator.share({title:'Underroot',url:input.value}).catch(e=>{if(e.name!=='AbortError')message.textContent='Use Copy game link instead.'})
panel.querySelector('#copy-play').onclick=async()=>{try{await navigator.clipboard.writeText(input.value);message.textContent='Game link copied.'}catch{input.select();message.textContent='Select and copy the link above.'}}
panel.querySelector('a').onclick=()=>panel.close()
panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()})
document.querySelectorAll('a[href^="https://play.underroot.se"]').forEach(el=>{
 if(panel.contains(el))return
 el.addEventListener('click',event=>{if(mobile.matches){event.preventDefault();message.textContent='';panel.showModal()}})
})
const adjust=()=>{const cta=document.querySelector('.hero .primary');if(cta)cta.textContent=mobile.matches?'Get desktop link':'Play free in browser →'}
mobile.addEventListener('change',adjust);adjust()
document.querySelectorAll('[data-row]').forEach(button=>button.onclick=()=>{
 document.querySelectorAll('[data-row]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 document.querySelector('#callings').style.setProperty('--row',button.dataset.row)
})
})()

document.querySelectorAll('[data-sky]').forEach(button=>button.onclick=()=>{
 const image=document.getElementById('sky')
 image.src='assets/flagship/home-'+button.dataset.sky+'.webp'
 image.alt=button.textContent+' above the village'
 document.getElementById('sky-caption').textContent='Development gameplay · '+button.textContent
 document.querySelectorAll('[data-sky]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
})
const depth=document.getElementById('depth-row')
if(depth){
 const rows=Array.from(document.querySelectorAll('#layers tbody tr'))
 depth.oninput=()=>{
 const n=Number(depth.value)
 for(const row of rows){
 const [lo,hi]=row.cells[0].textContent.match(/\d+/g).map(Number)
 const active=n>=lo&&n<=hi
 row.style.background=active?'#294232':''
 if(active)document.getElementById('depth-result').textContent=n*1.5+' m · '+row.cells[1].textContent+' · '+row.cells[2].textContent
 }
 };depth.oninput()
}
