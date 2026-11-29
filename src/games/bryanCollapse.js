import { drawNeonBackdrop } from "../engine/core.js";
export function createBryanCollapse({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W=canvas.width, H=canvas.height, GROUND_Y=445;
  let score=0, week=1, dist=0, speed=340, playoffMode=false, bannerTimer=0, time=0, obstacles=[], spawnCd=.9, jumpLock=false;
  const player={ x:165, y:GROUND_Y, vy:0, jumps:0 };
  function doJump() { if(player.jumps<2){ player.vy=-660; player.jumps++; audio.play("jump"); particles.burst(player.x,player.y+35,"#00f0ff",6); } }
  return {
    update(dt) {
      time+=dt; dist+=speed*dt; week=1+Math.floor(dist/780);
      if (!playoffMode && week>=15) { playoffMode=true; bannerTimer=2.4; speed=500; audio.play("alarm"); particles.shake(14,.45); particles.floatText("ROUND 1 PLAYOFFS!! CHAOS MODE!",450,170,"#ff2a85",32); }
      else if (playoffMode) speed=Math.min(760,500+(dist-14*780)*.02);
      if (bannerTimer>0) bannerTimer-=dt;
      const wantJump=input.keys.has("Space")||input.keys.has("ArrowUp")||input.consumeClicks().length>0;
      if (wantJump && !jumpLock) { doJump(); jumpLock=true; }
      if (!input.keys.has("Space") && !input.keys.has("ArrowUp")) jumpLock=false;
      player.vy+=1750*dt; player.y+=player.vy*dt;
      if (player.y>=GROUND_Y) { player.y=GROUND_Y; player.vy=0; player.jumps=0; }
      spawnCd-=dt;
      if (spawnCd<=0) {
        if (Math.random()<(playoffMode?.28:.55)) obstacles.push({ x:W+60, y:GROUND_Y-(Math.random()<.5?115:35), kind:"td" });
        else { const fly=playoffMode&&Math.random()<.4; obstacles.push({ x:W+60, y:fly?GROUND_Y-125:GROUND_Y-22, kind:playoffMode?"upset":"waffle" }); }
        spawnCd=playoffMode?Math.max(.55,1.05-(speed-500)*.0014):1.05+Math.random()*.35;
      }
      for (let i=obstacles.length-1;i>=0;i--) {
        const o=obstacles[i]; o.x-=speed*dt; if(o.x<-90){ obstacles.splice(i,1); continue; }
        if (Math.abs(player.x-o.x)<44 && Math.abs((player.y-38)-o.y)<48) {
          if (o.kind==="td") { score+=playoffMode?250:100; audio.play("score"); particles.burst(o.x,o.y,"#39ff14",12); particles.floatText(playoffMode?"+250 CLUTCH!":"+100 TD!",o.x,o.y-25,"#39ff14",20); obstacles.splice(i,1); }
          else { audio.play("fail"); particles.shake(16,.35); onGameOver({ score, title:playoffMode?"BOUNCED IN ROUND 1 AGAIN!":`UPSET IN WEEK ${week}!`, subtitle:playoffMode?"14-0 regular season straight into an immediate playoff collapse.":"Didn't even survive to choke in the playoffs.", rivalId:"bryan" }); return; }
        }
      }
      score+=Math.round(dt*(playoffMode?60:25));
      onScore(score, playoffMode?"🔥 PLAYOFFS (ROUND 1)":`REGULAR SEASON • WEEK ${week}`);
    },
    render() {
      drawNeonBackdrop(ctx, W, H, time*(playoffMode?2.8:1.3), playoffMode?"#ff2a85":"#39ff14");
      ctx.fillStyle=playoffMode?"#3b0a22":"#0b2e1d"; ctx.fillRect(0,GROUND_Y+26,W,H-GROUND_Y);
      ctx.strokeStyle=playoffMode?"#ff2a85":"#39ff14"; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(0,GROUND_Y+26); ctx.lineTo(W,GROUND_Y+26); ctx.stroke();
      ctx.fillStyle="rgba(255,255,255,0.22)"; for(let x=-((dist*.8)%120); x<W; x+=120) ctx.fillRect(x,GROUND_Y+28,6,40);
      for (const o of obstacles) {
        ctx.save();
        if (o.kind==="td") { ctx.fillStyle="#ffd43b"; ctx.beginPath(); ctx.arc(o.x,o.y,24,0,Math.PI*2); ctx.fill(); ctx.font="28px sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("🏈",o.x,o.y+2); }
        else { ctx.fillStyle=o.kind==="upset"?"#ff2a85":"#f97316"; ctx.strokeStyle="#fff"; ctx.lineWidth=3; ctx.beginPath(); ctx.roundRect(o.x-36,o.y-26,72,52,10); ctx.fill(); ctx.stroke(); ctx.fillStyle="#fff"; ctx.font="900 11px sans-serif"; ctx.textAlign="center"; ctx.fillText(o.kind==="upset"?"8-SEED":"WAFFLE",o.x,o.y-4); ctx.fillText(o.kind==="upset"?"UPSET!":"TRAP!",o.x,o.y+12); }
        ctx.restore();
      }
      sprites.draw(ctx, "bryan", playoffMode?"hit":"action", player.x, player.y-34, 128, { bob:player.y>=GROUND_Y?Math.abs(Math.sin(time*16))*-10:0, rotation:player.y<GROUND_Y?-.12:0 });
      if (bannerTimer>0) { ctx.fillStyle="rgba(255,42,133,0.9)"; ctx.fillRect(0,72,W,54); ctx.fillStyle="#fff"; ctx.font="900 26px sans-serif"; ctx.textAlign="center"; ctx.fillText("⚠️ PLAYOFFS STARTED — BRYAN'S CHOKING METER MAXED! ⚠️",W/2,108); }
    },
    destroy() {}
  };
}
