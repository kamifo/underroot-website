(()=>{'use strict';
const pages = [
 {caption:["At first, the MAWs were only rumors.","Travelers spoke of vast things crossing the plains - not underground, but in the open.","Then, at dusk, a survivor from Black Hollow reached our gate."],alt:"The northern village, travellers and the survivor at the gate."},
 {caption:["He spoke of a Metabolic Assimilation Worm.\nA MAW.","It crossed the land like a living disaster, consuming everything in its path.","Villages did not burn.\nThey vanished."],alt:"The survivor speaks of the creature and the villages it consumed."},
 {caption:["They tried barricades, fire, stone, and iron.","Nothing worked.","Worse - the more it ate, the faster it learned."],alt:"Attempts to defend settlements against the Maw."},
 {caption:["And now it was coming for us.","Don't fight it from the surface.","Dig deep. Beneath the old soil.\nBeneath the bones. Find the r-"],alt:"The wounded survivor gives a final warning."},
 {caption:["Then the horizon moved.\nThe MAW was coming.","So we dug."],alt:"The settlement turns to the underground as the Maw approaches."}
];
const timing=[12000,12000,12000,10000,7000];
const $=id=>document.getElementById(id);
let index=0, auto=false, timer;
function render() {
 clearTimeout(timer);
 $("story-art").src="assets/flagship/story-"+(index+1)+".webp";$("story-art").alt=pages[index].alt;
 $("story-caption").replaceChildren(...pages[index].caption.map(t=>{const el=document.createElement("p");el.textContent=t;return el}));
 $("story-page").textContent="Page "+(index+1)+" of "+pages.length;
 $("story-prev").disabled=index===0;$("story-next").disabled=index===pages.length-1;
 if(index===pages.length-1)auto=false;
 $("story-auto").setAttribute("aria-pressed",String(auto));$("story-auto").textContent=auto?"Pause advancing":"Auto advance";
 if(auto)timer=setTimeout(()=>{if(index<pages.length-1){index++;render()}},timing[index]);
}
$("story-prev").addEventListener("click",()=>{index=Math.max(0,index-1);render()});
$("story-next").addEventListener("click",()=>{index=Math.min(pages.length-1,index+1);render()});
$("story-auto").addEventListener("click",()=>{if(index===pages.length-1)index=0;auto=!auto;render()});
const audio=$("story-audio");audio.volume=.65;
$("story-music").addEventListener("click",async()=>{if(audio.paused){try{await audio.play();$("story-status").textContent=""}catch{$("story-status").textContent="Story music could not be played. Try again."}}else audio.pause()});
function musicState(){const active=!audio.paused;$("story-music").textContent=active?"Pause music":"Play music";$("story-music").setAttribute("aria-pressed",String(active))}
["play","pause","ended"].forEach(event=>audio.addEventListener(event,musicState));
render();
})();
