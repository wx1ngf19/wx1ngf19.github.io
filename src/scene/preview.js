import { projectSun, SEA_LEVEL } from '../world/time.js?v=reverie-27';

// Back the real, moving foreground with a cheap sky while WebGL links.
// Its horizon, sun and colours are sampled from the same instant.
export function createPreview(surface) {
  const layer = surface.parentElement.querySelector('.scene-fallback');
  if (!layer) return () => {};
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  layer.append(canvas);
  canvas.style.cssText = 'width:100%;height:100%;display:block';
  let last = -Infinity;
  return (w, width, height) => {
    const h = 360, a = width / height, x = Math.round(h * a);
    if (canvas.width === x && Math.abs(w.seconds - last) < .6) return;
    last = w.seconds;
    canvas.width = x;
    canvas.height = h;
    const line = (1 - SEA_LEVEL) * h;
    const d = w.daylight * (1 - .38 * w.coverage), t = w.twilight;
    const color = (r, g, b) => 'rgb(' + [r,g,b].map(Math.round).join(',') + ')';
    const fill = ctx.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, color(3+43*d, 8+95*d, 18+146*d));
    fill.addColorStop(.58, color(10+111*d+70*t, 21+144*d+19*t, 34+157*d+24*t));
    fill.addColorStop(1-SEA_LEVEL, color(29+156*d+166*t, 42+163*d+70*t, 57+155*d+24*t));
    fill.addColorStop(1-SEA_LEVEL+.002, color(14+42*d+49*t, 28+76*d+31*t, 37+83*d+29*t));
    fill.addColorStop(1, color(1+12*d, 6+38*d, 15+46*d));
    ctx.fillStyle = fill;
    ctx.fillRect(0,0,x,h);
    const [u,v] = projectSun(w, a);
    if (v > SEA_LEVEL && w.daylight > .01) {
      const halo = ctx.createRadialGradient(x*u,h*(1-v),0,x*u,h*(1-v),h*.18);
      halo.addColorStop(0, '#fff5d9');
      halo.addColorStop(.05, '#ffe8c6ad');
      halo.addColorStop(.35, '#ffdaba38');
      halo.addColorStop(1, '#ffdfab00');
      ctx.globalAlpha = (1-w.coverage*.9)*d;
      ctx.fillStyle = halo;
      ctx.fillRect(0,0,x,line);
    }
    ctx.globalAlpha = .08;
    ctx.fillStyle = '#9ad9f0';
    for (let i = 0; i < 200; i++) {
      const z = (i/200)**2;
      ctx.fillRect((.5+.5*Math.sin(i*41))*x,line+z*(h-line),5+38*z,.35+.5*z);
    }
  };
}
