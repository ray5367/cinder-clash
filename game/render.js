// Cinder Clash — all canvas drawing: the volcanic isle, Pyra the ember fox
// and Brine the tide heron in every pose, the projectiles and sparks, the
// health and meter bars, the round banners and the title, pause and
// match-end screens. No assets are loaded: every shape is drawn here.

import { VIEW_W, VIEW_H, GROUND_Y, COLORS, ROUND_INTRO_FRAMES } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// ---- scenery -------------------------------------------------------------

function drawSky(ctx, match) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.45, COLORS.skyMid);
  g.addColorStop(0.72, COLORS.skyLow);
  g.addColorStop(1, '#1a0b16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Low sun, half-sunk behind the volcano's shoulder.
  const sunX = 985;
  const sunY = 205;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.85)');
  glow.addColorStop(0.4, 'rgba(255, 140, 60, 0.35)');
  glow.addColorStop(1, 'rgba(255, 140, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = COLORS.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
  ctx.fill();

  // Volcano silhouette with a glowing rim and a lava drip.
  ctx.fillStyle = COLORS.volcano;
  ctx.beginPath();
  ctx.moveTo(150, 560);
  ctx.lineTo(300, 260);
  ctx.lineTo(330, 260);
  ctx.lineTo(360, 300);
  ctx.lineTo(470, 300);
  ctx.lineTo(620, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.lava;
  ctx.beginPath();
  ctx.moveTo(300, 260);
  ctx.lineTo(330, 260);
  ctx.lineTo(360, 300);
  ctx.lineTo(470, 300);
  ctx.lineTo(445, 300);
  ctx.lineTo(430, 340);
  ctx.lineTo(415, 300);
  ctx.lineTo(395, 300);
  ctx.lineTo(380, 360);
  ctx.lineTo(368, 300);
  ctx.lineTo(330, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.volcanoRim;
  ctx.beginPath();
  ctx.moveTo(300, 260);
  ctx.lineTo(330, 260);
  ctx.lineTo(360, 300);
  ctx.lineTo(470, 300);
  ctx.lineTo(478, 300);
  ctx.lineTo(340, 252);
  ctx.closePath();
  ctx.fill();

  // Drifting clouds, warm in the dusk light.
  for (const c of match.clouds) {
    ctx.fillStyle = 'rgba(232, 160, 106, 0.5)';
    ellipse(ctx, c.x, c.y, 70 * c.s, 14 * c.s);
    ellipse(ctx, c.x + 42 * c.s, c.y + 6, 46 * c.s, 11 * c.s);
    ellipse(ctx, c.x - 44 * c.s, c.y + 7, 40 * c.s, 10 * c.s);
  }

  // Floating rocks, bobbing slowly.
  for (const r of match.rocks) {
    ctx.fillStyle = COLORS.rock;
    ctx.beginPath();
    ctx.moveTo(r.x - r.r, r.y);
    ctx.lineTo(r.x - r.r * 0.4, r.y - r.r * 0.7);
    ctx.lineTo(r.x + r.r * 0.6, r.y - r.r * 0.5);
    ctx.lineTo(r.x + r.r, r.y + r.r * 0.3);
    ctx.lineTo(r.x + r.r * 0.2, r.y + r.r * 0.8);
    ctx.lineTo(r.x - r.r * 0.6, r.y + r.r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.rockTop;
    ctx.beginPath();
    ctx.moveTo(r.x - r.r, r.y);
    ctx.lineTo(r.x - r.r * 0.4, r.y - r.r * 0.7);
    ctx.lineTo(r.x + r.r * 0.6, r.y - r.r * 0.5);
    ctx.lineTo(r.x + r.r * 0.2, r.y - r.r * 0.1);
    ctx.lineTo(r.x - r.r * 0.5, r.y - r.r * 0.1);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPlatform(ctx, match) {
  // The lava sea below the isle, with a bright band under the platform.
  const lava = ctx.createLinearGradient(0, 660, 0, VIEW_H);
  lava.addColorStop(0, COLORS.lavaBright);
  lava.addColorStop(0.25, COLORS.lava);
  lava.addColorStop(1, COLORS.lavaDeep);
  ctx.fillStyle = lava;
  ctx.fillRect(0, 664, VIEW_W, VIEW_H - 664);
  ctx.fillStyle = 'rgba(255, 194, 62, 0.5)';
  for (let i = 0; i < 9; i++) {
    const x = ((i * 173 + match.frame * 3) % (VIEW_W + 80)) - 40;
    ellipse(ctx, x, 684 + (i % 3) * 12, 26 + (i % 4) * 8, 5);
  }

  // Stone platform, slightly wider than the walls, with a lit top edge.
  ctx.fillStyle = COLORS.platformEdge;
  rr(ctx, 36, GROUND_Y, VIEW_W - 72, 56, 14);
  ctx.fill();
  ctx.fillStyle = COLORS.platform;
  rr(ctx, 40, GROUND_Y, VIEW_W - 80, 48, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.platformTop;
  ctx.fillRect(40, GROUND_Y, VIEW_W - 80, 10);
  ctx.fillStyle = 'rgba(255, 150, 60, 0.25)';
  ctx.fillRect(40, GROUND_Y + 10, VIEW_W - 80, 4);
  // Cracks in the stone.
  ctx.strokeStyle = 'rgba(20, 10, 18, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(300, GROUND_Y + 12);
  ctx.lineTo(320, GROUND_Y + 30);
  ctx.lineTo(310, GROUND_Y + 44);
  ctx.moveTo(880, GROUND_Y + 12);
  ctx.lineTo(860, GROUND_Y + 28);
  ctx.lineTo(875, GROUND_Y + 44);
  ctx.stroke();

  drawTorch(ctx, 92, match.frame);
  drawTorch(ctx, VIEW_W - 92, match.frame);

  // Rising embers over the lava.
  for (const e of match.embers) {
    ctx.fillStyle = `rgba(255, ${140 + Math.floor(e.s * 30)}, 40, ${0.35 + e.s * 0.16})`;
    ellipse(ctx, e.x, e.y, e.s, e.s);
  }
}

function drawTorch(ctx, x, frame) {
  const flick = Math.sin(frame * 0.3 + x) * 2 + Math.sin(frame * 0.53) * 1.5;
  ctx.fillStyle = '#241a2b';
  ctx.fillRect(x - 4, GROUND_Y - 46, 8, 46);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(x - 7, GROUND_Y - 52, 14, 8);
  const flame = ctx.createRadialGradient(x, GROUND_Y - 66 + flick, 2, x, GROUND_Y - 66 + flick, 26);
  flame.addColorStop(0, 'rgba(255, 230, 120, 0.95)');
  flame.addColorStop(0.5, 'rgba(255, 140, 40, 0.7)');
  flame.addColorStop(1, 'rgba(255, 90, 20, 0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.arc(x, GROUND_Y - 66 + flick, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffdf6e';
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y - 84 + flick);
  ctx.quadraticCurveTo(x + 8, GROUND_Y - 66, x, GROUND_Y - 54);
  ctx.quadraticCurveTo(x - 8, GROUND_Y - 66, x, GROUND_Y - 84 + flick);
  ctx.fill();
}

// ---- fighters ------------------------------------------------------------

// Every pose is drawn in local space: +x is forward, feet at (0, 0).
// `t` is frames in the current state; `phase` is the walk cycle.
function drawPyra(ctx, f) {
  const def = f.def;
  const t = f.stateT;
  const bob = f.state === 'idle' ? Math.sin(f.stateT * 0.08) * 2 : 0;
  const crouch = f.state === 'block' ? 8 : 0;
  const lean = f.state === 'hit' ? -0.22 : f.state === 'walk' ? 0.08 : 0;
  ctx.save();
  ctx.translate(0, -bob + crouch * 0.4);
  ctx.rotate(lean);
  if (f.flash > 0) ctx.filter = 'brightness(2.4)';

  const tailSway = Math.sin(f.stateT * 0.11) * 5;
  // Tail: big, bushy, cream-tipped, with an ember glow at the tip.
  ctx.fillStyle = def.colorDark;
  ctx.beginPath();
  ctx.moveTo(-14, -58);
  ctx.quadraticCurveTo(-52, -66 + tailSway, -58, -34 + tailSway);
  ctx.quadraticCurveTo(-46, -18, -22, -26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = def.cream;
  ctx.beginPath();
  ctx.moveTo(-46, -52 + tailSway * 0.6);
  ctx.quadraticCurveTo(-58, -40 + tailSway, -52, -28 + tailSway);
  ctx.quadraticCurveTo(-40, -26, -34, -38);
  ctx.closePath();
  ctx.fill();
  const ember = ctx.createRadialGradient(-52, -44 + tailSway, 1, -52, -44 + tailSway, 16);
  ember.addColorStop(0, 'rgba(255, 190, 80, 0.9)');
  ember.addColorStop(1, 'rgba(255, 120, 30, 0)');
  ctx.fillStyle = ember;
  ctx.beginPath();
  ctx.arc(-52, -44 + tailSway, 16, 0, Math.PI * 2);
  ctx.fill();

  // Legs.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 9 : 0;
  ctx.fillStyle = def.colorDark;
  if (f.state === 'ko') {
    limb(ctx, -8, -26, -26, -2, 7, def.colorDark);
    limb(ctx, 8, -26, 24, -2, 7, def.colorDark);
  } else if (f.airborne) {
    limb(ctx, -8, -28, -18, -6, 7, def.colorDark);
    limb(ctx, 8, -28, 16, -8, 7, def.colorDark);
  } else {
    limb(ctx, -8, -30, -12 + step, 0, 7, def.colorDark);
    limb(ctx, 8, -30, 12 - step, 0, 7, def.colorDark);
  }

  // Body: a low, long fox torso.
  ctx.fillStyle = def.color;
  ctx.beginPath();
  ctx.ellipse(0, -52, 24, 30, -0.12, 0, Math.PI * 2);
  ctx.fill();
  // Cream chest.
  ctx.fillStyle = def.cream;
  ctx.beginPath();
  ctx.ellipse(12, -48, 12, 18, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Head with pointed ears and a snout.
  const headX = 16;
  const headY = f.state === 'block' ? -82 : -88;
  ctx.fillStyle = def.color;
  ctx.beginPath();
  ctx.moveTo(headX - 12, headY - 4);
  ctx.lineTo(headX - 8, headY - 26);
  ctx.lineTo(headX + 2, headY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(headX + 4, headY - 8);
  ctx.lineTo(headX + 10, headY - 28);
  ctx.lineTo(headX + 16, headY - 8);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, headX + 2, headY + 2, 17, 15);
  ctx.fillStyle = def.cream;
  ctx.beginPath();
  ctx.moveTo(headX + 12, headY - 2);
  ctx.lineTo(headX + 32, headY + 4);
  ctx.lineTo(headX + 12, headY + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c0f08';
  ellipse(ctx, headX + 31, headY + 3, 3.4, 3);
  ctx.fillStyle = '#1c0f08';
  ellipse(ctx, headX + 8, headY - 2, 2.6, 3.4);
  // Closed eyes when knocked out.
  if (f.state === 'ko') {
    ctx.strokeStyle = '#1c0f08';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(headX + 3, headY - 4);
    ctx.lineTo(headX + 12, headY + 1);
    ctx.moveTo(headX + 12, headY - 4);
    ctx.lineTo(headX + 3, headY + 1);
    ctx.stroke();
  }

  drawFoxArms(ctx, f, def, headY);
  ctx.restore();
}

function drawFoxArms(ctx, f, def, headY) {
  const shoulderX = 10;
  const shoulderY = -62;
  const punch = f.state === 'jab' || f.state === 'kick';
  const windup = punch ? Math.max(0, f.stateT) : 0;
  if (f.state === 'ko') {
    limb(ctx, shoulderX, shoulderY, shoulderX + 6, -92, 6, def.colorDark);
    return;
  }
  if (f.state === 'win') {
    const wave = Math.sin(f.stateT * 0.15) * 6;
    limb(ctx, shoulderX, shoulderY, shoulderX + 14, -98 + wave, 6, def.colorDark);
    limb(ctx, -6, -58, -18, -40, 6, def.colorDark);
    return;
  }
  if (f.state === 'special') {
    const data = def.special;
    const charge = Math.min(1, f.stateT / data.windup);
    const reach = 18 + charge * 16;
    limb(ctx, shoulderX, shoulderY, shoulderX + reach, -78, 6, def.colorDark);
    limb(ctx, -6, -58, -2, -38, 6, def.colorDark);
    // The fireball gathers at the paw while the windup runs.
    const glow = ctx.createRadialGradient(shoulderX + reach + 8, -78, 1, shoulderX + reach + 8, -78, 8 + charge * 14);
    glow.addColorStop(0, 'rgba(255, 240, 160, 0.95)');
    glow.addColorStop(0.5, 'rgba(255, 140, 40, 0.8)');
    glow.addColorStop(1, 'rgba(255, 90, 20, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(shoulderX + reach + 8, -78, 8 + charge * 14, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (f.state === 'block') {
    limb(ctx, shoulderX, shoulderY, shoulderX + 20, -70, 7, def.colorDark);
    limb(ctx, -6, -58, shoulderX + 16, -58, 7, def.colorDark);
    return;
  }
  if (f.state === 'jab') {
    const data = def.jab;
    const ext = f.stateT <= data.windup ? 4 + (f.stateT / data.windup) * 6
      : f.stateT <= data.windup + data.active ? 10 + data.reach * 0.82
      : 10 + data.reach * 0.4;
    limb(ctx, shoulderX, shoulderY, shoulderX + ext, -64, 6, def.colorDark);
    limb(ctx, -6, -58, -2, -38, 6, def.colorDark);
    return;
  }
  if (f.state === 'kick') {
    const data = def.kick;
    const ext = f.stateT <= data.windup ? 8
      : f.stateT <= data.windup + data.active ? data.reach * 0.9
      : data.reach * 0.45;
    // The kicking leg drives forward; the arms swing back for balance.
    limb(ctx, 4, -30, 4 + ext, -52, 8, def.colorDark);
    limb(ctx, shoulderX, shoulderY, shoulderX - 12, -52, 6, def.colorDark);
    limb(ctx, -6, -58, -14, -36, 6, def.colorDark);
    return;
  }
  if (f.state === 'dive') {
    limb(ctx, 4, -30, 26, -6, 8, def.colorDark);
    limb(ctx, shoulderX, shoulderY, shoulderX - 10, -48, 6, def.colorDark);
    return;
  }
  if (f.state === 'hit') {
    limb(ctx, shoulderX, shoulderY, shoulderX + 4, -88, 6, def.colorDark);
    limb(ctx, -6, -58, -16, -42, 6, def.colorDark);
    return;
  }
  // Idle / walk / jump: arms hang loose, swinging a little.
  const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 6 : Math.sin(f.stateT * 0.05) * 2;
  limb(ctx, shoulderX, shoulderY, shoulderX + 8 + swing, -38, 6, def.colorDark);
  limb(ctx, -6, -58, -12 - swing, -36, 6, def.colorDark);
}

function drawBrine(ctx, f) {
  const def = f.def;
  const t = f.stateT;
  const bob = f.state === 'idle' ? Math.sin(f.stateT * 0.07) * 1.6 : 0;
  const crouch = f.state === 'block' ? 10 : 0;
  const lean = f.state === 'hit' ? -0.2 : f.state === 'walk' ? 0.06 : 0;
  ctx.save();
  ctx.translate(0, -bob + crouch * 0.4);
  ctx.rotate(lean);
  if (f.flash > 0) ctx.filter = 'brightness(2.4)';

  // Long legs, two segments, dark teal.
  const step = f.state === 'walk' ? Math.sin(f.walkPhase) * 10 : 0;
  if (f.state === 'ko') {
    limb(ctx, -6, -40, -28, -4, 5, def.colorDark);
    limb(ctx, 6, -40, 26, -4, 5, def.colorDark);
  } else if (f.airborne) {
    limb(ctx, -6, -44, -16, -14, 5, def.colorDark);
    limb(ctx, 6, -44, 14, -16, 5, def.colorDark);
  } else {
    limb(ctx, -6, -46, -10 + step, -22, 5, def.colorDark);
    limb(ctx, -10 + step, -22, -12 + step, 0, 5, def.colorDark);
    limb(ctx, 6, -46, 10 - step, -22, 5, def.colorDark);
    limb(ctx, 10 - step, -22, 12 - step, 0, 5, def.colorDark);
  }

  // Body: a tall, upright heron torso with a folded wing.
  ctx.fillStyle = def.color;
  ctx.beginPath();
  ctx.ellipse(0, -72, 21, 30, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = def.colorDark;
  ctx.beginPath();
  ctx.ellipse(-8, -66, 13, 20, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = def.colorLight;
  ctx.beginPath();
  ctx.ellipse(10, -78, 8, 16, 0.1, 0, Math.PI * 2);
  ctx.fill();
  // Tail feathers.
  ctx.fillStyle = def.colorDark;
  ctx.beginPath();
  ctx.moveTo(-18, -84);
  ctx.lineTo(-40, -66);
  ctx.lineTo(-36, -58);
  ctx.lineTo(-16, -68);
  ctx.closePath();
  ctx.fill();

  // The long S-neck and head, with a crest and a long beak.
  const neckSway = Math.sin(f.stateT * 0.09) * 3;
  const headX = 14 + neckSway;
  const headY = f.state === 'block' ? -108 : -118;
  ctx.strokeStyle = def.color;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2, -96);
  ctx.quadraticCurveTo(14, -112, headX - 2, headY + 6);
  ctx.stroke();
  ctx.fillStyle = def.color;
  ellipse(ctx, headX, headY, 13, 11);
  // Crest feathers.
  ctx.fillStyle = def.colorDark;
  ctx.beginPath();
  ctx.moveTo(headX - 8, headY - 8);
  ctx.lineTo(headX - 20, headY - 18);
  ctx.lineTo(headX - 10, headY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(headX - 4, headY - 10);
  ctx.lineTo(headX - 12, headY - 24);
  ctx.lineTo(headX - 2, headY - 8);
  ctx.closePath();
  ctx.fill();
  // Long pointed beak.
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 4);
  ctx.lineTo(headX + 36, headY + 1);
  ctx.lineTo(headX + 8, headY + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c0f08';
  ellipse(ctx, headX + 4, headY - 2, 2.6, 3.4);
  if (f.state === 'ko') {
    ctx.strokeStyle = '#1c0f08';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(headX - 1, headY - 5);
    ctx.lineTo(headX + 8, headY);
    ctx.moveTo(headX + 8, headY - 5);
    ctx.lineTo(headX - 1, headY);
    ctx.stroke();
  }

  drawHeronArms(ctx, f, def, headY);
  ctx.restore();
}

function drawHeronArms(ctx, f, def, headY) {
  const shoulderX = 6;
  const shoulderY = -84;
  if (f.state === 'ko') {
    limb(ctx, shoulderX, shoulderY, shoulderX + 4, -108, 6, def.colorDark);
    return;
  }
  if (f.state === 'win') {
    const wave = Math.sin(f.stateT * 0.15) * 6;
    // The winning heron raises a wing to the sky.
    ctx.fillStyle = def.colorLight;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.quadraticCurveTo(shoulderX + 26, -116 + wave, shoulderX + 12, -128 + wave);
    ctx.quadraticCurveTo(shoulderX + 2, -112, shoulderX, shoulderY);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (f.state === 'special') {
    const data = def.special;
    const charge = Math.min(1, f.stateT / data.windup);
    const reach = 16 + charge * 14;
    limb(ctx, shoulderX, shoulderY, shoulderX + reach, -96, 6, def.colorDark);
    const glow = ctx.createRadialGradient(shoulderX + reach + 8, -96, 1, shoulderX + reach + 8, -96, 8 + charge * 14);
    glow.addColorStop(0, 'rgba(220, 250, 255, 0.95)');
    glow.addColorStop(0.5, 'rgba(60, 190, 230, 0.8)');
    glow.addColorStop(1, 'rgba(40, 140, 220, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(shoulderX + reach + 8, -96, 8 + charge * 14, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (f.state === 'block') {
    // A wing held up as a guard.
    ctx.fillStyle = def.colorLight;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 4, shoulderY);
    ctx.quadraticCurveTo(shoulderX + 22, -104, shoulderX + 26, -78);
    ctx.quadraticCurveTo(shoulderX + 10, -66, shoulderX - 4, shoulderY);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (f.state === 'jab') {
    const data = def.jab;
    const ext = f.stateT <= data.windup ? 4 + (f.stateT / data.windup) * 6
      : f.stateT <= data.windup + data.active ? 10 + data.reach * 0.82
      : 10 + data.reach * 0.4;
    limb(ctx, shoulderX, shoulderY, shoulderX + ext, -88, 6, def.colorDark);
    return;
  }
  if (f.state === 'kick') {
    const data = def.kick;
    const ext = f.stateT <= data.windup ? 8
      : f.stateT <= data.windup + data.active ? data.reach * 0.9
      : data.reach * 0.45;
    limb(ctx, 2, -44, 2 + ext, -62, 7, def.colorDark);
    limb(ctx, shoulderX, shoulderY, shoulderX - 12, -72, 6, def.colorDark);
    return;
  }
  if (f.state === 'dive') {
    limb(ctx, 2, -44, 24, -10, 7, def.colorDark);
    return;
  }
  if (f.state === 'hit') {
    limb(ctx, shoulderX, shoulderY, shoulderX + 4, -106, 6, def.colorDark);
    return;
  }
  // Idle / walk / jump: the wing rests folded, tip swaying.
  const sway = f.state === 'walk' ? Math.sin(f.walkPhase) * 4 : Math.sin(f.stateT * 0.05) * 1.5;
  ctx.fillStyle = def.colorLight;
  ctx.beginPath();
  ctx.moveTo(shoulderX - 6, shoulderY + 4);
  ctx.quadraticCurveTo(shoulderX + 8, -64 + sway, shoulderX - 2, -46);
  ctx.quadraticCurveTo(shoulderX - 14, -58, shoulderX - 6, shoulderY + 4);
  ctx.closePath();
  ctx.fill();
}

// A knocked-out fighter lies flat: draw the body rotated onto the ground.
function drawFighter(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  if (f.state === 'ko') {
    // Pop-up arc then lying flat, facing away from the winner.
    const flat = Math.min(1, f.koT / 26);
    ctx.rotate((f.facing * -1) * (Math.PI / 2) * flat * 0.94);
    ctx.translate(0, -6);
  } else {
    ctx.scale(f.facing, 1);
  }
  if (f.def.id === 'pyra') drawPyra(ctx, f);
  else drawBrine(ctx, f);
  ctx.restore();

  // A soft shadow under the fighter, shrinking as it jumps.
  const airH = Math.max(0, GROUND_Y - f.y);
  const shScale = Math.max(0.4, 1 - airH / 500);
  ctx.fillStyle = 'rgba(10, 4, 12, 0.35)';
  ellipse(ctx, f.x, GROUND_Y + 6, 34 * shScale, 6 * shScale);
}

// ---- projectiles, particles, floats --------------------------------------

function drawProjectiles(ctx, match) {
  for (const p of match.projectiles) {
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius + 16);
    glow.addColorStop(0, p.glow);
    glow.addColorStop(0.4, p.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius + 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ellipse(ctx, p.x, p.y, p.radius * 0.55, p.radius * 0.55);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawParticles(ctx, match) {
  for (const p of match.particles) {
    if (p.ring) {
      ctx.strokeStyle = `rgba(255, 255, 255, ${p.life / p.maxLife})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1.6 - p.life / p.maxLife), 0, Math.PI * 2);
      ctx.stroke();
      continue;
    }
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ellipse(ctx, p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 22px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  for (const t of match.floats) {
    ctx.globalAlpha = Math.min(1, t.life / 18);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(20, 8, 16, 0.85)';
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

// ---- HUD -------------------------------------------------------------------

function bar(ctx, x, y, w, h, ratio, trail, fill, back, flip) {
  ctx.fillStyle = COLORS.hudBack;
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 5);
  ctx.fill();
  ctx.fillStyle = back;
  rr(ctx, x, y, w, h, 3);
  ctx.fill();
  const tw = w * Math.max(0, Math.min(1, trail));
  const fw = w * Math.max(0, Math.min(1, ratio));
  ctx.fillStyle = '#ff2e2e';
  if (flip) ctx.fillRect(x + w - tw, y, tw, h);
  else ctx.fillRect(x, y, tw, h);
  ctx.fillStyle = fill;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  ctx.strokeStyle = COLORS.hudFrame;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 3);
  ctx.stroke();
}

function drawHud(ctx, match, ui) {
  const [a, b] = match.fighters;
  const y = 26;
  ctx.textAlign = 'left';
  ctx.font = 'bold 21px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = COLORS.p1;
  ctx.fillText('PYRA', 62, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.p2;
  ctx.fillText('BRINE', VIEW_W - 62, y);

  // Round pips beside each name.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = a.wins > i ? COLORS.p1 : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(150 + i * 26, y - 7, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.hudFrame;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = b.wins > i ? COLORS.p2 : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(VIEW_W - 150 - i * 26, y - 7, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  bar(ctx, 62, y + 8, 500, 22, a.hp / 100, ui.displayHp[0] / 100, '#ffb347', '#5a1620', false);
  bar(ctx, VIEW_W - 562, y + 8, 500, 22, b.hp / 100, ui.displayHp[1] / 100, '#5ad8c8', '#0d2f33', true);

  // Meter bars under the health bars.
  bar(ctx, 62, y + 36, 500, 10, a.meter / 100, a.meter / 100, '#ff8a2a', '#3a1c10', false);
  bar(ctx, VIEW_W - 562, y + 36, 500, 10, b.meter / 100, b.meter / 100, '#2fc8b8', '#0d2f2a', true);
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(a.meter >= 50 ? 'SPECIAL READY  [H]' : 'METER', 62, y + 60);
  ctx.textAlign = 'right';
  ctx.fillText(b.meter >= 50 ? '[ ; ]  SPECIAL READY' : 'METER', VIEW_W - 62, y + 60);

  // Timer in the middle.
  const seconds = Math.max(0, Math.ceil(match.timer / 60));
  ctx.fillStyle = COLORS.hudBack;
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, y + 18, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = match.suddenDeath ? '#ff2e2e' : COLORS.hudFrame;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = match.suddenDeath ? '#ff5a4a' : COLORS.text;
  ctx.font = 'bold 26px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(match.suddenDeath ? '!' : String(seconds), VIEW_W / 2, y + 27);

  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(`ROUND ${match.round}${match.suddenDeath ? ' — SUDDEN DEATH' : ''}`, VIEW_W / 2, y + 66);
}

function banner(ctx, lines) {
  ctx.textAlign = 'center';
  let y = 300;
  for (const line of lines) {
    ctx.font = `bold ${line.size}px "Arial Black", Arial, sans-serif`;
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(20, 8, 16, 0.9)';
    ctx.strokeText(line.text, VIEW_W / 2, y);
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, VIEW_W / 2, y);
    y += line.size + 14;
  }
}

// ---- screens ---------------------------------------------------------------

function drawTitle(ctx, match) {
  banner(ctx, [
    { text: 'CINDER CLASH', size: 74, color: '#ffdf8a' },
    { text: 'PYRA  vs  BRINE  —  a duel on a floating volcanic isle', size: 22, color: COLORS.text },
  ]);
  ctx.font = 'bold 20px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('—  PRESS ENTER TO FIGHT  —', VIEW_W / 2, 470);
  // Controls, two columns.
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.textAlign = 'left';
  const leftX = 330;
  const rightX = 700;
  const topY = 512;
  ctx.fillStyle = COLORS.p1;
  ctx.fillText('PYRA — the ember fox', leftX, topY);
  ctx.fillStyle = COLORS.text;
  ctx.font = '16px Arial, sans-serif';
  ctx.fillText('Move  A / D      Jump  W      Block  S (hold)', leftX, topY + 28);
  ctx.fillText('Jab  F      Kick  G      Fireball  H  (50 meter)', leftX, topY + 54);
  ctx.fillStyle = COLORS.p2;
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.fillText('BRINE — the tide heron', rightX, topY);
  ctx.fillStyle = COLORS.text;
  ctx.font = '16px Arial, sans-serif';
  ctx.fillText('Move  ◀ / ▶      Jump  ▲      Block  ▼ (hold)', rightX, topY + 28);
  ctx.fillText('Jab  K      Kick  L      Tidal wave  ;  (50 meter)', rightX, topY + 54);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.muted;
  ctx.font = '15px Arial, sans-serif';
  ctx.fillText('Best of 3 rounds · 60 seconds a round · First to 2 round wins takes the match · P pause · M mute', VIEW_W / 2, 620);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(12, 6, 18, 0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  banner(ctx, [{ text: 'PAUSED', size: 64, color: COLORS.text }]);
  ctx.font = '18px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('Press P to resume', VIEW_W / 2, 380);
}

// ---- the frame ---------------------------------------------------------------

// `screen` is 'title' | 'fight' | 'paused' | 'over'. `ui` carries the
// render-side state main.js owns (the delayed health trails).
export function render(ctx, match, screen, ui) {
  ctx.save();
  if (match.shake > 0.4) {
    ctx.translate((Math.random() - 0.5) * match.shake, (Math.random() - 0.5) * match.shake);
  }
  drawSky(ctx, match);
  drawPlatform(ctx, match);

  if (screen === 'title') {
    for (const f of match.fighters) drawFighter(ctx, f);
    drawTitle(ctx, match);
  } else {
    for (const f of match.fighters) drawFighter(ctx, f);
    drawProjectiles(ctx, match);
    drawParticles(ctx, match);
    drawHud(ctx, match, ui);
    if (match.phase === 'intro') {
      const label = match.suddenDeath ? 'SUDDEN DEATH' : `ROUND ${match.round}`;
      banner(ctx, [
        { text: label, size: 58, color: '#ffdf8a' },
        { text: 'FIGHT!', size: 30, color: COLORS.text },
      ]);
    } else if (match.phase === 'roundEnd' && match.phaseT > 4) {
      if (match.roundWinner >= 0) {
        const name = match.fighters[match.roundWinner].def.name;
        banner(ctx, [
          { text: 'K.O.!', size: 72, color: '#ff5a3c' },
          { text: `${name} TAKES ROUND ${match.round}`, size: 28, color: COLORS.text },
        ]);
      } else {
        banner(ctx, [
          { text: 'DRAW', size: 64, color: COLORS.text },
          { text: 'NOBODY SCORES THE ROUND', size: 24, color: COLORS.muted },
        ]);
      }
    } else if (match.phase === 'matchEnd' || screen === 'over') {
      const winner = match.fighters[match.winner];
      banner(ctx, [
        { text: `${winner.def.name} WINS THE MATCH!`, size: 56, color: winner.def.colorLight },
        { text: `${winner.def.title} takes the isle — press ENTER for a rematch`, size: 22, color: COLORS.text },
      ]);
    }
    if (screen === 'paused') drawPaused(ctx);
  }
  ctx.restore();
}

// Ease the displayed health toward the real health, so the bar drains
// with a delayed red trail after each hit.
export function makeUi() {
  return { displayHp: [100, 100] };
}

export function updateUi(ui, match) {
  for (let i = 0; i < 2; i++) {
    const hp = match.fighters[i].hp;
    if (ui.displayHp[i] > hp) ui.displayHp[i] = Math.max(hp, ui.displayHp[i] - 0.55);
    else ui.displayHp[i] = hp;
  }
}
