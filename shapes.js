/* A small picture of where each attack reaches. Offsets are [across, down] from the user; examples aim up.
   full = everything that gets hit at once, pick = places you choose from. */
const SHAPES=(()=>{
const D4=[[0,-1],[1,0],[0,1],[-1,0]],DG=[[1,-1],[1,1],[-1,1],[-1,-1]];
const disc=(r,lo=1)=>{const L=[];for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.abs(x)+Math.abs(y);if(d>=lo&&d<=r)L.push([x,y])}return L};
const rays=(r,D)=>D.flatMap(([a,b])=>Array.from({length:r},(_,i)=>[a*(i+1),b*(i+1)]));
const row=(n)=>{const L=[];for(let y=1;y<=n;y++)for(const x of[-1,0,1])L.push([x,-y]);return L};
const spin=L=>[[1,0,0,1],[0,-1,1,0],[-1,0,0,-1],[0,1,-1,0]].flatMap(([a,b,c,d])=>L.map(([x,y])=>[a*x+b*y,c*x+d*y]));
const whole=()=>{const L=[];for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(x||y)L.push([x,y]);return L};
function of(q){let full=[],pick=[],col='foe',say='';
  if(q.n==='Trick Room')return{full:whole(),pick,col:'tile',say:'Affects the whole board'};
  if(q.n==='Reflect'||q.n==='Heal Bell')return{full:disc(2),pick,col:'ally',say:'Affects every teammate within 2'};
  switch(q.s){
    case'melee':case'skull':case'voltsw':case'toss':pick=D4;say='Choose one adjacent target';break;
    case'within':case'roar':pick=disc(q.r);say='Choose one target within '+q.r;break;
    case'pin':pick=disc(q.r);say='Choose up to 2 targets within '+q.r;break;
    case'exact':pick=disc(q.r,q.r);say='Choose one target exactly '+q.r+' away';break;
    case'line':case'pass':pick=rays(q.r,q.d8?[...D4,...DG]:D4);say='Choose one target in a line of '+q.r+(q.d8?', including diagonals':'');break;
    case'spear':pick=rays(q.r,[...D4,...DG]);say='Choose up to 2 targets in lines of '+q.r+', including diagonals';break;
    case'dig':pick=disc(3);say='Choose one target up to 3 away';break;
    case'all':full=rays(q.r,[D4[0]]);pick=rays(q.r,D4.slice(1));say='Choose a direction and hit everything in a line of '+q.r;break;
    case'front3':full=row(1);pick=spin(full);say='Choose a direction and hit the 3 tiles in front';break;
    case'block':full=row(2);pick=spin(full);say='Choose a direction and hit a block 3 wide and 2 deep';break;
    case'tomb':pick=disc(q.r);col='tile';say='Choose an empty tile within '+q.r+' for the boulder';break;
    case'fly':pick=rays(q.r-1,D4);say='Flies over targets in a line and lands beyond them';break;
    case'ferry':pick=rays(q.r,D4);col='tile';say='Move up to '+q.r+' in a straight line';break;
    case'area':if(q.d8){full=[...D4,...DG];say='Hits all 8 surrounding tiles'}else if(q.max){pick=disc(q.r);say='Hits up to '+q.max+' adjacent targets'}else{full=disc(q.r);say=q.r===1?'Hits everything adjacent':'Hits everything within '+q.r}break;
    case'diag':full=DG;say='Hits the 4 diagonal tiles';break;
    case'bomb':full=[[0,-3],...D4.map(([x,y])=>[x,y-3])];pick=[...disc(4,2),...disc(5,5),...D4];say='Lands 2 to 4 away and also hits the 4 tiles adjacent to it, so it can reach anything 1 to 5 away';break;
    case'ally':case'teleport':pick=disc(q.r||2);col='ally';say='Choose a teammate within '+(q.r||2);break;
    case'swap':pick=whole();col='ally';say='Choose any teammate on the board';break;
    case'spikes':pick=disc(2);col='tile';say='Choose 2 empty tiles within 2';break;
    case'future':pick=disc(3);col='tile';say='Choose 3 tiles within 3';break;
    default:say='Affects only the user'}
  const k=([x,y])=>x+','+y,F=new Set(full.map(k)),seen=new Set;pick=pick.filter(p=>!F.has(k(p))&&(p[0]||p[1])&&!seen.has(k(p))&&seen.add(k(p)));
  return{full,pick,col,say}}
function svg(q){const s=of(q),R=Math.max(2,...[...s.full,...s.pick].flatMap(p=>[Math.abs(p[0]),Math.abs(p[1])])),n=2*R+1,at={};
  s.pick.forEach(p=>{const d=Math.abs(p[0])+Math.abs(p[1]);at[p]=q.s==='bomb'&&(d<2||d>4)?'p sp':'p'});s.full.forEach(p=>at[p]='f');let h='';
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const X=(x+R)*10+.7,Y=(y+R)*10+.7,c=!x&&!y?'u':at[[x,y]]||'';h+=c==='u'?`<rect class="b" x="${X}" y="${Y}" width="8.6" height="8.6" rx="1.6"/><circle class="u" cx="${X+4.3}" cy="${Y+4.3}" r="3.9"/>`:`<rect class="${c||'b'}" x="${c[0]==='p'?X+.7:X}" y="${c[0]==='p'?Y+.7:Y}" width="${c[0]==='p'?7.2:8.6}" height="${c[0]==='p'?7.2:8.6}" rx="1.6"/>`}
  return`<svg class="shape ${s.col}${R>4?' xl':''}" viewBox="0 0 ${n*10} ${n*10}" role="img" aria-label="${s.say}"><title>${s.say}</title>${h}</svg>`}
return{of,svg}})();
if(typeof module!=='undefined')module.exports=SHAPES;
