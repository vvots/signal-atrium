/* Original lightweight 3D-projected orbital chamber. Canvas drawing, no images or libraries. */
class SpaceArena {
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.w=0;this.h=0;this.stage=0;this.charge=0;this.chain=0;this.active=false;this.reduced=false;this.energy=0;this.fx='';this.last=0;this.t=0;this.points=[];this.lastPulse=0;let seed=0x439086;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};this.stars=Array.from({length:190},()=>({x:rng(),y:rng(),r:.45+rng()*1.4,a:.25+rng()*.7,p:rng()*6.28,z:.15+rng()*.7}));this.flares=Array.from({length:24},()=>({angle:rng()*Math.PI*2,r:.2+rng()*.75,speed:.1+rng()*.35}));this.resize();new ResizeObserver(()=>this.resize()).observe(canvas);requestAnimationFrame(t=>this.loop(t));}
 resize(){let r=this.canvas.getBoundingClientRect();if(r.width<2||r.height<2)return;let dpr=Math.min(1.6,devicePixelRatio||1);this.w=r.width;this.h=r.height;this.canvas.width=Math.round(r.width*dpr);this.canvas.height=Math.round(r.height*dpr);this.ctx.setTransform(dpr,0,0,dpr,0,0);this.draw();}
 setState(stage,charge,active,chain){this.stage=stage;this.charge=charge;this.active=active;this.chain=chain;}
 setReduced(v){this.reduced=v;this.draw();}
 pulse(type){this.fx=type;this.lastPulse=this.t;this.energy=1;}
 loop(t){if(t-this.last>30){let d=this.last?Math.min(.1,(t-this.last)/1000):0;this.last=t;if(!this.reduced&&this.active)this.t+=d;else if(!this.reduced&&!this.active&&this.t===0)this.t=0;this.energy=Math.max(0,this.energy-d*1.5);if(!this.reduced||this.energy>0)this.draw();}requestAnimationFrame(n=>this.loop(n));}
 project(x,y,z){let tilt=.53,ca=Math.cos(tilt),sa=Math.sin(tilt),yy=y*ca-z*sa,zz=y*sa+z*ca;let f=3.5/(3.5+zz*.8);let sc=Math.min(this.w*.40,this.h*.81);return[this.w/2+x*f*sc,this.h*.59+yy*f*sc];}
 curve(points,color,width=1){let c=this.ctx;c.beginPath();for(let i=0;i<points.length;i++){let p=this.project(...points[i]);if(i)c.lineTo(...p);else c.moveTo(...p);}c.strokeStyle=color;c.lineWidth=width;c.stroke();}
 ring(radius,z,col,width=1,offset=0,count=90){let ps=[];for(let i=0;i<=count;i++){let a=i/count*Math.PI*2+offset;ps.push([radius*Math.cos(a),radius*Math.sin(a),z]);}this.curve(ps,col,width);}
 draw(){const c=this.ctx,w=this.w,h=this.h;if(!w||!h)return;const time=this.reduced?0:this.t;const colors=['#63ffdc','#a0b5ff','#ffcf8a','#ed82ff'];const col=colors[this.stage]||colors[0];const surge=this.energy;let aura=this.fx==='fx-bad'?'#ff426d':this.fx==='fx-bank'?'#ffe48e':col;
 c.clearRect(0,0,w,h);let bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#020611');bg.addColorStop(.48,'#081a30');bg.addColorStop(1,'#00040d');c.fillStyle=bg;c.fillRect(0,0,w,h);
 // A moving nebular field behind a shaded remote planet.
 let nebula=c.createRadialGradient(w*.22+Math.sin(time*.2)*w*.06,h*.32,1,w*.22,h*.32,w*.68);nebula.addColorStop(0,'#5262a44f');nebula.addColorStop(.35,'#2131513b');nebula.addColorStop(1,'#10213f00');c.fillStyle=nebula;c.fillRect(0,0,w,h);
 nebula=c.createRadialGradient(w*.77,h*.28+Math.sin(time*.13)*h*.05,1,w*.77,h*.28,w*.55);nebula.addColorStop(0,'#9140a54c');nebula.addColorStop(.4,'#60345f25');nebula.addColorStop(1,'#16142f00');c.fillStyle=nebula;c.fillRect(0,0,w,h);
 for(let s of this.stars.slice(0,w<500?110:190)){let x=(s.x*w+time*s.z*2)%w,y=s.y*h;let a=s.a*(.75+.25*Math.sin(time*1.3+s.p));c.globalAlpha=a;c.fillStyle=s.r>1.3?'#c4dfff':'#e7faff';c.beginPath();c.arc(x,y,s.r*(w<500?.8:1),0,Math.PI*2);c.fill();if(s.r>1.65&&w>600){c.globalAlpha=a*.45;c.fillRect(x-3,y-.4,6,.8);c.fillRect(x-.4,y-3,.8,6);}}c.globalAlpha=1;
 const px=w*.87,py=h*.20,pr=Math.min(w*.15,h*.26);let planet=c.createRadialGradient(px-pr*.45,py-pr*.45,pr*.08,px,py,pr);planet.addColorStop(0,'#d3b2e692');planet.addColorStop(.22,'#7374b9');planet.addColorStop(.65,'#24345b');planet.addColorStop(1,'#080a18');c.fillStyle=planet;c.beginPath();c.arc(px,py,pr,0,Math.PI*2);c.fill();c.strokeStyle='#657ead55';c.lineWidth=1.5;c.stroke();c.save();c.translate(px,py);c.rotate(-.35);c.strokeStyle='#b2b2e25c';c.lineWidth=2;c.beginPath();c.ellipse(0,0,pr*1.65,pr*.29,0,0,Math.PI);c.stroke();c.restore();
 // Projected circular deck with converging grids, two rail levels and light columns.
 let grid=[];for(let i=0;i<=48;i++){let a=i/48*Math.PI*2;grid.push([Math.cos(a)*1.52,Math.sin(a)*1.08,.16]);}const poly=grid.map(p=>this.project(...p));c.beginPath();poly.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();let floor=c.createLinearGradient(0,h*.35,0,h);floor.addColorStop(0,'#142e4275');floor.addColorStop(1,'#071320cc');c.fillStyle=floor;c.fill();c.strokeStyle=col+'70';c.lineWidth=2;c.stroke();
 for(let k=-5;k<=5;k++){let d=k*.22;this.curve([[-1.35,d,.18],[1.35,d,.18]],'#4fa7c026',1);this.curve([[d,-.96,.18],[d,.96,.18]],'#4fa7c026',1);}
 for(let radius of [.72,1.05,1.38,1.63])this.ring(radius,.17,col+(radius===1.38?'85':'24'),radius===1.38?2.5:1,time*.16);
 this.ring(1.65,.32,'#5f88a24d',4);this.ring(1.65,.34,col+'99',1.8);this.ring(1.57,-.52,col+'3b',1.6);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,r=1.61;let x=r*Math.cos(a),y=r*Math.sin(a);this.curve([[x,y,.32],[x*.96,y*.96,-.52]],i%3===0?col+'78':'#69859e42',i%3===0?2:1);const top=this.project(x*.96,y*.96,-.52);c.fillStyle=col;c.globalAlpha=.5+Math.sin(time*1.6+i)*.2;c.fillRect(top[0]-2,top[1]-2,4,4);c.globalAlpha=1;}
 // Orbiting light beads travel 3-D ring with depth.
 const rate=this.active?Math.min(1.2,.23+this.chain*.025):.16;
 for(let i=0;i<12;i++){let a=time*rate+i*Math.PI/6;let p=this.project(1.62*Math.cos(a),1.62*Math.sin(a),-.08);let q=c.createRadialGradient(p[0],p[1],0,p[0],p[1],9);q.addColorStop(0,col+'db');q.addColorStop(.2,col+'98');q.addColorStop(1,col+'00');c.fillStyle=q;c.beginPath();c.arc(p[0],p[1],9,0,2*Math.PI);c.fill();}
 if(surge>0){const r=1.1+(1-surge)*.76;this.ring(r,.16,aura+Math.round(surge*180).toString(16).padStart(2,'0'),2+surge*5);let g=c.createRadialGradient(w*.5,h*.6,10,w*.5,h*.6,w*.5);g.addColorStop(0,aura+'00');g.addColorStop(.7,aura+Math.round(surge*42).toString(16).padStart(2,'0'));g.addColorStop(1,aura+'00');c.fillStyle=g;c.fillRect(0,0,w,h);}
 }
}
window.SpaceArena=SpaceArena;
