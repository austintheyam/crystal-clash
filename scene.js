/* The title screen's pixel landscape. Drawn small and scaled up, by day in the light theme and by night in the dark one. */
const SCENE=(()=>{
const DAY={sky:['#5cb8e8','#7fcbf0','#a6ddf5','#d2f0f7'],orb:'#fff3b0',orb2:'#ffe066',cloud:'#ffffff',cloud2:'#d9ecf6',far:'#8fb8d8',far2:'#b5d3e6',hill:'#6fae72',hill2:'#8cc682',tree:'#2f7a45',tree2:'#4fa05a',tree3:'#1e5534',g:['#86cf5c','#74bd4c','#63a83f'],blade:'#3f8a2f',fl:['#fff','#ffd84a','#f27a8c'],path:'#e6cf8c',path2:'#cdb06a'};
const NIGHT={sky:['#141b45','#1c2658','#27346c','#364683'],orb:'#f3f4ff',orb2:'#c3c9ee',cloud:'#3c4a86',cloud2:'#2f3b72',far:'#33427c',far2:'#465893',hill:'#264a5e',hill2:'#30596a',tree:'#17394a',tree2:'#225063',tree3:'#0f2836',g:['#2f6455','#285848','#214b3d'],blade:'#173a30',fl:['#cdd6ff','#f1e6a6','#e79ab8'],path:'#6d7391',path2:'#565c7a'};
function draw(cv,night){const box=cv.getBoundingClientRect(),s=box.width<700?3:4,W=Math.max(80,Math.ceil(box.width/s)),H=Math.max(80,Math.ceil(box.height/s)),C=night?NIGHT:DAY;cv.width=W;cv.height=H;
  const x=cv.getContext('2d');let q=77;const R=(a,b)=>{q=(q*48271)%2147483647;return a+q/2147483647*(b-a)},I=(a,b)=>Math.floor(R(a,b)),r=(c,X,Y,w,h)=>{x.fillStyle=c;x.fillRect(Math.round(X),Math.round(Y),Math.round(w),Math.round(h))};
  const hz=Math.round(H*.62),band=hz/4;
  C.sky.forEach((c,i)=>{r(c,0,i*band,W,band+1);if(i)for(let d=0;d<3;d++)for(let X=(d&1)*2;X<W;X+=d===1?2:4)r(c,X,i*band-1-d*2,d===1?1:2,1)});
  if(night)for(let n=0;n<W*hz/260;n++){const X=I(0,W),Y=I(0,hz*.75);r(n%4?'#aeb9ee':'#ffffff',X,Y,1,1);if(n%9===0){r('#dfe5ff',X-1,Y,3,1);r('#dfe5ff',X,Y-1,1,3)}}
  const disc=(X,Y,m,c)=>{for(let y=-m;y<=m;y++){const w=Math.round(Math.sqrt(m*m-y*y+m*.6));r(c,X-w,Y+y,w*2+1,1)}};
  const thin=box.width<700,ox=Math.round(W*(thin?.88:.84)),oy=Math.round(H*(thin?.045:.15));disc(ox,oy,11,C.orb2);disc(ox-(night?1:0),oy,9,C.orb);if(night){r(C.orb2,ox-4,oy-3,3,2);r(C.orb2,ox+2,oy+2,4,3);r(C.orb2,ox-3,oy+4,2,2)}
  const cloud=(X,Y,m)=>{[[0,5,26,5],[4,2,17,4],[8,-1,9,4]].forEach(([a,b,w,h])=>r(C.cloud,X+a*m,Y+b*m,w*m,h*m));r(C.cloud2,X+2*m,Y+8*m,22*m,2*m)};
  cloud(W*.08,H*.1,1);cloud(W*.42,H*.05,1);cloud(W*.62,H*.22,1);if(W>240)cloud(W*.24,H*.24,1);
  // stepped mountains, then hills
  const range=(base,amp,step,c,c2,ph)=>{for(let X=0;X<W;X+=step){const t=X/W*6.28,h=Math.round((Math.abs(Math.sin(t*1.3+ph))*.7+Math.abs(Math.sin(t*3.1+ph*2))*.3)*amp/2)*2;r(c,X,base-h,step,h+4);r(c2,X,base-h,step,2)}};
  range(hz,H*.2,3,C.far,C.far2,.6);range(hz+1,H*.1,2,C.hill,C.hill2,2.1);
  // the meadow in three mown bands
  r(C.g[0],0,hz,W,H-hz);const m=(H-hz);r(C.g[1],0,hz+m*.36,W,m);r(C.g[2],0,hz+m*.74,W,m);
  for(const[f,c]of[[.36,C.g[1]],[.74,C.g[2]]])for(let X=0;X<W;X+=4)r(c,X,hz+m*f-1,2,1);
  // round trees along the edge of the wood
  const tree=(X,Y)=>{r(C.tree3,X-1,Y,4,4);[[-5,-9,12,9],[-7,-7,16,6],[-3,-11,8,3]].forEach(([a,b,w,h])=>r(C.tree,X+a,Y+b,w,h));r(C.tree2,X-4,Y-9,5,3);r(C.tree2,X-6,Y-6,3,2);r(C.tree2,X+2,Y-7,3,2);r(C.tree3,X-7,Y-2,16,2)};
  for(let X=-2;X<W+8;X+=15)tree(X+I(-2,3),hz+I(-1,2));
  // tall grass and flowers
  for(let n=0;n<W*m/110;n++){const X=I(0,W),Y=hz+6+I(0,m-6);r(C.blade,X,Y,1,2);r(C.blade,X+2,Y,1,2);r(C.blade,X+1,Y+1,1,2)}
  for(let n=0;n<W*m/420;n++){const X=I(2,W-3),Y=hz+8+I(0,m-10),c=C.fl[n%3];r(c,X-1,Y,3,1);r(c,X,Y-1,1,3);r('#e8a020',X,Y,1,1)}
}
let ro=null,cur=null;const dark=()=>getComputedStyle(document.documentElement).colorScheme.trim()==='dark'||getComputedStyle(document.documentElement).colorScheme.includes('light dark')&&matchMedia('(prefers-color-scheme:dark)').matches;
const again=()=>{if(cur&&cur.isConnected)draw(cur,dark())};
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',again);new MutationObserver(again).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
return cv=>{cur=cv;if(ro)ro.disconnect();ro=new ResizeObserver(again);ro.observe(cv);again()}})();
