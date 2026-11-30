/**
 * CharacterLook – makes a single character image look at a target (mouse, touch, element or point).
 *
 *  - Eyes: the iris is a separate sprite that slides inside the real eye opening (clipped by the lids),
 *    gets foreshortened like a real eyeball, and keeps a corneal highlight that moves less than the iris.
 *  - Head: a WebGL mesh warp rotates the head (yaw / pitch / roll) around the neck using an ellipsoid
 *    depth model, so the nose and eyes move more than the hair/ears (true parallax, not a flat slide).
 *  - Behaviour: eyes lead and the head follows with a delay, micro-saccades, blinks, breathing and an
 *    idle "wander" when nobody is moving the pointer.
 *
 * No dependencies. ES module.
 */

const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Critically damped spring (same idea as Unity's SmoothDamp). state = {v, vel} */
function smoothDamp(s, target, smoothTime, dt) {
  const omega = 2 / Math.max(1e-4, smoothTime);
  const x = omega * dt;
  const exp = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = s.v - target;
  const temp = (s.vel + omega * change) * dt;
  s.vel = (s.vel - omega * temp) * exp;
  s.v = target + (change + temp) * exp;
  return s.v;
}
const spring = (v = 0) => ({ v, vel: 0 });

const VS = `
precision highp float;
attribute vec2 aPos;
uniform vec2 uSize;
uniform vec3 uAng;      // yaw, pitch, roll (radians)
uniform vec2 uPivot, uCenter, uRadii, uNose;
uniform vec4 uP;        // depth, noseBump, neckFull, neckZero
uniform vec2 uS;        // asset scale, focal length (px)
varying vec2 vUV;
void main(){
  vec2 p = aPos;
  vec2 q = (p - uCenter) / uRadii;
  float e = max(1.0 - dot(q, q), 0.0);
  float z = uP.x * pow(e, 0.65);
  vec2 dn = (p - uNose) / (24.0 * uS.x);
  z += uP.y * exp(-dot(dn, dn)) * smoothstep(0.0, 0.25, e);
  float nx = (p.x - uCenter.x) / (58.0 * uS.x);
  z = max(z, 46.0 * uS.x * max(1.0 - nx * nx, 0.0) * step(uCenter.y, p.y));
  float w = 1.0 - smoothstep(uP.z, uP.w, p.y);          // 1 on head, 0 on body
  float ya = uAng.x * w, pa = uAng.y * w, ra = uAng.z * w;
  vec3 v = vec3(p - uPivot, z);
  float cy = cos(ya), sy = sin(ya);
  float x1 = v.x * cy + v.z * sy;  float z1 = -v.x * sy + v.z * cy;
  float cp = cos(pa), sp = sin(pa);
  float y2 = v.y * cp + z1 * sp;   float z2 = -v.y * sp + z1 * cp;
  float cr = cos(ra), sr = sin(ra);
  float x3 = x1 * cr - y2 * sr;    float y3 = x1 * sr + y2 * cr;
  float persp = (1.0 - z / uS.y) / (1.0 - z2 / uS.y);   // identity at rest
  vec2 o = uPivot + vec2(x3, y3) * persp;
  vUV = p / uSize;
  vec2 c = o / uSize * 2.0 - 1.0;
  gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUV;
uniform sampler2D uTex;
uniform float uTransparent;
void main(){
  vec4 c = texture2D(uTex, vUV);
  if (uTransparent > 0.5) {
    float mx = max(c.r, max(c.g, c.b));
    float a = smoothstep(0.008, 0.048, mx);
    gl_FragColor = vec4(c.rgb * a, c.a * a);
  } else {
    gl_FragColor = c;
  }
}`;

function loadImage(url) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => res(im);
    im.onerror = () => rej(new Error('CharacterLook: cannot load ' + url));
    im.src = url;
  });
}
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export class CharacterLook {
  static DEFAULTS = {
    assetsUrl: './assets/2x/',
    target: 'pointer',        // 'pointer' | HTMLElement | {x,y} (client px) | null
    headStrength: 1,          // 0 = eyes only, 1 = natural, >1 = exaggerated
    maxHeadYaw: 15,           // degrees
    maxHeadPitch: 9,
    maxHeadRoll: 4,
    maxEyeYaw: 24,
    maxEyePitch: 14,
    reach: null,              // virtual distance (css px) used to turn cursor offset into an angle
    blink: true,
    idle: true,               // wander gently when the pointer is still / outside the page
    idleDelay: 6,           // seconds without pointer movement before idling
    microMotion: true,        // micro-saccades + breathing
    maxPixelRatio: 2,
    respectReducedMotion: true,
    background: 'transparent', // 'transparent' (black bg keyed out) | 'opaque'
  };

  static async create(opts = {}) {
    const o = { ...CharacterLook.DEFAULTS, ...opts };
    if (!o.container) throw new Error('CharacterLook: options.container is required');
    const base = o.assetsUrl.endsWith('/') ? o.assetsUrl : o.assetsUrl + '/';
    const manifest = await (await fetch(base + 'manifest.json')).json();
    const imgs = { base: await loadImage(base + manifest.image) };
    for (const k of Object.keys(manifest.eyes)) {
      const e = manifest.eyes[k];
      imgs[k] = { plate: await loadImage(base + e.plate), mask: await loadImage(base + e.mask),
                  iris: await loadImage(base + e.iris), hl: await loadImage(base + e.highlight) };
    }
    return new CharacterLook(o, manifest, imgs);
  }

  constructor(o, manifest, imgs) {
    this.o = o; this.m = manifest; this.imgs = imgs;
    this.W = manifest.width; this.H = manifest.height; this.S = manifest.scale;
    this.reduced = o.respectReducedMotion && matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // ----- DOM
    this.canvas = document.createElement('canvas');
    Object.assign(this.canvas.style, { width: '100%', height: 'auto', display: 'block', aspectRatio: `${this.W} / ${this.H}` });
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', o.alt || 'Character');
    o.container.appendChild(this.canvas);
    this._initGL();
    this._initEyes();

    // ----- state
    this.gaze = { yaw: spring(), pitch: spring() };      // desired gaze direction (smoothed, rad)
    this.head = { yaw: spring(), pitch: spring(), roll: spring() };
    this.eye = { x: spring(), y: spring() };             // relative-to-head eye angles (smoothed)
    this.targetPoint = null; this.lastMove = -1e9; this.t = 0;
    this.blinkT = -1; this.nextBlink = 1.5 + Math.random() * 2; this.doubleBlink = false;
    this.jitter = { x: 0, y: 0, nx: 0, ny: 0, next: 0 };
    this.wander = { yaw: 0, pitch: 0, next: 0 };
    this.dirty = true; this._lastKey = '';
    this.visible = true; this.running = true;

    this._onMove = (e) => { this._forceCenter = false; this.targetPoint = { x: e.clientX, y: e.clientY }; this.lastMove = this.t; };
    this._onLeave = (e) => { if (!e.relatedTarget) this.lastMove = -1e9; };
    if (o.target === 'pointer') {
      addEventListener('pointermove', this._onMove, { passive: true });
      addEventListener('pointerdown', this._onMove, { passive: true });
      document.addEventListener('mouseout', this._onLeave);
    } else if (o.target && o.target.x !== undefined) this.lookAt(o.target.x, o.target.y);

    this._ro = new ResizeObserver(() => this._resize()); this._ro.observe(o.container); this._resize();
    this._io = new IntersectionObserver((en) => { this.visible = en[0].isIntersecting; }); this._io.observe(this.canvas);
    this._last = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      this._raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - this._last) / 1000); this._last = now;
      if (this.visible && !document.hidden) { this._update(dt); this._render(); }
    };
    this._raf = requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ public API
  /** Look at a client-space point (like clientX/clientY). Pass null to resume idle behaviour. */
  lookAt(x, y) { this._forceCenter = false; if (x == null) { this.lastMove = -1e9; return; } this.targetPoint = { x, y }; this.lastMove = this.t; }
  /** Look at the centre of an element (e.g. a button or a video). */
  lookAtElement(el) { const r = el.getBoundingClientRect(); this.lookAt(r.left + r.width / 2, r.top + r.height / 2); }
  /** Look straight ahead (at the viewer). */
  lookAtCamera() { this.targetPoint = null; this.lastMove = this.t; this._forceCenter = true; }
  blinkNow() { if (this.blinkT < 0) this.blinkT = 0; }
  setOptions(p) { Object.assign(this.o, p); }
  destroy() {
    this.running = false; cancelAnimationFrame(this._raf);
    removeEventListener('pointermove', this._onMove); removeEventListener('pointerdown', this._onMove);
    document.removeEventListener('mouseout', this._onLeave);
    this._ro.disconnect(); this._io.disconnect(); this.canvas.remove();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  // ------------------------------------------------------------------ GL
  _initGL() {
    const { canvas, o } = this;
    const isTransparent = o.background !== 'opaque';
    const gl = canvas.getContext('webgl2', { alpha: isTransparent, antialias: false, premultipliedAlpha: true })
            || canvas.getContext('webgl', { alpha: isTransparent, antialias: false, premultipliedAlpha: true });
    if (!gl) throw new Error('CharacterLook: WebGL not available');
    this.gl = gl; this.isGL2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); this.pr = pr;
    this.u = {}; for (const n of ['uSize','uAng','uPivot','uCenter','uRadii','uNose','uP','uS','uTex','uTransparent']) this.u[n] = gl.getUniformLocation(pr, n);

    // mesh: cells of 6 asset-px (finer than any visible warp feature)
    const cell = 6 * this.S, cols = Math.ceil(this.W / cell), rows = Math.ceil(this.H / cell);
    const pos = new Float32Array((cols + 1) * (rows + 1) * 2); let i = 0;
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) { pos[i++] = Math.min(this.W, c * cell); pos[i++] = Math.min(this.H, r * cell); }
    const idx = new Uint16Array(cols * rows * 6); i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c, b = a + 1, d = a + cols + 1, e = d + 1;
      idx[i++] = a; idx[i++] = b; idx[i++] = d; idx[i++] = b; idx[i++] = e; idx[i++] = d;
    }
    this.nIdx = idx.length;
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'aPos'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

    this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.imgs.base);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    this.useMips = this.isGL2;                                  // NPOT mipmaps need WebGL2
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, this.useMips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    if (this.useMips) gl.generateMipmap(gl.TEXTURE_2D);

    const h = this.m.head;
    gl.uniform2f(this.u.uSize, this.W, this.H);
    gl.uniform2f(this.u.uPivot, h.pivot[0], h.pivot[1]); gl.uniform2f(this.u.uCenter, h.center[0], h.center[1]);
    gl.uniform2f(this.u.uRadii, h.radii[0], h.radii[1]); gl.uniform2f(this.u.uNose, h.nose[0], h.nose[1]);
    gl.uniform4f(this.u.uP, h.depth, h.noseBump, h.neckFull, h.neckZero);
    gl.uniform2f(this.u.uS, this.S, 2600 * this.S);
    gl.uniform1i(this.u.uTex, 0);
    gl.uniform1f(this.u.uTransparent, isTransparent ? 1.0 : 0.0);
    gl.clearColor(0, 0, 0, isTransparent ? 0 : 1);
  }

  _resize() {
    const dpr = Math.min(devicePixelRatio || 1, this.o.maxPixelRatio);
    const w = Math.max(2, Math.round(this.canvas.clientWidth * dpr)), h = Math.round(w * this.H / this.W);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.gl.viewport(0, 0, w, h); this.dirty = true;
  }

  // ------------------------------------------------------------------ eyes
  _initEyes() {
    this.eyes = {};
    for (const [k, e] of Object.entries(this.m.eyes)) {
      const [bx, by, bw, bh] = e.bbox;
      // smooth the per-column opening edges so a blink has no stair-stepping
      const sm = (a) => a.map((_, i) => { let s = 0, n = 0; for (let j = -3; j <= 3; j++) { const v = a[i + j]; if (v !== undefined && v >= 0) { s += v; n++; } } return a[i] < 0 ? -1 : s / n; });
      this.eyes[k] = { e, bx, by, bw, bh, top: sm(e.top), bot: sm(e.bottom),
        comp: mkCanvas(bw, bh), out: mkCanvas(bw, bh), last: '' };
      this.eyes[k].cc = this.eyes[k].comp.getContext('2d'); this.eyes[k].oc = this.eyes[k].out.getContext('2d');
      Object.assign(this.eyes[k].cc, { imageSmoothingEnabled: true, imageSmoothingQuality: 'high' });
      Object.assign(this.eyes[k].oc, { imageSmoothingEnabled: true, imageSmoothingQuality: 'high' });
    }
    const L = this.m.eyes.L?.irisCenter, R = this.m.eyes.R?.irisCenter;
    this.eyeMid = L && R ? [(L[0] + R[0]) / 2, (L[1] + R[1]) / 2] : [this.W / 2, this.H * 0.2];
  }

  /** Re-composite one eye into the shared texture. ox/oy in asset px, blink 0..1 */
  _drawEye(k, ox, oy, sx, sy, blink) {
    const E = this.eyes[k], { e, bx, by, bw, bh } = E, im = this.imgs[k], S = this.S;
    const key = [ox, oy, sx, sy, blink].map((v) => v.toFixed(2)).join();
    if (key === E.last) return false; E.last = key;
    const c = E.cc; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, bw, bh);
    c.drawImage(im.plate, 0, 0);
    // iris: foreshortened toward gaze direction
    const [ix, iy, iw, ih] = e.irisBox, icx = e.irisCenter[0] - bx + ox, icy = e.irisCenter[1] - by + oy;
    const dw = iw * sx, dh = ih * sy;
    c.drawImage(im.iris, icx - (e.irisCenter[0] - ix) * sx, icy - (e.irisCenter[1] - iy) * sy, dw, dh);
    // corneal highlight moves ~55 % of the iris (it is a reflection on a curved surface)
    const [hx, hy, hw, hh] = e.highlightBox;
    c.drawImage(im.hl, hx - bx + ox * 0.55, hy - by + oy * 0.55, hw, hh);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(im.mask, 0, 0);
    // final eye tile = original face crop + moving eyeball
    const o = E.oc; o.clearRect(0, 0, bw, bh);
    o.drawImage(this.imgs.base, bx, by, bw, bh, 0, 0, bw, bh);
    if (blink < 0.01) o.drawImage(E.comp, 0, 0);
    else this._blinkTile(E, blink, S);
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, bx, by, gl.RGBA, gl.UNSIGNED_BYTE, E.out);
    return true;
  }

  _blinkTile(E, b, S) {
    const { bw, top, bot } = E, o = E.oc, base = this.imgs.base;
    const stretchA = 12 * S, stretchB = 7 * S, rim = 6.5 * S;      // lid skin to stretch / rigid lash+rim piece
    for (let i = 0; i < bw; i++) {
      const t = top[i], bt = bot[i]; if (t < 0) continue;
      const s = b * (bt - t) * 0.96, bx = E.bx, by = E.by;
      const y0 = t - stretchA, y1 = t - stretchB;
      // 1) smooth lid skin stretched downward
      const hw = Math.round(2 * S) + 1; o.drawImage(base, bx + i - (hw >> 1), by + y0, hw, y1 - y0, i, y0, 1, y1 - y0 + s + 0.5);   // wider source strip = no vertical banding
      // 2) lash line + rim, moved rigidly with the lid
      o.drawImage(base, bx + i, by + t - rim, 1, rim + 0.6 * S, i, t - rim + s, 1, rim + 0.6 * S);
      // 3) eyeball below the lid
      const ey = t + s + 0.6 * S; if (bt > ey) o.drawImage(E.comp, i, ey, 1, bt - ey + 1, i, ey, 1, bt - ey + 1);
    }
  }

  // ------------------------------------------------------------------ behaviour
  _update(dt) {
    const o = this.o, t = (this.t += dt), rm = this.reduced;
    const rect = this.canvas.getBoundingClientRect(), k = rect.width / this.W;
    const eyeX = rect.left + this.eyeMid[0] * k, eyeY = rect.top + this.eyeMid[1] * k;
    const reach = o.reach ?? Math.max(rect.width * 1.1, 420);
    let tx = 0, ty = 0;                                   // desired gaze angle (rad)
    if (o.target && o.target.getBoundingClientRect) this.lookAtElement(o.target);
    const active = !this._forceCenter && this.targetPoint && (t - this.lastMove) < o.idleDelay;
    if (active || (!o.idle && this.targetPoint && !this._forceCenter)) {
      tx = Math.atan2(this.targetPoint.x - eyeX, reach); ty = Math.atan2(this.targetPoint.y - eyeY, reach * 1.2);
    } else if (o.idle && !rm && !this._forceCenter) {
      if (t > this.wander.next) {                          // calm, slow glances around
        this.wander.yaw = (Math.random() * 2 - 1) * 9 * DEG; this.wander.pitch = (Math.random() * 2 - 1) * 4 * DEG;
        this.wander.next = t + 1.8 + Math.random() * 3.2;
      }
      tx = this.wander.yaw; ty = this.wander.pitch;
    }
    const bigShift = Math.abs(tx - (this._lastTx ?? tx)) > 12 * DEG; this._lastTx = tx;
    // micro-saccades
    if (o.microMotion && !rm) {
      if (t > this.jitter.next) { this.jitter.nx = (Math.random() * 2 - 1) * 0.5 * DEG; this.jitter.ny = (Math.random() * 2 - 1) * 0.35 * DEG; this.jitter.next = t + 0.4 + Math.random() * 1.6; }
      tx += this.jitter.nx; ty += this.jitter.ny;
    }
    const gy = smoothDamp(this.gaze.yaw, clamp(tx, -50 * DEG, 50 * DEG), rm ? 0.2 : 0.05, dt);
    const gp = smoothDamp(this.gaze.pitch, clamp(ty, -35 * DEG, 35 * DEG), rm ? 0.2 : 0.05, dt);

    // head follows with more lag and smaller range; eyes cover the remainder
    const hs = rm ? 0 : o.headStrength;
    const hyT = clamp(gy * 0.55 * hs, -o.maxHeadYaw * DEG, o.maxHeadYaw * DEG);
    const hpT = clamp(gp * 0.5 * hs, -o.maxHeadPitch * DEG, o.maxHeadPitch * DEG);
    const breath = o.microMotion && !rm ? Math.sin(t * 1.45) * 0.0035 : 0;
    const hy = smoothDamp(this.head.yaw, hyT, 0.32, dt);
    const hp = smoothDamp(this.head.pitch, hpT + breath, 0.36, dt);
    const hr = smoothDamp(this.head.roll, clamp(hyT * 0.18 - gp * 0.05, -o.maxHeadRoll * DEG, o.maxHeadRoll * DEG), 0.45, dt);

    // eyes in head space (gaze minus head rotation) – this gives the natural counter-rotation
    const ex = clamp(gy - hy, -o.maxEyeYaw * DEG, o.maxEyeYaw * DEG), ey = clamp(gp - hp, -o.maxEyePitch * DEG, o.maxEyePitch * DEG);
    this.eye.x.v = ex; this.eye.y.v = ey;
    this._ang = [hy, hp, hr]; this._eyeAng = [ex, ey];

    // blinking
    if (o.blink && !rm) {
      if (this.blinkT < 0 && t > this.nextBlink) this.blinkT = 0;
      if (this.blinkT < 0 && bigShift && Math.random() < 0.35) this.blinkT = 0;   // people often blink during large gaze shifts
      if (this.blinkT >= 0) {
        this.blinkT += dt;
        const close = 0.075, open = 0.14, T = close + open;
        if (this.blinkT >= T) {
          this.blinkT = -1;
          if (!this.doubleBlink && Math.random() < 0.12) { this.doubleBlink = true; this.nextBlink = t + 0.12; }
          else { this.doubleBlink = false; this.nextBlink = t + 2.2 + Math.random() * 4.5; }
        }
      }
    }
  }

  _blinkAmount() {
    if (this.blinkT < 0) return 0;
    const close = 0.075, open = 0.14, t = this.blinkT;
    return t < close ? smoothstep(0, 1, t / close) : 1 - smoothstep(0, 1, (t - close) / open);
  }

  _render() {
    const gl = this.gl, [hy, hp, hr] = this._ang, [ex, ey] = this._eyeAng, S = this.S;
    const blink = this._blinkAmount();
    let texChanged = false;
    for (const k of Object.keys(this.eyes)) {
      const mo = this.eyes[k].e.maxOffset, nx = ex / (this.o.maxEyeYaw * DEG), ny = ey / (this.o.maxEyePitch * DEG);
      texChanged = this._drawEye(k, mo[0] * nx, mo[1] * ny, Math.cos(ex * 0.9), Math.cos(ey * 0.9), blink) || texChanged;
    }
    if (texChanged && this.useMips) gl.generateMipmap(gl.TEXTURE_2D);
    const key = [hy, hp, hr].map((v) => v.toFixed(5)).join();
    if (!texChanged && key === this._lastKey && !this.dirty) return;
    this._lastKey = key; this.dirty = false;
    gl.uniform3f(this.u.uAng, hy, hp, hr);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
  }
}

/** <character-look src="./assets/2x/"></character-look> */
if (typeof customElements !== 'undefined' && !customElements.get('character-look')) {
  customElements.define('character-look', class extends HTMLElement {
    async connectedCallback() {
      this.style.display = this.style.display || 'block';
      this.look = await CharacterLook.create({ container: this, assetsUrl: this.getAttribute('src') || './assets/2x/' });
    }
    disconnectedCallback() { this.look?.destroy(); }
  });
}
export default CharacterLook;
