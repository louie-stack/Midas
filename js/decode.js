/* Hero light (v8): draws the hero still full-bleed through WebGL with a living beam of light.
   A volumetric beam with drifting god rays, smoke curling through it, dust motes that swirl in the light,
   soft foreground bokeh, and the beam's light breathing on the hand and face. The statue itself never moves.
   The MIDAS wordmark sits behind the statue (matte) and catches the beam. On load the light switches on;
   on scroll the beam dims and the scene settles back.
   Decode.attach(canvas, img, { align:[x,y], matte, beam:[ax,ay,bx,by] }) -> { prog, scroll, setText, onresize } */
(() => {
  const VS = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float;
  in vec2 v; out vec4 o;
  uniform sampler2D uTex, uText, uMatte;
  uniform vec2 uRes, uTexRes, uAlign, uBeamA, uBeamB, uLean;
  uniform float uProg, uScroll, uTime, uDpr, uTextOn, uWave;
  uniform vec2 uCells;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * n2(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
  vec2 cover(vec2 uv){ float ra = uRes.x / uRes.y, ta = uTexRes.x / uTexRes.y; vec2 s = ra > ta ? vec2(1., ta / ra) : vec2(ra / ta, 1.);
    return (uv - .5) * s + .5 + (uAlign - .5) * (1. - s); }
  // motes: one layer of small points on a grid, each cell maybe holding one, twinkling
  float motes(vec2 q, float sc, float seed, float sz){
    vec2 g = q * sc, c = floor(g), f = fract(g) - .5;
    float r = h21(c + seed); vec2 o = vec2(h21(c + seed + 7.3), h21(c + seed + 3.7)) - .5;
    float tw = .55 + .45 * sin(uTime * (.8 + r * 1.6) + r * 40.);
    return step(.85, r) * smoothstep(sz, sz * .2, length(f - o * .62)) * tw;
  }
  void main(){
    float ta = uTexRes.x / uTexRes.y;
    vec2 iuv = cover(v); iuv.y = 1. - iuv.y;                               // image space, y down
    vec3 raw = texture(uTex, iuv).rgb;
    // statue matte, used soft (as cut): the wordmark and the light meet the gold edge exactly, no halo
    float k = texture(uMatte, iuv).r;
    // an inset version for light that lands on the statue, so it never spills past the rim
    vec2 mo = 3. / uTexRes;
    float kin = min(min(min(texture(uMatte, iuv + vec2(mo.x, 0.)).r, texture(uMatte, iuv - vec2(mo.x, 0.)).r), min(texture(uMatte, iuv + vec2(0., mo.y)).r, texture(uMatte, iuv - vec2(0., mo.y)).r)), k);
    kin = smoothstep(.55, 1., kin);

    // ---- the beam: a cone from above, down onto the hand
    vec2 q = iuv * vec2(ta, 1.), A = uBeamA * vec2(ta, 1.), B = uBeamB * vec2(ta, 1.);
    float ang = sin(uTime * .26) * .04 + sin(uTime * .11 + 1.3) * .026 + uLean.x * .06;
    vec2 d0 = normalize(B - A); vec2 dir = vec2(d0.x * cos(ang) - d0.y * sin(ang), d0.x * sin(ang) + d0.y * cos(ang));
    vec2 rel = q - A; float L = length(B - A);
    float t = dot(rel, dir), tn = t / L, ac = dot(rel, vec2(dir.y, -dir.x));
    float w = L * (.085 + .13 * clamp(tn, 0., 1.6));
    float along = smoothstep(-.25, .2, tn) * (1. - smoothstep(1.05, 1.9, tn));
    float core = exp(-pow(ac / w, 2.)) * along, wide = exp(-pow(ac / (w * 2.4), 2.)) * along;
    float a2 = ac / (t + L * .35);                                          // rays fan out from the source
    float rays = fbm(vec2(a2 * 16. + uTime * .05, uTime * .14)) * 1.5 - .3;
    float flow = .6 + .8 * n2(vec2(a2 * 7., tn * 3.2 - uTime * .5));      // brightness pouring down the beam
    float breathe = .78 + .22 * sin(uTime * .6) + .24 * (n2(vec2(uTime * .4, 3.1)) - .5);
    float on = uProg;                                                       // one fade, everything at once
    float beam = core * max(rays, 0.) * flow * breathe * on;
    vec2 sq = q * 2.6 + vec2(uTime * .015, -uTime * .03);
    float smoke = fbm(sq + 1.6 * vec2(fbm(sq * .8 + uTime * .04), fbm(sq * .8 + 5.2 - uTime * .035)));
    smoke = smoothstep(.38, .88, smoke) * wide * on;

    vec3 col = raw * on;
    // light on the statue where the beam lands, kept inside the rim
    float hit = exp(-pow(ac / (w * 1.5), 2.)) * smoothstep(.55, 1., tn) * (1. - smoothstep(1.3, 2.2, tn));
    col += raw * kin * (hit * .32 * breathe + .06 * (breathe - .8)) * on;

    // ---- wordmark behind the statue (as in v6): soft matte, glints where the haze is lit
    if (uTextOn > 0.) {
      vec4 tx = texture(uText, vec2(v.x, 1. - v.y));
      float lum = dot(raw, vec3(.3, .59, .11));
      float lit = .86 + .1 * core * breathe;                                      // even gold: no hot spots between the fingers
      // a light wave, one pixel cell at a time: every 7s a front sweeps left to right across the wordmark,
      // lifting the cells it passes; a few cells flip dark in its wake, like a signal being read
      vec2 cid = floor(vec2(v.x, 1. - v.y) * uCells), cu = cid / uCells;
      float hc = h21(cid + 3.1), ph = mod(uTime + 2.2, 7.) / 2.8;
      float d = (cu.x + cu.y * .22) - (ph * 1.5 - .3);
      float band = exp(-d * d * 70.), wake = (1. - smoothstep(-.05, 0., d)) * smoothstep(-.32, -.06, d);
      float flick = step(.5, fract(hc * 13. + floor(uTime * 14.) * .37));
      lit *= 1. + uWave * (band * (.55 + .45 * hc) * .9 - wake * step(.86, hc) * flick * .45);
      lit *= 1. + uWave * step(.965, hc) * .14 * (.5 + .5 * sin(uTime * 1.3 + hc * 40.));
      // the statue stands in front of the letters: a soft shadow falls on them from the hand and beard
      float sd = 0., jr = h21(gl_FragCoord.xy) * 6.283;
      if (tx.a > .01) for (int i = 0; i < 20; i++) { float r = sqrt((float(i) + .5) / 20.), th = float(i) * 2.39996 + jr; sd += texture(uMatte, iuv + vec2(cos(th), sin(th) * ta) * r * .016 + vec2(.005, -.009)).r; }
      vec2 vt = v - .5; float vgt = mix(.6, 1., clamp(1. - dot(vt * vec2(1.05, 1.2), vt * vec2(1.05, 1.2)) * 1.15, 0., 1.));
      col = mix(col, tx.rgb * lit * (1. - .72 * sd / 20.) / vgt * on, tx.a * (1. - k) * uTextOn);
    }

    vec3 warm = vec3(1., .87, .64);
    col += warm * (beam * .34 + smoke * .16 * breathe) * (1. - k * .8);

    // ---- dust: three depths of fine motes, swirling, brightest in the light
    vec2 sw = vec2(n2(q * 2.2 + uTime * .07) - .5, n2(q * 2.2 + 9.1 - uTime * .06) - .5) * .08;
    float lightAt = wide * on;
    float dust = 0.;
    dust += motes(q + sw + vec2(uTime * .006, -uTime * .018), 150., 1., .15) * .5;
    dust += motes(q + sw * 1.4 + vec2(-uTime * .01, -uTime * .028), 96., 7., .13) * .7;
    dust += motes(q + sw * 2. + vec2(uTime * .012, -uTime * .042), 64., 13., .1) * .8;
    col += warm * dust * (lightAt * 1.05 + .004 * on) * (1. - k * .7);

    // ---- finish
    vec2 vv = v - .5; float vg = 1. - dot(vv * vec2(1.05, 1.2), vv * vec2(1.05, 1.2)) * 1.15;
    col *= mix(.6, 1., clamp(vg, 0., 1.));
    col += (h21(v * uRes + fract(uTime * .5) * 91.) - .5) * .02;
    o = vec4(col, 1.);
  }`;

  function attach(canvas, src, opts = {}) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return null;
    // compile without blocking the page: with KHR_parallel_shader_compile the driver builds the program off the
    // main thread while fonts and images load; we only ask for the result once it reports complete
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const sh = (t, src) => { const x = gl.createShader(t); gl.shaderSource(x, src); gl.compileShader(x); return x; };
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    const U = {};
    let glOk; const glReady = new Promise(r => { glOk = r; });
    let linked = false;
    const finish = () => {
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(pr)); document.documentElement.classList.add('no-gl'); src.hidden = false; glOk(); return; }
      gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['uWave', 'uCells', 'uTex', 'uText', 'uMatte', 'uRes', 'uTexRes', 'uAlign', 'uBeamA', 'uBeamB', 'uLean', 'uProg', 'uScroll', 'uTime', 'uDpr', 'uTextOn'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
      linked = true; glOk();
    };
    const poll = () => { if (gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) finish(); else requestAnimationFrame(poll); };
    if (par) requestAnimationFrame(poll); else finish();
    const mk = (unit, px, fmt) => { const t = gl.createTexture(); gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt, 1, 1, 0, fmt, gl.UNSIGNED_BYTE, new Uint8Array(px)); return t; };
    const tx = mk(gl.TEXTURE0, [0, 0, 0, 255], gl.RGBA), ttx = mk(gl.TEXTURE1, [0, 0, 0, 0], gl.RGBA), mtx = mk(gl.TEXTURE2, [0, 0, 0, 255], gl.RGBA);
    let matteOk; const matteReady = new Promise(r => { matteOk = r; });
    if (opts.matte) { const mi = new Image(); mi.onload = () => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, mtx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mi); gl.activeTexture(gl.TEXTURE0); matteOk(); }; mi.onerror = matteOk; mi.src = opts.matte; } else matteOk();
    gl.activeTexture(gl.TEXTURE0);
    const bm = opts.beam || [.36, -.04, .5, .3];
    const st = { matteReady, glReady, textOn: 0, wave: 1, cells: [1, 1], prog: 0, scroll: 0, ready: false, visible: true, lean: 0, leanT: 0, src,
      setText(cv) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ttx); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.activeTexture(gl.TEXTURE0); this.textOn = 1; } };
    const go = () => { if (st.ready || !src.naturalWidth) return; st.ready = true;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); st.onready && st.onready(); };
    if (src.complete) go(); else src.addEventListener('load', go);
    let W = 0, H = 0, dpr = 1;
    const resize = () => { dpr = Math.min(devicePixelRatio || 1, 1.5); const r = canvas.getBoundingClientRect(); W = Math.round(r.width * dpr); H = Math.round(r.height * dpr); canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); };
    resize(); addEventListener('resize', () => { resize(); st.onresize && st.onresize(); });
    new IntersectionObserver(e => { st.visible = e[0].isIntersecting; }).observe(canvas);
    addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; st.leanT = e.clientX / innerWidth - .5; }, { passive: true });
    const t0 = performance.now();
    const frame = now => {
      requestAnimationFrame(frame);
      if (!st.visible || !st.ready || !linked) return;
      st.lean += (st.leanT - st.lean) * .025;
      gl.uniform1i(U.uTex, 0); gl.uniform1i(U.uText, 1); gl.uniform1i(U.uMatte, 2); gl.uniform1f(U.uTextOn, st.textOn); gl.uniform1f(U.uWave, st.wave); gl.uniform2f(U.uCells, ...st.cells);
      gl.uniform2f(U.uRes, W, H); gl.uniform2f(U.uTexRes, src.naturalWidth, src.naturalHeight); gl.uniform2f(U.uAlign, ...(opts.align || [.5, .5]));
      gl.uniform2f(U.uBeamA, bm[0], bm[1]); gl.uniform2f(U.uBeamB, bm[2], bm[3]); gl.uniform2f(U.uLean, st.lean, 0);
      gl.uniform1f(U.uProg, st.prog); gl.uniform1f(U.uScroll, st.scroll); gl.uniform1f(U.uTime, (now - t0) / 1000); gl.uniform1f(U.uDpr, dpr);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    requestAnimationFrame(frame);
    return st;
  }
  window.Decode = { attach };
})();
