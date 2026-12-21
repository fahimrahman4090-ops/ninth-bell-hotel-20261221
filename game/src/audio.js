// Tiny WebAudio blips — no audio files.
let ctx=null,muted=false;
export function setMuted(m){muted=m;}
export function isMuted(){return muted;}
export function blip(freq=660,dur=0.12,type="sine",gain=0.06){
 if(muted)return;
 try{
  ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==="suspended")ctx.resume();
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.value=freq;
  g.gain.setValueAtTime(gain,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+dur);
  o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+dur);
 }catch(e){/* audio is optional */}
}
export const sfx={
 click:()=>blip(520,.07,"triangle",.04),
 good:()=>{blip(660,.12);setTimeout(()=>blip(880,.16),90);setTimeout(()=>blip(1320,.22),190);},
 bad:()=>blip(160,.25,"sawtooth",.05),
 bell:()=>{blip(1180,.7,"sine",.09);blip(1770,.5,"sine",.04);},
 relic:()=>{blip(990,.1,"triangle",.05);setTimeout(()=>blip(1480,.18,"triangle",.05),80);},
};
