/* Passes messages between two players through free public relay servers (MQTT over secure WebSockets).
   Every message goes through all relays that answer, so one being down doesn't matter. Messages are numbered,
   acknowledged and resent until they arrive. It offers the small part of the PeerJS interface the game uses. */
(function(){
const RELAYS=window.CC_RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const ROOT='crystal-clash/v2/',enc=new TextEncoder(),dec=new TextDecoder(),rid=()=>[...crypto.getRandomValues(new Uint8Array(9))].map(x=>x.toString(36)).join('').slice(0,14);
class Em{constructor(){this.h={}}on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this}emit(e,...a){for(const f of(this.h[e]||[]).slice())f(...a)}}
/* --- one relay --- */
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
const pkt=(h,body)=>{const n=[];let l=body.length;do{let d=l%128;l=Math.floor(l/128);n.push(l?d|128:d)}while(l);const u=new Uint8Array(1+n.length+body.length);u[0]=h;u.set(n,1);u.set(body,1+n.length);return u};
class Relay{constructor(url,topic,got,state){Object.assign(this,{url,topic,got,state,up:false,wait:1500,dead:false});this.go()}
  go(){if(this.dead)return;clearTimeout(this.t);let w;try{w=new WebSocket(this.url,'mqtt')}catch(e){return}this.w=w;this.buf=new Uint8Array(0);w.binaryType='arraybuffer';const giveUp=setTimeout(()=>{if(!this.up&&this.w===w)w.close()},10000);
    w.onopen=()=>w.send(pkt(0x10,[...str('MQTT'),4,2,0,60,...str('cc'+rid())]));
    w.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(this.buf.length+a.length);b.set(this.buf);b.set(a,this.buf.length);this.buf=b;this.read()};
    w.onclose=()=>{clearTimeout(giveUp);if(this.w!==w)return;const was=this.up;this.up=false;this.w=null;clearInterval(this.k);if(was)this.state();if(!this.dead){this.t=setTimeout(()=>this.go(),this.wait);this.wait=Math.min(30000,this.wait*1.8)}}}
  read(){for(;;){const b=this.buf;let i=1,l=0,m=1,d;do{if(i>=b.length)return;d=b[i++];l+=(d&127)*m;m*=128}while(d&128&&i<5);if(b.length<i+l)return;const h=b[0]>>4,p=b.subarray(i,i+l);this.buf=b.slice(i+l);this.pend=0;
    if(h===2){if(p[1])return this.w.close();this.w.send(pkt(0x82,[0,1,...str(this.topic),0]))}
    else if(h===9){if(p[2]>2)return this.w.close();this.up=true;this.wait=1500;this.k=setInterval(()=>this.ping(),20000);this.state()}
    else if(h===3){const n=p[0]*256+p[1]+2+(b[0]&6?2:0);try{this.got(JSON.parse(dec.decode(p.subarray(n))))}catch(e){}}}}
  ping(){if(!this.up)return;if(this.pend)return this.drop();this.pend=1;try{this.w.send(new Uint8Array([0xC0,0]))}catch(e){this.drop()}}
  drop(){const w=this.w;if(w){w.onclose&&w.onclose();try{w.close()}catch(e){}}}
  /* after a phone wakes up, find out quickly whether the relay is still there */
  wake(){if(this.up){this.pend=0;this.ping();setTimeout(()=>{if(this.pend)this.drop()},4000)}else if(!this.w){this.wait=1500;this.go()}}
  pub(topic,o){if(this.up)try{this.w.send(pkt(0x30,[...str(ROOT+topic),...enc.encode(JSON.stringify(o))]))}catch(e){}}
  end(){this.dead=true;clearTimeout(this.t);clearInterval(this.k);const w=this.w;this.w=null;this.up=false;try{w&&w.close()}catch(e){}}}
/* --- one connection to the other player --- */
class Conn extends Em{constructor(p,peer,id){super();Object.assign(this,{p,peer,id,open:false,shut:false,s:0,r:0,out:[],miss:0,n:0});this.k=setInterval(()=>this.tick(),1500)}
  tx(o){this.p.pub(this.peer,Object.assign({f:this.p.id,c:this.id},o))}
  start(){if(this.open||this.shut)return;this.open=true;this.miss=0;this.emit('open')}
  send(d){if(this.shut)return;const m={t:'d',s:++this.s,d};this.out.push(m);this.tx(m)}
  tick(){this.n++;if(!this.open){if(this.dial){if(this.n>6){this.lose();return this.p.emit('error',{type:'peer-unavailable'})}this.tx({t:'syn'})}return}
    if(this.p.disconnected)return;for(const m of this.out.slice(0,20))this.tx(m);if(this.n%5===0){if(++this.miss>4)return this.lose();this.tx({t:'pi'})}}
  got(m){if(this.shut)return;this.miss=0;if(m.t==='ok')this.start();else if(m.t==='pi')this.tx({t:'po'});else if(m.t==='a')this.out=this.out.filter(o=>o.s>m.s);else if(m.t==='x')this.lose();
    else if(m.t==='d'){if(m.s===this.r+1){this.r++;this.tx({t:'a',s:this.r});this.emit('data',m.d)}else if(m.s<=this.r)this.tx({t:'a',s:this.r})}}
  lose(){if(this.shut)return;this.shut=true;this.open=false;clearInterval(this.k);delete this.p.cs[this.id];this.emit('close')}
  close(){if(this.shut)return;this.tx({t:'x'});this.lose()}}
window.Peer=class extends Em{constructor(id){super();if(typeof id!=='string')id='g-'+rid()+rid();Object.assign(this,{id,me:rid(),cs:{},open:false,disconnected:true,destroyed:false});
    this.rs=RELAYS.map(u=>new Relay(u,ROOT+id,m=>this.got(m),()=>this.state()));this.t0=setTimeout(()=>{if(!this.open&&!this.destroyed)this.emit('error',{type:'network'})},12000);
    this.vis=()=>{if(!document.hidden)this.reconnect()};document.addEventListener('visibilitychange',this.vis);window.addEventListener('online',this.vis)}
  state(){if(this.destroyed)return;const up=this.rs.some(r=>r.up);if(up)this.pub(this.id,{t:'claim',i:this.me});if(up===!this.disconnected)return;this.disconnected=!up;if(up){this.open=true;this.emit('open')}else this.emit('error',{type:'network'})}
  pub(to,o){for(const r of this.rs)r.pub(to,o)}
  got(m){if(this.destroyed||!m||typeof m!=='object')return;if(m.t==='claim'){if(m.i!==this.me&&!this.lost)this.pub(this.id,{t:'taken',i:m.i,by:this.me});return}
    if(m.t==='taken'){if(m.i===this.me&&!this.lost){this.lost=1;this.emit('error',{type:'unavailable-id'})}return}
    if(typeof m.c!=='string'||typeof m.f!=='string')return;let c=this.cs[m.c];
    if(m.t==='syn'){if(!c){c=this.cs[m.c]=new Conn(this,m.f,m.c);this.emit('connection',c)}c.tx({t:'ok'});return c.start()}
    if(!c){if(m.t!=='x')this.pub(m.f,{f:this.id,c:m.c,t:'x'});return}if(c.peer===m.f)c.got(m)}
  connect(to){const c=this.cs['']||new Conn(this,to,rid());this.cs[c.id]=c;c.dial=true;c.tx({t:'syn'});return c}
  reconnect(){if(!this.destroyed)for(const r of this.rs)r.wake()}
  destroy(){if(this.destroyed)return;for(const c of Object.values(this.cs))c.close();this.destroyed=true;clearTimeout(this.t0);document.removeEventListener('visibilitychange',this.vis);window.removeEventListener('online',this.vis);const rs=this.rs;setTimeout(()=>rs.forEach(r=>r.end()),200)}};
})();
