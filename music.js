// Colonna sonora originale in stile chip AY-3-8912 (Amstrad CPC / Thomson):
// melodia + basso a onda quadra, accordi ad arpeggio a 50 Hz, percussioni a rumore.
// Generata in tempo reale con Web Audio; nessun file audio.
(function(){
  "use strict";
  var NOTE={C:0,"C#":1,Db:1,D:2,"D#":3,Eb:3,E:4,F:5,"F#":6,Gb:6,G:7,"G#":8,Ab:8,A:9,"A#":10,Bb:10,B:11};
  function midi(n){var m=/^([A-G][#b]?)(-?\d)$/.exec(n);return NOTE[m[1]]+12*(+m[2]+1)}
  function hz(m){return 440*Math.pow(2,(m-69)/12)}

  var BPM=84,STEP=60/BPM/4,BAR=16;
  var LEAD_OCT=-12,ARP_OCT=0; // melodia un'ottava sotto la scrittura; accordi nel registro basso
  // 16 battute in La minore, cupe: il Si bemolle (II napoletano) e la cadenza su Mi maggiore
  // danno il colore minaccioso. Ogni battuta: 8 crome.
  var CH=["Am","Bb","Am","E","Am","Bb","Dm","E","Dm","Am","Bb","E","Dm","Bb","E","Am"];
  var LEAD=[
    "A4 - - - C5 - B4 A4","Bb4 - - - A4 - F4 -","E4 - A4 - C5 - B4 C5","B4 - - - G#4 - - -",
    "A4 - C5 - E5 - - D5","D5 - - - F5 - E5 D5","F5 - E5 - D5 - A4 -","G#4 - - - - - E4 -",
    "D5 - - - F5 - A5 -","G#5 - A5 - E5 - - -","F5 - - - D5 - Bb4 -","B4 - - - D5 - G#4 -",
    "A4 - - - F4 - D4 -","F4 - Bb4 - D5 - C5 Bb4","B4 - - - G#4 - B4 D5","C5 - B4 - A4 - - -"];
  var CHORD={Am:["A3","C4","E4"],F:["F3","A3","C4"],G:["G3","B3","D4"],E:["E3","G#3","B3"],
             Dm:["D3","F3","A3"],Bb:["Bb2","D3","F3"]};
  var ROOT={Am:"A1",F:"F1",G:"G1",E:"E1",Dm:"D2",Bb:"Bb1"};
  var TOTAL=CH.length*BAR;

  // melodia -> eventi {inizio: [nota, durata in sedicesimi]}
  var lead={};
  (function(){var toks=[];LEAD.forEach(function(b){toks=toks.concat(b.split(/\s+/))});
    for(var i=0;i<toks.length;i++){var t=toks[i];if(t=="-"||t==".")continue;
      var len=2;for(var j=i+1;j<toks.length&&toks[j]=="-";j++)len+=2;lead[i*2]=[midi(t),len]}})();

  var ctx=null,out=null,noise=null,next=0,step=0,timer=null,running=false;
  var on=true;try{on=localStorage.getItem("thaar_music")!=="0"}catch(e){}

  function init(){
    if(ctx)return true;
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    ctx=new AC();
    var lp=ctx.createBiquadFilter();lp.type="lowpass";lp.frequency.value=2400;lp.Q.value=1.2;lp.connect(ctx.destination);
    out=ctx.createGain();out.gain.value=0.75;out.connect(lp);
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    var d=noise.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    return true;
  }
  function env(g,t,peak,sus,dur){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+0.004);
    g.gain.linearRampToValueAtTime(sus,t+Math.min(0.09,dur*0.5));g.gain.setValueAtTime(sus,t+dur-0.02);g.gain.linearRampToValueAtTime(0,t+dur)}
  function tone(f,t,dur,peak,sus,vib){
    var o=ctx.createOscillator(),g=ctx.createGain();o.type="square";o.frequency.setValueAtTime(f,t);
    env(g,t,peak,sus,dur);o.connect(g);g.connect(out);
    if(vib&&dur>0.3){var l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=6;
      lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*0.007,t+0.25);l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur)}
    o.start(t);o.stop(t+dur+0.01);
  }
  function arp(notes,t){ // arpeggio a 50 Hz come nei vecchi chip: un solo canale, note che si alternano
    var o=ctx.createOscillator(),g=ctx.createGain();o.type="square";
    for(var k=0,tt=t;tt<t+STEP;k++,tt+=0.02)o.frequency.setValueAtTime(hz(midi(notes[k%3])+ARP_OCT),tt);
    g.gain.setValueAtTime(0.022,t);g.gain.linearRampToValueAtTime(0.012,t+STEP);o.connect(g);g.connect(out);o.start(t);o.stop(t+STEP);
  }
  function hit(t,type){
    var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise;
    var p=type=="sn"?["bandpass",900,0.11,0.22]:["highpass",7000,0.05,0.035];
    f.type=p[0];f.frequency.value=p[1];g.gain.setValueAtTime(p[2],t);g.gain.exponentialRampToValueAtTime(0.001,t+p[3]);
    s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*0.5);s.stop(t+p[3]+0.01);
  }
  function kick(t,v){var o=ctx.createOscillator(),g=ctx.createGain();o.type="square";
    o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(30,t+0.12);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.16);o.connect(g);g.connect(out);o.start(t);o.stop(t+0.17)}

  function play(i,t){
    var bar=(i/BAR)|0,s=i%BAR,c=CH[bar];
    var ev=lead[i];if(ev)tone(hz(ev[0]+LEAD_OCT),t,ev[1]*STEP*0.97,0.09,0.065,true);
    // basso lungo e pesante: fondamentale, ottava e di nuovo fondamentale
    if(s==0||s==6||s==10){var r=midi(ROOT[c]);tone(hz(r+(s==6?12:0)),t,STEP*(s==0?5.5:3.5),0.085,0.055,false)}
    if(bar>=2)arp(CHORD[c],t);
    if(s==0)kick(t,0.15);if(s==3)kick(t,0.09); // battito cardiaco
    if(s==8&&bar%2==1)hit(t,"sn");
  }
  function tick(){while(next<ctx.currentTime+0.2){play(step%TOTAL,next);next+=STEP;step++}}
  function startLoop(){if(running||!on||!init())return;running=true;
    if(ctx.state!=="running")ctx.resume();next=ctx.currentTime+0.08;timer=setInterval(tick,30)}
  function stopLoop(){running=false;clearInterval(timer);timer=null;if(ctx)ctx.suspend()}

  var M=window.thaarMusic={
    isOn:function(){return on},
    start:startLoop,
    pause:function(){if(running){clearInterval(timer);timer=null;ctx.suspend()}},
    resume:function(){if(running&&!timer&&!document.hidden){ctx.resume();next=ctx.currentTime+0.08;timer=setInterval(tick,30)}},
    toggle:function(){on=!on;try{localStorage.setItem("thaar_music",on?"1":"0")}catch(e){}
      if(on){if(ctx)ctx.resume();running=false;startLoop()}else stopLoop();paint()}
  };
  var btn=document.getElementById("bm");
  function paint(){if(btn)btn.classList.toggle("off",!on)}
  if(btn)btn.onclick=function(e){e.stopPropagation();M.toggle()};
  paint();
  // l'audio può partire solo dopo un gesto dell'utente
  function first(){removeEventListener("pointerdown",first,true);removeEventListener("keydown",first,true);startLoop()}
  addEventListener("pointerdown",first,true);addEventListener("keydown",first,true);
  // iOS Safari sblocca l'audio solo dentro un touchend
  addEventListener("touchend",function(){if(ctx&&running&&ctx.state!=="running"&&!document.hidden)ctx.resume()},true);
  addEventListener("keydown",function(e){if(e.key=="m"||e.key=="M")M.toggle()});
  document.addEventListener("visibilitychange",function(){document.hidden?M.pause():M.resume()});
})();
