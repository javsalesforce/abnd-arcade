import { drawNeonBackdrop } from "../engine/core.js";

const GOOD_NEWS = ["SLEEPER RB1!", "WAIVER STEAL!", "QB1 CLEARED!", "TARGET MONSTER!", "TD BREAKOUT!"];
const BAD_NEWS = ["FAKE SCHEFTER!", "BUST HYPE!", "CLICKBAIT!", "0-PT TRAP!", "TROLL RUMOR!"];

export function createMattLaptop({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W = canvas.width, H = canvas.height;
  let score = 0, combo = 0, battery = 100, time = 0, spawnCd = 0.5;
  let mattState = "idle", mattAnim = 0;
  const alerts = []; // { x, y, vy, good, text, w, h }

  function spawn() {
    const good = Math.random() < 0.62;
    const text = good
      ? GOOD_NEWS[Math.floor(Math.random() * GOOD_NEWS.length)]
      : BAD_NEWS[Math.floor(Math.random() * BAD_NEWS.length)];
    alerts.push({
      x: 130 + Math.random() * (W - 260),
      y: -30,
      vy: 120 + Math.min(220, time * 4.5) + Math.random() * 55,
      good,
      text,
      w: 190,
      h: 46
    });
  }

  return {
    update(dt) {
      time += dt;
      spawnCd -= dt;
      if (spawnCd <= 0) {
        spawn();
        spawnCd = Math.max(0.42, 1.05 - time * 0.014);
      }

      if (mattAnim > 0) {
        mattAnim -= dt;
        if (mattAnim <= 0) mattState = "idle";
      }

      for (const c of input.consumeClicks()) {
        for (let i = alerts.length - 1; i >= 0; i--) {
          const a = alerts[i];
          if (Math.abs(c.x - a.x) < a.w / 2 + 12 && Math.abs(c.y - a.y) < a.h / 2 + 12) {
            if (a.good) {
              combo++;
              const pts = 100 + Math.min(combo * 20, 200);
              score += pts;
              battery = Math.min(100, battery + 3);
              mattState = combo >= 4 ? "win" : "action";
              mattAnim = 0.35;
              audio.play("score");
              particles.burst(a.x, a.y, "#39ff14", 14);
              particles.floatText(`+${pts} ANALYTICS!`, a.x, a.y - 20, "#39ff14", 20);
            } else {
              combo = 0;
              battery -= 20;
              mattState = "hit";
              mattAnim = 0.45;
              audio.play("hit");
              particles.burst(a.x, a.y, "#ff2a85", 16);
              particles.floatText("FAKE NEWS! -20% BAT", a.x, a.y - 20, "#ff2a85", 20);
              particles.shake(10, 0.22);
            }
            alerts.splice(i, 1);
            break;
          }
        }
      }

      for (let i = alerts.length - 1; i >= 0; i--) {
        const a = alerts[i];
        a.y += a.vy * dt;
        if (a.y > H - 90) {
          if (a.good) {
            combo = 0;
            battery -= 12;
            mattState = "hit";
            mattAnim = 0.35;
            audio.play("alarm");
            particles.floatText("MISSED SLEEPER! -12%", a.x, H - 115, "#facc15", 18);
            particles.shake(7, 0.15);
          }
          alerts.splice(i, 1);
        }
      }

      onScore(score, `BATTERY: ${Math.max(0, Math.round(battery))}% • COMBO x${combo}`);
      if (battery <= 0) {
        audio.play("fail");
        onGameOver({
          score,
          title: "MATT'S LAPTOP DIED!",
          subtitle: "Too many fake Schefter tweets fried the spreadsheet.",
          rivalId: "matt"
        });
      }
    },

    render() {
      drawNeonBackdrop(ctx, W, H, time * 0.7, "#3b82f6");

      // Battery Bar
      ctx.fillStyle = "#160c30"; ctx.fillRect(240, 18, 420, 22);
      ctx.fillStyle = battery > 35 ? "#00f0ff" : "#ff2a85";
      ctx.fillRect(243, 21, Math.max(0, (battery / 100) * 414), 16);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(240, 18, 420, 22);
      ctx.fillStyle = "#fff"; ctx.font = "900 12px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("LAPTOP BATTERY — TAP GREEN SLEEPERS, IGNORE RED BUSTS", W / 2, 33);

      // Falling Alerts
      for (const a of alerts) {
        ctx.save();
        ctx.fillStyle = a.good ? "#0b2e1d" : "#3b0a1a";
        ctx.strokeStyle = a.good ? "#39ff14" : "#ff2a85";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(a.x - a.w / 2, a.y - a.h / 2, a.w, a.h, 10);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "900 14px 'Trebuchet MS', sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText((a.good ? "✅ " : "🚨 ") + a.text, a.x, a.y);
        ctx.restore();
      }

      // Matt at bottom center
      sprites.draw(ctx, "matt", mattState, W / 2, H - 78, 142, {
        bob: Math.sin(time * 10) * 4,
        flash: mattState === "hit"
      });
    },
    destroy() {}
  };
}
