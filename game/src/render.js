// Canvas drawing: the aurora sky, the falling shards, the lantern-skiff, and the HUD —
// score big at the top, lives as lanterns in the top-right corner, wave top-left, and a
// game-over screen that shows the final score. Everything is drawn in a fixed 1280x720
// logical field; the canvas element stretches to the window.
import { FIELD, FONT, LIVES, PALETTE, SHARD, SKIFF } from './config.js';
import { createRandom } from './random.js';
import { KIND_COMET, KIND_STAR, KIND_STORM, KIND_VOID } from './shards.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const STARFIELD = (() => {
  const rand = createRandom(99);
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({ x: rand() * FIELD.width, y: rand() * 560, r: 0.6 + rand() * 1.6, tw: rand() * Math.PI * 2 });
  }
  return stars;
})();

function drawStar4(ctx, x, y, r, color, core) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = core;
  ctx.fill();
}

function drawLantern(ctx, x, y, r, lit) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 3.2);
  glow.addColorStop(0, lit ? 'rgba(253, 230, 138, 0.85)' : 'rgba(120, 120, 130, 0.25)');
  glow.addColorStop(1, 'rgba(253, 230, 138, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = lit ? PALETTE.lantern : '#3a3f55';
  ctx.fill();
  ctx.strokeStyle = lit ? '#b45309' : '#2a2f45';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function drawSky(time) {
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, PALETTE.sky);
    grad.addColorStop(0.75, PALETTE.skyLow);
    grad.addColorStop(1, '#0a0e22');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Twinkling background stars.
    for (const star of STARFIELD) {
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time * 1.5 + star.tw);
      ctx.fillStyle = '#dbeafe';
      ctx.fillRect(star.x, star.y, star.r, star.r);
    }
    ctx.globalAlpha = 1;

    // Aurora bands: three slow sine ribbons, additive glow.
    ctx.globalCompositeOperation = 'lighter';
    PALETTE.aurora.forEach((color, band) => {
      ctx.beginPath();
      const baseY = 90 + band * 70;
      const amp = 34 + band * 12;
      for (let x = 0; x <= FIELD.width; x += 16) {
        const y = baseY + Math.sin(x * 0.004 + time * 0.35 + band * 2.1) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.13;
      ctx.lineWidth = 64 - band * 12;
      ctx.lineCap = 'round';
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawRidge() {
    ctx.fillStyle = PALETTE.ridge;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.height);
    ctx.lineTo(0, FIELD.ridgeY + 26);
    for (let x = 0; x <= FIELD.width; x += 64) {
      ctx.lineTo(x + 32, FIELD.ridgeY + 8 + ((x / 64) % 2 === 0 ? 6 : -4));
    }
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.closePath();
    ctx.fill();
    // Pine silhouettes along the ridge.
    ctx.fillStyle = PALETTE.ridgeEdge;
    for (let x = 40; x < FIELD.width; x += 110) {
      const h = 34 + ((x * 7) % 26);
      ctx.beginPath();
      ctx.moveTo(x - 16, FIELD.ridgeY + 24);
      ctx.lineTo(x, FIELD.ridgeY + 24 - h);
      ctx.lineTo(x + 16, FIELD.ridgeY + 24);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(45, 225, 194, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.ridgeY + 18);
    ctx.lineTo(FIELD.width, FIELD.ridgeY + 18);
    ctx.stroke();
  }

  function drawEdgeLanes() {
    const lane = FIELD.width * SHARD.edgeLane;
    for (const [x0, label] of [[0, '×2'], [FIELD.width - lane, '×2']]) {
      const grad = ctx.createLinearGradient(x0, 0, x0 + lane, 0);
      grad.addColorStop(0, 'rgba(251, 191, 36, 0.10)');
      grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      if (x0 > 0) {
        const gradR = ctx.createLinearGradient(x0 + lane, 0, x0, 0);
        gradR.addColorStop(0, 'rgba(251, 191, 36, 0.10)');
        gradR.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = gradR;
      } else {
        ctx.fillStyle = grad;
      }
      ctx.fillRect(x0, 90, lane, FIELD.ridgeY - 90);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.75)';
      ctx.font = `700 22px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(label, x0 + lane / 2, FIELD.ridgeY - 14);
    }
  }

  function drawShard(item, time) {
    const pulse = 1 + 0.12 * Math.sin(time * 6 + item.phase);
    ctx.save();
    ctx.shadowBlur = 18;
    if (item.kind === KIND_STAR) {
      ctx.shadowColor = PALETTE.star;
      drawStar4(ctx, item.x, item.y, item.size * 0.62 * pulse, PALETTE.star, PALETTE.starCore);
    } else if (item.kind === KIND_COMET) {
      ctx.shadowColor = PALETTE.comet;
      ctx.strokeStyle = PALETTE.cometTail;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(item.x - item.vx * 0.09, item.y - item.vy * 0.09);
      ctx.lineTo(item.x, item.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      drawStar4(ctx, item.x, item.y, item.size * 0.62 * pulse, PALETTE.comet, '#fffbeb');
    } else if (item.kind === KIND_VOID) {
      ctx.shadowColor = PALETTE.voidRim;
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.size * 0.62 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.voidCore;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = PALETTE.voidRim;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.size * 0.3, item.spin, item.spin + Math.PI * 1.4);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
      ctx.stroke();
    } else if (item.kind === KIND_STORM) {
      ctx.shadowColor = PALETTE.storm;
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.size * 0.55 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(192, 132, 252, 0.85)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.size * 0.8, item.spin, item.spin + Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.5)';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSkiff(state) {
    const skiff = state.skiff;
    const cx = skiff.x + SKIFF.width / 2;
    const blink = state.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
    ctx.save();
    if (blink) ctx.globalAlpha = 0.35;
    // Net arc above the hull.
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, skiff.y - 6, SKIFF.width / 2, Math.PI, Math.PI * 2);
    ctx.stroke();
    // Crescent hull.
    ctx.beginPath();
    ctx.moveTo(skiff.x, skiff.y + 8);
    ctx.quadraticCurveTo(cx, skiff.y + SKIFF.height + 10, skiff.x + SKIFF.width, skiff.y + 8);
    ctx.quadraticCurveTo(cx, skiff.y + SKIFF.height - 8, skiff.x, skiff.y + 8);
    ctx.closePath();
    ctx.fillStyle = PALETTE.skiffHull;
    ctx.fill();
    ctx.strokeStyle = PALETTE.skiff;
    ctx.lineWidth = 3;
    ctx.stroke();
    // Mast + lantern.
    ctx.strokeStyle = PALETTE.skiff;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, skiff.y + 6);
    ctx.lineTo(cx, skiff.y - 22);
    ctx.stroke();
    drawLantern(ctx, cx, skiff.y - 28, 9, true);
    ctx.restore();
  }

  function drawHud(state) {
    const score = state.score;
    // Score, big, top-centre.
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 52px ${FONT}`;
    ctx.fillText(String(score.score), FIELD.width / 2, 62);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 15px ${FONT}`;
    ctx.fillText('S C O R E', FIELD.width / 2, 84);
    // Combo under the score.
    if (score.multiplier > 1) {
      ctx.fillStyle = PALETTE.comet;
      ctx.font = `800 24px ${FONT}`;
      ctx.fillText(`×${score.multiplier} COMBO`, FIELD.width / 2, 116);
    }
    // Wave, top-left, with quota stars.
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText(`WAVE ${score.wave}`, 24, 52);
    for (let i = 0; i < score.quota; i += 1) {
      const x = 30 + i * 15;
      ctx.globalAlpha = i < score.caught ? 1 : 0.25;
      drawStar4(ctx, x, 72, 6, PALETTE.star, PALETTE.starCore);
    }
    ctx.globalAlpha = 1;
    // Lives: lanterns in the top-right corner.
    for (let i = 0; i < LIVES; i += 1) {
      drawLantern(ctx, FIELD.width - 36 - i * 44, 40, 11, i < score.lives);
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 15px ${FONT}`;
    ctx.fillText('LIVES', FIELD.width - 24, 72);
    // Wind, when it blows.
    if (state.wind !== 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(147, 160, 196, 0.9)';
      ctx.font = `700 20px ${FONT}`;
      ctx.fillText(state.wind > 0 ? 'WIND  →' : '←  WIND', FIELD.width / 2, 148);
    }
    // Wave-clear banner.
    if (state.banner > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, state.banner);
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.comet;
      ctx.font = `800 64px ${FONT}`;
      ctx.fillText(`WAVE ${score.wave - 1} CLEAR!`, FIELD.width / 2, 300);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `700 30px ${FONT}`;
      ctx.fillText(`+${100 * (score.wave - 1)} BONUS`, FIELD.width / 2, 344);
      ctx.restore();
    }
    // Floating point popups (clamped inside the field so edge catches stay readable).
    for (const floater of state.floaters) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, floater.ttl);
      ctx.textAlign = 'center';
      ctx.fillStyle = floater.color;
      ctx.font = `800 24px ${FONT}`;
      ctx.fillText(floater.text, Math.min(Math.max(floater.x, 70), FIELD.width - 70), floater.y);
      ctx.restore();
    }
    // Death flash.
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.35, state.flash * 0.5)})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fecaca';
      ctx.font = `800 44px ${FONT}`;
      ctx.fillText(state.deathCause, FIELD.width / 2, 200);
    }
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(5, 8, 20, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = `800 84px ${FONT}`;
    ctx.fillText('AURORA HARVEST', FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 28px ${FONT}`;
    ctx.fillText('Catch the bright shards. Dodge the void.', FIELD.width / 2, 300);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 22px ${FONT}`;
    ctx.fillText('← → or mouse to sail  •  gold comets pay 50  •  edge lanes pay double', FIELD.width / 2, 344);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText('SPACE or CLICK — SAIL OUT', FIELD.width / 2, 420);
    if (best > 0) {
      ctx.fillStyle = PALETTE.comet;
      ctx.font = `700 24px ${FONT}`;
      ctx.fillText(`BEST  ${best}`, FIELD.width / 2, 470);
    }
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(5, 8, 20, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `800 72px ${FONT}`;
    ctx.fillText('GAME OVER', FIELD.width / 2, 220);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 20px ${FONT}`;
    ctx.fillText('F I N A L   S C O R E', FIELD.width / 2, 290);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 96px ${FONT}`;
    ctx.fillText(String(state.score.score), FIELD.width / 2, 390);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `600 26px ${FONT}`;
    ctx.fillText(`Wave reached ${state.score.wave}  •  Best ${Math.max(best, state.score.score)}`, FIELD.width / 2, 440);
    ctx.fillStyle = PALETTE.comet;
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText('SPACE — SAIL AGAIN', FIELD.width / 2, 500);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(5, 8, 20, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 64px ${FONT}`;
    ctx.fillText('PAUSED', FIELD.width / 2, 340);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 24px ${FONT}`;
    ctx.fillText('P or SPACE — keep sailing', FIELD.width / 2, 386);
  }

  return {
    draw(state, screen, best) {
      drawSky(state.time);
      drawEdgeLanes();
      for (const item of state.shards.items) drawShard(item, state.time);
      drawSkiff(state);
      drawRidge();
      drawHud(state);
      if (screen === SCREEN_TITLE) drawTitle(state, best);
      else if (screen === SCREEN_OVER) drawOver(state, best);
      else if (screen === SCREEN_PAUSED) drawPaused();
    },
  };
}
