import { SEA_LEVEL, smooth } from '../../world/time.js?v=reverie-23';
import { shoreGeometry } from '../geometry/shore.js?v=reverie-8';
import { paintWhale } from './whale.js?v=reverie-2';

const TAU = Math.PI * 2;
const hash = i => (Math.sin(i * 217.43 + .91) * 4183.187 % 1 + 1) % 1;

export function projections(dream, motion) {
  const p = dream?.progress ?? 0;
  const passage = (a, b, c, d) => smooth(a, b, p) * (1 - smooth(c, d, p));
  const fold = dream?.kind === 'turn' ? passage(.018, .36, .70, .945) : 0;
  return {
    rift: dream?.kind === 'rift' ? passage(0, .38, .63, 1) : 0,
    fold,
    roll: fold && motion > .5 ? smooth(.25, .80, p) * TAU : 0,
    crossing: dream?.kind === 'departure' ? passage(.22, .40, .66, .82) : 0,
  };
}

function glow(ctx, x, y, r, shade) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, shade);
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

// A village tilts with the tangent at its feet. Roofs and tree tips always
// face the sky in the middle, even on the far side of the spherical sea.
function village(ctx, scale, seed, phase) {
  ctx.save();
  ctx.scale(scale, scale);
  const height = x => Math.max(0, 1 - x * x) * (.068 + .054 * Math.sin(6 * x + seed) +
    .068 * hash(seed + Math.floor(x * 22)) + .042 * Math.cos(x * 4));
  for (let layer = 0; layer < 2; layer++) {
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    for (let i = 0; i <= 64; i++) {
      const x = i / 32 - 1;
      const y = height(x);
      ctx.lineTo(x, -y * (layer ? .71 : 1.57) - .009 * hash(i + seed) - x * x * .113);
    }
    ctx.quadraticCurveTo(.12, .13, -1, -.106);
    ctx.fillStyle = layer ? '#081827' : '#223951';
    ctx.fill();
  }
  for (let i = 0; i < 64; i++) {
    const n = i + seed * 89;
    const x = (hash(n) - .5) * 1.70;
    const y = -height(x) * .65 - .112 * x * x;
    const h = .025 + hash(n + 12) ** 2 * .137;
    ctx.fillStyle = i % 3 ? '#041421' : '#10283a';
    ctx.beginPath();
    ctx.moveTo(x - h * .2, y + .024);
    ctx.lineTo(x, y - h); ctx.lineTo(x + h * .17, y + .024);
    ctx.fill();
  }
  for (let i = 0; i < 22; i++) {
    const n = i + seed * 175;
    const x = (hash(n) - .5) * 1.45;
    const y = -.108 * x * x - .013 - height(x) * hash(n + 53) * .53;
    const w = .016 + hash(n + 88) ** 4 * .045;
    ctx.fillStyle = '#0a1621';
    ctx.fillRect(x - w, y - w, w * 2, w * 1.48);
    ctx.beginPath();
    ctx.moveTo(x - w * 1.3, y - w);
    ctx.lineTo(x, y - w * 2.15);
    ctx.lineTo(x + w * 1.3, y - w);
    ctx.fillStyle = '#172232';
    ctx.fill();
    glow(ctx, x, y, w * 2.6, 'rgba(255,157,55,.68)');
    ctx.fillStyle = i % 3 ? '#ffe4ac' : '#fea964';
    ctx.fillRect(x - w * .46, y - w * .56, w * .74, w * .60);
    for (let j = 0; j < 6; j++) {
      const wave = Math.sin(phase * 2 + j * 9 + n);
      ctx.fillStyle = 'rgba(254,191,109,' + (.25 - j * .036) + ')';
      ctx.fillRect(x - w + j * wave * .005, -.108 * x * x + .026 * j, w * 1.7, .009);
    }
  }
  ctx.restore();
}

function droplet(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);
  const water = ctx.createRadialGradient(-.19, -.27, .09, 0, 0, 1);
  water.addColorStop(0, '#d5f8ff52');
  water.addColorStop(.56, '#163c6d44');
  water.addColorStop(.81, '#0b284fab');
  water.addColorStop(1, '#9ae9feda');
  ctx.fillStyle = water;
  ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
  ctx.fillStyle = '#edfefc';
  ctx.beginPath(); ctx.ellipse(-.38, -.51, .22, .13, -.72, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#aef6f9'; ctx.lineWidth = .12;
  ctx.beginPath(); ctx.arc(.02, .01, .78, .52, 1.37); ctx.stroke();
  ctx.restore();
}

export function drawInside(ctx, width, height, world, motion, scene) {
  const { age, progress: p, seed } = world.dream;
  const { fold, roll } = scene;
  const unit = Math.min(width, height);
  const horizon = height * (1 - SEA_LEVEL);
  const { fire } = shoreGeometry(width, height);
  if (fold > .14) {
    // Same circle as innerSea() in the fragment shader, expressed in pixels.
    const base = Math.min(.356 * height, .418 * width);
    const r = base / fold;
    const cy = horizon - r - (.33 * height - base) * fold;
    ctx.save();
    ctx.translate(width * .5, cy);
    ctx.globalAlpha *= smooth(.14, .53, fold);
    for (let i = 0; i < 15; i++) {
      const a = i * TAU / 15 - roll + .21;
      const x = r * Math.sin(a), y = r * Math.cos(a);
      const size = (.074 + .148 * hash(2 + i * 13)) * base;
      if (x < -width * .5 - size || x > width * .5 + size || cy + y < -size || cy + y > height + size) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-a);
      village(ctx, size, 7 * i + 4, age);
      ctx.restore();
    }
    ctx.restore();
    if (fold > .56) {
      ctx.save();
      ctx.translate(width * .5, cy);
      ctx.globalAlpha *= smooth(.56, .98, fold);
      for (let i = 0; i < 3; i++) {
        const a = 1.34 + i * 1.89 - .68 * roll + age * .014 * motion;
        const size = base * [.91, .46, .29][i];
        ctx.save();
        ctx.rotate(a); ctx.translate(.064 * base, base * (.49 + i * .045));
        ctx.rotate(-.22 * Math.cos(1.3 + age * .13 + i));
        ctx.scale(-size / 960, size / 960);
        paintWhale(ctx, age * .4 + i * 1.94, age + i * 19);
        ctx.restore();
      }
      for (let i = 0; i < 97; i++) {
        const a = hash(i + 148) * TAU - roll * .89;
        const drift = .54 + .46 * Math.cos(age * .16 * motion + i);
        const reach = base * (.16 + .98 * hash(i * 3 + 41) + drift * .11);
        droplet(ctx, Math.sin(a) * reach, Math.cos(a) * reach, unit * (.0018 + .016 * hash(i + 9) ** 6), -a);
      }
      ctx.restore();
    }
  }
  ctx.save();
  if (p < .44 && p > .018) {
    const u = smooth(.018, .44, p);
    ctx.globalAlpha = Math.sin(u * Math.PI) * motion;
    for (let i = 0; i < 104; i++) {
      const f = Math.max(0, u - hash(i) * .21);
      const x = fire.x + f * width * (.23 + .46 * hash(i + 3)) + 16 * f * Math.sin(i + age * .51);
      const y = fire.y - fire.size - f * height * (.28 + .77 * hash(i + 19));
      ctx.fillStyle = i % 2 ? '#ffe7ab' : '#ffaa5a';
      ctx.fillRect(x, y, 1.6, 2.4);
    }
  }
  // One last bead falls back when gravity returns.
  if (p > .807) {
    const x = width * (.56 + seed * .07);
    const y = height * .865;
    const fall = smooth(.807, .96, p);
    if (p < .96) {
      ctx.globalAlpha = smooth(.807, .89, p);
      droplet(ctx, x, y - height * .53 * (1 - fall * fall), unit * .014, 0);
    } else {
      const t = (p - .96) / .04;
      ctx.strokeStyle = '#98ede9';
      for (let i = 0; i < 3; i++) {
        const radius = Math.max(.001, t - i * .084) * unit * .128;
        ctx.globalAlpha = (1 - t) ** 2 * .73;
        ctx.beginPath();
        ctx.ellipse(x, y, radius, .19 * radius, 0, 0, TAU); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function drawLantern(ctx, width, height, world, presence) {
  const opacity = presence * world.night * (1 - world.fog * .67);
  if (opacity < .002) return;
  const x = width * .583;
  const y = height * (1 - SEA_LEVEL);
  const s = Math.min(1.35, Math.max(.66, Math.min(width, height) / 750));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= opacity;
  const intensity = .86 + .14 * Math.sin(world.seconds * 1.34);
  ctx.fillStyle = '#0a1821';
  ctx.beginPath();
  ctx.moveTo(-21, 0); ctx.lineTo(-7, -2); ctx.lineTo(-1, -5); ctx.lineTo(9, -2); ctx.lineTo(18, 0);
  ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, -4, 24 * intensity, '#ff973d7c');
  glow(ctx, 0, -4, 8, '#ffa352c9');
  ctx.fillStyle = '#fff2b8';
  ctx.fillRect(-1.35, -5.1, 2.7, 2.1);
  const alpha = ctx.globalAlpha;
  for (let i = 1; i <= 27; i++) {
    const phase = i * 9.37 + world.seconds * 1.26;
    const size = 1 + (1 + Math.sin(phase)) * (1.5 + .19 * i);
    ctx.globalAlpha = alpha * (.56 + .27 * Math.sin(.61 * phase)) * (1 - i / 28) ** 2;
    ctx.fillStyle = '#ffb658';
    ctx.fillRect(-size / 2 + Math.cos(phase) * (.7 + i * .34), i * (1 + i * .034), size, .91);
  }
  ctx.restore();
}
