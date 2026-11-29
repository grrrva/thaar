// Adattamento per l'app Android: dimensiona il gioco in pixel (la WebView del tablet
// non supporta min()/clamp()), lasciando a destra la colonna dei pulsanti.
(function(){
  var wrap=document.querySelector(".wrap"),bar=document.querySelector(".r");
  var iv=document.getElementById("iv"),t1=document.getElementById("t1");
  var full=document.querySelectorAll(".full");
  function cl(v,a,b){return Math.max(a,Math.min(b,v))}
  function fit(){
    var vw=window.innerWidth-16,vh=window.innerHeight-16;
    var side=bar.offsetWidth+12;
    var w=Math.floor(Math.min(vw-side,vh*4/3));
    if(w<100)w=100;
    wrap.style.width=w+"px";
    iv.style.fontSize=cl(w*0.022,7,22)+"px";
    t1.style.fontSize=cl(w*0.048,14,44)+"px";
    for(var i=0;i<full.length;i++)full[i].style.fontSize=cl(w*0.021,7,20)+"px";
    var h=document.getElementById("hint");if(h)h.style.fontSize=cl(w*0.019,7,18)+"px";
  }
  window.addEventListener("resize",fit);
  // la colonna cambia larghezza quando compaiono i pulsanti V/P/C/L della vista
  new MutationObserver(fit).observe(document.body,{attributes:true,attributeFilter:["class"]});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  fit();
})();
