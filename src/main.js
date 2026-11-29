import { MANAGERS, MANAGER_MAP, randomRoast } from "./data/managers.js";
import { sprites } from "./engine/sprites.js";
import { audio } from "./engine/audio.js";
import { ScoreManager, ParticleSystem, InputManager } from "./engine/core.js";
import { GAMES } from "./games/registry.js";

const cabinetGrid=document.getElementById("cabinetGrid"), gameModal=document.getElementById("gameModal"), rosterModal=document.getElementById("rosterModal"), rosterGrid=document.getElementById("rosterGrid"), canvas=document.getElementById("gameCanvas"), ctx=canvas.getContext("2d"), stageOverlay=document.getElementById("stageOverlay"), overlayCard=document.getElementById("overlayCard"), hudTitle=document.getElementById("hudTitle"), hudStatus=document.getElementById("hudStatus"), hudScore=document.getElementById("hudScore"), hudBest=document.getElementById("hudBest"), controlsHint=document.getElementById("controlsHint");
let activeGame=null, activeMeta=null, input=null, particles=null, rafId=null, lastTime=0;

function renderHub() {
  cabinetGrid.innerHTML="";
  for (const g of GAMES) {
    const card=document.createElement("article"); card.className="cabinet"; card.style.setProperty("--accent",g.accent);
    const idleSrc=sprites.getPath(g.managerId,"idle"), winSrc=sprites.getPath(g.managerId,"win");
    card.innerHTML=`<div class="cabinet-marquee"><div class="cabinet-tag">${g.tag}</div><h2 class="cabinet-title">${g.title}</h2></div><div class="cabinet-screen"><img class="cabinet-sprite" src="${idleSrc}" alt="${g.title}" /></div><div class="cabinet-body"><p class="cabinet-desc">${g.desc}</p><div class="cabinet-meta"><span>HIGH SCORE: ${ScoreManager.getBest(g.id)}</span><span class="play-pill">INSERT COIN ▶</span></div></div>`;
    const imgEl=card.querySelector(".cabinet-sprite");
    card.addEventListener("mouseenter",()=>imgEl.src=winSrc); card.addEventListener("mouseleave",()=>imgEl.src=idleSrc);
    card.addEventListener("click",()=>openCabinet(g));
    cabinetGrid.appendChild(card);
  }
}
function renderRoster() {
  rosterGrid.innerHTML="";
  for (const m of MANAGERS) {
    const card=document.createElement("div"); card.className="manager-card";
    card.innerHTML=`<img src="${sprites.getPath(m.id,"idle")}" alt="${m.name}" /><h3>${m.name}</h3><div class="team">${m.team}</div><p class="bio">${m.bio}</p><div class="pose-strip"><button data-state="idle">IDLE</button><button data-state="action">ACT</button><button data-state="hit">RAGE</button><button data-state="win">WIN</button></div>`;
    const img=card.querySelector("img");
    card.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{ audio.play("click"); img.src=sprites.getPath(m.id,b.dataset.state); }));
    rosterGrid.appendChild(card);
  }
}
function openCabinet(meta) {
  audio.play("click"); activeMeta=meta; hudTitle.textContent=meta.title.toUpperCase(); hudScore.textContent="0"; hudBest.textContent=ScoreManager.getBest(meta.id); hudStatus.textContent="INSERT COIN"; controlsHint.textContent=meta.controls; gameModal.classList.remove("hidden");
  showOverlay(`<img src="${sprites.getPath(meta.managerId,"action")}" alt="${meta.title}" /><h2>${meta.title}</h2><p>${meta.desc}</p><p style="color:var(--cyan);font-size:.85rem;">${meta.controls}</p><button id="btnStartRun" class="neon-btn gold">▶ START GAME</button>`);
  document.getElementById("btnStartRun").addEventListener("click", startRun);
}
function showOverlay(html) { overlayCard.innerHTML=html; stageOverlay.classList.remove("hidden"); }
function stopLoop() { if(rafId) cancelAnimationFrame(rafId); rafId=null; if(activeGame) activeGame.destroy(); activeGame=null; if(input) input.destroy(); input=null; }
function startRun() {
  stopLoop(); audio.play("powerup"); stageOverlay.classList.add("hidden"); input=new InputManager(canvas); particles=new ParticleSystem();
  activeGame=activeMeta.factory({ canvas, ctx, input, sprites, audio, particles,
    onScore:(score,status)=>{ hudScore.textContent=String(score); if(status) hudStatus.textContent=status; },
    onGameOver:({score,title,subtitle,rivalId})=>{
      stopLoop(); const isRecord=ScoreManager.setBest(activeMeta.id,score); hudBest.textContent=ScoreManager.getBest(activeMeta.id); renderHub();
      const { manager } = randomRoast(rivalId); const roaster=MANAGER_MAP[rivalId]||manager; const roastLine=roaster.roasts[Math.floor(Math.random()*roaster.roasts.length)];
      showOverlay(`<img src="${sprites.getPath(roaster.id,"win")}" alt="${roaster.name}" /><h2>${title}</h2><p>${subtitle}</p><div style="font-size:1.3rem;font-weight:900;color:var(--lime);">SCORE: ${score} ${isRecord?"🏆 NEW RECORD!":""}</div><div class="roast-box">"${roastLine}" — <strong>${roaster.name} (${roaster.team})</strong></div><div style="display:flex;gap:.6rem;justify-content:center;"><button id="btnRetry" class="neon-btn gold">↻ PLAY AGAIN</button><button id="btnBackFloor" class="neon-btn pink">◀ ARCADE FLOOR</button></div>`);
      document.getElementById("btnRetry").addEventListener("click",startRun); document.getElementById("btnBackFloor").addEventListener("click",closeCabinet);
    }
  });
  lastTime=performance.now();
  const loop=now=>{ const dt=Math.min(.05,(now-lastTime)/1000); lastTime=now; if(!activeGame) return; activeGame.update(dt); particles.update(dt); ctx.save(); ctx.clearRect(0,0,canvas.width,canvas.height); particles.applyShake(ctx); if(activeGame) activeGame.render(); particles.render(ctx); ctx.restore(); if(activeGame) rafId=requestAnimationFrame(loop); };
  rafId=requestAnimationFrame(loop);
}
function closeCabinet() { stopLoop(); gameModal.classList.add("hidden"); }
document.getElementById("btnExitGame").addEventListener("click",closeCabinet);
document.getElementById("btnRoster").addEventListener("click",()=>{ audio.play("click"); rosterModal.classList.remove("hidden"); });
document.getElementById("btnCloseRoster").addEventListener("click",()=>rosterModal.classList.add("hidden"));
document.getElementById("btnCrt").addEventListener("click",e=>{ document.body.classList.toggle("crt-on"); e.target.textContent=document.body.classList.contains("crt-on")?"CRT: ON":"CRT: OFF"; });
document.getElementById("btnMute").addEventListener("click",e=>{ const m=audio.toggleMute(); e.target.textContent=m?"SFX: OFF":"SFX: ON"; });
await sprites.preloadAll(); renderHub(); renderRoster();
