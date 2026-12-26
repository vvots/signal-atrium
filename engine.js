/* SIGNAL ATRIUM – original, dependency-free fair-session engine. */
(function(root,factory){const E=factory();if(typeof module==='object'&&module.exports)module.exports=E;else root.SignalEngine=E;})(globalThis,function(){
'use strict';
const SYMBOLS=[
{id:'nova',name:'NOVA',mark:'✦',color:'#79E9FF',shape:'star'},
{id:'rune',name:'RUNE',mark:'◆',color:'#B8A2FF',shape:'diamond'},
{id:'orbit',name:'ORBIT',mark:'◉',color:'#FFDC8C',shape:'orbit'},
{id:'peak',name:'PEAK',mark:'▲',color:'#A3E8C0',shape:'triangle'},
{id:'axis',name:'AXIS',mark:'✚',color:'#FF9DB2',shape:'cross'},
{id:'hex',name:'HEX',mark:'⬡',color:'#90AFFD',shape:'hex'},
{id:'arc',name:'ARC',mark:'◒',color:'#EAD6B4',shape:'arc'},
{id:'pulse',name:'PULSE',mark:'≋',color:'#F8A4DD',shape:'wave'},
{id:'core',name:'CORE',mark:'■',color:'#C5F281',shape:'square'}
];
const DURATION=60000,SEED=0x7349871;
function mulberry32(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function shuffle(items,rng){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const STAGES=[{name:'CALIBRATE',hint:'Read the full pattern.',len:3,visible:4},{name:'RESONATE',hint:'Longer chains. Greater reward.',len:4,visible:4},{name:'REFRACT',hint:'Only the next two signals are visible.',len:4,visible:2},{name:'CASCADE',hint:'Pads shift after every correct signal.',len:5,visible:2}];
class Engine{
constructor({duration=DURATION,seed=SEED}={}){this.duration=duration;this.seed=seed;this.reset();}
reset(){this.rng=mulberry32(this.seed);this.state='ready';this.score=0;this.charge=0;this.chain=0;this.bestChain=0;this.hits=0;this.misses=0;this.wave=0;this.index=0;this.lastAction=0;this.started=0;this.elapsed=0;this.pauseAt=0;this.totalPaused=0;this.lockUntil=0;this.used=new Set();this.grid=[];this.targets=[];this.fast=0;this.completed=0;this.banks=0;this.lost=0;this.peakCharge=0;this.nextWave();return this;}
get stage(){return Math.min(3,Math.floor((this.wave-1)/2));}
get mode(){return STAGES[this.stage];}
get multiplier(){return Math.min(4,1+Math.floor(this.chain/3)*.5);}
get accuracy(){return this.hits+this.misses?Math.round(this.hits/(this.hits+this.misses)*100):100;}
nextWave(){this.wave++;this.grid=shuffle(SYMBOLS,this.rng);this.targets=shuffle(SYMBOLS,this.rng).slice(0,this.mode.len);this.used.clear();this.index=0;}
start(now){this.reset();this.state='playing';this.started=now;this.lastAction=now;}
tick(now){if(this.state==='playing'){this.elapsed=Math.max(0,Math.min(this.duration,now-this.started-this.totalPaused));if(this.elapsed>=this.duration){this.state='finished';this.lost+=this.charge;this.charge=0;}}return this.remaining();}
remaining(){return Math.max(0,this.duration-this.elapsed);}
pause(now){if(this.state!=='playing')return;this.tick(now);if(this.state==='finished')return;this.pauseAt=now;this.state='paused';}
resume(now){if(this.state!=='paused')return;const dt=now-this.pauseAt;this.totalPaused+=dt;this.lastAction+=dt;this.state='playing';}
get locked(){return this.elapsed<this.lockUntil;}
bank(now){if(this.state!=='playing')return null;this.tick(now);if(this.state!=='playing'||this.locked||!this.charge)return null;let value=this.charge;this.score+=value;this.banks++;this.charge=0;this.chain=0;this.lockUntil=this.elapsed+650;this.lastAction=now+650;return value;}
click(i,now){if(this.state!=='playing')return null;this.tick(now);if(this.state!=='playing'||this.locked||!Number.isInteger(i)||i<0||i>=this.grid.length||this.used.has(i))return null;
let item=this.grid[i],want=this.targets[this.index];if(item.id!==want.id){this.misses++;const loss=this.charge;this.lost+=loss;this.charge=0;this.chain=0;this.lastAction=now;return{ok:false,loss};}
const oldStage=this.stage,dt=Math.max(0,now-this.lastAction);this.lastAction=now;this.hits++;this.chain++;this.bestChain=Math.max(this.bestChain,this.chain);const quick=dt<=1500;const points=Math.round((100+25*this.stage+(quick?25:0))*this.multiplier);this.charge+=points;if(quick)this.fast++;
this.used.add(i);this.index++;let complete=false,bonus=0,shifted=false;if(this.index===this.targets.length){this.completed++;complete=true;bonus=Math.round((100+50*this.stage)*this.multiplier);this.charge+=bonus;this.nextWave();}else if(this.stage===3){const matched=new Set(this.targets.slice(0,this.index).map(s=>s.id));this.grid=shuffle(SYMBOLS,this.rng);this.used=new Set(this.grid.flatMap((s,k)=>matched.has(s.id)?[k]:[]));shifted=true;}
this.peakCharge=Math.max(this.peakCharge,this.charge);return{ok:true,points:points+bonus,quick,complete,shifted,stageChanged:oldStage!==this.stage};}
summary(){return{score:this.score,hits:this.hits,misses:this.misses,accuracy:this.accuracy,bestChain:this.bestChain,waves:this.completed,fast:this.fast,banks:this.banks,lost:this.lost,peakCharge:this.peakCharge,stage:this.stage,seed:this.seed};}
}
return{Engine,SYMBOLS,DURATION,SEED,STAGES};});
