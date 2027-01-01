(()=>{"use strict";
const path="assets/flagship/music-";const old="assets/music/";
const list=[
 ["The Village","Life above ground",old+"Underroot_3.mp3","assets/refresh/village.webp"],
 ["Underroot Anthem","Life above ground",path+"anthem.mp3","assets/refresh/village.webp"],
 ["Fifty More Souls","Life above ground · longhouse version",path+"fifty-more-souls.mp3","assets/refresh/village.webp"],
 ["Hail the Digger","Life above ground · longhouse version",path+"hail-the-digger.mp3","assets/refresh/village.webp"],
 ["Underground","The deep",old+"Underroot_1.mp3","assets/refresh/strata.webp"],
 ["Black Hollow","The deep",path+"black-hollow.mp3","assets/refresh/hollow.webp"],
 ["The Astrolabe","The deep",path+"astrolabe.mp3","assets/flagship/music-cover.webp"],
 ["The Maw","Against the end",old+"Underroot_2.mp3","assets/refresh/maw.webp"],
 ["The Storm","Against the end",path+"storm.mp3","assets/refresh/storm.webp"],
 ["Too Deep to Die","Against the end",path+"too-deep-to-die.mp3","assets/refresh/strata.webp"],
 ["The Opening Story","The chronicles",old+"Underroot_story.mp3","assets/flagship/story-1.webp"],
 ["One More Tile — Credits","The chronicles",path+"credits.mp3","assets/flagship/music-cover.webp"]
];
const $=id=>document.getElementById(id), player=$("score"), tracks=[...document.querySelectorAll(".track")];
let selected=0;player.volume=.8;
function state(){
 tracks.forEach((b,i)=>{b.setAttribute("aria-pressed",String(i===selected));b.lastElementChild.textContent=i===selected&&!player.paused?"Pause":i===selected?"Play selected":"Play"});
}
async function select(i,play=true) {
 if(i===selected&&play&&!player.paused){player.pause();return}
 if(i!==selected){selected=i;const [title,context,src,art]=list[i];$("music-title").textContent=title;$("music-context").textContent=context;$("music-art").src=art;$("music-art").alt="Artwork for "+title;player.src=src}
 $("music-status").textContent="";
 if(play)try{await player.play()}catch{$("music-status").textContent="This track could not be played. Please try another track or reload the page."}
 state();
}
tracks.forEach((b,i)=>b.addEventListener("click",()=>select(i)));
$("music-prev").addEventListener("click",()=>select((selected+list.length-1)%list.length));
$("music-next").addEventListener("click",()=>select((selected+1)%list.length));
player.addEventListener("ended",()=>{state();if($("music-auto").checked&&selected<list.length-1)select(selected+1)});
player.addEventListener("error",()=>{$("music-status").textContent="The audio file is temporarily unavailable.";state()});
["play","pause"].forEach(e=>player.addEventListener(e,state));state();
})();
