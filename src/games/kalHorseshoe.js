import { drawNeonBackdrop } from "../engine/core.js";

const yogaImg = new Image();
yogaImg.src = "assets/yoga_mom.png";

function drawGoldenHorseshoe(ctx, x, y, rot, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.lineCap = "round";
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(0, 0, 18, Math.PI * 0.2, Math.PI * 1.8, false);
  ctx.stroke();
  ctx.strokeStyle = "#ffd43b";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(0, 0, 18, Math.PI * 0.2, Math.PI * 1.8, false);
  ctx.stroke();
  ctx.strokeStyle = "#fff8cc";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 18, Math.PI * 0.35, Math.PI * 1.15, false);
  ctx.stroke();
  ctx.restore();
}

export function createKalHorseshoe({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W = canvas.width, H = canvas.height;
  const GROUND_Y = 445;

  let score = 0, streak = 0, misses = 0, time = 0;
  const MAX_MISSES = 3;
  let stakeX = 680;
  let meter = 0.5, meterDir = 1;
  let shoe = null;
  let kalState = "idle", kalAnim = 0;
  let yogaMom = null; // { x, vx, heartCd }
  let yogaCd = 2.8;
  let keyLock = false;

  function launch() {
    if (shoe) return;
    const power = 520 + meter * 460;
    const angle = -Math.PI * 0.29;
    shoe = { x: 175, y: 345, vx: Math.cos(angle) * power, vy: Math.sin(angle) * power, rot: 0 };
    kalState = "action";
    kalAnim = 0.4;
    audio.play("jump");
  }

  return {
    update(dt) {
      time += dt;
      if (kalAnim > 0) {
        kalAnim -= dt;
        if (kalAnim <= 0) kalState = yogaMom ? "hit" : "idle";
      } else if (yogaMom && !shoe) {
        kalState = "hit";
      } else if (!shoe) {
        kalState = "idle";
      }

      // Yoga Mom strutting distraction
      if (!yogaMom) {
        yogaCd -= dt;
        if (yogaCd <= 0) {
          yogaMom = { x: W + 95, vx: -155 - Math.random() * 65, heartCd: 0 };
          particles.floatText("💕 STAY FOCUSED, KAL! 💕", W / 2, 110, "#ff6ec7", 24);
        }
      } else {
        yogaMom.x += yogaMom.vx * dt;
        yogaMom.heartCd -= dt;
        if (yogaMom.heartCd <= 0) {
          particles.floatText("💕", yogaMom.x + (Math.random() * 40 - 20), GROUND_Y - 125, "#ff6ec7", 20);
          yogaMom.heartCd = 0.42;
        }
        if (yogaMom.x < -120) {
          yogaMom = null;
          yogaCd = 3.5 + Math.random() * 3.0;
        }
      }

      // Power meter oscillation (faster when distracted!)
      if (!shoe) {
        const spd = (1.15 + Math.min(1.2, streak * 0.14)) * (yogaMom ? 1.5 : 1);
        meter += meterDir * spd * dt;
        if (meter >= 1) { meter = 1; meterDir = -1; }
        if (meter <= 0) { meter = 0; meterDir = 1; }
      }

      const wantThrow = input.keys.has("Space") || input.consumeClicks().length > 0;
      if (wantThrow && !keyLock) { launch(); keyLock = true; }
      if (!input.keys.has("Space")) keyLock = false;

      if (shoe) {
        shoe.vy += 980 * dt;
        shoe.x += shoe.vx * dt;
        shoe.y += shoe.vy * dt;
        shoe.rot += 11 * dt;

        if (shoe.y >= GROUND_Y) {
          const dist = Math.abs(shoe.x - stakeX);
          if (dist < 62) {
            streak++;
            const bonus = (dist < 26 ? 250 : 150) + (yogaMom ? 150 : 0);
            score += bonus;
            kalState = "win";
            kalAnim = 0.7;
            audio.play("score");
            particles.burst(stakeX, GROUND_Y - 10, "#ffd43b", 22);
            particles.floatText(
              yogaMom ? `DISTRACTED RINGER! +${bonus}` : (dist < 26 ? `0.1-PT MIRACLE! +${bonus}` : `LUCKY BOUNCE! +${bonus}`),
              stakeX, GROUND_Y - 60, "#39ff14", 21
            );
            stakeX = 520 + Math.random() * 290;
          } else {
            misses++;
            streak = 0;
            kalState = "hit";
            kalAnim = 0.7;
            audio.play("hit");
            particles.shake(10, 0.22);
            particles.floatText("WIDE MISS!", shoe.x, GROUND_Y - 40, "#ff2a85", 22);
          }
          shoe = null;
        }
      }

      onScore(score, `STREAK: ${streak} • MISSES: ${misses}/${MAX_MISSES}`);
      if (misses >= MAX_MISSES) {
        audio.play("fail");
        onGameOver({
          score,
          title: "HORSESHOE LUCK RAN OUT!",
          subtitle: "Kal got distracted by a yoga mom and lost by 0.1 points.",
          rivalId: "kal"
        });
      }
    },

    render() {
      drawNeonBackdrop(ctx, W, H, time * 0.5, "#eab308");

      // Turf
      ctx.fillStyle = "#102e1d"; ctx.fillRect(0, GROUND_Y + 12, W, H - GROUND_Y);
      ctx.strokeStyle = "#ffd43b"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, GROUND_Y + 12); ctx.lineTo(W, GROUND_Y + 12); ctx.stroke();

      // Golden Stake & Target Zone
      ctx.fillStyle = "rgba(255, 212, 59, 0.22)";
      ctx.fillRect(stakeX - 62, GROUND_Y + 4, 124, 14);
      ctx.fillStyle = "#ffd43b";
      ctx.fillRect(stakeX - 5, GROUND_Y - 42, 10, 56);
      ctx.fillStyle = "#fff"; ctx.font = "900 12px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("MNF +0.1 WIN", stakeX, GROUND_Y + 34);

      // Kal Caricature
      sprites.draw(ctx, "kal", kalState, 130, GROUND_Y - 52, 148, { bob: Math.sin(time * 8) * 3 });

      // Strutting Yoga Mom Sprite
      if (yogaMom) {
        const strutBob = Math.abs(Math.sin(time * 12)) * -10;
        const tilt = Math.sin(time * 12) * 0.05;
        ctx.save();
        ctx.translate(yogaMom.x, GROUND_Y - 56 + strutBob);
        ctx.rotate(tilt);
        if (yogaImg.complete && yogaImg.naturalWidth > 0) {
          ctx.drawImage(yogaImg, -84, -84, 168, 168);
        }
        ctx.restore();
      }

      // Flying Golden Horseshoe
      if (shoe) {
        drawGoldenHorseshoe(ctx, shoe.x, shoe.y, shoe.rot, 1.1);
      }

      // Power Meter Bar
      const bx = 260, by = 486, bw = 380, bh = 24;
      ctx.fillStyle = "#160c30"; ctx.fillRect(bx, by, bw, bh);
      const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      grad.addColorStop(0, "#38bdf8"); grad.addColorStop(0.5, "#39ff14"); grad.addColorStop(1, "#ff2a85");
      ctx.fillStyle = grad; ctx.fillRect(bx + 3, by + 3, (bw - 6) * meter, bh - 6);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = "#fff"; ctx.font = "900 12px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("TAP OR PRESS SPACE TO TOSS HORSESHOE", W / 2, by - 8);
    },
    destroy() {}
  };
}
