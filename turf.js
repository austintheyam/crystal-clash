/* Draws the meadow once and reuses it as a picture behind the tiles. pads = [col,row] spots that get a stone circle. */
const TURF=(()=>{const done={};
return(cols,rows,pads=[])=>{const key=cols+'x'+rows+pads;if(done[key])return done[key];
  const s=112,W=cols*s,H=rows*s,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');let q=cols*131+rows*17+5;const R=(a,b)=>{q=(q*48271)%2147483647;return a+q/2147483647*(b-a)};
  const rr=(X,Y,w,h,r)=>{x.beginPath();x.roundRect(X,Y,w,h,r)};
  x.fillStyle='#5fa544';x.fillRect(0,0,W,H);
  // mown tiles, two greens, each with a lit top edge and a soft shaded bottom edge
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const X=i*s,Y=j*s,odd=(i+j)&1,g=x.createLinearGradient(X,Y,X,Y+s);g.addColorStop(0,odd?'#7fc458':'#97d56c');g.addColorStop(1,odd?'#72b84d':'#8acb60');
    x.fillStyle='#4c8d36';rr(X+2,Y+3,s-4,s-4,13);x.fill();x.fillStyle=g;rr(X+2,Y+2,s-4,s-6,13);x.fill();x.strokeStyle='#ffffff38';x.lineWidth=2;x.beginPath();x.moveTo(X+14,Y+4);x.lineTo(X+s-14,Y+4);x.stroke();
    x.save();rr(X+2,Y+2,s-4,s-6,13);x.clip();x.lineCap='round';
    for(let n=0;n<46;n++){const a=X+R(0,s),b=Y+R(0,s),h=R(4,10);x.strokeStyle=R(0,1)<.5?'#ffffff1f':'#2f6a1f26';x.lineWidth=1.6;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+R(-1,1),b-h*.6,a+R(-4,4),b-h);x.stroke()}
    x.restore()}
  // broad patches of light and shade so the lawn isn't uniform
  for(let n=0;n<cols*rows/5;n++){const a=R(0,W),b=R(0,H),r=R(80,190),g=x.createRadialGradient(a,b,0,a,b,r),k=n&1?'255,250,170':'20,80,40';g.addColorStop(0,`rgba(${k},.15)`);g.addColorStop(1,`rgba(${k},0)`);x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}
  // stone circles under the totems
  for(const[i,j]of pads){const a=(i+.5)*s,b=(j+.5)*s;x.fillStyle='#2f5f2355';x.beginPath();x.ellipse(a,b+5,s*.46,s*.44,0,0,7);x.fill();x.fillStyle='#8d8b80';x.beginPath();x.ellipse(a,b,s*.45,s*.43,0,0,7);x.fill();
    for(const[n,r,t]of[[11,.36,.105],[6,.17,.1]])for(let k=0;k<n;k++){const z=k/n*6.283+R(-.06,.06),X=a+Math.cos(z)*s*r,Y=b+Math.sin(z)*s*r*.96;x.save();x.translate(X,Y);x.rotate(z);const v=Math.round(R(186,212));x.fillStyle='#6d6b62';rr(-s*t*.72,-s*t*.8+2,s*t*1.44,s*t*1.6,7);x.fill();x.fillStyle=`rgb(${v},${v-4},${v-16})`;rr(-s*t*.72,-s*t*.8,s*t*1.44,s*t*1.55,7);x.fill();x.restore()}}
  // tufts, pebbles and wildflowers, kept to tile corners so they never sit under a piece
  const free=(i,j)=>!pads.some(([a,b])=>(i===a||i===a+1)&&(j===b||j===b+1));
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){if(!free(i,j))continue;const X=i*s,Y=j*s,k=R(0,1);if(k<.34)continue;
    const tuft=(a,b,m)=>{for(let n=-2;n<=2;n++){x.strokeStyle=n&1?'#3f8a2c':'#56a53c';x.lineWidth=4*m;x.beginPath();x.moveTo(a+n*2.6*m,b);x.quadraticCurveTo(a+n*4*m,b-10*m,a+n*7*m,b-(19-Math.abs(n)*3)*m);x.stroke()}};
    tuft(X+R(-7,7),Y+R(2,9),R(.75,1.1));
    if(k>.62){const col=['#fff','#ffe36b','#ff9fc4','#c9b0ff'][Math.floor(R(0,4))],m=1+Math.floor(R(0,3));for(let n=0;n<m;n++){const a=X+R(-17,17),b=Y+R(-13,11),r=R(3.2,4.6);x.fillStyle='#2a5a1f40';x.beginPath();x.ellipse(a+1,b+3,r*2,r*1.5,0,0,7);x.fill();x.fillStyle=col;for(let p=0;p<5;p++){x.beginPath();x.arc(a+Math.cos(p*1.257-.3)*r,b+Math.sin(p*1.257-.3)*r,r*.82,0,7);x.fill()}x.fillStyle=col==='#ffe36b'?'#e88b1a':'#ffc928';x.beginPath();x.arc(a,b,r*.6,0,7);x.fill()}}
    else if(k>.52)for(let n=0;n<2;n++){const a=X+R(-14,14),b=Y+R(-6,12),r=R(3.5,6);x.fillStyle='#3a6a2a66';x.beginPath();x.ellipse(a,b+2,r*1.2,r*.8,0,0,7);x.fill();x.fillStyle='#d3d0c2';x.beginPath();x.ellipse(a,b,r*1.1,r*.8,0,0,7);x.fill()}}
  const v=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.hypot(W,H)*.56);v.addColorStop(0,'#17401000');v.addColorStop(1,'#17401055');x.fillStyle=v;x.fillRect(0,0,W,H);
  return done[key]=`url(${c.toDataURL('image/webp',.9)})`}})();
