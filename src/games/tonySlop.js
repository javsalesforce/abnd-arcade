import { drawNeonBackdrop } from "../engine/core.js";

const MEDIA_TYPES = [
  { icon: "🎨", type: "CARICATURE", accent: "#ffd43b" },
  { icon: "🎞️", type: "AI TRAILER", accent: "#39ff14" },
  { icon: "🎵", type: "DISS TRACK", accent: "#ff2a85" },
  { icon: "📊", type: "FAKE STATS", accent: "#00f0ff" }
];

export function createTonySlop({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W = canvas.width, H = canvas.height;
  let score = 0, streak = 0, chatMeter = 100, time = 0, spawnTimer = 0.5;
  let tonyState = "idle", tonyAnim = 0;
  const items = []; // { x, y, vy, icon, type, targetType, isReal }

  function spawn() {
    const isGoodMedia = Math.random() < 0.65;
    const itemInfo = MEDIA_TYPES[Math.floor(Math.random() * MEDIA_TYPES.length)];
    items.push({
      x: 150 + Math.random() * (W - 300),
      y: -30,
      vy: 140 + Math.min(220, time * 4.2),
      icon: isGoodMedia ? itemInfo.icon : "🗑️",
      type: isGoodMedia ? itemInfo.type : "AI SLOP",
      accent: isGoodMedia ? itemInfo.accent : "#ff2a85",
      isReal: isGoodMedia
    });
  }

  return {
    update(dt) {
      time += dt;
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawn();
        spawnTimer = Math.max(0.48, 1.25 - time * 0.012);
      }

      if (tonyAnim > 0) {
        tonyAnim -= dt;
        if (tonyAnim <= 0) tonyState = "idle";
      }

      for (const c of input.consumeClicks()) {
        for (let i = items.length - 1; i >= 0; i--) {
          const item = items[i];
          const radius = 56;
          if (Math.hypot(c.x - item.x, c.y - item.y) < radius) {
            if (item.isReal) {
              streak++;
              const pts = 120 + Math.min(streak * 20, 200);
              score += pts;
              chatMeter = Math.min(100, chatMeter + 5);
              tonyState = "win";
              tonyAnim = 0.45;
              audio.play("score");
              particles.burst(item.x, item.y, item.accent, 14);
              particles.floatText(`+${pts} HIGH QUALITY!`, item.x, item.y - 20, "#39ff14", 19);
            } else {
              streak = 0;
              chatMeter -= 20;
              tonyState = "hit";
              tonyAnim = 0.55;
              audio.play("hit");
              particles.shake(11, 0.22);
              particles.burst(item.x, item.y, "#ff2a85", 14);
              particles.floatText("AI SLOP OVERLOAD! -20%", item.x, item.y - 20, "#ff2a85", 18);
            }
            items.splice(i, 1);
            break;
          }
        }
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        item.y += item.vy * dt;
        if (item.y > H - 100) {
          if (item.isReal) {
            streak = 0;
            chatMeter -= 14;
            tonyState = "hit";
            tonyAnim = 0.4;
            audio.play("alarm");
            particles.floatText("LOST AI MEDIA! -14%", item.x, H - 130, "#ffd43b", 16);
            particles.shake(8, 0.16);
          }
          items.splice(i, 1);
        }
      }

      onScore(score, `CHAT ENGAGEMENT: ${Math.max(0, Math.round(chatMeter))}% • STREAK: ${streak}`);

      if (chatMeter <= 0) {
        audio.play("fail");
        onGameOver({
          score,
          title: "LEAGUE UNMUTED THE CHAT!",
          subtitle: "Tony's AI slop factory went bankrupt and everyone left the group.",
          rivalId: "tony"
        });
      }
    },

    render() {
      drawNeonBackdrop(ctx, W, H, time * 0.4, "#10b981");

      // Chat Engagement Meter
      ctx.fillStyle = "#110b26"; ctx.fillRect(240, 18, 420, 22);
      ctx.fillStyle = chatMeter > 35 ? "#00f0ff" : "#ff2a85";
      ctx.fillRect(243, 21, Math.max(0, 414 * (chatMeter / 100)), 16);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(240, 18, 420, 22);
      ctx.fillStyle = "#fff"; ctx.font = "900 12px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("LEAGUE CHAT ENGAGEMENT — GET CRATIVE, SKIP TRASH!", W/2, 33);

      for (const item of items) {
        ctx.save();
        ctx.fillStyle = item.isReal ? "#0d4334" : "#450a0a";
        ctx.strokeStyle = item.accent; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(item.x - 70, item.y - 25, 140, 50, 12); ctx.fill(); ctx.stroke();

        ctx.fillStyle = "#fff"; ctx.font = "900 13px 'Trebuchet MS', sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(`${item.icon} ${item.type}`, item.x, item.y);
        ctx.restore();
      }

      // Tony Caricature at center
      sprites.draw(ctx, "tony", tonyState, W/2, H - 85, 162, {
        bob: Math.sin(time * 12) * 5,
        flash: tonyState === "hit"
      });
    },
    destroy() {}
  };
}
