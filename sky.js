// The light: thousands of particles that form the portrait, then a helix, then a ring.
// Once they have gathered, the real photo fades in under them (--shown on #disc).
{
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = document.getElementById('sky'), gl = !still && cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
const img = new Image();
if (gl) img.onload = () => {
  const rnd = Math.random, small = innerWidth < 900, N = small ? 9000 : 20000;
  const PW = 330, sheet = Object.assign(document.createElement('canvas'), { width: PW, height: PW }), c = sheet.getContext('2d', { willReadFrequently: true });
  c.drawImage(img, 0, 0, PW, PW);
  const px = c.getImageData(0, 0, PW, PW).data, data = new Float32Array(N * 9);
  for (let i = 0; i < N; i++) {
    let x, y, k;
    // Keep to the figure: inside the circle, and mostly skip the white background
    do { x = rnd() * PW | 0; y = rnd() * PW | 0; k = (y * PW + x) * 4; } while (Math.hypot(x - PW / 2, y - PW / 2) > PW / 2 || (Math.min(px[k], px[k + 1], px[k + 2]) > 215 && rnd() > .06));
    data.set([x / PW, y / PW, px[k] / 255, px[k + 1] / 255, px[k + 2] / 255, rnd(), rnd(), rnd(), rnd()], i * 9);
  }
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); return p;
  };
  const dots = prog(`precision highp float;
    attribute vec2 p;attribute vec3 c;attribute vec4 r;
    uniform float t,form,hx,rg,sy,dpr,shown;uniform vec2 res,m;uniform vec4 box,hb,rb;
    varying vec3 col;varying float al;
    float go(float k,float d){return smoothstep(d*.55,d*.55+.45,k);}
    void main(){
      float depth=.15+r.z*.85;
      vec2 sky=vec2(fract(r.x+sin(t*.05+r.w*6.3)*.02),fract(r.y-sy*depth*.35-t*.006*depth))*res;
      sky-=m*depth*22.;
      float f=go(form,r.w);
      vec2 face=box.xy+p*box.zw+vec2(sin(t*1.3+r.x*40.),cos(t*1.1+r.y*40.))*(1.2+r.z*2.)-m*vec2(9.,5.);
      // A few stay loose and circle the portrait once it is whole
      float halo=step(.86,r.x)*shown;
      float an=r.y*6.283+t*(.12+r.z*.16);
      face=mix(face,box.xy+box.zw*vec2(.5,.5)+vec2(cos(an),sin(an))*box.z*(.56+r.z*.32),halo);
      vec2 pos=mix(sky,face,f);
      float mid=sin(f*3.1416);
      pos+=vec2(cos(r.x*6.3+f*5.),sin(r.y*6.3+f*5.))*mid*150.;
      // Helix: two strands and the rungs between them
      float h=go(hx,r.z),y=r.x,ph=y*13.+t*.7,rung=step(.72,r.y);
      float side=r.w<.5?0.:3.1416,R=min(hb.z*.34,170.);
      float X=cos(ph+side),Z=sin(ph+side);
      if(rung>.5){float q=floor(y*22.)/22.;y=q+.01;ph=q*13.+t*.7;float u=r.w*2.-1.;X=cos(ph)*u;Z=sin(ph)*u;}
      vec2 hel=hb.xy+vec2(hb.z*.5+X*R*(1.+Z*.18)+(r.z-.5)*13.,y*hb.w+(r.w-.5)*9.);
      pos=mix(pos,hel,h);
      float k=go(rg,r.w),a2=r.x*6.283+t*.1*(1.+r.z),rr=min(rb.z,rb.w)*(.44+(r.y-.5)*(r.y-.5)*.9*sign(r.y-.5)+sin(a2*3.+t)*.012);
      pos=mix(pos,rb.xy+rb.zw*.5+vec2(cos(a2)*rr*1.35,sin(a2)*rr),k);
      gl_Position=vec4(pos/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
      vec3 glow=mix(vec3(.62,.4,1.),vec3(1.),step(.6,r.y));
      col=mix(glow,mix(vec3(dot(c,vec3(.3,.6,.1))),c,.55)*vec3(1.1,1.,1.35)+vec3(.2,.13,.36),f*(1.-h)*(1.-k)*(1.-halo));
      float tw=.6+.4*sin(t*2.+r.x*60.);
      float loose=step(.9,r.w)*(.25+r.z*.55)*tw; // only some of them are stars
      al=mix(loose,.85,f);
      al=mix(al,mix(0.,.9*tw,step(.5,halo)),f*shown);
      al=mix(al,rung>.5?.3:.55+Z*.35,h);
      al=mix(al,.5*tw,k);
      gl_PointSize=dpr*mix(1.3+r.z*2.4*step(.9,r.w),mix(2.1,2.6+Z*1.3,h),max(max(f,h),k));
    }`, `precision mediump float;varying vec3 col;varying float al;
    void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,d)*al;vec3 o=min(col,1.)*a;gl_FragColor=vec4(o,max(o.r,max(o.g,o.b)));}`);
  const buf = (d, a) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  buf(data);
  const at = (p, name, size, off, stride) => { const l = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride * 4, off * 4); };
  const locs = new Map(), set = (p, name, ...v) => { const k = name + (p === dots); if (!locs.has(k)) locs.set(k, gl.getUniformLocation(p, name)); gl['uniform' + v.length + 'f'](locs.get(k), ...v); };
  gl.enable(gl.BLEND);
  let W, H, dpr;
  const size = () => { W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.5); cv.width = W * dpr; cv.height = H * dpr; gl.viewport(0, 0, cv.width, cv.height); };
  size(); addEventListener('resize', size);
  document.documentElement.classList.add('gl');
  const S = document.getElementById('disc'), HX = document.getElementById('helix'), RG = document.getElementById('ring');
  const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // 1 while the box is around the middle of the screen, 0 when it is far
  const near = r => ss(H * .95, H * .35, Math.abs(r.top + r.height / 2 - H / 2) - Math.max(0, r.height - H) / 2);
  let hx = 0, rg = 0, out = 0, burst = 0;
  const t0 = performance.now();
  // Tap the portrait and it scatters, then gathers again
  S.parentElement.addEventListener('click', () => { burst = performance.now(); });
  const draw = ms => {
    requestAnimationFrame(draw);
    if (document.hidden) return;
    const t = (ms - t0) / 1000, y = scrollY, r = S.parentElement.getBoundingClientRect(), hr = HX.getBoundingClientRect(), rr = RG.getBoundingClientRect(), m = window.pointer;
    const box = [r.left + r.width * .12, r.top + r.height * .12, r.width * .76, r.height * .76];
    const p = y / H, b = burst ? (ms - burst) / 1000 : 9, back = b < .55 ? 1 - ss(0, .5, b) : ss(1, 2.4, b);
    const form = ss(.1, 2.1, t) * (1 - ss(.45, 1.05, p)) * (b < 9 ? .35 + .65 * back : 1);
    const shown = ss(1.7, 3, t) * (1 - ss(.12, .55, p)) * (b < 9 ? (b < .55 ? 1 - ss(0, .4, b) : ss(1.9, 3, b)) : 1);
    hx += (near(hr) - hx) * .06; rg += (near(rr) - rg) * .06;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    S.style.setProperty('--shown', shown.toFixed(3));
    gl.useProgram(dots);
    at(dots, 'p', 2, 0, 9); at(dots, 'c', 3, 2, 9); at(dots, 'r', 4, 5, 9);
    gl.blendFunc(gl.ONE, gl.ONE);
    set(dots, 't', t); set(dots, 'form', form); set(dots, 'shown', shown); set(dots, 'hx', hx); set(dots, 'rg', rg); set(dots, 'sy', p); set(dots, 'dpr', dpr);
    set(dots, 'res', W, H); set(dots, 'm', m.sx, m.sy); set(dots, 'box', ...box);
    set(dots, 'hb', hr.left, hr.top, hr.width, hr.height); set(dots, 'rb', rr.left, rr.top, rr.width, rr.height);
    gl.drawArrays(gl.POINTS, 0, N);
  };
  requestAnimationFrame(draw);
};
if (gl) img.src = PORTRAIT;
}
