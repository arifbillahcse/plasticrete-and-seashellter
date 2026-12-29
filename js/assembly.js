/* The modular sequence: one pod, then neighbours, a ring of 36, then tiers, then under water.
   Everything is a function of scroll position, so it can be scrubbed in both directions. */
(() => {
  const root = document.querySelector('.assembly');
  const stage = root.querySelector('.assembly-stage');
  const canvas = stage.querySelector('canvas');
  const steps = [...stage.querySelectorAll('.steps li')];
  const bars = [...stage.querySelectorAll('.progress i')];
  const still = () => root.classList.add('still');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return still();

  const loader = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    loader.disconnect();
    const script = document.createElement('script');
    script.src = 'js/vendor/three.min.js';
    script.onload = () => {
      try {
        build(window.THREE);
      } catch (error) {
        console.error(error);
        still();
      }
    };
    script.onerror = still;
    document.head.append(script);
  }, { rootMargin: '150% 0px' });
  loader.observe(root);

  function build(T) {
    const PODS = 36;
    const TIERS = 6;
    const FLAT = Math.sqrt(3); // width of a pod across its flat sides; its corner radius is 1
    const RADIUS = FLAT / 2 / Math.tan(Math.PI / PODS) + 2.1; // so that neighbours just touch
    const small = innerWidth < 800;

    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(34, 1, 0.1, 400);

    const air = new T.Color('#f7f8f5');
    const sea = new T.Color('#176b83');
    const ground = new T.Color('#a58f6d');
    scene.background = air.clone();
    scene.fog = new T.Fog(air.clone(), 45, 130);

    const ambient = new T.HemisphereLight('#eaf4f6', '#a58f6d', 1.5);
    const sun = new T.DirectionalLight('#fff0d8', 3);
    sun.position.set(-22, 26, 24);
    sun.castShadow = true;
    sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 });
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.04;
    scene.add(ambient, sun);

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

    // Pod: a six-sided lathe, tapered at both ends, with round openings
    const shell = new T.LatheGeometry([[0.4, 2.55], [0.62, 2.55], [1, 1.45], [1, -2.05], [0.62, -2.9], [0.4, -2.9]].map(([r, y]) => new T.Vector2(r, y)), 6);
    shell.rotateX(Math.PI / 2);
    const podMaterial = new T.MeshStandardMaterial({ color: '#e2cba6', roughness: 0.96, flatShading: true, side: T.DoubleSide, bumpMap: sandy, bumpScale: 1.4 });
    const pods = new T.InstancedMesh(shell, podMaterial, PODS * TIERS);
    pods.castShadow = pods.receiveShadow = true;
    const hole = new T.CircleGeometry(0.43, 24);
    hole.translate(0, 0, 2.57);
    const holes = new T.InstancedMesh(hole, new T.MeshBasicMaterial({ color: '#2a2018' }), PODS * TIERS);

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
    const plants = new T.InstancedMesh(tuft, new T.MeshStandardMaterial({ color: '#5d8a3a', roughness: 0.8, side: T.DoubleSide }), PODS * TIERS);
    plants.castShadow = true;
    for (const mesh of [pods, holes, plants]) {
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.frustumCulled = false;
      scene.add(mesh);
    }

    // Tension lines: each pod is tied to the one 13 places away
    const inner = RADIUS - 2.9;
    const line = [];
    for (let i = 0; i < PODS; i++) {
      for (const k of [i, i + 13]) line.push(Math.sin((k * Math.PI) / 18) * inner, 0, Math.cos((k * Math.PI) / 18) * inner);
    }
    const lineGeometry = new T.BufferGeometry();
    lineGeometry.setAttribute('position', new T.BufferAttribute(new Float32Array(line), 3));
    const lines = new T.LineSegments(lineGeometry, new T.LineBasicMaterial({ color: '#092b3a', transparent: true }));
    scene.add(lines);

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
    scene.add(water);

    // Camera path: time, position, target
    const path = [
      [0, [5.4, 2.6, RADIUS + 9.5], [0, 0.35, RADIUS]],
      [0.6, [4.2, 2.8, RADIUS + 10], [0, 0.3, RADIUS]],
      [1.4, [7, 5.6, RADIUS + 15], [0, 0.2, RADIUS - 1]],
      [2.4, [3, 23, 44], [0, 0, 1]],
      [3.4, [-3, 11.5, 48], [0, 0.4, 0]],
      [4, [-1, 3.2, 40], [0, -0.4, 0]],
      [4.6, [0, -7.5, 36], [0, -4, 0]],
      [5, [0, -13, 34], [0, -13, 0]],
    ].map(([t, p, l]) => ({ t, p: new T.Vector3(...p), l: new T.Vector3(...l) }));

    const clamp = (x) => Math.min(1, Math.max(0, x));
    const ease = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
    const dummy = new T.Object3D();
    const look = new T.Vector3();
    let shown = -1;
    let visible = false;
    let frame = 0;

    function pose(mesh, index, angle, radius, y, scale, spin = 0) {
      dummy.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius);
      dummy.rotation.set(0, angle + spin, 0);
      dummy.scale.setScalar(Math.max(scale, 0.0001));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    }

    function arrange(t, time) {
      const tiers = 1 + ease((t - 2.55) / 1.15) * (TIERS - 1);
      const top = 0.15 + (tiers - 1) * 1.5 * 0.42 + Math.sin(time * 0.9) * 0.05;
      const green = ease((t - 3) / 0.7);
      for (let tier = 0; tier < TIERS; tier++) {
        const grown = tier === 0 ? 1 : ease(tiers - tier);
        for (let i = 0; i < PODS; i++) {
          const place = i > PODS / 2 ? i - PODS : i; // distance from the first pod, either way round
          const wait = tier === 0 ? (place === 0 ? -1 : 0.62 + Math.min(Math.abs(place), 3) * 0.16 + Math.max(0, Math.abs(place) - 3) * 0.055) : -1;
          const joined = place === 0 || tier ? 1 : ease((t - wait) / 0.4);
          const angle = ((i + (tier % 2) / 2) * Math.PI * 2) / PODS;
          const y = top - tier * 1.5 - (1 - grown) * 2.5;
          const index = tier * PODS + i;
          const scale = tier ? grown : Math.min(1, joined * 3);
          const radius = RADIUS + (1 - joined) * 9 + (tier ? (1 - grown) * 1.5 : 0);
          pose(pods, index, angle, radius, y, scale);
          pose(holes, index, angle, radius, y, scale);
          const dry = clamp((y + 0.2) / 0.8);
          pose(plants, index, angle + Math.PI / PODS, RADIUS + 1.35 + (i % 3) * 0.15, y + 0.15, green * dry * (1.25 + (i % 4) * 0.2), i * 1.7);
        }
      }
      for (const mesh of [pods, holes, plants]) mesh.instanceMatrix.needsUpdate = true;
      plants.visible = green > 0.01;
      lines.position.y = top;
      lines.material.opacity = 0.6 * ease((t - 2) / 0.4);
      lines.visible = lines.material.opacity > 0.01;
    }

    function render(now) {
      frame = visible ? requestAnimationFrame(render) : 0;
      const box = root.getBoundingClientRect();
      const target = clamp(-box.top / (box.height - innerHeight)) * 5;
      shown = shown < 0 ? target : shown + (target - shown) * 0.12;
      const t = shown;
      const time = now / 1000;

      let i = 0;
      while (i < path.length - 2 && t > path[i + 1].t) i++;
      const mix = ease((t - path[i].t) / (path[i + 1].t - path[i].t));
      camera.position.lerpVectors(path[i].p, path[i + 1].p, mix);
      look.lerpVectors(path[i].l, path[i + 1].l, mix);
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const narrow = w / h < 1;
      if (narrow) camera.position.sub(look).multiplyScalar(1.45 + 0.4 * ease((t - 0.8) / 1.2) * (1 - w / h) * 1.9).add(look);
      camera.lookAt(look);
      const aside = 1 - ease((t - 1.6) / 0.8) * 0.1 - ease((t - 4) / 0.5) * 0.9;
      if (narrow) camera.setViewOffset(w, h, 0, h * 0.13, w, h);
      else camera.setViewOffset(w, h, -w * 0.15 * aside, 0, w, h);

      const under = clamp(0.5 - camera.position.y / 3);
      scene.background.lerpColors(air, sea, under);
      scene.fog.color.copy(scene.background);
      scene.fog.near = 60 - 40 * under;
      scene.fog.far = 150 - 92 * under;
      ambient.groundColor.lerpColors(ground, sea, under);
      ambient.intensity = 1.5 - 0.1 * under;
      sun.intensity = 3 - 1.8 * under;
      water.material.uniforms.time.value = time;
      water.material.uniforms.below.value = under;

      arrange(t, time);
      renderer.render(scene, camera);

      const step = t < 0.75 ? 0 : t < 1.75 ? 1 : t < 2.85 ? 2 : 3;
      steps.forEach((li, k) => li.classList.toggle('on', k === step));
      const starts = [0, 0.75, 1.75, 2.85, 4.2];
      bars.forEach((bar, k) => bar.style.setProperty('--done', clamp((t - starts[k]) / (starts[k + 1] - starts[k]))));
      stage.classList.toggle('sunk', t > 4.2);
      stage.dataset.under = under > 0.5 ? '1' : '';
    }

    const size = () => {
      renderer.setSize(stage.clientWidth, stage.clientHeight, false);
      camera.aspect = stage.clientWidth / stage.clientHeight;
      camera.updateProjectionMatrix();
    };
    const resize = new ResizeObserver(size);
    resize.observe(stage);
    size();
    canvas.addEventListener('webglcontextlost', still);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(render);
    }, { rootMargin: '20% 0px' });
    seen.observe(root);
  }
})();
