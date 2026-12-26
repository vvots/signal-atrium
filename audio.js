/* Original procedural score; Web Audio synthesizers, no samples or third-party music. */
class ResonanceAudio {
 constructor(){this.ctx=null;this.music=true;this.fx=true;this.volume=.72;this.playing=false;this.step=0;this.next=0;this.scheduler=null;this.phase=0;this.intensity=0;this.remaining=60;this.limiter=null;}
 init(){if(!this.music&&!this.fx)return;try{if(!this.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;this.ctx=new AC();let c=this.ctx;this.master=c.createGain();this.master.gain.value=this.volume;this.limiter=c.createDynamicsCompressor();this.limiter.threshold.value=-11;this.limiter.knee.value=14;this.limiter.ratio.value=9;this.limiter.attack.value=.005;this.limiter.release.value=.105;this.master.connect(this.limiter);this.clip=c.createWaveShaper();const curve=new Float32Array(2049);for(let i=0;i<curve.length;i++){const v=i/(curve.length-1)*2-1;curve[i]=Math.tanh(v*1.7)*.86;}this.clip.curve=curve;this.clip.oversample="2x";this.analyser=c.createAnalyser();this.analyser.fftSize=1024;this.limiter.connect(this.clip);this.clip.connect(this.analyser);this.analyser.connect(c.destination);this.mbus=c.createGain();this.fbus=c.createGain();this.mbus.gain.value=this.music?.68:0;this.fbus.gain.value=this.fx?.82:0;this.mbus.connect(this.master);this.fbus.connect(this.master);this.noise=c.createBuffer(1,Math.floor(c.sampleRate*.18),c.sampleRate);let data=this.noise.getChannelData(0),r=0x49abc;for(let i=0;i<data.length;i++){r=(Math.imul(1664525,r)+1013904223)>>>0;data[i]=(r/4294967296)*2-1;}}if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});}catch(e){}}
 set(music,fx,volume){this.music=music;this.fx=fx;this.volume=volume;if(this.ctx){const t=this.ctx.currentTime;this.master.gain.setTargetAtTime(volume,t,.025);this.mbus.gain.setTargetAtTime(music?.68:0,t,.035);this.fbus.gain.setTargetAtTime(fx?.82:0,t,.035);}if(!music)this.stopMusic();else if(this.playing)this.startMusic();}
 note(freq,t,duration,amp,type='sine',bus=this.mbus,slide=0){const c=this.ctx;if(!c||!bus)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+duration*.8);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(bus);o.start(t);o.stop(t+duration+.01);}
 hat(t,amp,duration=.035,frequency=6400){const c=this.ctx;if(!c||!this.noise)return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;f.type='highpass';f.frequency.value=frequency;g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);s.connect(f);f.connect(g);g.connect(this.mbus);s.start(t);s.stop(t+duration+.01);}
 midi(n){return 440*Math.pow(2,(n-69)/12)}
 start(){this.playing=true;this.init();this.step=0;this.startMusic();}
 startMusic(){if(!this.music||!this.ctx||this.scheduler)return;this.next=this.ctx.currentTime+.055;this.scheduler=setInterval(()=>this.schedule(),35);this.schedule();}
 stopMusic(){if(this.scheduler){clearInterval(this.scheduler);this.scheduler=null;}}
 stop(){this.playing=false;this.stopMusic();}
 resume(){this.playing=true;this.init();this.startMusic();}
 update(phase,charge,remaining){this.phase=phase;this.intensity=charge;this.remaining=remaining;}
 schedule(){if(!this.ctx||this.ctx.state!=='running'||!this.playing||!this.music)return;if(this.next<this.ctx.currentTime-.3)this.next=this.ctx.currentTime+.05;
 while(this.next<this.ctx.currentTime+.105){let step=this.step++,s=step%16,bar=Math.floor(step/16)%4,t=this.next;
 const bpm=122+this.phase*5+(this.remaining<=12?10:0),dt=60/bpm/4;this.next+=dt;
 const roots=[38,41,36,43],root=roots[bar],shape=[[0,7,12,15,19,12,7,10],[0,5,12,17,15,10,7,12],[0,7,10,14,17,12,7,5],[0,7,12,14,19,17,10,12]];
 // Punchy kick with original synthesized transient, syncopated bass and a heavier finale.
 if([0,4,8,12].includes(s)||(this.phase>=2&&[7,15].includes(s))){this.note(113,t,.16,.40,'sine',this.mbus,39);this.note(210,t,.026,.08,'triangle',this.mbus,77);}
 const bassSteps=[1,3,5,6,9,11,13,14];if(bassSteps.includes(s)){let bnote=root+(s===6||s===14?7:s===11?12:0);this.note(this.midi(bnote),t,.16,.22,'triangle');this.note(this.midi(bnote-12),t+.007,.13,.10,'sine');}
 if(s===4||s===12){this.hat(t,.24,.09,1700);this.hat(t+.019,.08,.065,2400);this.note(173,t,.11,.07,'triangle',this.mbus,85);}
 if(s%2===0||this.phase>=1&&s%4===3)this.hat(t,.073+(s%4===2?.025:0),s%4===2?.07:.028,6400);
 // Richer atmospheric stab: original chord voicings with applied tension, without samples.
 if(s===0||s===8){let chord=bar===1?[0,5,12,15]:bar===2?[0,7,10,14]:bar===3?[0,7,12,17]:[0,7,12,15];chord.forEach((n,i)=>{this.note(this.midi(root+24+n),t+.009*i,.30,.035,'triangle');this.note(this.midi(root+36+n),t+.013*i,.23,.014,'sine');});}
 if([0,3,5,7,10,13].includes(s)){const offset=shape[bar][Math.floor((s*3+bar)%8)],f=this.midi(root+24+offset);this.note(f,t,.19,.102,'triangle');this.note(f*2,t+.008,.11,.032,'sine');if(this.phase>=1)this.note(f*.998,t+.015,.13,.022,'triangle');}
 if(this.phase>=1&&[2,6,9,14].includes(s)){let f=this.midi(root+36+shape[bar][s%8]);this.note(f,t,.10,.062,'sine');this.note(f*.5,t+.008,.08,.028,'triangle');}
 if(this.intensity>=1400&&[1,9,15].includes(s))this.note(this.midi(root+31+(s%3)*5),t,.13,.065,'triangle');
 if(this.remaining<=12){if(s%4===0)this.note(440,t,.075,.059,'sine');if(s===15||s===7)this.hat(t,.12,.11,3500);}

 }}
 event(kind,chain=0){if(!this.fx||!this.ctx||this.ctx.state!=='running')return;const t=this.ctx.currentTime+.006,b=this.fbus;
 if(kind==='hit'){const pitch=this.midi(69+Math.min(12,Math.floor(chain/2)));this.note(pitch,t,.13,.27,'triangle',b);this.note(pitch*1.5,t+.018,.10,.13,'sine',b);}
 else if(kind==='miss'){this.note(190,t,.23,.27,'triangle',b,68);this.note(116,t+.035,.18,.18,'sine',b,55);}
 else if(kind==='bank'){[62,69,74,78].forEach((n,i)=>this.note(this.midi(n),t+i*.06,.25,.22,'triangle',b));this.note(70,t,.25,.24,'sine',b,47);}
 else if(kind==='stage'){[64,71,76,81,79].forEach((n,i)=>this.note(this.midi(n),t+i*.046,.26,.17,'triangle',b));}
 else if(kind==='end'){[79,74,71,62].forEach((n,i)=>this.note(this.midi(n),t+i*.10,.25,.09,'sine',b));}
 }
}
window.ResonanceAudio=ResonanceAudio;
