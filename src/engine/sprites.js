import { MANAGERS, MANAGER_MAP } from "../data/managers.js";
const STATES = ["idle", "action", "hit", "win"];
class SpriteManager {
  constructor() { this.cache = new Map(); this.ready = false; }
  getPath(id, state="idle") { return `assets/managers/${id}_${state}.png`; }
  async preloadAll() {
    const jobs = [];
    for (const m of MANAGERS) {
      for (const state of STATES) {
        const key = `${m.id}_${state}`;
        jobs.push(new Promise(res => {
          const img = new Image();
          img.onload = () => { this.cache.set(key, img); res(); };
          img.onerror = () => { this.cache.set(key, null); res(); };
          img.src = this.getPath(m.id, state);
        }));
      }
    }
    await Promise.all(jobs);
    this.ready = true;
  }
  get(id, state="idle") { return this.cache.get(`${id}_${state}`) || this.cache.get(`${id}_idle`) || null; }
  draw(ctx, id, state, x, y, size, opts={}) {
    const { flipX=false, rotation=0, scaleX=1, scaleY=1, bob=0, flash=false, alpha=1 } = opts;
    const img = this.get(id, state);
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y + bob); ctx.rotate(rotation);
    ctx.scale((flipX ? -1 : 1) * scaleX, scaleY);
    if (img) {
      if (flash) ctx.filter = "brightness(2.4) saturate(1.5)";
      ctx.drawImage(img, -size/2, -size/2, size, size);
    } else {
      const m = MANAGER_MAP[id] || { name:id, color:"#ff2a85" };
      ctx.fillStyle = m.color; ctx.strokeStyle="#fff"; ctx.lineWidth=3;
      ctx.beginPath(); ctx.roundRect(-size*.4,-size*.4,size*.8,size*.8,14); ctx.fill(); ctx.stroke();
      ctx.fillStyle="#080514"; ctx.font=`900 ${Math.round(size*.16)}px sans-serif`; ctx.textAlign="center";
      ctx.fillText(m.name.toUpperCase(), 0, 4);
    }
    ctx.restore();
  }
  drawBubble(ctx, text, x, y, bg="#ffffff", fg="#111111") {
    ctx.save(); ctx.font="900 15px 'Trebuchet MS', sans-serif";
    const w = Math.max(90, ctx.measureText(text).width + 24), h = 32;
    ctx.fillStyle = bg; ctx.strokeStyle = "#111"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x - w/2, y - h, w, h, 10); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x-7,y); ctx.lineTo(x,y+9); ctx.lineTo(x+7,y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillText(text, x, y - h/2 + 1); ctx.restore();
  }
}
export const sprites = new SpriteManager();
