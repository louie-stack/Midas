/* Footer: dark liquid marble. It flows slowly by itself; the cursor stirs it like liquid and the veins it
   passes through turn to gold, then cool back to stone as the trail settles. */
window.Marble = (() => {
  const FS = `#version 300 es
  precision highp float;
  uniform vec2 uRes; uniform float uT; uniform vec4 uP[16];
  out vec4 o;
  float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < 5; i++){ v += a * n2(p); p = m * p; a *= .5; } return v; }
  void main(){
    vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
    vec2 q = p; float heat = 0.;
    for (int i = 0; i < 16; i++){ vec2 d = p - uP[i].xy; float r2 = dot(d, d), s = uP[i].z * exp(-r2 * 9.);
      q += vec2(-d.y, d.x) * s * .75 + d * s * .18; heat += s * exp(-r2 * 6.); }
    float t = uT * .035;
    vec2 w = vec2(fbm(q * 1.25 + vec2(t, -t * .6)), fbm(q * 1.25 + vec2(5.2 - t * .8, 1.3 + t)));
    float n = fbm(q * 1.6 + w * 2.4 + t * .5);
    float band = q.x * 1.7 + q.y * .9 + n * 4.6;
    float v1 = 1. - abs(sin(band * 3.14159));
    float v2 = 1. - abs(sin((n * 7.5 + q.y * 2.4 - q.x * .6) * 3.14159));
    float vein = pow(v1, 26.) + pow(v2, 60.) * .55;
    float haze = pow(v1, 4.) * .35;
    vec3 stone = mix(vec3(.027, .024, .02), vec3(.075, .068, .058), smoothstep(.25, .8, n));
    vec3 col = stone + vec3(.62, .58, .52) * (vein * .16 + haze * .025);
    float g = smoothstep(0., .55, heat);
    vec3 gold = mix(vec3(.66, .48, .2), vec3(1., .9, .62), vein);
    col = mix(col, col + gold * (vein * .85 + haze * .1), g);
    col += vec3(.9, .7, .35) * heat * .03;
    vec2 uv = gl_FragCoord.xy / uRes;
    col *= .55 + .45 * smoothstep(1.25, .25, length((uv - vec2(.5, .45)) * vec2(1.1, 1.6)));
    col *= smoothstep(1., .8, uv.y) * .7 + .3;
    col += (h(gl_FragCoord.xy + uT) - .5) * .018;
    o = vec4(col, 1.); }`;
  const VS = `#version 300 es
  in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
  function attach(host, canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pr);
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(pr, 'uRes'), uT = gl.getUniformLocation(pr, 'uT'), uP = gl.getUniformLocation(pr, 'uP');
    const P = new Float32Array(64), trail = [];
    let W = 1, H = 1, on = false, last = null, touch = matchMedia('(hover: none)').matches;
    const size = () => { const r = host.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.25);
      W = canvas.width = Math.round(r.width * d); H = canvas.height = Math.round(r.height * d); gl.viewport(0, 0, W, H); };
    size(); addEventListener('resize', size);
    const toP = (cx, cy) => { const r = host.getBoundingClientRect(); return [((cx - r.left) / r.width - .5) * r.width / r.height, (.5 - (cy - r.top) / r.height)]; };
    host.addEventListener('pointermove', e => { const q = toP(e.clientX, e.clientY);
      if (last && Math.hypot(q[0] - last[0], q[1] - last[1]) < .012) return; last = q; trail.push({ x: q[0], y: q[1], s: .9 }); if (trail.length > 16) trail.shift(); });
    const frame = ms => {
      if (!on) return; const t = ms / 1000;
      if (touch) { const k = t * .35; const q = [Math.sin(k * 1.3) * .55, Math.sin(k * 1.9 + 1) * .25]; if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) > .02) { last = q; trail.push({ x: q[0], y: q[1], s: .7 }); if (trail.length > 16) trail.shift(); } }
      trail.forEach(p => { p.s *= .975; });
      P.fill(0); trail.forEach((p, i) => { P[i * 4] = p.x; P[i * 4 + 1] = p.y; P[i * 4 + 2] = p.s; });
      gl.uniform2f(uRes, W, H); gl.uniform1f(uT, t); gl.uniform4fv(uP, P);
      gl.drawArrays(gl.TRIANGLES, 0, 3); requestAnimationFrame(frame);
    };
    return { start() { if (!on) { on = true; requestAnimationFrame(frame); } }, stop() { on = false; }, size };
  }
  return { attach };
})();
