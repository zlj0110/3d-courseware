// Original mono synthesis for a classroom PA. All timing lives on the audio
// clock, including the delayed signals used for time-of-flight experiments.
const RATE = 32000, TAU = 2 * Math.PI;
const clamp = x => Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0;

function synth(ctx, id, mode) {
  const length = {cover:4, pluck:4, drum:1.6, fork:4, bell:2, medium:mode===4?6:2,
    wall:3, flame:1, impulse:.23, race:1.72, yes:.77, no:.58}[id];
  if (!length) return null;
  const buffer = ctx.createBuffer(1, Math.round(RATE * length), RATE);
  const out = buffer.getChannelData(0);
  let seed = 3974483;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 | 0) / 2147483648);
  // amp is linear, decay is time to 1/e, bend is the starting pitch offset.
  function partial(start, hz, amp, decay, bend=0, attack=.003, sweep=.05) {
    const first = Math.round(start * RATE);
    const end = Math.min(out.length, first + Math.ceil(7 * decay * RATE));
    const phase = TAU * hz, glide = TAU * bend * sweep;
    for (let i=Math.max(first,0); i<end; ++i) {
      const t = (i-first)/RATE;
      const wave = phase*t + (bend ? glide*(1-Math.exp(-t/sweep)) : 0);
      out[i] += amp * Math.min(1,t/attack) * Math.exp(-t/decay) * Math.sin(wave);
    }
  }
  // Two linked one-poles shape the strike noise into a material-specific band.
  function noise(start, amp, decay, low, high) {
    const a = 1-Math.exp(-TAU*low/RATE), b = 1-Math.exp(-TAU*high/RATE);
    const first = Math.round(start*RATE), end = Math.min(out.length,first+Math.ceil(7*decay*RATE));
    let bass=0, treble=0;
    for (let i=first; i<end; ++i) {
      const n=rand(), t=(i-first)/RATE;
      treble+=b*(n-treble);
      bass+=a*(n-bass);
      out[i]+=amp*(treble-bass)*Math.min(t/.002,1)*Math.exp(-t/decay);
    }
  }
  function mallet(t,f,v) {
    partial(t,f,v,.185,2);
    partial(t,f*2,v*.24,.088);
    partial(t,f*4.01,v*.16,.045);
    partial(t,f*5.06,v*.07,.031);
    noise(t,v*.32,.014,510,4600);
  }
  function wood(t,v) {
    partial(t,265,v,.053,45);
    partial(t,602,v*.5,.031);
    partial(t,1089,v*.22,.019);
    noise(t,v*1.8,.021,300,3600);
  }
  function stone(t,v) {
    partial(t,607,v,.033,113);
    partial(t,1160,v*.39,.025);
    noise(t,v*1.3,.036,100,2490);
    for (let k=0; k<4; k++) partial(t+.034+k*.043,450+k*115,v*.24,.021,-137,.004,.022);
  }
  switch(id) {
    case 'cover': {
      // Two short phrases, answered by lower wooden bars.
      const note = n => 440*2**((n-69)/12);
      [72,76,79,81,0,79,76,74,72,0,67,72,74,76,79,0,81,84,79,76,0,74,72,0]
        .forEach((n,i)=>{ if(n) mallet(i*.16,note(n),i%4?.111:.144); });
      [48,55,53,55,57,55,48,55].forEach((n,i)=>partial(i*.48,note(n),.074,.207,3));
      break;
    }
    case 'pluck': {
      if (mode===0) {
        // Cantilever modes are inharmonic.
        partial(0,143,.177,.66,3);
        partial(0,898,.063,.32,8);
        partial(0,2509,.023,.17);
        partial(.003,290,.025,.09);
      } else if (mode===1) {
        partial(0,185,.19,.32,92,.003,.084);
        partial(0,371,.065,.21,184,.003,.084);
        partial(0,561,.026,.13,276,.003,.084);
      } else {
        // Identical note, equal excitation, different acoustic coupling.
        const box = mode===3;
        const gains = box ? [.162,.079,.036,.014,.009] : [.022,.019,.013,.008,.006];
        gains.forEach((g,i)=>partial(0,247*(i+1),g,.78/(1+i*.72),i+1));
        if(box) partial(0,152,.046,.103);
      }
      noise(0,mode===2?.025:.079,.022,870,5130);
      break;
    }
    case 'drum':
      partial(.022,165,.214,.211,119,.002,.043);
      partial(.023,278,.091,.159,68);
      partial(.024,385,.041,.139,50);
      noise(.02,.218,.037,640,6450);
      noise(.029,.148,.218,1720,8800);
      noise(.041,.114,.107,800,4760);
      break;
    case 'fork':
      partial(0,440,.146,1.29);
      partial(0,2756,.019,.051);
      if(mode===0) {
        [0,.51,1.03,1.55].forEach((t,i)=>{
          partial(t,887,.061/(i+1),.025,89);
          noise(t,.11/(i+1),.012,1400,5120);
        });
      } else {
        noise(.035,.193,.189,610,4530);
        for(let i=0;i<18;i++) {
          partial(.081+i*.04+rand()*.025,1380+rand()*732,.017,.035,-393,.004,.029);
        }
      }
      break;
    case 'bell':
      // Include preceding strikes for a seamless two-second periodic response.
      for(let i=-12;i<12;i++) {
        const t=i/6, v=i%2?.076:.102;
        partial(t,817,v,.166);
        partial(t,823,v*.56,.114);
        partial(t,1361,v*.37,.109);
        partial(t,2015,v*.188,.06);
        partial(t,372,v*.7,.029,100);
      }
      break;
    case 'medium':
      if(mode===4){
        for(let start of [0,2.2]){
          for(let i=0;i<5;i++) partial(start+i*.56,261.63,.067,.175,0,.06,.04)
        }
      } else if(mode===2) { wood(.145,.121); wood(1.601,.173); }
      else if(mode===3) { stone(.145,.143); stone(1.601,.125); }
      else {
        // A voiced two-syllable call. The far end is quiet when pinched.
        for(const [delay,v] of [[.014,.067],[1.574,mode===1?.005:.139]]) {
          for(const [t,f] of [[delay,262],[delay+.19,327]]) {
            [1,.61,.31,.27,.13,.091].forEach((g,i)=>{
              partial(t,f*(i+1),v*g,.069,-17*(i+1),.024,.031);
            });
          }
        }
      }
      break;
    case 'wall':
      [0,.75,1.5,2.25,2.85].forEach((t,i)=>{
        const v=.159*.79**i;
        partial(t,393,v,.097,-32,.012);
        partial(t,786,v*.46,.069,-64,.011);
        noise(t,v*.71,.051,769,3176);
      });
      break;
    case 'flame': {
      const f=[170,255,340][mode] || 170;
      for(let i=0;i<out.length;i++){
        const p=TAU*i*f/RATE;
        out[i]=.104*Math.sin(p)+.012*Math.sin(2*p);
      }
      break;
    }
    case 'impulse':
      wood(0,.202);
      noise(.004,.167,.038,1000,5600);
      break;
    case 'race':
      [5200,1500,340].forEach((v,i)=>mallet(510/v,[880,659,523][i],.136));
      break;
    case 'yes':
      [523,659,784].forEach((f,i)=>mallet(i*.103,f,.099));
      break;
    case 'no':
      [494,392].forEach((f,i)=>mallet(i*.137,f,.075));
      break;
  }
  const loop = id==='flame' || id==='bell';
  for(let i=0;i<out.length;i++){
    const tail=loop?1:Math.min(1,(out.length-1-i)/(.035*RATE));
    out[i]=.34*Math.tanh(out[i]/.34)*tail;
  }
  return buffer;
}

export function createSound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let ctx, master, active, muted=false, failed=!Audio;
  const clips=new Map();
  function unlock() {
    if(failed) return;
    try {
      if(!ctx || ctx.state==='closed'){
        ctx=new Audio();
        master=ctx.createGain();
        master.gain.value=muted?0:1;
        master.connect(ctx.destination);
      }
      if(ctx.state!=='running') ctx.resume()?.catch(()=>{});
    } catch { failed=true; }
  }
  function ramp(param,value,seconds=.018){
    const now=ctx.currentTime;
    if(param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
    else {
      const from=param.value;
      param.cancelScheduledValues(now);
      param.setValueAtTime(from,now);
    }
    param.linearRampToValueAtTime(value,now+seconds);
  }
  function mute(on) {
    muted=!!on;
    if(master) ramp(master.gain,muted?0:1);
  }
  function stop() {
    if(!active) return;
    const voice=active;
    active=null;
    ramp(voice.gain.gain,0,.012);
    for(const src of voice.sources) src.stop(ctx.currentTime+.016);
  }
  function level(id,power) {
    if(id==='bell') return clamp(power)**1.28;
    return id==='pluck' || id==='drum' ? clamp(power) : 1;
  }
  function setPower(power) {
    if(active) ramp(active.gain.gain,level(active.id,power),.025);
  }
  function play(id,mode=0,power=1,duration=0) {
    stop();
    unlock();
    if(failed) return;
    const name=id==='speed'?'impulse':id;
    const key=name+'-'+mode;
    let buffer=clips.get(key);
    if(!buffer) {
      buffer=synth(ctx,name,mode);
      if(!buffer) return;
      clips.set(key,buffer);
    }
    const loop=id==='flame'||id==='bell';
    const voice=active={id,sources:new Set(),gain:ctx.createGain()};
    voice.gain.connect(master);
    const start=ctx.currentTime, volume=level(id,power);
    voice.gain.gain.setValueAtTime(loop?0:volume,start);
    if(loop) voice.gain.gain.linearRampToValueAtTime(volume,start+.022);
    function schedule(delay,scale=1) {
      const src=ctx.createBufferSource(), mix=ctx.createGain();
      voice.sources.add(src);
      src.buffer=buffer;
      src.loop=loop;
      mix.gain.value=scale;
      src.connect(mix).connect(voice.gain);
      src.onended=()=>{
        src.disconnect();
        mix.disconnect();
        voice.sources.delete(src);
        if(!voice.sources.size){
          voice.gain.disconnect();
          if(active===voice) active=null;
        }
      };
      src.start(start+delay);
    }
    if(id==='speed') {
      const travel=Number.isFinite(duration)?Math.max(0,duration):0;
      if(mode===0) schedule(0);
      schedule(travel,mode===0?.64:.91);
    } else schedule(0);
  }
  return {unlock, mute, stop, play, setPower, get available(){ return !failed; }};
}
