import { drawNeonBackdrop } from "../engine/core.js";

export function createNashtyBowl({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W = canvas.width, H = canvas.height;

  let phase = "select"; // 'select' | 'fight' | 'ko'
  let playerId = "matt", cpuId = "kal";
  let score = 0, round = 1, time = 0, koTimer = 0, koWinner = null;

  const pBtn = { x: 685, y: 472, w: 190, h: 64 };
  const bBtn = { x: 215, y: 472, w: 190, h: 64 };

  const player = { hp: 100, state: "idle", anim: 0, punchX: 0, blocking: false, stun: 0, springY: 0 };
  const cpu = { hp: 100, state: "idle", anim: 0, punchX: 0, windup: 0, stun: 0, aiCd: 1.2, springY: 0 };

  let prevPunchKey = false;
  let blockTouch = false;

  function resetRound() {
    phase = "fight";
    player.hp = 100; player.state = "idle"; player.anim = 0; player.punchX = 0; player.stun = 0; player.springY = 0;
    cpu.hp = 100; cpu.state = "idle"; cpu.anim = 0; cpu.punchX = 0; cpu.windup = 0; cpu.stun = 0; cpu.springY = 0;
    cpu.aiCd = Math.max(0.55, 1.35 - round * 0.12);
    audio.play("powerup");
    particles.floatText(`ROUND ${round} — FIGHT!`, W / 2, 160, "#ffd43b", 32);
  }

  function playerPunch() {
    if (player.anim > 0 || player.blocking || player.stun > 0) return;
    player.state = "action";
    player.anim = 0.24;
    player.punchX = 95;
    audio.play("jump");

    const isCounter = cpu.stun > 0 || cpu.windup > 0;
    const dmg = isCounter ? 18 : 11;
    cpu.hp = Math.max(0, cpu.hp - dmg);
    cpu.state = "hit";
    cpu.anim = 0.28;
    cpu.windup = 0;
    score += isCounter ? 150 : 75;

    audio.play("score");
    particles.burst(555, 275, isCounter ? "#39ff14" : "#ffd43b", isCounter ? 20 : 12);
    particles.floatText(isCounter ? `COUNTER SOCK! -${dmg}` : `POW! -${dmg}`, 555, 200, isCounter ? "#39ff14" : "#fff", 22);
    particles.shake(isCounter ? 11 : 6, 0.15);

    if (cpu.hp <= 0) {
      phase = "ko";
      koWinner = "player";
      koTimer = 1.9;
      score += 500 * round;
      player.state = "win";
      audio.play("powerup");
      particles.shake(18, 0.4);
      particles.burst(565, 230, "#ffd43b", 35);
      particles.floatText("BLOCK KNOCKED OFF!! +500", W / 2, 140, "#39ff14", 30);
    }
  }

  function cpuPunch() {
    cpu.state = "action";
    cpu.anim = 0.28;
    cpu.punchX = 95;

    if (player.blocking) {
      cpu.stun = 0.9;
      score += 100;
      audio.play("click");
      particles.burst(345, 275, "#00f0ff", 16);
      particles.floatText("BLOCKED! COUNTER NOW!", 345, 195, "#00f0ff", 22);
      particles.shake(5, 0.1);
    } else {
      const dmg = Math.min(26, 14 + round * 2);
      player.hp = Math.max(0, player.hp - dmg);
      player.state = "hit";
      player.anim = 0.3;
      player.stun = 0.22;
      audio.play("hit");
      particles.burst(335, 275, "#ff2a85", 16);
      particles.floatText(`SOCKED! -${dmg}`, 335, 200, "#ff2a85", 22);
      particles.shake(12, 0.22);

      if (player.hp <= 0) {
        phase = "ko";
        koWinner = "cpu";
        koTimer = 1.7;
        cpu.state = "win";
        audio.play("fail");
        particles.shake(18, 0.4);
        particles.floatText("YOUR BLOCK GOT KNOCKED OFF!", W / 2, 140, "#ff2a85", 28);
      }
    }
  }

  return {
    update(dt) {
      time += dt;

      if (phase === "select") {
        onScore(score, "PICK YOUR NASH BROTHER!");
        for (const c of input.consumeClicks()) {
          if (c.x < W / 2) { playerId = "matt"; cpuId = "kal"; resetRound(); return; }
          else { playerId = "kal"; cpuId = "matt"; resetRound(); return; }
        }
        if (input.keys.has("ArrowLeft") || input.keys.has("KeyA")) { playerId = "matt"; cpuId = "kal"; resetRound(); return; }
        if (input.keys.has("ArrowRight") || input.keys.has("KeyD") || input.keys.has("Space")) { playerId = "kal"; cpuId = "matt"; resetRound(); return; }
        return;
      }

      if (phase === "ko") {
        koTimer -= dt;
        if (koWinner === "player") cpu.springY = Math.min(130, cpu.springY + 420 * dt);
        else player.springY = Math.min(130, player.springY + 420 * dt);

        if (koTimer <= 0) {
          if (koWinner === "player") {
            round++;
            resetRound();
          } else {
            onGameOver({
              score,
              title: `${cpuId.toUpperCase()} WINS THE NASHTY BOWL!`,
              subtitle: `Made it to Round ${round} before getting your block knocked off.`,
              rivalId: cpuId
            });
          }
        }
        return;
      }

      const punchKey = input.keys.has("Space") || input.keys.has("ArrowRight") || input.keys.has("KeyD");
      const blockKey = input.keys.has("ArrowLeft") || input.keys.has("KeyA") || input.keys.has("ShiftLeft");

      blockTouch = input.pointer.down &&
        Math.abs(input.pointer.x - bBtn.x) < bBtn.w / 2 &&
        Math.abs(input.pointer.y - bBtn.y) < bBtn.h / 2;

      player.blocking = blockKey || blockTouch;

      if (punchKey && !prevPunchKey) playerPunch();
      prevPunchKey = punchKey;

      for (const c of input.consumeClicks()) {
        const hitBlock = Math.abs(c.x - bBtn.x) < bBtn.w / 2 && Math.abs(c.y - bBtn.y) < bBtn.h / 2;
        if (!hitBlock) playerPunch();
      }

      if (player.anim > 0) { player.anim -= dt; if (player.anim <= 0) player.state = "idle"; }
      if (player.stun > 0) player.stun -= dt;
      player.punchX = Math.max(0, player.punchX - 420 * dt);

      if (cpu.anim > 0) { cpu.anim -= dt; if (cpu.anim <= 0) cpu.state = "idle"; }
      if (cpu.stun > 0) cpu.stun -= dt;
      cpu.punchX = Math.max(0, cpu.punchX - 420 * dt);

      if (cpu.stun <= 0) {
        if (cpu.windup > 0) {
          cpu.windup -= dt;
          if (cpu.windup <= 0) {
            cpuPunch();
            cpu.aiCd = Math.max(0.45, 1.3 - round * 0.11) + Math.random() * 0.45;
          }
        } else {
          cpu.aiCd -= dt;
          if (cpu.aiCd <= 0) {
            cpu.windup = Math.max(0.32, 0.56 - round * 0.03);
            audio.play("alarm");
          }
        }
      }

      onScore(score, `ROUND ${round} • ${playerId.toUpperCase()} vs ${cpuId.toUpperCase()}`);
    },

    render() {
      drawNeonBackdrop(ctx, W, H, time * 0.35, "#ff2a85");

      if (phase === "select") {
        ctx.fillStyle = "#ffd43b"; ctx.font = "900 34px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
        ctx.fillText("🥊 THE NASHTY BOWL 🥊", W / 2, 72);
        ctx.fillStyle = "#fff"; ctx.font = "800 16px sans-serif";
        ctx.fillText("TAP OR CLICK WHICH BROTHER YOU WANT TO FIGHT AS!", W / 2, 108);

        ctx.fillStyle = "rgba(59, 130, 246, 0.22)"; ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(95, 145, 310, 320, 18); ctx.fill(); ctx.stroke();
        sprites.draw(ctx, "matt", "action", 250, 290, 190, { bob: Math.sin(time * 8) * 6 });
        ctx.fillStyle = "#fff"; ctx.font = "900 22px sans-serif"; ctx.fillText("MATT NASH", 250, 425);
        ctx.fillStyle = "#93c5fd"; ctx.font = "700 13px sans-serif"; ctx.fillText("BLUE CORNER • LAPTOP POWER", 250, 448);

        ctx.fillStyle = "rgba(234, 179, 8, 0.22)"; ctx.strokeStyle = "#eab308"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(495, 145, 310, 320, 18); ctx.fill(); ctx.stroke();
        sprites.draw(ctx, "kal", "action", 650, 290, 190, { bob: Math.sin(time * 8 + 1) * 6 });
        ctx.fillStyle = "#fff"; ctx.font = "900 22px sans-serif"; ctx.fillText("KAL NASH", 650, 425);
        ctx.fillStyle = "#fde047"; ctx.font = "700 13px sans-serif"; ctx.fillText("GOLD CORNER • HORSESHOE LUCK", 650, 448);
        return;
      }

      ctx.fillStyle = "#1c123d";
      ctx.fillRect(70, 355, 760, 72);
      ctx.strokeStyle = "#ffd43b"; ctx.lineWidth = 4;
      ctx.strokeRect(70, 355, 760, 72);

      [210, 265, 320].forEach((ry, i) => {
        ctx.strokeStyle = i === 1 ? "#ffffff" : "#ff2a85";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(70, ry); ctx.lineTo(830, ry); ctx.stroke();
      });

      const drawHP = (x, label, hp, color, alignRight) => {
        ctx.fillStyle = "#0b061a"; ctx.fillRect(x, 22, 330, 24);
        const w = (hp / 100) * 324;
        ctx.fillStyle = hp > 30 ? color : "#ff2a85";
        ctx.fillRect(alignRight ? x + 327 - w : x + 3, 25, w, 18);
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(x, 22, 330, 24);
        ctx.fillStyle = "#fff"; ctx.font = "900 14px sans-serif";
        ctx.textAlign = alignRight ? "right" : "left";
        ctx.fillText(label, alignRight ? x + 330 : x, 64);
      };
      drawHP(60, `${playerId.toUpperCase()} (YOU)`, player.hp, "#3b82f6", false);
      drawHP(510, `${cpuId.toUpperCase()} (CPU)`, cpu.hp, "#eab308", true);

      const drawSpring = (x, baseY, height) => {
        if (height <= 2) return;
        ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 5;
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const sy = baseY - (height * i) / 8;
          const sx = x + (i % 2 === 0 ? -16 : 16);
          if (i === 0) ctx.moveTo(x, baseY); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      };

      const px = 315 + player.punchX * 0.4;
      const cx = 585 - cpu.punchX * 0.4;

      drawSpring(px, 345, player.springY);
      drawSpring(cx, 345, cpu.springY);

      sprites.draw(ctx, playerId, player.state, px, 295 - player.springY, 185, {
        bob: Math.sin(time * 10) * 4,
        flash: player.state === "hit",
        rotation: player.blocking ? -0.14 : (player.springY > 0 ? Math.sin(time * 25) * 0.2 : 0)
      });

      if (player.punchX > 10) {
        ctx.font = "54px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("🥊", px + 75 + player.punchX * 0.5, 290);
      } else if (player.blocking) {
        ctx.strokeStyle = "#00f0ff"; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(px + 55, 290, 56, -Math.PI * 0.4, Math.PI * 0.4); ctx.stroke();
      }

      sprites.draw(ctx, cpuId, cpu.state, cx, 295 - cpu.springY, 185, {
        flipX: true,
        bob: Math.sin(time * 10 + 1.5) * 4,
        flash: cpu.state === "hit" || cpu.windup > 0,
        rotation: cpu.springY > 0 ? Math.sin(time * 25) * 0.2 : 0
      });

      if (cpu.windup > 0) {
        sprites.drawBubble(ctx, "⚠️ BLOCK NOW!", cx, 185, "#ff2a85", "#ffffff");
      } else if (cpu.stun > 0) {
        sprites.drawBubble(ctx, "💫 STUNNED! SOCK HIM!", cx, 185, "#39ff14", "#080514");
      }
      if (cpu.punchX > 10) {
        ctx.save(); ctx.translate(cx - 75 - cpu.punchX * 0.5, 290); ctx.scale(-1, 1);
        ctx.font = "54px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("🥊", 0, 0); ctx.restore();
      }

      const drawBtn = (b, label, sub, color, active) => {
        ctx.save();
        ctx.fillStyle = active ? color : "#160d30";
        ctx.strokeStyle = active ? "#fff" : color;
        ctx.lineWidth = active ? 4 : 3;
        ctx.beginPath(); ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = active ? "#080514" : "#fff";
        ctx.font = "900 20px sans-serif"; ctx.textAlign = "center"; ctx.fillText(label, b.x, b.y - 2);
        ctx.font = "700 11px sans-serif"; ctx.fillText(sub, b.x, b.y + 18);
        ctx.restore();
      };
      drawBtn(bBtn, "🛡️ HOLD BLOCK", "HOLD A / LEFT / TAP", "#00f0ff", player.blocking);
      drawBtn(pBtn, "🥊 SOCK 'EM!", "SPACE / RIGHT / TAP", "#ff2a85", player.punchX > 15);
    },
    destroy() {}
  };
}