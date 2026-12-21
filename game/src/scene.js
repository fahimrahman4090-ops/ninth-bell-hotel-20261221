// Canvas scene painter: each room is a layered illustrated interior.
import {ROOMS} from "./data.js";
function grad(c,x,y,w,h,a,b){const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x,y,w,h);}
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
export function hotspotPos(i,W,H){return [[.22,.62],[.5,.24],[.78,.62]][i].map((v,k)=>v*(k?H:W));}
export function relicPos(i,W,H){const p=[[.12,.3],[.88,.28],[.36,.82],[.64,.84],[.5,.2]];const q=p[i%p.length];return [q[0]*W,q[1]*H];}
export function drawScene(cv,roomIdx,t=0,solved=[],relicsFound=new Set(),roomRelics=[]){
 const c=cv.getContext("2d"),W=cv.width,H=cv.height,R=ROOMS[roomIdx],[dark,mid,light]=R.pal;
 grad(c,0,0,W,H,dark,"#07070d");
 // wallpaper diamonds
 c.strokeStyle="rgba(255,255,255,.055)";c.lineWidth=1;
 for(let x=-H;x<W;x+=46){c.beginPath();c.moveTo(x,0);c.lineTo(x+H*.55,H*.72);c.stroke();c.beginPath();c.moveTo(x+H*.55,0);c.lineTo(x,H*.72);c.stroke();}
 // arched window / backdrop with moon & rain or stars
 const wx=W*.5,wy=H*.34;
 glow(c,wx,wy,H*.55,R.accent+"55");
 c.fillStyle="#0b1026";rr(c,wx-W*.17,wy-H*.27,W*.34,H*.54,90);c.fill();
 c.strokeStyle=R.accent;c.lineWidth=5;c.stroke();
 c.save();rr(c,wx-W*.17,wy-H*.27,W*.34,H*.54,90);c.clip();
 grad(c,wx-W*.17,wy-H*.27,W*.34,H*.54,"#16204a","#05070f");
 c.fillStyle="#f6ead0";c.beginPath();c.arc(wx+W*.07,wy-H*.15,26,0,7);c.fill();
 c.fillStyle="#16204a";c.beginPath();c.arc(wx+W*.07+13,wy-H*.15-7,22,0,7);c.fill();
 for(let i=0;i<70;i++){const sx=wx-W*.17+((i*97)%(W*.34)),sy=wy-H*.27+((i*61)%(H*.5));c.fillStyle=`rgba(255,255,255,${.35+.6*Math.abs(Math.sin(t/700+i))})`;c.fillRect(sx,sy,2,2);}
 c.strokeStyle="rgba(180,210,255,.35)";c.lineWidth=1.4;for(let i=0;i<26;i++){const rx=wx-W*.16+((i*53)%(W*.32)),ry=wy-H*.25+((i*71+t/9)%(H*.5));c.beginPath();c.moveTo(rx,ry);c.lineTo(rx-5,ry+14);c.stroke();}
 c.restore();
 c.strokeStyle="rgba(255,255,255,.25)";c.lineWidth=2;c.beginPath();c.moveTo(wx,wy-H*.27);c.lineTo(wx,wy+H*.27);c.moveTo(wx-W*.17,wy);c.lineTo(wx+W*.17,wy);c.stroke();
 // chandelier
 glow(c,wx,H*.1,120,"rgba(255,214,120,.5)");
 c.strokeStyle="#d8b25c";c.lineWidth=3;c.beginPath();c.moveTo(wx,0);c.lineTo(wx,H*.09);c.stroke();
 for(let i=-2;i<=2;i++){const cx=wx+i*44,cy=H*.13+Math.abs(i)*7;c.beginPath();c.moveTo(wx,H*.09);c.quadraticCurveTo(cx,cy+16,cx,cy);c.stroke();
  const fl=3+Math.sin(t/130+i*2)*1.2;c.fillStyle="#ffd76a";c.beginPath();c.ellipse(cx,cy-9,4,8+fl,0,0,7);c.fill();glow(c,cx,cy-9,34,"rgba(255,190,80,.55)");}
 // floor boards + rug
 grad(c,0,H*.72,W,H*.28,"#2a1c12","#120b06");
 c.strokeStyle="rgba(0,0,0,.45)";for(let i=0;i<9;i++){c.beginPath();c.moveTo(W/2+(i-4)*W*.06,H*.72);c.lineTo(W/2+(i-4)*W*.19,H);c.stroke();}
 c.fillStyle=mid+"cc";c.beginPath();c.ellipse(wx,H*.88,W*.31,H*.085,0,0,7);c.fill();
 c.strokeStyle=R.accent;c.lineWidth=3;c.beginPath();c.ellipse(wx,H*.88,W*.27,H*.066,0,0,7);c.stroke();
 c.beginPath();c.ellipse(wx,H*.88,W*.17,H*.04,0,0,7);c.stroke();
 // side pillars + sconces
 for(const sx of [W*.055,W*.945]){
  grad(c,sx-22,0,44,H*.74,"#00000088","#00000022");c.fillStyle=mid;c.fillRect(sx-22,H*.06,44,12);c.fillRect(sx-22,H*.68,44,12);
  glow(c,sx,H*.3,80,"rgba(255,200,100,.45)");c.fillStyle="#ffd76a";c.beginPath();c.ellipse(sx,H*.3,5,11,0,0,7);c.fill();
 }
 drawProp(c,R,W,H,t);
 drawWarden(c,R,W,H,t);
 // puzzle hotspots: glowing orbs on plinths
 for(let i=0;i<3;i++){const [x,y]=hotspotPos(i,W,H);const done=solved[i];
  if(i===1){c.strokeStyle="#d8b25c";c.lineWidth=2;c.setLineDash([4,4]);
   c.beginPath();c.moveTo(x,H*.13);c.lineTo(x,y-16);c.stroke();c.setLineDash([]);}
  else{c.fillStyle="#1a140d";rr(c,x-30,y+22,60,64,6);c.fill();c.strokeStyle=R.accent;c.lineWidth=2;c.stroke();}
  glow(c,x,y,54,done?"rgba(120,255,170,.5)":"rgba(255,205,90,.65)");
  c.fillStyle=done?"#7be495":"#ffd76a";c.beginPath();c.arc(x,y,15+Math.sin(t/300+i)*2,0,7);c.fill();
  c.fillStyle="#241a08";c.font="bold 17px Georgia";c.textAlign="center";c.fillText(done?"✓":String(i+1),x,y+6);
 }
 // relic glints
 roomRelics.forEach((rid,k)=>{if(relicsFound.has(rid))return;const [x,y]=relicPos(k,W,H);
  const tw=.6+.4*Math.sin(t/220+k*2);glow(c,x,y,30,`rgba(255,230,150,${.5*tw})`);
  c.fillStyle="#fff3c4";c.save();c.translate(x,y);c.rotate(t/900+k);
  c.beginPath();for(let s=0;s<8;s++){const a=s*Math.PI/4,r=s%2?4:13;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.fill();c.restore();});
 // vignette
 const v=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,W*.72);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.62)");c.fillStyle=v;c.fillRect(0,0,W,H);
}
function drawProp(c,R,W,H,t){
 const y=H*.72;c.save();c.translate(0,0);
 const wood="#3a2617",gold=R.accent;
 if(R.prop==="desk"||R.prop==="shelves"||R.prop==="toys"){
  for(const bx of [W*.13,W*.87]){c.fillStyle=wood;rr(c,bx-62,H*.3,124,H*.42,6);c.fill();c.strokeStyle=gold;c.lineWidth=2;c.stroke();
   for(let s=0;s<4;s++){c.fillStyle="#241708";c.fillRect(bx-54,H*.34+s*H*.1,108,5);
    for(let b=0;b<7;b++){c.fillStyle=["#7a2e2e","#2e4a7a","#2e6b4f","#8a6a1f","#5b2e6b"][(b+s+ (bx>W/2?2:0))%5];
     c.fillRect(bx-50+b*15,H*.345+s*H*.1-(R.prop==="toys"?14:26),11,R.prop==="toys"?16:28);}}}
  if(R.prop==="desk"){c.fillStyle="#241708";rr(c,W*.36,H*.66,W*.28,16,4);c.fill();c.fillStyle="#f2e8cf";rr(c,W*.44,H*.625,W*.12,26,3);c.fill();
   c.fillStyle="#7a2e2e";c.font="italic 13px Georgia";c.textAlign="center";c.fillText("register",W*.5,H*.645);}
 }
 if(R.prop==="plants"){for(const px of [W*.14,W*.3,W*.7,W*.86]){c.fillStyle="#5a3420";c.beginPath();c.moveTo(px-26,y);c.lineTo(px+26,y);c.lineTo(px+17,y-40);c.lineTo(px-17,y-40);c.closePath();c.fill();
   for(let l=0;l<9;l++){const a=-Math.PI/2+(l-4)*.32;c.strokeStyle="#4d8a4f";c.lineWidth=5;c.beginPath();c.moveTo(px,y-38);
    c.quadraticCurveTo(px+Math.cos(a)*44,y-38+Math.sin(a)*60,px+Math.cos(a)*72,y-30+Math.sin(a)*104+Math.sin(t/600+l)*4);c.stroke();
    c.fillStyle=l%3?"#6fae5f":"#e58bb1";c.beginPath();c.ellipse(px+Math.cos(a)*72,y-30+Math.sin(a)*104,10,6,a,0,7);c.fill();}}}
 if(R.prop==="lift"){c.fillStyle="#191024";rr(c,W*.38,H*.18,W*.24,H*.54,10);c.fill();c.strokeStyle=gold;c.lineWidth=4;c.stroke();
  c.strokeStyle="#c9a22788";c.lineWidth=2;for(let i=1;i<6;i++){c.beginPath();c.moveTo(W*.38+i*W*.04,H*.18);c.lineTo(W*.38+i*W*.04,H*.72);c.stroke();}
  c.fillStyle=gold;c.beginPath();c.arc(W*.5,H*.14,15,0,7);c.fill();c.fillStyle="#191024";c.font="bold 15px Georgia";c.textAlign="center";c.fillText("9½",W*.5,H*.148);}
 if(R.prop==="telescope"){c.save();c.translate(W*.72,H*.58);c.rotate(-.55);grad(c,-90,-16,200,32,"#8a6a2f","#4a3510");c.fillStyle=gold;c.fillRect(96,-20,20,40);c.restore();
  c.strokeStyle="#2a2015";c.lineWidth=7;for(const dx of[-40,0,44]){c.beginPath();c.moveTo(W*.72,H*.6);c.lineTo(W*.72+dx,H*.74);c.stroke();}
  c.fillStyle="#10142e";c.beginPath();c.arc(W*.16,H*.3,52,0,7);c.fill();c.strokeStyle=gold;c.stroke();
  c.strokeStyle="#8fb0ff";for(let i=0;i<5;i++){c.beginPath();c.arc(W*.16,H*.3,12+i*10,0,7);c.stroke();}}
 if(R.prop==="boiler"){for(const bx of [W*.16,W*.84]){grad(c,bx-58,H*.32,116,H*.4,"#5a2c14","#241005");rr(c,bx-58,H*.32,116,H*.4,44);c.fill();c.strokeStyle=gold;c.lineWidth=3;c.stroke();
   glow(c,bx,H*.6,66,"rgba(255,120,40,.75)");c.fillStyle="#ff8a3c";c.beginPath();c.ellipse(bx,H*.62,30,20+Math.sin(t/140+bx)*4,0,0,7);c.fill();
   c.fillStyle="#ffd76a";c.beginPath();c.ellipse(bx,H*.64,16,11,0,0,7);c.fill();
   c.strokeStyle="#7a4a22";c.lineWidth=10;c.beginPath();c.moveTo(bx,H*.32);c.lineTo(bx,H*.1);c.stroke();}}
 if(R.prop==="mirrors"){for(const mx of [W*.15,W*.32,W*.68,W*.85]){c.fillStyle="#24102a";rr(c,mx-42,H*.24,84,H*.46,40);c.fill();
   const g=c.createLinearGradient(mx-42,H*.24,mx+42,H*.7);g.addColorStop(0,"#cfe6ff");g.addColorStop(.5,"#7a5b8a");g.addColorStop(1,"#2a1836");
   c.fillStyle=g;rr(c,mx-34,H*.27,68,H*.4,34);c.fill();c.strokeStyle=gold;c.lineWidth=3;rr(c,mx-42,H*.24,84,H*.46,40);c.stroke();
   c.fillStyle="rgba(20,8,24,.55)";c.beginPath();c.arc(mx,H*.42,13,0,7);c.fill();c.beginPath();c.ellipse(mx,H*.58,17,30,0,0,7);c.fill();}}
 if(R.prop==="bell"){glow(c,W*.5,H*.34,190,"rgba(255,205,90,.55)");
  const sway=Math.sin(t/900)*.05;c.save();c.translate(W*.5,H*.12);c.rotate(sway);
  c.strokeStyle="#8a6a2f";c.lineWidth=8;c.beginPath();c.moveTo(0,0);c.lineTo(0,52);c.stroke();
  const g=c.createLinearGradient(-80,50,80,190);g.addColorStop(0,"#ffe9a8");g.addColorStop(.5,"#c9a227");g.addColorStop(1,"#7a5a10");
  c.fillStyle=g;c.beginPath();c.moveTo(-26,52);c.quadraticCurveTo(-70,120,-86,178);c.lineTo(86,178);c.quadraticCurveTo(70,120,26,52);c.closePath();c.fill();
  c.fillRect(-92,178,184,14);c.beginPath();c.arc(0,206,17,0,7);c.fill();c.restore();
  c.fillStyle="#f5ecd7";c.font="bold 30px Georgia";c.textAlign="center";c.fillText("IX",W*.5,H*.62);}
 c.restore();
}
function drawWarden(c,R,W,H,t){
 const x=W*.5,y=H*.72,bob=Math.sin(t/700)*3;
 glow(c,x,y-92+bob,105,R.accent+"66");
 c.fillStyle="rgba(0,0,0,.5)";c.beginPath();c.ellipse(x,y+8,52,11,0,0,7);c.fill();
 // cloak
 const g=c.createLinearGradient(x,y-150,x,y);g.addColorStop(0,R.pal[1]);g.addColorStop(1,"#0d0a14");
 c.fillStyle=g;c.beginPath();c.moveTo(x,y-148+bob);c.quadraticCurveTo(x-58,y-70,x-44,y+4);c.quadraticCurveTo(x,y+14,x+44,y+4);c.quadraticCurveTo(x+58,y-70,x,y-148+bob);c.fill();
 c.strokeStyle=R.accent;c.lineWidth=2;c.stroke();
 // head + eyes
 c.fillStyle="#efe3cc";c.beginPath();c.arc(x,y-128+bob,27,0,7);c.fill();
 c.fillStyle="#171126";c.beginPath();c.arc(x-10,y-132+bob,3.6,0,7);c.arc(x+10,y-132+bob,3.6,0,7);c.fill();
 c.strokeStyle="#7a5a4a";c.lineWidth=2;c.beginPath();c.arc(x,y-116+bob,9,.15*Math.PI,.85*Math.PI);c.stroke();
 // hat / crown of keys
 c.fillStyle="#171126";c.fillRect(x-34,y-162+bob,68,9);rr(c,x-21,y-196+bob,42,36,5);c.fill();
 c.strokeStyle=R.accent;c.beginPath();c.moveTo(x-21,y-166+bob);c.lineTo(x+21,y-166+bob);c.stroke();
 // key in hand
 const kx=x+52,ky=y-72+bob;c.strokeStyle="#ffd76a";c.lineWidth=5;c.beginPath();c.arc(kx,ky,11,0,7);c.stroke();
 c.beginPath();c.moveTo(kx+8,ky+8);c.lineTo(kx+30,ky+32);c.moveTo(kx+22,ky+24);c.lineTo(kx+34,ky+20);c.moveTo(kx+28,ky+30);c.lineTo(kx+40,ky+27);c.stroke();
 glow(c,kx,ky,42,"rgba(255,215,106,.6)");
}
export function drawTitle(cv,t=0){
 const c=cv.getContext("2d"),W=cv.width,H=cv.height;
 grad(c,0,0,W,H,"#141b38","#05060d");
 for(let i=0;i<160;i++){c.fillStyle=`rgba(255,255,255,${.25+.7*Math.abs(Math.sin(t/800+i*1.7))})`;c.fillRect((i*173)%W,(i*97)%(H*.7),2,2);}
 c.fillStyle="#f6ead0";c.beginPath();c.arc(W*.82,H*.16,44,0,7);c.fill();glow(c,W*.82,H*.16,150,"rgba(246,234,208,.35)");
 // grand hotel silhouette
 const bx=W*.28,bw=W*.44,by=H*.2,bh=H*.62;
 grad(c,bx,by,bw,bh,"#232c52","#0a0e22");c.fillStyle="#0a0e22";
 c.beginPath();c.moveTo(bx-30,by);c.lineTo(W*.5,by-H*.13);c.lineTo(bx+bw+30,by);c.closePath();c.fill();
 c.strokeStyle="#c9a227";c.lineWidth=3;c.stroke();
 for(const tx of [bx-6,bx+bw-44]){grad(c,tx,by-H*.02,50,bh,"#1c2447","#080b1c");c.fillStyle="#0a0e22";
  c.beginPath();c.moveTo(tx-8,by-H*.02);c.lineTo(tx+25,by-H*.12);c.lineTo(tx+58,by-H*.02);c.closePath();c.fill();}
 for(let r=0;r<6;r++)for(let col=0;col<7;col++){const lit=(r*7+col*3)%4!==0;
  c.fillStyle=lit?"#ffd76a":"#131a36";if(lit)glow(c,bx+34+col*(bw-56)/6,by+34+r*(bh-90)/5,26,"rgba(255,200,90,.45)");
  rr(c,bx+24+col*(bw-56)/6,by+20+r*(bh-90)/5,20,30,9);c.fill();}
 // door + steps + lamps
 glow(c,W*.5,by+bh-40,120,"rgba(255,205,90,.6)");
 c.fillStyle="#3a2610";rr(c,W*.5-34,by+bh-96,68,96,32);c.fill();c.strokeStyle="#ffd76a";c.lineWidth=3;c.stroke();
 c.fillStyle="#ffd76a";c.beginPath();c.arc(W*.5+20,by+bh-46,4,0,7);c.fill();
 for(const lx of [W*.2,W*.8]){c.strokeStyle="#0d0d16";c.lineWidth=6;c.beginPath();c.moveTo(lx,H*.82);c.lineTo(lx,H*.55);c.stroke();
  glow(c,lx,H*.53,70,"rgba(255,205,90,.65)");c.fillStyle="#ffd76a";c.beginPath();c.arc(lx,H*.53,11,0,7);c.fill();}
 grad(c,0,H*.82,W,H*.18,"#101426","#04050a");
 c.strokeStyle="rgba(160,190,255,.35)";c.lineWidth=1.4;for(let i=0;i<50;i++){const rx=(i*131+t/6)%W,ry=(i*89+t/4)%H;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx-6,ry+16);c.stroke();}
 const v=c.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.7);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.55)");c.fillStyle=v;c.fillRect(0,0,W,H);
}
