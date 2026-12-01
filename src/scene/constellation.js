const smooth = (a, b, value) => {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The five bends of the emblem are traced between real, visible stars.
// Nothing is added to the star catalogue or moved out of its celestial path.
const SHAPE = [[-.70, -.18], [-.40, .35], [-.06, -.06], [.25, .37], [.65, -.28]];

export function selectSignature(stars, x, y, size) {
  let paths = [{ points: [], cost: 0 }];
  for (let index = 0; index < SHAPE.length; index += 1) {
    const [sx, sy] = SHAPE[index];
    const px = x + sx * size, py = y + sy * size;
    const nearby = stars.map(star => ({ star, cost: (star.x - px) ** 2 + (star.y - py) ** 2 }))
      .filter(item => item.cost < (size * .72) ** 2).sort((a, b) => a.cost - b.cost).slice(0, 12);
    const next = [];
    for (const path of paths) for (const item of nearby) {
      const previous = path.points[index - 1], star = item.star;
      if (previous && (star.x < previous.x + size * .11
        || (index % 2 ? star.y < previous.y + size * .10 : star.y > previous.y - size * .10))) continue;
      if (path.points.some(point => point.id === star.id)) continue;
      next.push({ points: [...path.points, star], cost: path.cost + item.cost });
    }
    paths = next.sort((a, b) => a.cost - b.cost).slice(0, 24);
    if (!paths.length) return [];
  }
  return paths[0].points.map(star => star.id);
}

export function createConstellation() {
  let anchor = null, began = 0, born = -100, fadeAt = -100;
  let attempted = false, chosen = [];
  return {
    point(x, y, time, enabled = true) {
      if (!enabled) { this.release(time); return; }
      if (!anchor || Math.hypot(x - anchor.x, y - anchor.y) > 20) {
        if (chosen.length) fadeAt = Math.min(fadeAt, time);
        anchor = { x, y };
        began = time;
        attempted = false;
      }
    },
    release(time) {
      anchor = null;
      if (chosen.length) fadeAt = Math.min(fadeAt, time);
    },
    clear() { anchor = null; chosen = []; attempted = false; },
    needsStars() { return Boolean(anchor || chosen.length); },
    draw(ctx, width, height, time, world, motion, visible) {
      const clearNight = (world.night ?? 0) * (1 - smooth(.42, .70, world.coverage ?? 0))
        * (1 - smooth(.15, .38, world.fog ?? 0));
      if (motion < .5 || clearNight < .12) { this.clear(); return; }
      const size = Math.min(105, width * .22, height * .17);
      if (anchor && !attempted && time - began >= 1.5
        && anchor.y > size * .6 && anchor.y + size * .65 < height * .68
        && anchor.x > size * .8 && anchor.x < width - size * .8) {
        chosen = selectSignature(visible.filter(star => star.alpha > .08), anchor.x, anchor.y, size);
        attempted = true;
        born = time;
        fadeAt = Infinity;
      }
      if (!chosen.length) return;
      const age = time - born;
      const envelope = smooth(0, 1.0, age) * (1 - smooth(3.0, 4.8, age))
        * (1 - smooth(0, .8, time - fadeAt)) * clearNight;
      if (age > 4.8 || time - fadeAt > .8) { chosen = []; return; }
      const points = chosen.map(id => visible.find(star => star.id === id));
      if (points.some(star => !star)) return;
      const compact = Math.max(.55, Math.min(1, width / 760));
      ctx.save();
      ctx.lineWidth = .55 * compact;
      for (let index = 1; index < points.length; index += 1) {
        const a = points[index - 1], b = points[index];
        const light = Math.min(a.alpha, b.alpha, .7) * envelope;
        const progress = smooth((index - 1) * .18, (index - 1) * .18 + .55, age);
        ctx.strokeStyle = `rgba(207, 202, 177, ${light * .5 * compact})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(a.x + (b.x - a.x) * progress, a.y + (b.y - a.y) * progress);
        ctx.stroke();
      }
      for (const star of points) {
        ctx.fillStyle = `rgba(226, 217, 188, ${star.alpha * envelope * .3 * compact})`;
        ctx.beginPath(); ctx.arc(star.x, star.y, 1.4 * compact, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    },
  };
}
