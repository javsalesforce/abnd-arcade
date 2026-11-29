export const ScoreManager = {
  getBest(id) { return Number(localStorage.getItem(`abnd_best_${id}`) || 0); },
  setBest(id, s) { if (s > this.getBest(id)) { localStorage.setItem(`abnd_best_${id}`, String(s)); return true; } return false; }
};
export class ParticleSystem {
  constructor() { this.particles=[]; this.popups=[]; this.shakeTime=0; this.shakeMag=0; }
  shake(mag=8, time=0.2) { this.shakeMag=Math.max(this.shakeMag,mag); this.shakeTime=Math.max(this.shakeTime,time); }
  burst(x, y, color="#ffd43b", count=14) {
    for (let i=0;i<count;i++) {
      const a=Math.random()*Math.PI*2, spd=80+Math.random()*240;
      this.particles.push({ x, y, vx:Math.cos(a)*spd, vy:Math.sin(a)*spd-60, life:.4+Math.random()*.35, maxLife:.75, size:4+Math.random()*6, color });
    }
  }
  floatText(text, x, y, color="#39ff14", size=22) { this.popups.push({ text, x, y, vy:-75, life:.85, maxLife:.85, color, size }); }
  update(dt) {
    if (this.shakeTime>0) this.shakeTime=Math.max(0,this.shakeTime-dt);
    for (let i=this.particles.length-1;i>=0;i--) { const p=this.particles[i]; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=420*dt; p.life-=dt; if(p.life<=0) this.particles.splice(i,1); }
    for (let i=this.popups.length-1;i>=0;i--) { const t=this.popups[i]; t.y+=t.vy*dt; t.life-=dt; if(t.life<=0) this.popups.splice(i,1); }
  }
  applyShake(ctx) { if (this.shakeTime>0) ctx.translate((Math.random()-.5)*this.shakeMag*2, (Math.random()-.5)*this.shakeMag*2); }
  render(ctx) {
    for (const p of this.particles) { ctx.save(); ctx.globalAlpha=Math.max(0,p.life/p.maxLife); ctx.fillStyle=p.color; ctx.fillRect(p.x-p.size/2,p.y-p.size/2,p.size,p.size); ctx.restore(); }
    for (const t of this.popups) { ctx.save(); ctx.globalAlpha=Math.max(0,t.life/t.maxLife); ctx.font=`900 ${t.size}px 'Trebuchet MS',sans-serif`; ctx.textAlign="center"; ctx.strokeStyle="#000"; ctx.lineWidth=4; ctx.strokeText(t.text,t.x,t.y); ctx.fillStyle=t.color; ctx.fillText(t.text,t.x,t.y); ctx.restore(); }
  }
}
export class InputManager {
  constructor(canvas) {
    this.canvas=canvas; this.keys=new Set(); this.pointer={x:450,y:270,down:false}; this.clicks=[];
    this._kd=e=>{ if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code)) e.preventDefault(); this.keys.add(e.code); };
    this._ku=e=>this.keys.delete(e.code);
    this._pd=e=>{ const pt=this._toCanvas(e); this.pointer={...pt,down:true}; this.clicks.push(pt); };
    this._pm=e=>{ const pt=this._toCanvas(e); this.pointer.x=pt.x; this.pointer.y=pt.y; };
    this._pu=()=>{ this.pointer.down=false; };
    window.addEventListener("keydown",this._kd); window.addEventListener("keyup",this._ku);
    canvas.addEventListener("pointerdown",this._pd); canvas.addEventListener("pointermove",this._pm); window.addEventListener("pointerup",this._pu);
  }
  _toCanvas(e) { const r=this.canvas.getBoundingClientRect(); return { x:((e.clientX-r.left)/r.width)*this.canvas.width, y:((e.clientY-r.top)/r.height)*this.canvas.height }; }
  consumeClicks() { const o=this.clicks.slice(); this.clicks.length=0; return o; }
  destroy() { window.removeEventListener("keydown",this._kd); window.removeEventListener("keyup",this._ku); this.canvas.removeEventListener("pointerdown",this._pd); this.canvas.removeEventListener("pointermove",this._pm); window.removeEventListener("pointerup",this._pu); }
}
export function drawNeonBackdrop(ctx, w, h, scroll=0, accent="#ff2a85") {
  const g=ctx.createLinearGradient(0,0,0,h); g.addColorStop(0,"#0b041c"); g.addColorStop(.62,"#1c0b3d"); g.addColorStop(1,"#090314");
  ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
  const hz=h*.64; ctx.save(); ctx.strokeStyle=accent; ctx.globalAlpha=.25; ctx.lineWidth=1.5;
  for (let i=-8;i<=8;i++) { ctx.beginPath(); ctx.moveTo(w/2+i*35,hz); ctx.lineTo(w/2+i*145,h); ctx.stroke(); }
  for (let y=hz+(scroll*40)%40; y<h; y+=34) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  ctx.restore();
}
