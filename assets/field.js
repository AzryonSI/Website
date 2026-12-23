// A twisted ring of projected particles. Build the surface once, rotate it in 3D.
(() => {
  const canvas = document.getElementById('field');
  const context = canvas.getContext('2d');
  if (!context) return;
  const button = document.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { cos, sin, PI } = Math;
  const turn = PI * 2;
  const rows = 112, steps = 320;
  const points = new Float32Array(rows * steps * 5);
  let seed = 7135;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  for (let j = 0, i = 0; j < rows; j++) {
    const v = turn * j / rows;
    const filament = j % 14 === 0;
    for (let k = 0; k < steps; k++) {
      const u = turn * k / steps + .18 * sin(v);
      const twist = u * 1.5 + .29 * sin(2 * u) + .4;
      const a = (.58 + .1 * cos(3*u)) * cos(v);
      const b = .27 * sin(v) + .062 * cos(4*v + 3*u);
      const drift = random() ** 12 * .27;
      const r = .88 + .08 * sin(3*u) + a*cos(twist) - b*sin(twist);
      points[i++] = r*cos(u) + drift*(random()-.5);
      points[i++] = r*sin(u) + drift*(random()-.5);
      points[i++] = a*sin(twist) + b*cos(twist) + .22*sin(2*u) + drift*(random()-.5);
      points[i++] = .32 + .65 * random() + (filament ? .55 : 0);
      points[i++] = .62 + random()*.65 + (filament ? .4 : 0);
    }
  }

  let size = 0, time = 0, last = 0, frame = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let visible = true, paused = reduced.matches;
  const colors = ['#5684be','#86b0ea','#bbd7ff','#eaf4ff'];
  const backdrop = document.createElement('canvas');
  const bg = backdrop.getContext('2d');
  function resize() {
    const next = Math.min(1900, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
    if (!next || size === next) return;
    size = next;
    canvas.width = canvas.height = backdrop.width = backdrop.height = size;
    const glow = bg.createRadialGradient(size*.53,size*.45,0,size*.5,size*.5,size*.49);
    glow.addColorStop(0,'#0b1526');
    glow.addColorStop(.56,'#060e1c');
    glow.addColorStop(1,'#000');
    bg.fillStyle = glow;
    bg.fillRect(0,0,size,size);
    seed = 8612;
    for (let i=0; i<1350; i++) {
      const angle = random()*turn;
      const d = random()*.49, dot = size*(.00038 + random()**4*.0014);
      bg.fillStyle = i%9 ? '#92b5ec' : '#fff';
      bg.globalAlpha = (.5-d) * random() * 1.8;
      bg.fillRect(size*(.5+cos(angle)*d),size*(.5+sin(angle)*d),dot,dot);
    }
    draw();
  }

  function draw() {
    const t = time * .00012;
    x += (targetX - x)*.065;
    y += (targetY - y)*.065;
    const pitch = .79 + .22 * sin(t*.86) + y;
    const yaw = -.37 + .26*cos(t*.91) + x;
    const roll = -.58 + t*.46;
    const cp=cos(pitch), sp=sin(pitch), cy=cos(yaw), sy=sin(yaw), cr=cos(roll), sr=sin(roll);
    context.globalAlpha = 1;
    context.globalCompositeOperation = 'source-over';
    context.drawImage(backdrop,0,0);
    context.globalCompositeOperation = 'lighter';
    const scale = size*.279;
    for (let i=0; i<points.length; i+=5) {
      const px=points[i], py=points[i+1], pz=points[i+2];
      const vx=px*cy + pz*sy, vz=pz*cy - px*sy;
      const vy=py*cp - vz*sp, depth=py*sp + vz*cp;
      const lens=1/(1-depth*.115);
      const ox=size*.5+(vx*cr-vy*sr)*scale*lens;
      const oy=size*.5+(vx*sr+vy*cr)*scale*lens;
      const light = Math.max(.08,.58+depth*.32);
      const r = Math.max(.72,size*.00138*points[i+4]*lens);
      context.fillStyle = colors[depth < -.52 ? 0 : depth < .05 ? 1 : depth < .6 ? 2 : 3];
      context.globalAlpha = Math.min(1,light*points[i+3]);
      context.fillRect(ox,oy,r,r);
    }
  }

  function animate(now) {
    if (now-last > 32) {
      time += last ? Math.min(70,now-last) : 0;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    button.classList.toggle('paused', paused);
    button.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(animate);
  }
  button.hidden = false;
  button.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || paused) return;
    targetX = (event.offsetX/canvas.clientWidth - .5)*.55;
    targetY = (event.offsetY/canvas.clientHeight - .5)*.5;
  });
  canvas.addEventListener('pointerleave', () => { targetX = targetY = 0; });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize();
  sync();
})();
