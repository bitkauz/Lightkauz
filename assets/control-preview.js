(function(){
"use strict";
document.querySelectorAll("[data-control-preview]").forEach(preview=>{
  const buttons=Array.from(preview.querySelectorAll("button[data-view]"));
  const panes=Array.from(preview.querySelectorAll("[data-pane]"));
  function activate(key){
    buttons.forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.view===key)));
    panes.forEach(pane=>pane.hidden=pane.dataset.pane!==key);
  }
  buttons.forEach(button=>button.addEventListener("click",()=>activate(button.dataset.view)));
});
})();
