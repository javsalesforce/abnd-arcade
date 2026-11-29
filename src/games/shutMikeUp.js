import { drawNeonBackdrop } from "../engine/core.js";
const MIKE_QUOTES = ["TWO RINGS, BABY!","BOW TO THE LEGACY!","WHO'S #1?!","CHECK THE TROPHY CASE!","EASY LEAGUE!","BACK TO BACK!"];
export function createShutMikeUp({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W=canvas.width, H=canvas.height;
  const spots=[{x:180,y:215},{x:450,y:215},{x:720,y:215},{x:180,y:415},{x:450,y:415},{x:720,y:415}];
  let score=0, combo=0, earHealth=100, time=0, spawnTimer=.4, active=[];
  function spawn() {
    const used=new Set(active.map(a=>a.spotIdx)), free=spots.map((_,i)=>i).filter(i=>!used.has(i));
    if (!free.length) return;
    const spotIdx=free[Math.floor(Math.random()*free.length)], isManny=Math.random()<.18, dur=Math.max(.75,1.85-time*.018);
    active.push({ spotIdx, type:isManny?"manny":"mike", quote:isManny?"🤷‍♂️ (QUIET!)":MIKE_QUOTES[Math.floor(Math.random()*MIKE_QUOTES.length)], ttl:dur, maxTtl:dur, hitTimer:0 });
  }
  return {
    update(dt) {
      time+=dt; spawnTimer-=dt; if (spawnTimer<=0) { spawn(); spawnTimer=Math.max(.32,.95-time*.012); }
      for (const c of input.consumeClicks()) {
        let hitAny=false;
        for (const a of active) {
          if (a.hitTimer>0) continue;
          const sp=spots[a.spotIdx];
          if (Math.hypot(c.x-sp.x, c.y-sp.y)<74) {
            hitAny=true; a.hitTimer=.28;
            if (a.type==="mike") { combo++; const pts=100+Math.min(combo*25,250); score+=pts; audio.play("score"); particles.burst(sp.x,sp.y-10,"#ffd43b",16); particles.floatText(`SILENCED! +${pts}`,sp.x,sp.y-60,"#39ff14",22); particles.shake(6,.12); }
            else { combo=0; earHealth-=18; audio.play("hit"); particles.burst(sp.x,sp.y,"#38bdf8",16); particles.floatText("DON'T SLAP MANNY! -18%",sp.x,sp.y-60,"#ff2a85",20); particles.shake(10,.22); }
          }
        }
        if (!hitAny) combo=0;
      }
      for (let i=active.length-1;i>=0;i--) {
        const a=active[i];
        if (a.hitTimer>0) { a.hitTimer-=dt; if(a.hitTimer<=0) active.splice(i,1); continue; }
        a.ttl-=dt;
        if (a.ttl<=0) {
          if (a.type==="mike") { earHealth-=14; combo=0; audio.play("alarm"); const sp=spots[a.spotIdx]; particles.floatText("MY EARS!! -14%",sp.x,sp.y-50,"#ff2a85",19); particles.shake(9,.18); }
          active.splice(i,1);
        }
      }
      onScore(score, `SANITY: ${Math.max(0,Math.round(earHealth))}% • COMBO x${combo}`);
      if (earHealth<=0) { audio.play("fail"); onGameOver({ score, title:"MIKE TALKED YOUR EARS OFF!", subtitle:"The 2x champ never ran out of breath.", rivalId:"mike" }); }
    },
    render() {
      drawNeonBackdrop(ctx, W, H, time, "#facc15");
      ctx.fillStyle="#160c30"; ctx.fillRect(220,22,460,22); ctx.fillStyle=earHealth>40?"#39ff14":"#ff2a85"; ctx.fillRect(223,25,Math.max(0,(earHealth/100)*454),16);
      ctx.strokeStyle="#fff"; ctx.lineWidth=2; ctx.strokeRect(220,22,460,22); ctx.fillStyle="#fff"; ctx.font="900 12px sans-serif"; ctx.textAlign="center"; ctx.fillText("LEAGUE CHAT EAR SANITY",450,37);
      spots.forEach((sp,idx)=>{
        ctx.save(); ctx.fillStyle="#22124d"; ctx.strokeStyle="#ffd43b"; ctx.lineWidth=3;
        ctx.beginPath(); ctx.ellipse(sp.x,sp.y+52,82,24,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
        const item=active.find(a=>a.spotIdx===idx);
        if (item) {
          const pop=item.hitTimer>0?1:Math.min(1,(item.maxTtl-item.ttl)*8), state=item.hitTimer>0?"hit":(item.type==="mike"?"action":"idle");
          sprites.draw(ctx, item.type, state, sp.x, sp.y-10, 148*pop, { bob:Math.sin(time*22+idx)*4, flash:item.hitTimer>0, rotation:item.hitTimer>0?.25:0 });
          if (item.hitTimer<=0) sprites.drawBubble(ctx, item.quote, sp.x, sp.y-82, item.type==="mike"?"#ffe066":"#bae6fd");
        }
        ctx.restore();
      });
    },
    destroy() {}
  };
}
