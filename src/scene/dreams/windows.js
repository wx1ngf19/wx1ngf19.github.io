import { makeCanvas } from '../canvas.js';
import { smooth } from '../../world/time.js?v=reverie-27';
import { echoInterval, strikeTime } from '../../world/anomalies.js?v=reverie-4';
import { drawCape } from '../camp.js?v=reverie-31';

function light(ctx, x, y, radius, amount, rgb) {
  const fill = ctx.createRadialGradient(x,y,0,x,y,radius);
  fill.addColorStop(0,`rgba(${rgb},${amount})`);
  fill.addColorStop(.27,`rgba(${rgb},${amount*.36})`);
  fill.addColorStop(1,`rgba(${rgb},0)`);
  ctx.fillStyle = fill;
  ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
}

function bolt(ctx, x, y, length, intensity) {
  if (intensity < .006) return;
  ctx.save();
  ctx.globalAlpha *= intensity;
  ctx.translate(x,y);
  ctx.strokeStyle = '#d1f9ff';
  ctx.lineWidth = Math.max(.53,length*.009);
  ctx.beginPath();
  for (let i = 0; i <= 32; i++) {
    const f = i/32;
    const u = (.032*Math.sin(i*65)+.021*Math.cos(i*17)+.057*Math.sin(i*.27)) * f;
    ctx.lineTo((u+.31*f)*length,-f*length);
  }
  ctx.stroke();
  light(ctx,0,0,length*.91,.88,'156,214,252');
  ctx.restore();
}

// A reflected house persists on the empty water after the real shores
// disappear. The horizontal strips break up at increasing depth.
function reflect(ctx, land, x, y, width, seconds, opacity, ghost = false) {
  ctx.save();
  ctx.translate(x,y);
  ctx.globalCompositeOperation = ghost ? 'source-over' : 'lighter';
  for (let i=0; i<34; i++) {
    const f = i/34;
    const wobble = Math.sin(13*i+seconds*1.6)+.66*Math.sin(3*i-seconds*.81);
    const dx = width * (.004+.013*f)*wobble;
    ctx.globalAlpha = opacity * (1-f*f) * (.83+.09*wobble);
    ctx.drawImage(land,0,485-i*13,1120,13,dx-width*.5,f*width*.281,width,width*.0085);
  }
  ctx.restore();
}

export function createRecursion() {
  let cape;
  return function draw(ctx, width, height, world, motion) {
    const event = world.anomaly?.kind === 'recursion' ? world.anomaly : null;
    const wake = world.memory.wake;
    const trace = wake?.kind === 'recursion' ? wake.fade*(1-(world.dream?.strength ?? 0)) : 0;
    if (!event && !trace) { cape = null; return; }
    if (!event && world.night < .002) return;
    if (!cape) {
      cape = makeCanvas();
      cape.width = 1120;
      cape.height = 500;
      drawCape(cape.getContext('2d'));
    }
    const seconds = world.seconds * Math.max(.21,motion);
    if (event?.fold) {
      const { t, fold, ratio, pose: [x,y,radius] } = event;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0,0,width,height*.795);
      ctx.clip();
      ctx.translate(width*.5+x*height,(1-y)*height);
      const count = Math.min(10,Math.ceil(Math.log(8/(radius*height))/Math.log(ratio)));
      for (let i = count; i>=0; i--) {
        const alive = 1-smooth(51,55,t-2.8*(9-i));
        const enter = smooth(3+1.5*i,10+1.5*i,t);
        if (!enter || !alive) continue;
        const r = radius*height*ratio**i;
        const clock = t+(i+1)*echoInterval;
        const wide = smooth(.39,1,width/height);
        const tilt = (i%2 ? .76 : -.42-.37*wide) + .11*Math.sin(clock*.104)*motion;
        const flicker = .85+.15*Math.sin(clock*5*motion);
        const alpha = fold*enter*alive;
        const flash = Math.exp(-Math.abs(clock-strikeTime)*3.4)*motion;
        for (let k=0; k<2; k++) {
          ctx.save();
          ctx.rotate(tilt+k*Math.PI);
          const span = r*(k ? .58 : .86);
          const base = r-1;
          ctx.globalAlpha = alpha;
          light(ctx,0,base-span*.083,span*.44,.31+.3*flash,'255,179,93');
          reflect(ctx,cape,0,base,span,clock*motion,alpha*.64);
          ctx.save();
          ctx.beginPath();
          ctx.arc(0,0,r,0,Math.PI*2);
          ctx.clip();
          ctx.drawImage(cape,-span*.5,base-span*.447,span,span*.447);
          ctx.restore();
          light(ctx,.218*span,base-.066*span,Math.max(2,span*.079),flicker,'255,132,41');
          light(ctx,0,base-.092*span,Math.max(1.8,span*.054),.89,'255,207,111');
          bolt(ctx,-.33*span,base-.26*span,span*.28,flash);
          ctx.restore();
        }
      }
      ctx.restore();
      bolt(ctx,width*.68,height*.79,height*.56,event.flash*motion);
    }
    const ghost = Math.max(event?.echo ?? 0, trace*world.night*.84);
    if (ghost>.002) {
      const size = Math.min(.73*width,.91*height);
      const x = width*.59, y = height*.822;
      reflect(ctx,cape,x,y,size,seconds,ghost,true);
      light(ctx,x,y+.056*size,.046*size,ghost*.58,'255,199,119');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let j=0;j<12;j++) {
        const sparkle = Math.sin(seconds*2+j*11);
        ctx.fillStyle = `rgba(255,182,86,${ghost*(.33+.17*sparkle)*(1-j/12)})`;
        ctx.fillRect(x+size*(.006*sparkle-.012),y+size*(.049+.003*j),size*.022,1);
      }
      ctx.restore();
    }
  };
}
