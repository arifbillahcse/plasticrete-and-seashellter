/* Hero water: gently refracts the part of the render that is below the waterline.
   If WebGL is missing, or the page is opened straight from disk, the plain image stays. */
(() => {
  const view = document.querySelector('.hero-view');
  const img = view.querySelector('img');
  const canvas = view.querySelector('canvas');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return;

  const vertex = 'attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
  const fragment = `
    precision highp float;
    varying vec2 v;
    uniform sampler2D image;
    uniform float time;
    uniform vec2 scale, offset;
    uniform vec2 pointer;
    // Where the sea meets the structure in this particular render (0 = top).
    float shoreline(float x) {
      float left = mix(.30, .56, smoothstep(.02, .10, x));
      return mix(left, .715, smoothstep(.10, .48, x)) - .05 * smoothstep(.62, 1., x);
    }
    void main() {
      vec2 uv = vec2(v.x, 1. - v.y) * scale + offset;
      float depth = uv.y - shoreline(uv.x);
      float wet = smoothstep(0., .10, depth) * smoothstep(0., .06, uv.x);
      float near = 1. + 2.2 * clamp(depth, 0., .4);
      vec2 q = vec2(uv.x * 2.05, uv.y);
      float a = sin(q.y * 70. / near + time * 1.1 + sin(q.x * 9. + time * .5) * 1.6);
      float b = sin(q.y * 38. / near - time * .8 + q.x * 13.);
      float c = sin(q.x * 31. + q.y * 22. + time * .9);
      vec2 bend = vec2(a * .0030 + b * .0022, c * .0022) * wet * near;
      float d = distance(q, vec2(pointer.x * 2.05, pointer.y));
      bend += normalize(q - vec2(pointer.x * 2.05, pointer.y) + 1e-4) * sin(d * 90. - time * 5.) * .0035 * exp(-d * 11.) * wet;
      vec3 colour = texture2D(image, clamp(uv + bend, .001, .999)).rgb;
      float glint = pow(max(0., a * .5 + b * .3 + c * .4), 5.);
      colour += vec3(.72, .87, .88) * min(glint, 1.) * .1 * wet;
      gl_FragColor = vec4(colour, 1.);
    }`;

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };

  function start() {
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    } catch {
      return; // file:// pages may not read pixels
    }
    const uniform = (name) => gl.getUniformLocation(program, name);
    const u = { time: uniform('time'), scale: uniform('scale'), offset: uniform('offset'), pointer: uniform('pointer') };
    const pointer = { x: -1, y: -1 };
    let visible = true;
    let frame = 0;

    const size = () => {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = view.clientWidth * ratio;
      canvas.height = view.clientHeight * ratio;
      gl.viewport(0, 0, canvas.width, canvas.height);
      // Same crop as object-fit: cover with object-position: 30% 50%.
      const box = canvas.width / canvas.height;
      const pic = img.naturalWidth / img.naturalHeight;
      const s = box > pic ? [1, pic / box] : [box / pic, 1];
      gl.uniform2f(u.scale, ...s);
      gl.uniform2f(u.offset, (1 - s[0]) * 0.3, (1 - s[1]) * 0.5);
      canvas.crop = s;
    };
    const draw = (now) => {
      gl.uniform1f(u.time, now / 1000);
      gl.uniform2f(u.pointer, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = visible ? requestAnimationFrame(draw) : 0;
    };
    view.addEventListener('pointermove', (e) => {
      const r = view.getBoundingClientRect();
      const s = canvas.crop;
      pointer.x = ((e.clientX - r.left) / r.width) * s[0] + (1 - s[0]) * 0.3;
      pointer.y = ((e.clientY - r.top) / r.height) * s[1] + (1 - s[1]) * 0.5;
    });
    const resize = new ResizeObserver(size);
    resize.observe(view);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(draw);
    });
    seen.observe(view);
    size();
    draw(performance.now());
    canvas.classList.add('ready');
  }

  img.complete ? start() : img.addEventListener('load', start, { once: true });
})();
