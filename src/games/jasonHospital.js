import { drawNeonBackdrop } from "../engine/core.js";
const NEEDS=[{id:"ice",label:"ICE PACK",icon:"🧊",color:"#38bdf8",key:"Digit1"},{id:"tape",label:"TAPE",icon:"🩹",color:"#facc15",key:"Digit2"},{id:"crutch",label:"CRUTCH",icon:"🩼",color:"#fb923c",key:"Digit3"}];
const VICTIM_IDS=["matt","mike","bryan","kal","danny","kevin","seth","tony"];
export function createJasonHospital({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W=canvas.width, H=canvas.height;
  const beds=[{x:185,y:215},{x:450,y:215},{x:715,y:215}];
  const toolBtns=[{x:260,y:472,w:150,h:52,need:NEEDS[0]},{x:450,y:472,w:150,h:52,need:NEEDS[1]},{x:640,y:472,w:150,h:52,need:NEEDS[2]}];
  let score=0, irLosses=0, selectedTool="ice", jasonX=450, targetX=450, jasonState="idle", jasonAnim=0, time=0, spawnCd=.5;
  const MAX_IR=4, patients=[null,null,null];
  function spawnPatient() {
    const empty=patients.map((p,i)=>p?-1:i).filter(i=>i>=0); if(!empty.length) return;
    const idx=empty[Math.floor(Math.random()*empty.length)], maxTimer=Math.max(3.1,6.2-time*.045);
    patients[idx]={ managerId:VICTIM_IDS[Math.floor(Math.random()*VICTIM_IDS.length)], need:NEEDS[Math.floor(Math.random()*NEEDS.length)], timer:maxTimer, maxTimer, healedTimer:0 };
  }
  return {
    update(dt) {
      time+=dt; spawnCd-=dt; if(spawnCd<=0){ spawnPatient(); spawnCd=Math.max(1.1,2.35-time*.02); }
      for (const n of NEEDS) if (input.keys.has(n.key)) selectedTool=n.id;
      for (const c of input.consumeClicks()) {
        for (const tb of toolBtns) if (Math.abs(c.x-tb.x)<tb.w/2 && Math.abs(c.y-tb.y)<tb.h/2) { selectedTool=tb.need.id; audio.play("click"); }
        beds.forEach((b,i)=>{
          const p=patients[i]; if(!p||p.healedTimer>0) return;
          if (Math.hypot(c.x-b.x, c.y-b.y)<95) {
            targetX=b.x;
            if (p.need.id===selectedTool) { score+=150; p.healedTimer=.4; jasonState="win"; jasonAnim=.35; audio.play("score"); particles.burst(b.x,b.y,"#39ff14",16); particles.floatText("CLEARED TO PLAY! +150",b.x,b.y-75,"#39ff14",19); }
            else { audio.play("hit"); jasonState="hit"; jasonAnim=.3; particles.shake(7,.15); particles.floatText(`NEEDS ${p.need.label}!`,b.x,b.y-75,"#ff2a85",18); }
          }
        });
      }
      const dx=targetX-jasonX; jasonX+=dx*Math.min(1,dt*12);
      if (jasonAnim>0) jasonAnim-=dt; else jasonState=Math.abs(dx)>12?"action":"idle";
      for (let i=0;i<patients.length;i++) {
        const p=patients[i]; if(!p) continue;
        if (p.healedTimer>0) { p.healedTimer-=dt; if(p.healedTimer<=0) patients[i]=null; continue; }
        p.timer-=dt;
        if (p.timer<=0) { irLosses++; audio.play("alarm"); particles.shake(12,.25); particles.floatText("OUT FOR SEASON (IR)!",beds[i].x,beds[i].y-60,"#ff2a85",20); patients[i]=null; }
      }
      onScore(score, `IR CART LOSSES: ${irLosses}/${MAX_IR} • TOOL: ${selectedTool.toUpperCase()}`);
      if (irLosses>=MAX_IR) { audio.play("fail"); onGameOver({ score, title:"ENTIRE ROSTER CARTED TO IR!", subtitle:"Jason ran out of athletic tape and had to start a third-string kicker.", rivalId:"jason" }); }
    },
    render() {
      drawNeonBackdrop(ctx, W, H, time*.4, "#38bdf8");
      ctx.fillStyle="#160c30"; ctx.fillRect(190,18,520,34); ctx.strokeStyle="#ef4444"; ctx.lineWidth=2; ctx.strokeRect(190,18,520,34);
      ctx.fillStyle="#fff"; ctx.font="900 15px sans-serif"; ctx.textAlign="center"; ctx.fillText("➕ JASON'S SIDELINE TRAUMA TENT — PICK TOOL (1/2/3) & TAP PATIENT ➕",W/2,40);
      beds.forEach((b,i)=>{
        ctx.save(); ctx.fillStyle="#1e1640"; ctx.strokeStyle="#00f0ff"; ctx.lineWidth=3;
        ctx.beginPath(); ctx.roundRect(b.x-95,b.y+38,190,42,10); ctx.fill(); ctx.stroke();
        const p=patients[i];
        if (p) {
          const pct=Math.max(0,p.timer/p.maxTimer);
          sprites.draw(ctx, p.managerId, p.healedTimer>0?"win":"hit", b.x, b.y-12, 132, { bob:p.healedTimer>0?-8:Math.sin(time*24+i)*3 });
          if (p.healedTimer<=0) {
            sprites.drawBubble(ctx, `${p.need.icon} ${p.need.label}!`, b.x, b.y-82, p.need.color, "#080514");
            ctx.fillStyle="#090418"; ctx.fillRect(b.x-75,b.y+52,150,14); ctx.fillStyle=pct>.35?"#39ff14":"#ff2a85"; ctx.fillRect(b.x-73,b.y+54,146*pct,10);
          }
        } else { ctx.fillStyle="rgba(255,255,255,0.28)"; ctx.font="700 13px sans-serif"; ctx.textAlign="center"; ctx.fillText("EMPTY COT",b.x,b.y+64); }
        ctx.restore();
      });
      sprites.draw(ctx, "jason", jasonState, jasonX, 368, 138, { flipX:targetX<jasonX-10, bob:Math.sin(time*12)*4 });
      for (const tb of toolBtns) {
        const active=selectedTool===tb.need.id; ctx.save();
        ctx.fillStyle=active?tb.need.color:"#181033"; ctx.strokeStyle=active?"#fff":tb.need.color; ctx.lineWidth=active?4:2;
        ctx.beginPath(); ctx.roundRect(tb.x-tb.w/2,tb.y-tb.h/2,tb.w,tb.h,12); ctx.fill(); ctx.stroke();
        ctx.fillStyle=active?"#080514":"#fff"; ctx.font="900 16px sans-serif"; ctx.textAlign="center"; ctx.textBaseline="middle";
        ctx.fillText(`${tb.need.icon} ${tb.need.label}`, tb.x, tb.y); ctx.restore();
      }
    },
    destroy() {}
  };
}
