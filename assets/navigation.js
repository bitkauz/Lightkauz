(function(){
"use strict";
const menu=document.querySelector(".mobile-menu");
if(!menu)return;
const summary=menu.querySelector("summary");
menu.addEventListener("click",event=>{
  const link=event.target.closest(".mobile-nav a");
  if(link)menu.open=false;
});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&menu.open){menu.open=false;summary.focus();}
});
document.addEventListener("click",event=>{
  if(menu.open&&!menu.contains(event.target))menu.open=false;
});
const desktop=window.matchMedia("(min-width:1051px)");
if(desktop.addEventListener)desktop.addEventListener("change",event=>{if(event.matches)menu.open=false;});
})();
