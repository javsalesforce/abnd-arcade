import { drawNeonBackdrop } from "../engine/core.js";

const ACTIONS = [
  { id: "hold", label: "HOLD RB1", icon: "✋", key: "ArrowLeft", color: "#39ff14", prompt: "DON'T DROP YOUR RB1!" },
  { id: "cancel", label: "CANCEL TRADE", icon: "❌", key: "ArrowUp", color: "#ff2a85", prompt: "STOP THAT AWFUL TRADE!" },
  { id: "breathe", label: "DEEP BREATH", icon: "😮‍💨", key: "ArrowDown", color: "#38bdf8", prompt: "STEP AWAY FROM WAIVERS!" },
  { id: "lock", label: "LOCK LINEUP", icon: "🔒", key: "ArrowRight", color: "#ffd43b", prompt: "STOP TINKERING AT 12:59!" }
];

export function createSethPanic({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W = canvas.width, H = canvas.height;
  const btns = [
    { x: 145, y: 465, w: 185, h: 68, act: ACTIONS[0] },
    { x: 348, y: 465, w: 185, h: 68, act: ACTIONS[1] },
    { x: 552, y: 465, w: 185, h: 68, act: ACTIONS[2] },
    { x: 755, y: 465, w: 185, h: 68, act: ACTIONS[3] }
  ];

  let score = 0, cleared = 0, time = 0;
  let current = null, taskTimer = 0, maxTimer = 2.6;
  let transitionTimer = 0;
  let sethState = "idle";
  let prevKeys = new Set();

  function nextTask() {
    let pick;
    do {
      pick = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
    } while (current && pick.id === current.id);
    current = pick;
    maxTimer = Math.max(0.95, 2.55 - cleared * 0.09);
    taskTimer = maxTimer;
    sethState = "idle";
  }

  nextTask();

  return {
    update(dt) {
      time += dt;

      // Edge-trigger keyboard detection (only fires on fresh keydown, never held keys!)
      let chosenId = null;
      for (const a of ACTIONS) {
        if (input.keys.has(a.key) && !prevKeys.has(a.key)) {
          chosenId = a.id;
        }
      }
      prevKeys = new Set(input.keys);

      // Click / Tap on the 4 on-screen buttons
      const clicks = input.consumeClicks();
      if (!chosenId) {
        for (const c of clicks) {
          for (const b of btns) {
            if (Math.abs(c.x - b.x) < b.w / 2 && Math.abs(c.y - b.y) < b.h / 2) {
              chosenId = b.act.id;
              break;
            }
          }
        }
      }

      // Brief celebration pause between rounds so you never accidentally double-trigger
      if (transitionTimer > 0) {
        transitionTimer -= dt;
        if (transitionTimer <= 0) nextTask();
        return;
      }

      taskTimer -= dt;

      if (chosenId) {
        if (chosenId === current.id) {
          cleared++;
          const pts = 150 + Math.round((taskTimer / maxTimer) * 150);
          score += pts;
          sethState = "win";
          transitionTimer = 0.38;
          audio.play("score");
          particles.burst(W / 2, 270, current.color, 20);
          particles.floatText(`CRISIS AVERTED! +${pts}`, W / 2, 195, "#39ff14", 24);
        } else {
          audio.play("fail");
          particles.shake(15, 0.3);
          onGameOver({
            score,
            title: "SETH HIT THE WRONG BUTTON!",
            subtitle: "He panicked and accidentally dropped his best starter to waivers.",
            rivalId: "seth"
          });
          return;
        }
      }

      if (taskTimer <= 0) {
        audio.play("fail");
        particles.shake(14, 0.28);
        onGameOver({
          score,
          title: "SETH FROZE IN PURE PANIC!",
          subtitle: "The clock ran out while he stared at his lineup sweating.",
          rivalId: "seth"
        });
        return;
      }

      onScore(score, `CRISES AVERTED: ${cleared}`);
    },

    render() {
      drawNeonBackdrop(ctx, W, H, time * 0.7, "#a855f7");

      // Panic Alert Card
      ctx.fillStyle = "rgba(18, 10, 38, 0.92)";
      ctx.strokeStyle = transitionTimer > 0 ? "#39ff14" : current.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(170, 28, 560, 126, 16);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = transitionTimer > 0 ? "#39ff14" : "#ff2a85";
      ctx.font = "900 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(transitionTimer > 0 ? "✅ CALM DOWN SETH!" : "🚨 ROSTER PANIC ALERT 🚨", W / 2, 56);

      ctx.fillStyle = "#fff";
      ctx.font = "900 26px 'Trebuchet MS', sans-serif";
      ctx.fillText(current.prompt, W / 2, 92);

      // Timer Bar
      const pct = Math.max(0, taskTimer / maxTimer);
      ctx.fillStyle = "#0a0518"; ctx.fillRect(220, 112, 460, 22);
      ctx.fillStyle = pct > 0.35 ? "#39ff14" : "#ff2a85";
      ctx.fillRect(223, 115, 454 * pct, 16);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(220, 112, 460, 22);

      // Seth Caricature Center Stage
      sprites.draw(ctx, "seth", sethState, W / 2, 290, 178, {
        bob: Math.sin(time * 18) * (transitionTimer > 0 ? 2 : 6)
      });

      // 4 Big Arcade Action Buttons (Desktop + Mobile)
      for (const b of btns) {
        const isTarget = transitionTimer <= 0 && b.act.id === current.id;
        ctx.save();
        ctx.fillStyle = "#160d30";
        ctx.strokeStyle = b.act.color;
        ctx.lineWidth = isTarget ? 4 : 2;
        ctx.beginPath();
        ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 12);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.font = "900 16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${b.act.icon} ${b.act.label}`, b.x, b.y + 2);
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.font = "700 11px sans-serif";
        const keyName = b.act.key.replace("Arrow", "") + " KEY";
        ctx.fillText(`TAP OR ${keyName.toUpperCase()}`, b.x, b.y + 22);
        ctx.restore();
      }
    },
    destroy() {}
  };
}
