import { drawNeonBackdrop } from "../engine/core.js";

const RANT_POOL = [
  { id: "mike", text: "TWO RINGS!! CHECK THE BANNER!!" },
  { id: "bryan", text: "14-0 regular season locked, don't @ me" },
  { id: "seth", text: "SHOULD I DROP MY RB1?! HELP!!" },
  { id: "jason", text: "Another starter tore his hamstring..." },
  { id: "matt", text: "According to my 47-tab spreadsheet..." },
  { id: "tony", text: "🤌 Kiss the crown, new AI diss track dropping" },
  { id: "kal", text: "Won by 0.1 pts again! Pure horseshoe!" },
  { id: "danny", text: "0-12 rebuild starts next season boys" },
  { id: "kevin", text: "Rookie on top! The panda is hungry!" }
];

export function createMannyChat({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W = canvas.width, H = canvas.height;
  const CHAT_X = 150, CHAT_W = 600, TOP_Y = 74, BOT_Y = 515;

  let score = 0, streak = 0, missed = 0, time = 0, scrollSpeed = 88;
  const MAX_MISSED = 3;
  const messages = [];
  let spawnDist = 0;

  function makeMsg(yPos, forceRant = false) {
    const isManny = !forceRant && Math.random() < 0.24;
    if (isManny) {
      return { id: "manny", text: "🤷‍♂️", isManny: true, y: yPos, h: 74, tapped: false };
    }
    const r = RANT_POOL[Math.floor(Math.random() * RANT_POOL.length)];
    return { id: r.id, text: r.text, isManny: false, y: yPos, h: 74, tapped: false };
  }

  // Pre-populate chat immediately so it's lively on Frame 1
  for (let i = 0; i < 5; i++) {
    messages.push(makeMsg(140 + i * 86, i < 2));
  }

  return {
    update(dt) {
      time += dt;
      scrollSpeed = Math.min(230, 92 + time * 3.2);
      spawnDist += scrollSpeed * dt;

      if (spawnDist >= 86) {
        spawnDist = 0;
        const lastY = messages.length ? Math.max(...messages.map(m => m.y)) : BOT_Y;
        messages.push(makeMsg(Math.max(BOT_Y + 35, lastY + 86)));
      }

      for (const c of input.consumeClicks()) {
        if (c.x < CHAT_X || c.x > CHAT_X + CHAT_W || c.y < TOP_Y || c.y > BOT_Y) continue;
        for (let i = messages.length - 1; i >= 0; i--) {
          const m = messages[i];
          if (!m.tapped && Math.abs(c.y - m.y) < m.h / 2) {
            m.tapped = true;
            if (m.isManny) {
              streak++;
              const pts = 200 + Math.min(streak * 50, 300);
              score += pts;
              audio.play("score");
              particles.burst(c.x, m.y, "#38bdf8", 18);
              particles.floatText(`SPOTTED MANNY! +${pts} 🤷‍♂️`, W / 2, m.y - 10, "#39ff14", 24);
              messages.splice(i, 1);
            } else {
              streak = 0;
              score = Math.max(0, score - 50);
              audio.play("hit");
              particles.shake(8, 0.15);
              particles.floatText("WRONG MANAGER! -50", c.x, m.y - 10, "#ff2a85", 20);
            }
            break;
          }
        }
      }

      for (let i = messages.length - 1; i >= 0; i--) {
        const m = messages[i];
        m.y -= scrollSpeed * dt;
        if (m.y < TOP_Y - 35) {
          if (m.isManny && !m.tapped) {
            missed++;
            streak = 0;
            audio.play("alarm");
            particles.shake(12, 0.22);
            particles.floatText("MISSED MANNY! HE GHOSTED!", W / 2, TOP_Y + 45, "#ff2a85", 22);
          }
          messages.splice(i, 1);
        }
      }

      onScore(score, `STREAK: ${streak} • MISSED: ${missed}/${MAX_MISSED}`);
      if (missed >= MAX_MISSED) {
        audio.play("fail");
        onGameOver({
          score,
          title: "MANNY VANISHED BACK INTO SILENCE!",
          subtitle: "He sent one 🤷‍♂️ all season and you left it on Read.",
          rivalId: "manny"
        });
      }
    },

    render() {
      drawNeonBackdrop(ctx, W, H, time * 0.4, "#38bdf8");

      // Phone / Group Chat Frame
      ctx.fillStyle = "#0e1226";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(CHAT_X, 18, CHAT_W, 504, 18);
      ctx.fill(); ctx.stroke();

      // Chat Header Bar
      ctx.fillStyle = "#182144";
      ctx.beginPath();
      ctx.roundRect(CHAT_X + 2, 20, CHAT_W - 4, 52, [15, 15, 0, 0]);
      ctx.fill();
      ctx.fillStyle = "#39ff14";
      ctx.beginPath(); ctx.arc(CHAT_X + 28, 46, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "900 17px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("ABND LEAGUE CHAT  •  TAP MANNY'S 🤷‍♂️!", CHAT_X + 44, 52);

      // Clipped Scrolling Messages Area
      ctx.save();
      ctx.beginPath();
      ctx.rect(CHAT_X + 6, TOP_Y, CHAT_W - 12, BOT_Y - TOP_Y);
      ctx.clip();

      for (const m of messages) {
        const bx = CHAT_X + 20;
        const bw = CHAT_W - 40;
        const by = m.y - m.h / 2;

        ctx.fillStyle = m.isManny ? "#0c4a6e" : "#1c2242";
        ctx.strokeStyle = m.isManny ? "#38bdf8" : "rgba(255,255,255,0.14)";
        ctx.lineWidth = m.isManny ? 3 : 1.5;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, m.h - 6, 14);
        ctx.fill(); ctx.stroke();

        // Actual Manager Caricature Avatar
        sprites.draw(ctx, m.id, m.isManny ? "idle" : "action", bx + 42, m.y - 2, 66);

        ctx.fillStyle = m.isManny ? "#38bdf8" : "#ffd43b";
        ctx.font = "900 13px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(m.id.toUpperCase(), bx + 84, by + 23);

        ctx.fillStyle = "#ffffff";
        ctx.font = m.isManny ? "900 22px sans-serif" : "700 15px 'Trebuchet MS', sans-serif";
        ctx.fillText(m.text, bx + 84, by + 49);
      }
      ctx.restore();
    },
    destroy() {}
  };
}
