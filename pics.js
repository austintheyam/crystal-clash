/* Pictures the player adds. Files are matched by Pokémon name or Pokédex number, trimmed, shrunk and saved privately. */
const DEX='Bulbasaur Ivysaur Venusaur Charmander Charmeleon Charizard Squirtle Wartortle Blastoise Caterpie Metapod Butterfree Weedle Kakuna Beedrill Pidgey Pidgeotto Pidgeot Rattata Raticate Spearow Fearow Ekans Arbok Pikachu Raichu Sandshrew Sandslash Nidoran_F Nidorina Nidoqueen Nidoran_M Nidorino Nidoking Clefairy Clefable Vulpix Ninetales Jigglypuff Wigglytuff Zubat Golbat Oddish Gloom Vileplume Paras Parasect Venonat Venomoth Diglett Dugtrio Meowth Persian Psyduck Golduck Mankey Primeape Growlithe Arcanine Poliwag Poliwhirl Poliwrath Abra Kadabra Alakazam Machop Machoke Machamp Bellsprout Weepinbell Victreebel Tentacool Tentacruel Geodude Graveler Golem Ponyta Rapidash Slowpoke Slowbro Magnemite Magneton Farfetchd Doduo Dodrio Seel Dewgong Grimer Muk Shellder Cloyster Gastly Haunter Gengar Onix Drowzee Hypno Krabby Kingler Voltorb Electrode Exeggcute Exeggutor Cubone Marowak Hitmonlee Hitmonchan Lickitung Koffing Weezing Rhyhorn Rhydon Chansey Tangela Kangaskhan Horsea Seadra Goldeen Seaking Staryu Starmie Mr._Mime Scyther Jynx Electabuzz Magmar Pinsir Tauros Magikarp Gyarados Lapras Ditto Eevee Vaporeon Jolteon Flareon Porygon Omanyte Omastar Kabuto Kabutops Aerodactyl Snorlax Articuno Zapdos Moltres Dratini Dragonair Dragonite Mewtwo Mew Chikorita Bayleef Meganium Cyndaquil Quilava Typhlosion Totodile Croconaw Feraligatr Sentret Furret Hoothoot Noctowl Ledyba Ledian Spinarak Ariados Crobat Chinchou Lanturn Pichu Cleffa Igglybuff Togepi Togetic Natu Xatu Mareep Flaaffy Ampharos Bellossom Marill Azumarill Sudowoodo Politoed Hoppip Skiploom Jumpluff Aipom Sunkern Sunflora Yanma Wooper Quagsire Espeon Umbreon Murkrow Slowking Misdreavus Unown Wobbuffet Girafarig Pineco Forretress Dunsparce Gligar Steelix Snubbull Granbull Qwilfish Scizor Shuckle Heracross Sneasel Teddiursa Ursaring Slugma Magcargo Swinub Piloswine Corsola Remoraid Octillery Delibird Mantine Skarmory Houndour Houndoom Kingdra Phanpy Donphan Porygon2 Stantler Smeargle Tyrogue Hitmontop Smoochum Elekid Magby Miltank Blissey Raikou Entei Suicune Larvitar Pupitar Tyranitar Lugia Ho-Oh Celebi'.split(' ').map(s=>s.replace('_',' '));
const TRAINERS=['Professor Oak','Brock','Misty','Lt. Surge','Erika','Sabrina','Koga','Blaine','Giovanni','Lorelei','Bruno','Agatha','Lance','Gary'];
const PICS=(()=>{
const norm=s=>s.toLowerCase().normalize('NFD').replace(/♀/g,'f').replace(/♂/g,'m').replace(/[^a-z0-9]/g,'');
const NAMES=DEX.map((n,i)=>[norm(n),n,i+1]).sort((a,b)=>b[0].length-a[0].length);
let map={},store=null,onchange=()=>{},note='';
/* File path -> {name, score}; a lower score is a better match (plain front pictures beat back, shiny and alternate forms). */
function match(path){
  const parts=path.split(/[\\/]/),stem=parts.pop().replace(/\.[a-z0-9]+$/i,''),dir=parts.join('/').toLowerCase(),low=stem.toLowerCase(),flat=norm(stem);let hit=null,score=0;
  for(const[n,name]of NAMES)if(flat.includes(n)){hit=name;score=(flat.length-n.length)*.2;break}
  if(hit==='Mew'&&!/(^|[^a-z])mew([^a-z]|$)/.test(low))hit=null;
  if(hit&&/^porygon$/i.test(hit)&&/porygon[-_ ]?2/.test(low))hit='Porygon2';
  if(!hit){const m=low.match(/^(?:pokemon|poke|sprite|icon|pm|no|#)*[-_ #]*0*(\d{1,3})(?!\d)(.*)$/);if(m&&+m[1]>=1&&+m[1]<=251){hit=DEX[m[1]-1];score=1+m[2].length*.4}}
  if(!hit&&!/oak|brock|misty|surge|erika|sabrina|koga|blaine|giovanni|lorelei|bruno|agatha|lance|gary/.test(low)){const m=low.match(/(?:^|\D)0{0,2}(\d{3})(?!\d)/);if(m&&+m[1]>=1&&+m[1]<=251){hit=DEX[m[1]-1];score=2}}
  if(hit===null){const w=low.split(/[^a-z]+/),has=x=>w.some(y=>y===x||y==='lt'+x||y==='professor'+x||y==='prof'+x||y===x+'oak');const T=TRAINERS.find(n=>has(norm(n).replace(/^(professor|lt)/,'')))||(['blue','rival','green'].some(has)?'Gary':null);if(T){hit=T;score=(flat.length-norm(T).length)*.2}}
  if(!hit)return null;
  const all=dir+'/'+low;if(/shiny/.test(all))score+=30;if(/back/.test(all))score+=60;if(/female|gmax|gigantamax|mega|alola|galar|hisui|paldea/.test(all))score+=20;if(/icon|footprint|cries|egg/.test(all))score+=10;
  return{name:hit,score:score+parts.length*.5}}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const asUrl=b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=()=>no(Error('unread'));f.readAsDataURL(b)});
/* Opens a picture one way, then another, so one browser hiccup doesn't lose it. */
async function decode(blob,path){
  const h=new Uint8Array(await blob.slice(0,12).arrayBuffer()),type=h[0]===137?'image/png':h[0]===71?'image/gif':h[0]===255?'image/jpeg':h[0]===82&&h[8]===87?'image/webp':/svg$/i.test(path)?'image/svg+xml':blob.type,b=new Blob([blob],{type});let err;
  for(let n=0;n<4;n++){try{
    if(n%2===0){const im=new Image();const u=await asUrl(b);await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(Error('unread'));im.src=u});return{im,W:im.naturalWidth||128,H:im.naturalHeight||128}}
    const im=await createImageBitmap(b);return{im,W:im.width,H:im.height}}catch(e){err=e;await pause(60*(n+1))}}
  throw err}
async function shrink(blob,path='',top=128){const{im,W,H}=await decode(blob,path);
  const k=Math.min(1,320/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),h=Math.max(1,Math.round(H*k)),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data;let a=w,b=h,e=-1,f=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>16){if(i<a)a=i;if(i>e)e=i;if(j<b)b=j;if(j>f)f=j}
  if(e<0)throw Error('empty');
  const sw=e-a+1,sh=f-b+1,s=Math.min(1,top/Math.max(sw,sh)),o=document.createElement('canvas');o.width=Math.max(1,Math.round(sw*s));o.height=Math.max(1,Math.round(sh*s));const y=o.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,a,b,sw,sh,0,0,o.width,o.height);
  let u=o.toDataURL('image/png');if(u.length>24000){const w2=o.toDataURL('image/webp',.86);if(w2.length<u.length)u=w2}return{u,px:Math.max(W,H)<=128?1:0}}
let zipLib;const loadZip=()=>zipLib||(zipLib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';s.onload=()=>ok(window.JSZip);s.onerror=()=>{zipLib=null;no(Error('zip'))};document.head.append(s)}));
const isImg=n=>/\.(png|gif|jpe?g|webp|svg|bmp|avif)$/i.test(n)&&!/(^|\/)(__MACOSX|\._)/.test(n);
/* files: [{path, blob}] or [{path, get}] */
async function add(files,only,progress=()=>{}){
  const list=[];let zipFail=0;
  for(const f of files){if(/\.zip$/i.test(f.path)){try{const Z=await loadZip(),z=await Z.loadAsync(f.blob);z.forEach((p,e)=>{if(!e.dir&&isImg(p))list.push({path:p,get:()=>e.async('blob').then(b=>new Blob([b],{type:/svg$/i.test(p)?'image/svg+xml':''}))})})}catch(e){zipFail++}}else if(isImg(f.path)||only)list.push({path:f.path,get:async()=>f.blob})}
  const best={},lost=[];
  if(only&&list[0])best[only]=[{score:0,f:list[0]}];else for(const f of list){const m=match(f.path);if(!m){lost.push(f.path.split('/').pop());continue}(best[m.name]||(best[m.name]=[])).push({score:m.score,f})}
  const ks=Object.keys(best),done=[],bad=[];let i=0;
  for(const k of ks){let got=0;for(const c of best[k].sort((a,b)=>a.score-b.score).slice(0,4)){try{map[k]=await shrink(await c.f.get(),c.f.path,TRAINERS.includes(k)?176:128);done.push(k);got=1;break}catch(e){}}if(!got)bad.push(k);progress(++i,ks.length);if(i%12===0)await new Promise(r=>setTimeout(r))}
  if(done.length){onchange();await save(done)}
  return{done,lost,bad,zipFail,seen:list.length}}
const bucket=k=>'pics'+(TRAINERS.includes(k)?11+Math.floor(TRAINERS.indexOf(k)/5):Math.floor(DEX.indexOf(k)/25));
const local=()=>{try{localStorage.setItem('pgb-pics',JSON.stringify(map));return true}catch(e){return false}};
async function save(ks){const l=local();note=l?'Saved in this browser.':'';
  if(!store)return note||(note='These pictures will last until you close this page.');
  try{for(const b of new Set(ks.map(bucket))){const o={};for(const k in map)if(bucket(k)===b)o[k]=map[k];await store.doc(b).set({p:JSON.stringify(o)})}note='Saved to your account, so they load on your other devices too.'}catch(e){note=l?'Saved in this browser only.':'These pictures could not be saved.'}return note}
async function load(cb){onchange=cb;const good=o=>{const r={};for(const k in o)if((DEX.includes(k)||TRAINERS.includes(k))&&o[k]&&/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(o[k].u))r[k]={u:o[k].u,px:o[k].px?1:0};return r};
  try{map=good(JSON.parse(localStorage.getItem('pgb-pics')||'{}'))}catch(e){}
  try{const[db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const base='data/users/'+id;
    const s={doc:n=>db.doc(base+'/'+n)};let ch=0;
    await Promise.all([...Array(14).keys()].map(async i=>{const d=await s.doc('pics'+i).get();if(d.exists){const o=good(JSON.parse(d.data().p||'{}'));for(const k in o){if(!map[k]||map[k].u!==o[k].u){map[k]=o[k];ch=1}}}}));
    store=s;if(ch){local();onchange()}if(ready)ready()
  }catch(e){}}
async function clear(){const ks=Object.keys(map);map={};onchange();try{localStorage.removeItem('pgb-pics')}catch(e){}if(store)for(const b of new Set(ks.map(bucket)))try{await store.doc(b).set({p:'{}'})}catch(e){}}
async function fromDrop(dt){const out=[],walk=async(e,p)=>{if(e.isFile)await new Promise(r=>e.file(f=>{out.push({path:p+f.name,blob:f});r()},r));else if(e.isDirectory){const rd=e.createReader();for(;;){const L=await new Promise((r,n)=>rd.readEntries(r,()=>r([])));if(!L.length)break;for(const c of L)await walk(c,p+e.name+'/')}}};
  const es=[...dt.items].map(i=>i.webkitGetAsEntry?.()).filter(Boolean),fs=[...dt.files];if(es.length)for(const e of es)await walk(e,'');else fs.forEach(f=>out.push({path:f.name,blob:f}));return out}
let ready=null;
return{onStore:f=>ready=f,put:(n,o)=>{if(store)store.doc(n).set({p:JSON.stringify(o)}).catch(()=>{})},fetch:async n=>{try{const d=await store.doc(n).get();return d.exists?JSON.parse(d.data().p):null}catch(e){return null}},match,add,load,clear,fromDrop,get:k=>map[k],count:ks=>ks.filter(k=>map[k]).length,note:()=>note,fromInput:fl=>[...fl].map(f=>({path:f.webkitRelativePath||f.name,blob:f}))}
})();
if(typeof module!=='undefined')module.exports={PICS,DEX};
