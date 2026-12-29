/* Shared 3D parts: loading Three.js, the pod, plants, sea and light.
   Used by the homepage sequence, the pod explorer and the marine dive. */
(() => {
  const PODS = 36;
  const FLAT = Math.sqrt(3); // width of a pod across its flat sides; its corner radius is 1
  const RADIUS = FLAT / 2 / Math.tan(Math.PI / PODS) + 2.1; // so that neighbours just touch
  const PROFILE = [[0.4, 2.55], [0.62, 2.55], [1, 1.45], [1, -2.05], [0.62, -2.9], [0.4, -2.9]];
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));

  /** Load Three.js when `near` approaches the screen, then call build(kit). Calls fail() if 3D cannot run. */
  function start(near, build, fail) {
    const loader = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      loader.disconnect();
      const script = document.createElement('script');
      script.src = 'js/vendor/three.min.js';
      script.onload = () => {
        try {
          build(parts(window.THREE));
        } catch (error) {
          console.error(error);
          fail();
        }
      };
      script.onerror = fail;
      document.head.append(script);
    }, { rootMargin: '150% 0px' });
    loader.observe(near);
  }

  function parts(T) {
    const small = innerWidth < 800;

    // Sandy surface
    const grain = document.createElement('canvas');
    grain.width = grain.height = 256;
    const g = grain.getContext('2d');
    const noise = g.createImageData(256, 256);
    for (let i = 0; i < noise.data.length; i += 4) {
      noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = 150 + Math.random() * 105;
      noise.data[i + 3] = 255;
    }
    g.putImageData(noise, 0, 0);
    const sandy = new T.CanvasTexture(grain);
    sandy.wrapS = sandy.wrapT = T.RepeatWrapping;
    sandy.repeat.set(3, 2);

    const podMaterial = new T.MeshStandardMaterial({ color: '#e2cba6', roughness: 0.96, flatShading: true, side: T.DoubleSide, bumpMap: sandy, bumpScale: 1.4 });
    const holeMaterial = new T.MeshBasicMaterial({ color: '#2a2018' });

    /** The outside of a pod: a six-sided lathe, tapered at both ends. */
    function shell() {
      const geometry = new T.LatheGeometry(PROFILE.map(([r, y]) => new T.Vector2(r, y)), 6);
      return geometry.rotateX(Math.PI / 2);
    }
    function opening() {
      return new T.CircleGeometry(0.43, 24).translate(0, 0, 2.57);
    }

    // Plants: a tuft of curved blades, set in the gaps between pods
    const blades = [];
    for (let i = 0; i < 16; i++) {
      const turn = i * 2.4;
      const reach = 0.5 + (i % 4) * 0.16;
      const lift = 1 - (i % 5) * 0.15;
      const at = (r, y, side) => [Math.cos(turn) * r - Math.sin(turn) * side, y, Math.sin(turn) * r + Math.cos(turn) * side];
      const points = [at(0, 0, -0.05), at(0, 0, 0.05), at(reach * 0.55, lift * 0.72, -0.09), at(reach * 0.55, lift * 0.72, 0.09), at(reach, lift * 0.62, 0)];
      for (const k of [0, 1, 2, 1, 3, 2, 2, 3, 4]) blades.push(...points[k]);
    }
    const tuft = new T.BufferGeometry();
    tuft.setAttribute('position', new T.BufferAttribute(new Float32Array(blades), 3));
    tuft.computeVertexNormals();
    const plantMaterial = new T.MeshStandardMaterial({ color: '#5d8a3a', roughness: 0.8, side: T.DoubleSide });

    function net() {
      // Tension lines: each pod is tied to the one 13 places away
      const inner = RADIUS - 2.9;
      const line = [];
      for (let i = 0; i < PODS; i++) {
        for (const k of [i, i + 13]) line.push(Math.sin((k * Math.PI) / 18) * inner, 0, Math.cos((k * Math.PI) / 18) * inner);
      }
      const lineGeometry = new T.BufferGeometry();
      lineGeometry.setAttribute('position', new T.BufferAttribute(new Float32Array(line), 3));
      const lines = new T.LineSegments(lineGeometry, new T.LineBasicMaterial({ color: '#092b3a', transparent: true }));
      return lines;
    }

    function sea(sun) {
      // Sea surface
      const water = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShaderMaterial({
        transparent: true, depthWrite: false, side: T.DoubleSide,
        uniforms: { time: { value: 0 }, sun: { value: sun.position.clone().normalize() }, below: { value: 0 } },
        vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: `
          varying vec3 w; uniform float time, below; uniform vec3 sun;
          void main(){
            vec2 p = w.xz; vec2 s = vec2(0.);
            s += vec2(.8,.6) * cos(dot(p, vec2(.8,.6)) * 1.1 + time * .9);
            s += vec2(-.6,.8) * cos(dot(p, vec2(-.6,.8)) * 1.9 + time * 1.2) * .8;
            s += vec2(.95,-.3) * cos(dot(p, vec2(.95,-.3)) * 3.3 - time * 1.5) * .7;
            s += vec2(.2,.98) * cos(dot(p, vec2(.2,.98)) * 5.7 + time * 1.9 + sin(p.x)) * .6;
            float away = distance(cameraPosition, w);
            vec3 n = normalize(vec3(s.x, 0., s.y) * .075 / (1. + away * .015) + vec3(0., 1., 0.));
            vec3 e = normalize(cameraPosition - w);
            float f = pow(1. - abs(dot(e, n)), 3.);
            float glint = pow(max(dot(reflect(-sun, n), e), 0.), 90.);
            vec3 c = mix(vec3(.055,.36,.45), vec3(.78,.89,.90), f) + glint * .7;
            c = mix(c, vec3(.45,.75,.79), below);
            float alpha = mix(.70, .95, f) * (1. - smoothstep(48., 125., away));
            alpha = mix(alpha, (.4 + .1 * (s.x + s.y)) * (1. - smoothstep(14., 52., away)), below);
            gl_FragColor = vec4(c, clamp(alpha, 0., 1.));
          }`,
      }));
      water.rotation.x = -Math.PI / 2;
      return water;
    }

    function light(scene) {
      const ambient = new T.HemisphereLight('#eaf4f6', '#a58f6d', 1.5);
      const sun = new T.DirectionalLight('#fff0d8', 3);
      sun.position.set(-22, 26, 24);
      sun.castShadow = true;
      sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
      Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 });
      sun.shadow.bias = -0.0008;
      sun.shadow.normalBias = 0.04;
      scene.add(ambient, sun);
      return { ambient, sun };
    }

    function renderer(canvas, options = {}) {
      const r = new T.WebGLRenderer({ canvas, antialias: true, ...options });
      r.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
      r.shadowMap.enabled = true;
      r.shadowMap.type = T.PCFSoftShadowMap;
      return r;
    }

    /** Pods, openings and plants for a number of tiers, placed one by one with pose(). */
    function tiers(scene, count) {
      const total = PODS * count;
      const meshes = [
        new T.InstancedMesh(shell(), podMaterial, total),
        new T.InstancedMesh(opening(), holeMaterial, total),
        new T.InstancedMesh(tuft, plantMaterial, total),
      ];
      for (const mesh of meshes) {
        mesh.castShadow = mesh.material !== holeMaterial;
        mesh.receiveShadow = mesh.material === podMaterial;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        mesh.frustumCulled = false;
        scene.add(mesh);
      }
      const dummy = new T.Object3D();
      return {
        pods: meshes[0],
        holes: meshes[1],
        plants: meshes[2],
        pose(mesh, index, angle, radius, y, scale, spin = 0) {
          dummy.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius);
          dummy.rotation.set(0, angle + spin, 0);
          dummy.scale.setScalar(Math.max(scale, 0.0001));
          dummy.updateMatrix();
          mesh.setMatrixAt(index, dummy.matrix);
        },
        update() {
          for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
        },
      };
    }

    return { T, small, sandy, podMaterial, holeMaterial, shell, opening, net, sea, light, renderer, tiers };
  }

  /** Run draw(now) every frame while `element` is on or near the screen. */
  function loop(element, draw) {
    let visible = false;
    let frame = 0;
    const tick = (now) => {
      frame = visible ? requestAnimationFrame(tick) : 0;
      draw(now);
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    }, { rootMargin: '20% 0px' });
    seen.observe(element);
  }

  window.PodKit = { PODS, FLAT, RADIUS, PROFILE, clamp, ease, start, loop };
})();
