// Versione web (iPhone/iPad/browser): avviso "ruota il telefono" e funzionamento offline.
(function(){
  var d=document.createElement("div");d.id="rot";
  d.innerHTML='<div>&#x21bb;</div><div>RUOTA IL TELEFONO</div>';
  document.body.appendChild(d);
  function chk(){d.style.display=(window.innerHeight>window.innerWidth&&window.innerWidth<900)?"flex":"none"}
  addEventListener("resize",chk);addEventListener("orientationchange",function(){setTimeout(chk,300)});chk();
  if("serviceWorker" in navigator&&location.protocol.indexOf("http")===0)
    addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
})();
