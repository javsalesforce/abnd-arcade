import { drawNeonBackdrop } from "../engine/core.js";

const BOARDS = [
  "WIN A MATCHUP", "SCORE 100 PTS", "BEAT TONY", "AVOID 0-12",
  "MAKE PLAYOFFS", "START A HEALTHY RB", "SURVIVE WAIVERS"
];

export function createDannyDojo({ canvas, ctx, input, sprites, audio, particles, onScore, onGameOver }) {
  const W = canvas.width, H = canvas.height;
  let score = 0, combo = 0, lives = 3, time = 0;
  let cursor = 0.1, dir = 1;
  let zoneW = 0.24;
  let boardIdx = 0;
  let boardBroken = 0;
  let dannyState = "idle", dannyAnim = 0;
  let keyLock = false;

  function chop() {
    if (boardBroken > 0) return;
    const distFromCenter = Math.abs(cursor - 0.5);
    if (distFromCenter <= zoneW / 2) {
      combo++;
      const perfect = distFromCenter <= zoneW * 0.2;
      const pts = (perfect ? 250 : 150) + combo * 25;
      score += pts;
      boardBroken = 0.45;
      dannyState = perfect ? "win" : "action";
      dannyAnim = 0.45;
      audio.play(perfect ? "powerup" : "score");
      particles.burst(590, 290, "#f59e0b", 22);
      particles.floatText(perfect ? `KIMBO SMASH! +${pts}` : `BOARD SNAPPED! +${pts}`, 590, 210, "#39ff14", 24);
      particles.shake(8, 0.16);
      zoneW = Math.max(0.11, 0.24 - combo * 0.01);
      boardIdx = (boardIdx + 1) % BOARDS.length;
    } else {
      combo = 0;
      lives--;
      dannyState = "hit";
      dannyAnim = 0.55;
      audio.play("hit");
      particles.shake(14, 0.28);
      particles.burst(420, 290, "#ff2a85", 16);
      particles.floatText("OWN HAND BROKEN! -1 ❤️", 450, 195, "#ff2a85", 24);
    }
  }

  return {
    update(dt) {
      time += dt;
      if (boardBroken > 0) boardBroken -= dt;
      if (dannyAnim > 0) {
        dannyAnim -= dt;
        if (dannyAnim <= 0) dannyState = "idle";
      }

      const speed = 1.25 + Math.min(1.8, combo * 0.14);
      cursor += dir * speed * dt;
      if (cursor >= 1) { cursor = 1; dir = -1; }
      if (cursor <= 0) { cursor = 0; dir = 1; }

      const wantChop = input.keys.has("Space") || input.consumeClicks().length > 0;
      if (wantChop && !keyLock) { chop(); keyLock = true; }
      if (!input.keys.has("Space")) keyLock = false;

      onScore(score, `LIVES: ${"❤️".repeat(Math.max(0, lives))} • COMBO x${combo}`);
      if (lives <= 0) {
        audio.play("fail");
        onGameOver({
          score,
          title: "0-12 DOJO DISASTER!",
          subtitle: "The wooden board stayed undefeated against Danny's karate chop.",
          rivalId: "danny"
        });
      }
    },

    render() {
      drawNeonBackdrop(ctx, W, H, time * 0.35, "#ef4444");

      // Dojo Floor Mat
      ctx.fillStyle = "#2b0d14";
      ctx.fillRect(0, 385, W, H - 385);
      ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 385); ctx.lineTo(W, 385); ctx.stroke();

      // Danny (Kimbo Slice) Caricature
      sprites.draw(ctx, "danny", dannyState, 270, 290, 210, {
        bob: dannyState === "action" ? -18 : Math.sin(time * 9) * 4,
        flash: dannyState === "hit"
      });

      // Wooden Board Target
      if (boardBroken <= 0) {
        ctx.save();
        ctx.fillStyle = "#b45309";
        ctx.strokeStyle = "#fef3c7";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(545, 195, 90, 190, 8);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "900 14px sans-serif";
        ctx.textAlign = "center";
        const words = BOARDS[boardIdx].split(" ");
        words.forEach((w, i) => ctx.fillText(w, 590, 265 + i * 22));
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = "#b45309";
        ctx.translate(615, 225); ctx.rotate(0.45); ctx.fillRect(-35, -45, 70, 80);
        ctx.restore();
        ctx.save();
        ctx.fillStyle = "#b45309";
        ctx.translate(625, 345); ctx.rotate(-0.45); ctx.fillRect(-35, -40, 70, 80);
        ctx.restore();
      }

      // Rhythm Chop Bar
      const bx = 170, by = 455, bw = 560, bh = 36;
      ctx.fillStyle = "#160c30"; ctx.fillRect(bx, by, bw, bh);
      const zx = bx + (0.5 - zoneW / 2) * bw, zw = zoneW * bw;
      ctx.fillStyle = "#39ff14"; ctx.fillRect(zx, by + 3, zw, bh - 6);
      ctx.fillStyle = "#ffd43b"; ctx.fillRect(bx + bw / 2 - 6, by + 3, 12, bh - 6);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.strokeRect(bx, by, bw, bh);

      // Moving Marker
      const mx = bx + cursor * bw;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(mx - 5, by - 8, 10, bh + 16);

      ctx.fillStyle = "#fff"; ctx.font = "900 13px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("TAP OR PRESS SPACE INSIDE THE GREEN ZONE TO CHOP!", W / 2, by - 14);
    },
    destroy() {}
  };
}
