const get=id=>document.getElementById(id);
get('clock').onclick=()=>widget.restore();
get('dismiss').onclick=()=>widget.dismiss();
let state={},pose='';
function draw(){
 const {start,end,watch,active,dead}=state;
 const now=Date.now(), running=active&&(watch||end>now);
 const ms=running?Math.max(0,watch?now-start:end-now):0;
 const sec=watch?Math.floor(ms/1000):Math.ceil(ms/1000);
 get('digits').textContent=[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':');
 // Each stopwatch lap represents one coin.
 const ratio=running?(watch?(ms%7200000)/7200000:1-ms/Math.max(1,end-start)):0;
 get('arc').style.strokeDasharray=Math.max(0,Math.min(100,ratio*100))+' 100';
 const next=dead?'dead':running?'walk':'sleep';
 if(next===pose)return;
 pose=next;
 profileMotion.stop();
 kittenMotion.stop();
 delete get('pet').dataset.act;
 document.body.dataset.mode=dead?'dead':'idle';
 if(next==='walk')profileMotion.show(true);
 if(next==='sleep'){
  get('pet').dataset.act='relax';
  kittenMotion.play('relax');
 }
}
widget.onState(data=>{
 state=data;
 const skin=Object.hasOwn(coats,data.skin)?data.skin:'ginger';
 const suit=Object.hasOwn(fabrics,data.suit)?data.suit:'classic';
 const hat=Object.hasOwn(hatFit,data.hat)?data.hat:'bare';
 const land=get('land');
 get('dismiss').title=({ru:'Закрыть виджет',es:'Cerrar widget'})[data.lang]||'Close widget';
 land.dataset.skin=skin;
 document.body.classList.toggle('dressed',suit!=='classic');
 fitClothes(land,suit,hat);
 ['light','coat','shade','stripe','outline'].forEach((c,i)=>land.style.setProperty('--'+c,coats[skin][i]));
 for(const id of ['leftEye','rightEye'])get(id).setAttribute('href','#'+eyeId(skin,id==='rightEye'));
 const [y,w]=hatFit[hat]||[0,1];
 get('wornHat').setAttribute('transform','translate(210 '+y+') scale('+w+' 1) translate(-210 0)');
 get('wornHat').setAttribute('href',hat==='bare'?'':'#'+hat);
 get('wornSuit').setAttribute('href',suit==='classic'?'':'#'+suit);
 get('collar').style.display=suit==='classic'?'':'none';
 pose='';
 draw();
});
setInterval(draw,250);
