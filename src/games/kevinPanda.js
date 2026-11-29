import { drawNeonBackdrop } from "../engine/core.js";

const pandaImg = new Image();
pandaImg.src = "assets/panda.png";
const RIVALS = ["mike", "bryan", "matt", "kal", "danny", "seth", "jason", "tony", "manny"];

export function createKevinPanda({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W = canvas.width, H = canvas.height;
  const GROUND_Y = 448;

  let score = 0, combo = 0, time = 0, spawnCd = 0.8;
  let px = 220, py = GROUND_Y, pvy = 0, facing = 1, kevinAnim = 0;
  let targetX = null;
  let enemies = []; // { id, x, y, vx, vy, stomped, rot }
  let keyLock = false;

  function jump() {
    if (py >= GROUND_Y - 2) {
      pvy = -700;
      audio.play("jump");
      particles.burst(px, GROUND_Y + 12, "#22c55e", 7);
    }
  }

  function spawnRival() {
    const fromRight = Math.random() < 0.72;
    const id = RIVALS[Math.floor(Math.random() * RIVALS.length)];
    const spd = 165 + Math.min(200, time * 4.5) + Math.random() * 55;
    enemies.push({
      id,
      x: fromRight ? W + 65 : -65,
      y: GROUND_Y - 38,
      vx: fromRight ? -spd : spd,
      vy: 0,
      stomped: false,
      rot: 0
    });
  }

  return {
    update(dt) {
      time += dt;
      spawnCd -= dt;
      if (spawnCd <= 0 && enemies.filter(e => !e.stomped).length < 4) {
        spawnRival();
        spawnCd = Math.max(0.75, 1.65 - time * 0.015);
      }

      // Keyboard movement
      let moving = false;
      if (input.keys.has("ArrowLeft")) { px -= 380 * dt; facing = -1; moving = true; targetX = null; }
      if (input.keys.has("ArrowRight")) { px += 380 * dt; facing = 1; moving = true; targetX = null; }

      // Tap / Click controls: tap upper half to jump toward X, lower half to run toward X
      for (const c of input.consumeClicks()) {
        targetX = c.x;
        facing = c.x >= px ? 1 : -1;
        if (c.y < GROUND_Y - 85) jump();
      }
      if (targetX !== null) {
        const dx = targetX - px;
        if (Math.abs(dx) > 12) {
          px += Math.sign(dx) * 380 * dt;
          facing = dx > 0 ? 1 : -1;
          moving = true;
        } else {
          targetX = null;
        }
      }

      const wantJump = input.keys.has("Space") || input.keys.has("ArrowUp");
      if (wantJump && !keyLock) { jump(); keyLock = true; }
      if (!wantJump) keyLock = false;

      px = Math.max(58, Math.min(W - 58, px));
      pvy += 1650 * dt;
      py += pvy * dt;
      if (py >= GROUND_Y) {
        py = GROUND_Y;
        pvy = 0;
        combo = 0;
      }

      if (kevinAnim > 0) kevinAnim -= dt;

      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        if (e.stomped) {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.vy += 1100 * dt;
          e.rot += 10 * dt;
          if (e.y > H + 120) enemies.splice(i, 1);
          continue;
        }

        e.x += e.vx * dt;
        if (e.x < -120 || e.x > W + 120) { enemies.splice(i, 1); continue; }

        const dx = Math.abs(px - e.x);
        const dy = (py - 40) - e.y;
        if (dx < 58 && Math.abs(dy) < 62) {
          // Stomp if falling from above
          if (pvy > 0 && dy < 15) {
            e.stomped = true;
            e.vy = -420;
            e.vx = (e.x >= px ? 1 : -1) * 280;
            pvy = -560;
            combo++;
            const pts = 150 + combo * 50;
            score += pts;
            kevinAnim = 0.4;
            audio.play("score");
            particles.burst(e.x, e.y, "#39ff14", 18);
            particles.floatText(`STOMPED ${e.id.toUpperCase()}! +${pts}`, e.x, e.y - 55, "#39ff14", 21);
            particles.shake(8, 0.14);
          } else {
            audio.play("fail");
            particles.shake(15, 0.3);
            onGameOver({
              score,
              title: `${e.id.toUpperCase()} TOOK DOWN THE ROOKIE!`,
              subtitle: "Jump onto the other managers' heads to bounce them off the field.",
              rivalId: e.id
            });
            return;
          }
        }
      }

      score += Math.round(dt * 15);
      onScore(score, `🐼 STOMP COMBO x${combo} • TAP HIGH TO JUMP`);
    },

    render() {
      drawNeonBackdrop(ctx, W, H, time * 0.8, "#22c55e");

      // Turf Floor
      ctx.fillStyle = "#0b2e1d"; ctx.fillRect(0, GROUND_Y + 24, W, H - GROUND_Y);
      ctx.strokeStyle = "#39ff14"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, GROUND_Y + 24); ctx.lineTo(W, GROUND_Y + 24); ctx.stroke();

      // Draw Rival Manager Caricatures
      for (const e of enemies) {
        sprites.draw(ctx, e.id, e.stomped ? "hit" : "action", e.x, e.y, 122, {
          flipX: e.vx < 0,
          rotation: e.rot,
          bob: e.stomped ? 0 : Math.abs(Math.sin(time * 14 + e.x * 0.02)) * -8,
          flash: e.stomped
        });
      }

      // Draw Kevin Caricature + Raging Panda Sidekick
      const kState = kevinAnim > 0 ? "win" : (py < GROUND_Y ? "action" : "idle");
      const kBob = py >= GROUND_Y ? Math.abs(Math.sin(time * 12)) * -5 : 0;
      sprites.draw(ctx, "kevin", kState, px, py - 38, 134, { flipX: facing < 0, bob: kBob });

      if (pandaImg.complete && pandaImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(px - 44 * facing, py - 88 + Math.sin(time * 14) * 5);
        ctx.scale(facing, 1);
        ctx.drawImage(pandaImg, -30, -30, 60, 60);
        ctx.restore();
      }
    },
    destroy() {}
  };
}
