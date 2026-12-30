/* Attack animations, drawn on a canvas over the board. FX.play(attack, from, targets, shape) resolves when it is time to show damage. */
const TC={Normal:'#a39b86',Fire:'#ee6a24',Water:'#3d8ee8',Electric:'#e9b800',Grass:'#46a83c',Ice:'#53bdc7',Fighting:'#bf3a2b',Poison:'#9a43a8',Ground:'#c2954a',Flying:'#7d92e6',Psychic:'#ee4f86',Bug:'#8d9e17',Rock:'#9f8a4e',Ghost:'#654c93',Dragon:'#5a3fe0',Dark:'#59483f',Steel:'#7f8ea5',Fairy:'#dd7cc0','':'#8a8a8a'};
const FX=(()=>{const N=()=>FX.n;
const HI={Fire:'#ffe14d',Water:'#c9ecff',Electric:'#fff7a8',Grass:'#c8f59a',Ice:'#effeff',Psychic:'#ffc4dc',Ghost:'#c9a8ff',Dragon:'#8df0ff',Fairy:'#fff0fa',Poison:'#e79cf2',Dark:'#d23b5a',Steel:'#fff',Rock:'#e6d6a0',Ground:'#f0d59a',Flying:'#fff',Bug:'#e8f26a',Fighting:'#ffd0a8',Normal:'#fff','':'#fff'};
let cv,cx,W=0,ps=[],raf=0,last=0;const R=(a,b)=>a+Math.random()*(b-a),quiet=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms*FX.speed));
const pos=t=>({x:((t%N())+.5)*W/N(),y:((t/N()|0)+.5)*W/N()});
function size(){W=cv.clientWidth;const d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(W*d)){cv.width=cv.height=Math.round(W*d)}cx.setTransform(d,0,0,d,0,0)}
function shape(ty,s,c,h,k){ // one particle of each type, centred on 0,0
  cx.fillStyle=c;cx.strokeStyle=h;cx.lineWidth=Math.max(1,s*.18);cx.beginPath();
  switch(ty){
    case'Fire':case'Dragon':cx.moveTo(0,-s*1.5);cx.quadraticCurveTo(s*1.1,-s*.1,s*.7,s*.6);cx.quadraticCurveTo(0,s*1.3,-s*.7,s*.6);cx.quadraticCurveTo(-s*1.1,0,0,-s*1.5);cx.fill();cx.fillStyle=h;cx.beginPath();cx.ellipse(0,s*.4,s*.35,s*.55,0,0,7);cx.fill();break;
    case'Water':cx.moveTo(0,-s*1.3);cx.quadraticCurveTo(s*1.2,s*.4,0,s);cx.quadraticCurveTo(-s*1.2,s*.4,0,-s*1.3);cx.fill();cx.fillStyle=h;cx.beginPath();cx.arc(-s*.2,s*.25,s*.25,0,7);cx.fill();break;
    case'Electric':cx.moveTo(-s*.2,-s*1.5);cx.lineTo(s*.8,-s*.3);cx.lineTo(s*.1,-s*.2);cx.lineTo(s*.5,s*1.4);cx.lineTo(-s*.8,0);cx.lineTo(-s*.1,-s*.1);cx.closePath();cx.fillStyle=h;cx.fill();cx.strokeStyle=c;cx.stroke();break;
    case'Grass':case'Bug':cx.moveTo(-s*1.3,0);cx.quadraticCurveTo(0,-s*1.1,s*1.3,0);cx.quadraticCurveTo(0,s*1.1,-s*1.3,0);cx.fill();cx.beginPath();cx.moveTo(-s,0);cx.lineTo(s,0);cx.stroke();break;
    case'Ice':cx.moveTo(0,-s*1.5);cx.lineTo(s*.6,0);cx.lineTo(0,s*1.5);cx.lineTo(-s*.6,0);cx.closePath();cx.fill();cx.stroke();break;
    case'Rock':case'Ground':cx.moveTo(-s,-s*.3);cx.lineTo(-s*.2,-s);cx.lineTo(s,-s*.4);cx.lineTo(s*.8,s*.7);cx.lineTo(-s*.5,s*.9);cx.closePath();cx.fill();cx.fillStyle=h;cx.globalAlpha*=.6;cx.beginPath();cx.moveTo(-s*.9,-s*.3);cx.lineTo(-s*.2,-s*.9);cx.lineTo(s*.8,-s*.4);cx.lineTo(-s*.1,-s*.1);cx.fill();break;
    case'Psychic':case'Ghost':cx.lineWidth=s*.35;cx.strokeStyle=c;cx.arc(0,0,s,0,7);cx.stroke();cx.fillStyle=h;cx.beginPath();cx.arc(0,0,s*.4,0,7);cx.fill();break;
    case'Poison':cx.arc(0,0,s,0,7);cx.globalAlpha*=.8;cx.fill();cx.fillStyle=h;cx.beginPath();cx.arc(-s*.3,-s*.3,s*.3,0,7);cx.fill();break;
    case'Flying':case'Dark':cx.lineWidth=s*.6;cx.strokeStyle=k&1?h:c;cx.arc(0,0,s*1.3,-1,1.4);cx.stroke();break;
    default:for(let i=0;i<10;i++){const r=i&1?s*.5:s*1.3,a=i*Math.PI/5-1.57;cx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}cx.closePath();cx.fillStyle=h;cx.fill();cx.strokeStyle=c;cx.stroke()}
}
function tick(now){const dt=Math.min(.05,(now-last)/1000)/FX.speed;last=now;size();cx.clearRect(0,0,W,W);
  ps=ps.filter(p=>(p.a+=dt)<p.l);
  for(const p of ps){if(p.a<0)continue;const k=p.a/p.l;cx.save();
    if(p.draw){p.draw(cx,k)}else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;cx.globalAlpha=Math.min(1,(1-k)*2.2);cx.translate(p.x,p.y);cx.rotate(p.r+=p.vr*dt);shape(p.ty,p.s*(p.grow?.4+k:1-k*.35),TC[p.ty],HI[p.ty],p.k)}
    cx.restore()}
  raf=ps.length?requestAnimationFrame(tick):0;if(!raf)cx.clearRect(0,0,W,W)}
const add=p=>{ps.push(Object.assign({a:0,l:.6,vx:0,vy:0,r:0,vr:0,k:ps.length},p));if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
const straight=ty=>['Fire','Water','Dragon'].includes(ty);
function burst(ty,t,n=16){const p=pos(t),u=W/N();for(let i=0;i<n;i++){const a=R(0,6.28),v=R(.6,2.6)*u;add({ty,x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(ty==='Fire'?u:0),g:ty==='Rock'||ty==='Ground'||ty==='Water'?u*6:ty==='Fire'?-u*2:0,s:R(.07,.15)*u,l:R(.35,.7),r:straight(ty)?0:R(0,6),vr:straight(ty)?0:R(-6,6)})}
  add({l:.35,draw:(c,k)=>{c.globalAlpha=1-k;c.strokeStyle=HI[ty];c.lineWidth=u*.12*(1-k);c.beginPath();c.arc(p.x,p.y,u*(.2+k*.55),0,7);c.stroke()}})}
function shot(ty,a,b,ms){const p=pos(a),q=pos(b),n=14,u=W/N(),L=ms/1000;for(let i=0;i<n;i++){const j=R(-.12,.12)*u,vx=(q.x-p.x)/L,vy=(q.y-p.y)/L;add({ty,x:p.x+j,y:p.y+j,a:-i*.018,l:L,vx,vy,s:R(.1,.19)*u,r:straight(ty)?Math.atan2(vy,vx)-1.57:R(0,6),vr:straight(ty)?0:8})}}
function beam(ty,a,b){const p=pos(a),q=pos(b),u=W/N();add({l:.5,draw:(c,k)=>{c.globalAlpha=k<.7?1:(1-k)/.3;c.lineCap='round';for(const[w,s]of[[.55,TC[ty]],[.28,HI[ty]]]){c.strokeStyle=s;c.lineWidth=u*w*Math.sin(Math.min(1,k*3)*1.57)*(1+.12*Math.sin(k*40));c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+(q.x-p.x)*Math.min(1,k*4),p.y+(q.y-p.y)*Math.min(1,k*4));c.stroke()}}})}
function bolt(a,b){const p=pos(a),q=pos(b),u=W/N();add({l:.42,draw:(c,k)=>{c.globalAlpha=1-k*k;for(const[w,s]of[[.16,TC.Electric],[.07,'#fff']]){c.strokeStyle=s;c.lineWidth=u*w;c.beginPath();c.moveTo(p.x,p.y);for(let i=1;i<7;i++){const z=i/7;c.lineTo(p.x+(q.x-p.x)*z+R(-.2,.2)*u,p.y+(q.y-p.y)*z+R(-.2,.2)*u)}c.lineTo(q.x,q.y);c.stroke()}}})}
function wave(ty,t,r){const p=pos(t),u=W/N();add({l:.65,draw:(c,k)=>{c.globalAlpha=(1-k)*.75;c.fillStyle=TC[ty];const z=(r+.5)*u*Math.min(1,k*1.5);c.beginPath();c.moveTo(p.x,p.y-z);c.lineTo(p.x+z,p.y);c.lineTo(p.x,p.y+z);c.lineTo(p.x-z,p.y);c.closePath();c.fill();c.strokeStyle=HI[ty];c.lineWidth=u*.1;c.stroke()}});
  for(let i=0;i<26;i++){const a=R(0,6.28),v=R(.8,1.6)*r*u;add({ty,x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:R(.1,.2)*u,l:R(.45,.75),vr:straight(ty)?0:7})}}
function slash(ty,t){const p=pos(t),u=W/N();for(let i=0;i<3;i++)add({a:-i*.06,l:.3,draw:(c,k)=>{c.globalAlpha=1-k;c.strokeStyle=i&1?HI[ty]:TC[ty];c.lineWidth=u*.11*(1-k*.5);c.lineCap='round';const o=(i-1)*u*.2,e=Math.min(1,k*3);c.beginPath();c.moveTo(p.x-u*.35+o,p.y-u*.38);c.lineTo(p.x-u*.35+o+u*.6*e,p.y-u*.38+u*.76*e);c.stroke()}})}
function glow(ty,t){const p=pos(t),u=W/N();add({l:.6,draw:(c,k)=>{c.globalAlpha=Math.sin(k*3.14)*.8;c.fillStyle=HI[ty];c.beginPath();c.arc(p.x,p.y,u*.55,0,7);c.fill()}});for(let i=0;i<10;i++)add({ty,x:p.x+R(-.4,.4)*u,y:p.y+R(0,.4)*u,vy:-u*R(.5,1.3),s:R(.06,.12)*u,l:R(.5,.8),vr:4})}
function lob(ty,a,b,ms){const p=pos(a),q=pos(b),u=W/N();add({l:ms/1000,draw:(c,k)=>{const y=p.y+(q.y-p.y)*k-Math.sin(k*3.14)*u*1.6;c.fillStyle='#fff6df';c.strokeStyle='#6b5a33';c.lineWidth=2;c.beginPath();c.ellipse(p.x+(q.x-p.x)*k,y,u*.2,u*.27,k*9,0,7);c.fill();c.stroke()}})}
function bone(a,b,ms,back){const p=pos(back?b:a),q=pos(back?a:b),u=W/N();add({l:ms/1000,draw:(c,k)=>{c.translate(p.x+(q.x-p.x)*k,p.y+(q.y-p.y)*k);c.rotate(k*22);c.strokeStyle='#fffbe8';c.lineWidth=u*.14;c.lineCap='round';c.shadowColor='#0008';c.shadowBlur=3;c.beginPath();c.moveTo(-u*.26,u*.1);c.lineTo(0,-u*.12);c.lineTo(u*.26,u*.1);c.stroke()}})}
/* Dragon Dance: two ribbons of dragon fire wind up around the user, meet above it, and flare */
function ribbons(t,ms){const p=pos(t),u=W/N(),TU=6.283,at=(k,h)=>{const a=h*3.1416+k*TU*2.4,r=u*(.86-.34*k*k);return{x:p.x+Math.cos(a)*r,y:p.y+u*(.46-1.16*k)+Math.sin(a)*r*.4,z:Math.sin(a)}};
  add({l:ms/1000,draw:(c,k)=>{const fade=Math.min(1,(1-k)*6,k*9);c.lineCap='round';
    c.globalAlpha=fade*.35;c.fillStyle=HI.Dragon;c.beginPath();c.ellipse(p.x,p.y+u*.36,u*.62,u*.2,0,0,7);c.fill();
    for(const h of[0,1])for(let j=26;j>=0;j--){const kk=k-j*.011;if(kk<=0)continue;const a=at(kk,h),b=at(Math.max(0,kk-.013),h),w=1-j/27;if(a.z<0&&Math.hypot(a.x-p.x,a.y-(p.y-u*.12))<u*.43)continue;c.globalAlpha=fade*w*(a.z>0?1:.75);
      for(const[s,m]of[[h?'#f7b733':TC.Dragon,.24],[h?'#fff3b0':HI.Dragon,.1]]){c.strokeStyle=s;c.lineWidth=u*m*w+1;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(a.x,a.y);c.stroke()}
      if(!j){c.globalAlpha=fade;c.fillStyle='#fff';c.beginPath();c.arc(a.x,a.y,u*.1,0,7);c.fill()}}}});
  for(let i=0;i<14;i++)add({ty:'Dragon',a:-i*ms/16000,x:p.x+R(-.5,.5)*u,y:p.y+u*.4,vy:-u*R(.7,1.5),s:R(.05,.1)*u,l:R(.4,.7)})}
function flare(t){const p=pos(t),u=W/N();burst('Dragon',t,22);
  add({l:.5,draw:(c,k)=>{const n=12;c.translate(p.x,p.y);c.globalAlpha=(1-k)*.9;c.strokeStyle='#fff3b0';c.lineCap='round';c.lineWidth=u*.07*(1-k)+.5;for(let i=0;i<n;i++){const a=i*6.283/n,r=u*(.45+k*.55);c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+u*.3*(1-k)),Math.sin(a)*(r+u*.3*(1-k)));c.stroke()}}})}
async function play(e,q,lunge){
  if(FX.off)return wait(480);if(quiet()||!cv)return wait(250);size();const ty=q.t||'',to=e.to,f=e.t,end=t=>burst(ty,t,q.d>=5?26:16);
  const far=to.reduce((p,t)=>Math.max(p,Math.abs((t%N())-(f%N()))+Math.abs((t/N()|0)-(f/N()|0))),0);
  if(q.s==='tomb'){const c=e.pk[0];lob('Rock',f,c,420);await wait(420);burst('Rock',c,20);to.forEach(end);return wait(220)}
  if(q.s==='ferry'){burst('Water',f,16);await wait(260);burst('Water',e.pk[0],16);return wait(200)}
  if(q.s==='fly'){await wait(200);for(const t of to){slash(ty,t);end(t)}return wait(240)}
  if(q.n==='Dragon Dance'){if(lunge.dance)lunge.dance(1150);ribbons(f,960);await wait(860);flare(f);return wait(380)}
  if(!to.length||!q.dmg&&(q.s==='self'||q.s==='spikes'||q.s==='future')){glow(ty,f);return wait(480)}
  if(q.boom){glow('Fire',f);await wait(260);wave('Fire',f,3);await wait(200);to.forEach(t=>burst('Fire',t,20));return wait(260)}
  if(q.s==='area'||q.s==='diag'){wave(ty,f,q.r);await wait(300);to.forEach(end);return wait(180)}
  if(q.s==='bomb'){const c=e.pk?e.pk[0]:to[0];lob(ty,f,c,520);await wait(520);wave(ty,c,1);to.forEach(end);return wait(200)}
  if(q.s==='front3'||q.s==='block'){to.forEach(t=>shot(ty,f,t,300));await wait(330);to.forEach(end);return wait(180)}
  if(q.n==='Bonemerang'){bone(f,to[to.length-1],420);await wait(400);to.forEach(end);return wait(180)}
  if(q.n==='Discharge'){let c=f;for(const t of to){bolt(c,t);burst('Electric',t,9);c=t;await wait(150)}return wait(200)}
  if(q.t==='Electric'&&far>1){to.forEach(t=>bolt(f,t));await wait(160);to.forEach(end);return wait(240)}
  if(q.s==='all'||['Hydro Pump','Solar Beam','Ice Beam','Psybeam','Signal Beam','Dragon Pulse'].includes(q.n)){beam(ty,f,to.reduce((p,t)=>Math.abs((t%N())-(f%N()))+Math.abs((t/N()|0)-(f/N()|0))>Math.abs((p%N())-(f%N()))+Math.abs((p/N()|0)-(f/N()|0))?t:p));await wait(210);to.forEach(end);return wait(260)}
  if(far<=1||q.n==='Extreme Speed'||q.n==='Take Down'){lunge(f,to[0]);await wait(170);for(const t of to){['Fighting','Rock','Ground','Fire','Ice','Electric','Water'].includes(ty)?0:slash(ty,t);end(t)}return wait(220)}
  if(!q.dmg){to.forEach(t=>{shot(ty,f,t,340)});await wait(350);to.forEach(t=>glow(ty,t));return wait(300)}
  to.forEach(t=>shot(ty,f,t,300));await wait(330);to.forEach(end);return wait(190);
}
return{play,wait,burst:(ty,t)=>{if(cv&&!FX.off&&!quiet()){size();burst(ty,t)}},mount(c){cv=c;cx=c.getContext('2d');ps=[];raf=0},speed:1,n:8}
})();
