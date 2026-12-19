/* Markets wheel: a road of light, then every market orbiting the headline on a slow helix, then the last card
   swings to the front and grows into the next section. Two GL canvases share one scene: the back one draws
   whatever is behind the headline, the front one whatever passes in front of it. */
window.Wheel = (() => {
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const TW = 1024, TH = 640, FX = 2, CK = .8, CW = 1, CH = TH / TW, FOV = 32 * Math.PI / 180;
  const END = [7 / 255, 6 / 255, 6 / 255];

  /* ---------- card art ---------- */
  const font = (x, f) => { x.font = f; };
  const spaced = (x, s, px) => { if ('letterSpacing' in x) x.letterSpacing = px + 'px'; return s; };
  function wrap(x, text, maxW) {
    const words = text.split(' '), lines = []; let cur = '';
    words.forEach(w => { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function pill(x, px, py, w, h, label, gold) {
    x.beginPath(); x.roundRect(px, py, w, h, h / 2);
    if (gold) { const g = x.createLinearGradient(px, 0, px + w, 0); g.addColorStop(0, '#9c7a38'); g.addColorStop(.4, '#f7e4ad'); g.addColorStop(1, '#b8903f');
      x.fillStyle = 'rgba(226,191,116,.1)'; x.fill(); x.strokeStyle = g; }
    else { x.fillStyle = 'rgba(255,255,255,.04)'; x.fill(); x.strokeStyle = 'rgba(236,226,206,.28)'; }
    x.lineWidth = 2; x.stroke();
    font(x, '500 25px Supreme'); spaced(x, '', 0); x.fillStyle = gold ? '#f6e3ae' : '#efe8da'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(label, px + w / 2, py + h / 2 + 1); x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  }
  /* the card photo, decoded: an ordered-dither field in the category's colour (same engine as the app's subject art) */
  const BAY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const CACC = { Crypto: [232, 194, 122], Sports: [95, 220, 184], Politics: [142, 166, 255], Political: [142, 166, 255], Tech: [185, 140, 255], Technology: [185, 140, 255], Economy: [255, 174, 87], Culture: [255, 151, 184] };
  function dither(x, img, cat) {
    const C = 8, cw = TW / C, ch = TH / C, o = document.createElement('canvas'); o.width = cw; o.height = ch; const ox = o.getContext('2d', { willReadFrequently: true });
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s; ox.drawImage(img, (cw - w) / 2, (ch - h) * .42, w, h);
    const dd = ox.getImageData(0, 0, cw, ch).data, a = CACC[cat] || CACC.Crypto, N = 5;
    const mix = (t, wh) => `rgb(${a.map(c => Math.round(c * t + 255 * wh)).join(',')})`, PAL = [null, mix(.2, 0), mix(.42, 0), mix(.72, 0), mix(.82, .14), mix(.55, .45)];
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const k = (j * cw + i) * 4; let v = (dd[k] * .3 + dd[k + 1] * .59 + dd[k + 2] * .11) / 255; v = Math.pow(Math.min(1, v * 1.15), 1.1);
      const lv = Math.min(N, Math.floor(v * N + BAY[(j & 7) * 8 + (i & 7)] / 64)); if (!lv) continue; x.fillStyle = PAL[lv]; x.fillRect(i * C, j * C, C - 1.5, C - 1.5); }
  }
  function drawMarket(cv, d, img) {
    const x = cv.getContext('2d'), P = 56;
    x.fillStyle = '#0b0906'; x.fillRect(0, 0, TW, TH);
    if (img && img.naturalWidth) dither(x, img, d.cat);
    let g = x.createLinearGradient(0, 0, 0, TH);
    g.addColorStop(0, 'rgba(8,6,3,.55)'); g.addColorStop(.2, 'rgba(8,6,3,.08)'); g.addColorStop(.45, 'rgba(8,6,3,.25)'); g.addColorStop(.72, 'rgba(8,6,3,.82)'); g.addColorStop(1, 'rgba(8,6,3,.96)');
    x.fillStyle = g; x.fillRect(0, 0, TW, TH);
    font(x, '400 21px "Geist Mono"'); spaced(x, '', 3.4);
    x.fillStyle = '#e2bf74'; x.fillText(d.cat.toUpperCase(), P, P + 16);
    x.fillStyle = 'rgba(236,228,212,.62)'; x.textAlign = 'right'; x.fillText(d.vol.toUpperCase(), TW - P, P + 16); x.textAlign = 'left';
    // odds and buttons along the bottom, the question above them
    const by = TH - P - 4;
    x.fillStyle = 'rgba(255,122,104,.4)'; x.fillRect(P, by, TW - P * 2, 3);
    x.fillStyle = '#6ee39a'; x.fillRect(P, by, (TW - P * 2) * d.pct / 100, 3);
    font(x, '300 128px "Geist Mono"'); spaced(x, '', -6);
    x.fillStyle = '#efe8da'; const oy = by - 34; x.fillText(String(d.pct), P - 4, oy);
    const ow = x.measureText(String(d.pct)).width;
    font(x, '300 48px "Geist Mono"'); spaced(x, '', 0); x.fillStyle = '#e2bf74'; x.fillText('%', P + ow + 6, oy - 62);
    const pw = 176, ph = 62, py = oy - ph + 6;
    pill(x, TW - P - pw, py, pw, ph, d.no, false);
    pill(x, TW - P - pw * 2 - 14, py, pw, ph, d.yes, true);
    font(x, '500 50px "Clash Display"'); spaced(x, '', -.6);
    const lines = wrap(x, d.q, 660); x.fillStyle = '#efe8da';
    lines.forEach((l, i) => x.fillText(l, P, oy - 150 - (lines.length - 1 - i) * 58));
    x.strokeStyle = 'rgba(255,236,196,.12)'; x.lineWidth = 2; x.strokeRect(1, 1, TW - 2, TH - 2);
  }
  /* the quick-market clock: one live round, drawn identically on the card and on the full screen */
  const CL = { round: 900, t0: Date.now() - 214000, px: 94820.4, lastS: -1 };
  const clockNow = () => { const now = Date.now(), el = ((now - CL.t0) / 1000) % CL.round, left = CL.round - el, s = Math.ceil(left);
    if (s !== CL.lastS) { CL.lastS = s; CL.px *= 1 + (Math.random() - .5) * .0009; }
    return { f: el / CL.round, txt: String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'), ms: now % 1000, px: CL.px }; };
  const ease = t => 1 - Math.pow(1 - t, 3);
  function drawClock(x, w, h, s, st, roll, oy) {
    const cx = w / 2, cy = h * (oy || .5), c = clockNow();
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#070606'; x.fillRect(0, 0, w, h);
    let g = x.createRadialGradient(cx, cy, 0, cx, cy, 460 * s); g.addColorStop(0, 'rgba(226,191,116,.085)'); g.addColorStop(1, 'rgba(226,191,116,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.setTransform(s, 0, 0, s, cx, cy);
    const R = 250, lit = c.f * 120;
    for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2 - Math.PI / 2, big = i % 10 === 0, r1 = big ? R - 20 : R - 10, on = i < lit;
      x.strokeStyle = on ? (big ? 'rgba(246,227,174,.95)' : 'rgba(226,191,116,.72)') : (big ? 'rgba(236,226,206,.5)' : 'rgba(236,226,206,.17)');
      x.lineWidth = big ? 2.4 : 1.4; x.beginPath(); x.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); x.lineTo(Math.cos(a) * R, Math.sin(a) * R); x.stroke(); }
    // progress arc and its glowing head ride just outside the ticks
    const ha = c.f * Math.PI * 2 - Math.PI / 2, ag = x.createLinearGradient(-R, -R, R, R); ag.addColorStop(0, '#f6e3ae'); ag.addColorStop(1, '#b8903f');
    x.strokeStyle = 'rgba(236,226,206,.08)'; x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, R + 14, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = ag; x.lineWidth = 2.2; x.lineCap = 'round'; x.beginPath(); x.arc(0, 0, R + 14, -Math.PI / 2, ha); x.stroke(); x.lineCap = 'butt';
    x.save(); x.shadowColor = 'rgba(246,227,174,.9)'; x.shadowBlur = 14 * s; x.fillStyle = '#f6e3ae'; x.beginPath(); x.arc(Math.cos(ha) * (R + 14), Math.sin(ha) * (R + 14), 4.2, 0, Math.PI * 2); x.fill(); x.restore();
    x.strokeStyle = 'rgba(236,226,206,.07)'; x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R + 30, 0, Math.PI * 2); x.stroke();
    // a seconds track: sixty points inside the ticks, the current one steps forward with a small overshoot, like a movement
    const sec = 59 - (Number(c.txt.slice(-2)) % 60), k = c.ms < 220 ? (() => { const t = c.ms / 220, q = 1.9; return 1 + (q + 1) * Math.pow(t - 1, 3) + q * Math.pow(t - 1, 2); })() : 1;
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 - Math.PI / 2; x.fillStyle = i % 5 === 0 ? 'rgba(236,226,206,.32)' : 'rgba(236,226,206,.14)';
      x.beginPath(); x.arc(Math.cos(a) * (R - 36), Math.sin(a) * (R - 36), i % 5 === 0 ? 1.6 : 1, 0, Math.PI * 2); x.fill(); }
    const sa = (sec - 1 + k) / 60 * Math.PI * 2 - Math.PI / 2;
    x.save(); x.shadowColor = 'rgba(246,227,174,.8)'; x.shadowBlur = 10 * s; x.strokeStyle = '#ecd59a'; x.lineWidth = 2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(Math.cos(sa) * (R - 44), Math.sin(sa) * (R - 44)); x.lineTo(Math.cos(sa) * (R - 27), Math.sin(sa) * (R - 27)); x.stroke(); x.restore();
    // type as it was on the original card: label, title, and the countdown quietly beneath (now live, digits roll)
    x.textAlign = 'center';
    // the clock closes the scroll with an invitation; the live markets follow straight after
    font(x, '500 72px "Clash Display"'); spaced(x, '', -1.2); x.fillStyle = '#efe8da';
    x.fillText('Ready to', 0, -12); x.fillStyle = '#e8c98a'; x.fillText('Predict?', 0, 62);
    x.textAlign = 'left'; x.setTransform(1, 0, 0, 1, 0, 0);
    if (st) { const lw = 2 * w / 1024; x.strokeStyle = 'rgba(255,236,196,.12)'; x.lineWidth = lw; x.strokeRect(lw / 2, lw / 2, w - lw, h - lw); }
  }
  /* ---------- GL ---------- */
  const VS = `#version 300 es
  in vec2 aP; uniform mat4 uProj; uniform vec3 uPos; uniform float uYaw, uBend, uCam; uniform vec2 uSize;
  out vec2 vUv; out float vZ; out vec3 vW;
  void main(){ vUv = vec2(aP.x, 1. - aP.y);
    float x = (aP.x - .5) * uSize.x, y = (aP.y - .5) * uSize.y;
    vec3 p = vec3(x, y, uBend * x * x); float c = cos(uYaw), s = sin(uYaw);
    p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z) + uPos; vW = p;
    vec3 v = p - vec3(0., 0., uCam); vZ = -v.z; gl_Position = uProj * vec4(v, 1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 vUv; in float vZ; in vec3 vW;
  uniform sampler2D uT; uniform float uSide, uFocus, uA, uDark, uShade, uBlur, uR, uSheen; uniform vec2 uSize; uniform vec3 uEnd;
  out vec4 o;
  void main(){
    if (uSide > 0. ? vW.z < 0. : vW.z >= 0.) discard;
    float b = clamp(abs(vZ - uFocus) * uBlur, 0., 4.6);
    vec3 c = texture(uT, vUv, b).rgb;
    vec2 p = (vUv - .5) * uSize; vec2 h = uSize * .5 - uR;
    float d = length(max(abs(p) - h, 0.)) - uR; float soft = .0018 + b * .0055;
    float a = 1. - smoothstep(-soft, soft, d);
    float sh = exp(-pow((vUv.x + vUv.y * .35 - uSheen) * 5., 2.)) * .07;
    c = c * uShade + sh;
    c = mix(c, uEnd, uDark);
    o = vec4(c * a * uA, a * uA); }`;

  function makeGL(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pr);
    gl.useProgram(pr);
    const NX = 28, NY = 4, v = [], ix = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) v.push(i / NX, j / NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; ix.push(a, b, c, b, d, c); }
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'aP'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    const U = {}; ['uProj', 'uPos', 'uYaw', 'uBend', 'uCam', 'uSize', 'uT', 'uSide', 'uFocus', 'uA', 'uDark', 'uShade', 'uBlur', 'uR', 'uSheen', 'uEnd'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return { gl, U, n: ix.length, tex: [] };
  }
  function upload(G, i, cv) {
    const gl = G.gl; let t = G.tex[i];
    if (!t) { t = G.tex[i] = gl.createTexture(); }
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]); };

  /* ---------- the road ---------- */
  function makeRoad(cv) {
    const x = cv.getContext('2d'); let pat = null, dpr = 1;
    const N = 46, SP = .072, JIT = Array.from({ length: N }, (_, j) => .1 + .46 * Math.exp(-Math.pow((j - N * .46) / 7.5, 2)) + (j * 7919 % 13) / 13 * .05);
    const mkPat = () => { const s = Math.round(4 * dpr), t = document.createElement('canvas'); t.width = t.height = s; const c = t.getContext('2d');
      c.fillStyle = 'rgba(240,222,180,1)'; c.beginPath(); c.arc(s / 2, s / 2, Math.max(.8, 1.05 * dpr), 0, Math.PI * 2); c.fill(); pat = x.createPattern(t, 'repeat'); };
    return {
      size(w, h, d) { dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); mkPat(); },
      draw(t, flatX, mob) {
        const W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
        const vis = ss(0, .07, t) * (t < .968 ? 1 : 0); if (vis <= 0) return;
        const e1 = ss(.16, .66, t), e2 = ss(.44, 1, t), e3 = ss(.72, .968, t), phi = e1 * 1.44 - e3 * .5, f = H * 1.15;
        const K3 = 1 + e3 * 1.4, Sp = SP * K3, L = N * Sp, D = lerp(mob ? 7.2 : 4.4, .95, e1) - e2 * .7, Y0 = lerp(-L / 2 - (mob ? .5 : 0), -.42, e1) + e2 * .16;
        const X0 = lerp((flatX - .5) * W * (mob ? 7.2 : 4.4) / f, 0, e1);
        const off = e2 * Sp * 14 + e3 * Sp * 9, cs = Math.cos(phi), sn = Math.sin(phi);
        const P = (X, v) => { const Y = Y0 + v * cs, Z = D + v * sn; return Z < .12 ? null : [W / 2 + f * X / Z, H / 2 - f * Y / Z, Z]; };
        x.fillStyle = pat;
        for (let j = 0; j < N; j++) {
          let v = j * Sp - off; v = ((v % L) + L) % L;
          const w = lerp(JIT[j], .62, e1) * (1 + e2 * 1.5) * (1 + e3 * e3 * 2.6), th = Sp * lerp(lerp(.46, .5, e1), .62, e3);
          const a = P(X0 - w / 2, v), b = P(X0 + w / 2, v), c = P(X0 + w / 2, v + th), d = P(X0 - w / 2, v + th);
          if (!a || !b || !c || !d) continue;
          const fade = clamp(1.5 - a[2] / (4.2 * lerp(mob ? 1.7 : 1, 1, e1)), 0, 1) * clamp((L - v) / (Sp * 6), 0, 1);
          x.globalAlpha = vis * fade * lerp(j === 21 ? 1 : .82, 1, e3);
          // dots sit on the stripe, sized by its distance, so the halftone comes at you with the road
          const sc = clamp(1.5 / (a[2] + .1), 1, 6); if (pat.setTransform) pat.setTransform(new DOMMatrix([sc, 0, 0, sc, a[0], a[1]]));
          x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(c[0], c[1]); x.lineTo(d[0], d[1]); x.closePath(); x.fill();
        }
        x.globalAlpha = 1;
      }
    };
  }

  /* ---------- scene ---------- */
  function init(o) {
    let back, front;
    try { back = makeGL(o.back); front = makeGL(o.front); } catch (e) { console.warn(e); return null; }
    if (!back || !front) return null;
    const road = makeRoad(o.road);
    const cards = o.cards.map((d, i) => { const cv = document.createElement('canvas'), f = d.final ? FX : 1; cv.width = TW * f; cv.height = TH * f; return { d, cv, i }; });
    const n = cards.length, GAP = 1.32, ROT0 = -2.3, ROT1 = (n - 2) * GAP + 2.75, LOCK = (n - 1) * GAP;
    const JY = [.06, -.1, .12, -.04, .1, -.12, .03, 0];
    const S = { p: 0, w: 1, h: 1, dpr: 1, cam: 3.4, R: 1.45, k: 1, flatX: .27, proj: null, dirty: true, t0: performance.now() };
    const cardRoll = {}, endRoll = {};
    const paint = c => { if (c.d.final) drawClock(c.cv.getContext('2d'), TW * FX, TH * FX, FX * CK, true, cardRoll); else drawMarket(c.cv, c.d, c.img); upload(back, c.i, c.cv); upload(front, c.i, c.cv); };
    cards.forEach(c => { paint(c);
      if (c.d.src) { const im = new Image(); im.decoding = 'async'; im.onload = () => { c.img = im; paint(c); S.dirty = true; }; im.src = c.d.src; } });
    function resize(w, h) {
      S.w = w; S.h = h; S.dpr = Math.min(devicePixelRatio || 1, 2);
      [o.back, o.front].forEach(c => { c.width = Math.round(w * S.dpr); c.height = Math.round(h * S.dpr); });
      o.end.width = Math.round(w * Math.min(devicePixelRatio || 1, 2)); o.end.height = Math.round(h * Math.min(devicePixelRatio || 1, 2));
      [back, front].forEach(G => G.gl.viewport(0, 0, G.gl.drawingBufferWidth, G.gl.drawingBufferHeight));
      road.size(w, h, Math.min(devicePixelRatio || 1, 2));
      const asp = w / h; S.proj = persp(FOV, asp, .05, 40);
      const dFront = S.cam - S.R, visW = 2 * dFront * Math.tan(FOV / 2) * asp;
      S.k = Math.min(.8, visW * (asp < 1 ? .9 : .74) / CW); S.py = asp < 1 ? -.1 : 0; S.flatX = asp < 1 ? .5 : .27; S.dirty = true;
    }
    function layout(time) {
      const p = S.p, w = clamp((p - .28) / .58, 0, 1), e = ss(.82, .96, p); let rot = lerp(ROT0, ROT1, w);
      /* portrait: the wheel steps, so each card rests in the middle of the phone before the next swings in */
      if (S.py && rot > 0 && rot < LOCK) { const r = rot / GAP, b = Math.floor(r); rot = (b + ss(.35, .75, r - b)) * GAP; }
      const out = [];
      cards.forEach(c => {
        let a = rot - c.i * GAP, y = -a * .045 + JY[c.i % JY.length] * .55 + Math.sin(time * .6 + c.i * 1.7) * .012, A = ss(Math.PI * .74, Math.PI * .56, Math.abs(a));
        let s = S.k, bend = .24, R = S.R, dark = 0;
        if (c.d.final) {
          const lk = rot >= LOCK; if (lk) a = 0;
          const settle = ss(LOCK - .9, LOCK, rot); y = lerp(y, 0, settle); bend = lerp(.24, 0, Math.max(settle * .6, e));
          A = Math.max(A, lk ? 1 : 0);
          if (e > 0) { const d = S.cam - R, vh = 2 * d * Math.tan(FOV / 2), fill = Math.max(vh * (S.w / S.h) / CW, vh / CH) * (S.w < S.h ? 1.04 : 1);
            s = lerp(S.k, fill, e * e * (3 - 2 * e)); dark = S.w < S.h ? ss(.3, .9, e) : 0; y = lerp(y, 0, e); }
        }
        if (A <= .001 || p < .27) return;
        if (S.py) y = lerp(y + S.py, y, c.d.final ? e : 0);
        out.push({ c, fin: !!c.d.final && e > 0, pos: [R * Math.sin(a), y, R * Math.cos(a)], yaw: a * .55, s, bend, A: A * ss(.27, .33, p), dark, shade: .74 + .26 * Math.cos(a), z: R * Math.cos(a) + (c.d.final ? .01 : 0) });
      });
      return out.sort((a, b) => a.z - b.z);
    }
    function drawGL(G, side, list, time) {
      const gl = G.gl, U = G.U; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniformMatrix4fv(U.uProj, false, S.proj); gl.uniform1f(U.uCam, S.cam); gl.uniform1f(U.uSide, side);
      gl.uniform1f(U.uFocus, S.cam - S.R); gl.uniform1f(U.uBlur, 1.55); gl.uniform3fv(U.uEnd, END); gl.uniform1i(U.uT, 0);
      list.forEach(it => {
        gl.bindTexture(gl.TEXTURE_2D, G.tex[it.c.i]);
        gl.uniform3fv(U.uPos, it.pos); gl.uniform1f(U.uYaw, it.yaw); gl.uniform1f(U.uBend, it.bend);
        gl.uniform2f(U.uSize, CW * it.s, CH * it.s); gl.uniform1f(U.uR, .032 * Math.min(it.s, 1.4)); gl.uniform1f(U.uA, it.A);
        gl.uniform1f(U.uDark, it.dark); gl.uniform1f(U.uShade, it.shade); gl.uniform1f(U.uSheen, it.fin ? -9 : -.4 + ((time * .05 + it.c.i * .37) % 1) * 2.2 + it.yaw * .4);
        gl.drawElements(gl.TRIANGLES, G.n, gl.UNSIGNED_SHORT, 0);
      });
    }
    const endCv = o.end, endX = endCv.getContext('2d'), fin = cards[n - 1];
    function render(time) {
      const p = S.p;
      if (p > .4 && p < .97) paint(fin);                       // the card's clock ticks while it is on screen
      if (p > .9) { const W = endCv.width, H = endCv.height, cover = Math.max(W / TW, H / TH);
        // once the clock owns the screen it settles smaller and higher, a hero for the live markets rising beneath it
        const port = S.w < S.h, s0 = port ? Math.min(cover * CK, W / 600) : cover * CK, s1 = (port ? Math.min(W * .78, H * .4) : Math.min(H * .5, W * .42)) / 560;
        const st = clamp((p - (port ? .95 : .962)) / (port ? .05 : .038), 0, 1), e = st * st * (3 - 2 * st);
        drawClock(endX, W, H, s0 + (s1 - s0) * e, false, endRoll, .5 - (port ? .12 : .1) * e); }
      road.draw(clamp(p / .31, 0, 1), S.flatX, S.w / S.h < 1);
      const list = p > .26 ? layout(time) : [];
      drawGL(back, -1, list, time); drawGL(front, 1, list, time);
    }
    return {
      resize, render,
      set progress(v) { S.p = v; S.dirty = true; }, get progress() { return S.p; },
      phase: p => ({ road: clamp(p / .31, 0, 1), end: ss(.82, .96, p) })
    };
  }
  return { init };
})();
