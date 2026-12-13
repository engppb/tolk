/* ============================================================
   TOLK — WebGL hero shader
   Liquid metal / smoke field. No dependencies.
   ============================================================ */
(function () {
  "use strict";

  var canvas = document.getElementById("gl");
  if (!canvas) return;

  var hero = document.getElementById("experience");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var gl =
    canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "low-power" }) ||
    canvas.getContext("experimental-webgl");

  if (!gl) {
    if (hero) hero.classList.add("hero--no-gl");
    return;
  }

  var VERT = [
    "attribute vec2 a_pos;",
    "void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }"
  ].join("\n");

  var FRAG = [
    "precision highp float;",
    "uniform vec2 u_res;",
    "uniform float u_time;",
    "uniform vec2 u_mouse;",
    "uniform float u_scroll;",

    "float hash(vec2 p){",
    "  p = fract(p * vec2(123.34, 456.21));",
    "  p += dot(p, p + 45.32);",
    "  return fract(p.x * p.y);",
    "}",

    "float noise(vec2 p){",
    "  vec2 i = floor(p);",
    "  vec2 f = fract(p);",
    "  f = f * f * (3.0 - 2.0 * f);",
    "  float a = hash(i);",
    "  float b = hash(i + vec2(1.0, 0.0));",
    "  float c = hash(i + vec2(0.0, 1.0));",
    "  float d = hash(i + vec2(1.0, 1.0));",
    "  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);",
    "}",

    "float fbm(vec2 p){",
    "  float v = 0.0;",
    "  float a = 0.5;",
    "  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);",
    "  for (int i = 0; i < 6; i++) {",
    "    v += a * noise(p);",
    "    p = rot * p * 2.03;",
    "    a *= 0.5;",
    "  }",
    "  return v;",
    "}",

    "void main(){",
    "  vec2 uv = gl_FragCoord.xy / u_res.xy;",
    "  vec2 p = (gl_FragCoord.xy - 0.5 * u_res.xy) / u_res.y;",
    "  vec2 m = (u_mouse - 0.5) * 0.55;",
    "  float t = u_time * 0.045;",

    "  vec2 q = p * 1.15 + m;",
    "  float w1 = fbm(q + vec2(t * 1.2, -t * 0.8));",
    "  float w2 = fbm(q * 1.9 + w1 * 1.6 + vec2(-t * 0.7, t * 0.5));",
    "  float w3 = fbm(q * 0.55 + w2 * 2.2 + vec2(t * 0.3, -t * 0.2));",

    "  float ridge = 1.0 - abs(w3 * 2.0 - 1.0);",
    "  ridge = pow(ridge, 3.0);",

    "  vec3 col = vec3(0.015, 0.015, 0.019);",
    "  col += vec3(0.075, 0.080, 0.076) * w2;",
    "  col += vec3(0.60, 0.64, 0.56) * pow(w1, 3.0) * 0.27;",
    "  col += vec3(0.72, 0.95, 0.28) * pow(ridge, 6.0) * 0.16;",

    "  float fil = smoothstep(0.47, 0.50, w2) * (1.0 - smoothstep(0.50, 0.57, w2));",
    "  col += vec3(0.65, 0.90, 0.20) * fil * 0.16;",

    "  float beam = smoothstep(0.55, 0.0, abs(p.x - 0.12 + sin(t * 2.0) * 0.08));",
    "  beam *= smoothstep(0.1, -0.95, p.y);",
    "  col += vec3(0.50, 0.55, 0.45) * beam * 0.07;",

    "  float vig = smoothstep(1.30, 0.20, length(p * vec2(1.05, 1.0)));",
    "  col *= vig;",

    "  float g = hash(gl_FragCoord.xy + fract(u_time) * 100.0);",
    "  col += (g - 0.5) * 0.022;",

    "  col *= (1.0 - u_scroll * 0.65);",
    "  col = pow(col, vec3(0.95));",
    "  gl_FragColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  function compile(type, source) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    if (hero) hero.classList.add("hero--no-gl");
    return;
  }

  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    if (hero) hero.classList.add("hero--no-gl");
    return;
  }
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  var aPos = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, "u_res");
  var uTime = gl.getUniformLocation(prog, "u_time");
  var uMouse = gl.getUniformLocation(prog, "u_mouse");
  var uScroll = gl.getUniformLocation(prog, "u_scroll");

  var dpr = 1;
  var w = 1;
  var h = 1;
  var pointer = { x: 0.5, y: 0.5 };
  var smooth = { x: 0.5, y: 0.5 };
  var scroll = 0;
  var start = performance.now();
  var raf = 0;
  var visible = true;
  var lastTime = 0;

  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    w = Math.max(1, Math.round(rect.width * dpr));
    h = Math.max(1, Math.round(rect.height * dpr));

    // cap total pixels for low-end GPUs
    var maxPixels = 2400000;
    if (w * h > maxPixels) {
      var k = Math.sqrt(maxPixels / (w * h));
      w = Math.max(1, Math.round(w * k));
      h = Math.max(1, Math.round(h * k));
    }

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  }

  function render(now) {
    var t = (now - start) / 1000;
    lastTime = now;

    smooth.x += (pointer.x - smooth.x) * 0.06;
    smooth.y += (pointer.y - smooth.y) * 0.06;

    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    scroll = Math.min(1, window.scrollY / Math.min(max, window.innerHeight * 1.2));

    gl.uniform2f(uRes, w, h);
    gl.uniform1f(uTime, t);
    gl.uniform2f(uMouse, smooth.x, 1.0 - smooth.y);
    gl.uniform1f(uScroll, scroll);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function loop(now) {
    if (!visible) {
      raf = 0;
      return;
    }
    // throttle to ~45fps on 120hz displays
    if (now - lastTime >= 20) render(now);
    raf = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (!raf) raf = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  resize();
  gl.clearColor(0.015, 0.015, 0.019, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);

  if (reduce) {
    render(performance.now());
  } else {
    startLoop();
  }

  window.addEventListener("resize", function () {
    resize();
    if (reduce) render(performance.now());
  }, { passive: true });

  window.addEventListener("pointermove", function (e) {
    pointer.x = e.clientX / window.innerWidth;
    pointer.y = e.clientY / window.innerHeight;
  }, { passive: true });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopLoop();
    else if (!reduce) startLoop();
  });

  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !reduce) startLoop();
    }, { threshold: 0 }).observe(hero);
  }

  canvas.addEventListener("webglcontextlost", function (e) {
    e.preventDefault();
    stopLoop();
    if (hero) hero.classList.add("hero--no-gl");
  }, false);
})();
