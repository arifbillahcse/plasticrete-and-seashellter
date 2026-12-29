/* Marine page: a camera dives beside the structure as the text scrolls, from the air to the seabed. */
(() => {
  const { PODS, RADIUS, clamp, ease } = PodKit;
  const TIERS = 10;
  const SEABED = -27;
  const root = document.querySelector('.dive');
  const holder = root.querySelector('.dive-view');
  const canvas = holder.querySelector('canvas');
  const levels = [...root.querySelectorAll('.level')];
  const marks = [...root.querySelectorAll('.depth a')];

  // Which level is on screen, as a number with a fraction. Used by the scale and by the camera.
  function depth() {
    const middle = innerHeight / 2;
    const centres = levels.map((el) => {
      const box = el.getBoundingClientRect();
      return box.top + box.height / 2;
    });
    if (centres[0] >= middle) return 0;
    for (let i = 1; i < centres.length; i++) {
      if (centres[i] >= middle) return i - 1 + (middle - centres[i - 1]) / (centres[i] - centres[i - 1]);
    }
    return levels.length - 1;
  }
  const mark = () => {
    const now = Math.round(depth());
    marks.forEach((a, i) => (i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    root.dataset.depth = now;
  };
  addEventListener('scroll', mark, { passive: true });
  mark();

  const still = () => root.classList.add('still');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return still();
  PodKit.start(root, build, still);

  function build(kit) {
    const { T, small } = kit;
    const renderer = kit.renderer(canvas);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(38, 1, 0.1, 400);
    const air = new T.Color('#f7f8f5');
    const sea = new T.Color('#176b83');
    const navy = new T.Color('#092b3a');
    const ground = new T.Color('#a58f6d');
    scene.background = air.clone();
    scene.fog = new T.Fog(air.clone(), 40, 120);
    const { ambient, sun } = kit.light(scene);
    const water = kit.sea(sun);
    const net = kit.net();
    scene.add(water, net);

    // The structure does not move, so it is placed once.
    const model = kit.tiers(scene, TIERS);
    const top = 4.6;
    net.position.y = top;
    net.material.opacity = 0.5;
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const spots = [];
    for (let tier = 0; tier < TIERS; tier++) {
      for (let i = 0; i < PODS; i++) {
        const angle = ((i + (tier % 2) / 2) * Math.PI * 2) / PODS;
        const y = top - tier * 1.5;
        const index = tier * PODS + i;
        model.pose(model.pods, index, angle, RADIUS, y, 1);
        model.pose(model.holes, index, angle, RADIUS, y, 1);
        model.pose(model.plants, index, angle + Math.PI / PODS, RADIUS + 1.35 + (i % 3) * 0.15, y + 0.15, y > 0.3 ? 1.35 + (i % 4) * 0.2 : 0, i * 1.7);
        if (y < 0.2) spots.push([angle, y]);
      }
    }
    model.update();

    // Imagined growth: patches of small lumps on the tapered face of each submerged pod
    const PATCHES = 3;
    const lumps = new T.InstancedMesh(new T.IcosahedronGeometry(0.075, 0), new T.MeshStandardMaterial({ color: '#fff', roughness: 0.95 }), spots.length * PATCHES * (small ? 7 : 16));
    const place = new T.Object3D();
    const tones = ['#33454c', '#46585c', '#8f6a4c', '#b08a5c', '#d8cbb2', '#7a4f52', '#5d7f74'].map((c) => new T.Color(c));
    const patches = spots.flatMap(([angle, y]) => Array.from({ length: PATCHES }, () => ({ angle, y, around: random() * Math.PI * 2, along: random() * 0.9, tone: tones[Math.floor(random() * tones.length)] })));
    for (let n = 0; n < lumps.count; n++) {
      const patch = patches[n % patches.length];
      const around = patch.around + (random() + random() - 1) * 0.5;
      const along = clamp(patch.along + (random() + random() - 1) * 0.35);
      // Distance from the pod's axis to its flat faces in this direction
      const sixth = Math.PI / 3;
      const turn = (((around - Math.PI / 2) % sixth) + sixth) % sixth;
      const out = ((0.62 + 0.38 * along) * Math.cos(sixth / 2)) / Math.cos(turn - sixth / 2);
      const sideways = Math.cos(around) * out;
      const radius = RADIUS + 2.55 - along * 1.1;
      place.position.set(Math.sin(patch.angle) * radius + Math.cos(patch.angle) * sideways, patch.y + Math.sin(around) * out, Math.cos(patch.angle) * radius - Math.sin(patch.angle) * sideways);
      place.rotation.set(random() * 6, random() * 6, 0);
      place.scale.setScalar(0.5 + random() * 1.2);
      place.updateMatrix();
      lumps.setMatrixAt(n, place.matrix);
      lumps.setColorAt(n, patch.tone);
    }
    lumps.frustumCulled = false;
    scene.add(lumps);

    // Fish: a small faceted body with a tail
    const f = [[0.5, 0, 0], [0, 0.2, 0], [0, -0.2, 0], [0, 0, 0.09], [0, 0, -0.09], [-0.42, 0, 0], [-0.66, 0.18, 0], [-0.66, -0.18, 0]];
    const faces = [[0, 1, 3], [0, 3, 2], [0, 4, 1], [0, 2, 4], [5, 3, 1], [5, 2, 3], [5, 1, 4], [5, 4, 2], [5, 6, 7]];
    const body = new T.BufferGeometry();
    body.setAttribute('position', new T.BufferAttribute(new Float32Array(faces.flat().flatMap((i) => f[i])), 3));
    body.computeVertexNormals();
    const fish = new T.InstancedMesh(body, new T.MeshStandardMaterial({ color: '#cfe3e4', roughness: 0.45, metalness: 0.15, side: T.DoubleSide }), small ? 120 : 220);
    fish.frustumCulled = false;
    scene.add(fish);
    const school = Array.from({ length: fish.count }, (_, i) => {
      const group = i % 4;
      return { group, turn: random() * 0.8, out: random() * 2, up: random() * 2.4, size: 0.35 + random() * 0.45, wag: random() * 6 };
    });
    const groups = [{ y: -4.6, r: RADIUS + 3.4, v: 0.05 }, { y: -7.6, r: RADIUS + 3.2, v: -0.035 }, { y: -14.5, r: RADIUS + 0.5, v: 0.05 }, { y: -24, r: RADIUS + 3, v: -0.045 }];

    // Growing lines under the open centre
    const ribbon = new T.PlaneGeometry(0.4, 8, 1, 48).translate(0, -4, 0);
    const kelp = new T.InstancedMesh(ribbon, new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { time: { value: 0 }, fog: { value: new T.Color() }, near: { value: 1 }, far: { value: 2 } },
      vertexShader: `
        uniform float time; varying float d; varying vec2 v;
        void main(){
          v = uv; vec3 p = position;
          float s = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z;
          float down = -p.y;
          p.x *= (.8 + .2 * sin(down * 7. + s)) * smoothstep(8.2, 5.5, down);
          p.x += sin(down * .75 - time * .8 + s) * down * .07;
          p.z += cos(down * .6 - time * .6 + s) * down * .06;
          vec4 e = viewMatrix * modelMatrix * instanceMatrix * vec4(p, 1.);
          d = -e.z; gl_Position = projectionMatrix * e;
        }`,
      fragmentShader: `
        uniform vec3 fog; uniform float near, far; varying float d; varying vec2 v;
        void main(){
          vec3 c = mix(vec3(.10,.15,.05), vec3(.26,.29,.09), abs(v.x - .5) * 1.3 + (1. - v.y) * .3);
          gl_FragColor = vec4(mix(c, fog, smoothstep(near, far, d)), 1.);
          #include <colorspace_fragment>
        }`,
    }), 46);
    for (let n = 0; n < kelp.count; n++) {
      const a = n * 2.4;
      const r = 2 + Math.sqrt(n / kelp.count) * 7;
      place.position.set(Math.cos(a) * r, -8.6, Math.sin(a) * r);
      place.rotation.set(0, a * 1.3, 0);
      place.scale.set(1, 0.65 + random() * 0.6, 1);
      place.updateMatrix();
      kelp.setMatrixAt(n, place.matrix);
    }
    kelp.frustumCulled = false;
    scene.add(kelp);

    // Shafts of light from the surface
    const shafts = new T.Group();
    const shaftMaterial = new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      uniforms: { strength: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 v; uniform float strength; void main(){ float edge = smoothstep(0., .5, v.x) * smoothstep(1., .5, v.x); gl_FragColor = vec4(vec3(.42, .72, .76) * edge * v.y * v.y * strength, 1.); }',
    });
    for (let n = 0; n < 9; n++) {
      const shaft = new T.Mesh(new T.PlaneGeometry(2.2 + (n % 3), 26), shaftMaterial);
      shaft.position.set(-17 + n * 4.4, -13, RADIUS + 3 - (n % 4) * 7);
      shaft.rotation.z = -0.32;
      shafts.add(shaft);
    }
    scene.add(shafts);

    // Drifting specks
    const specks = new Float32Array(900);
    for (let n = 0; n < specks.length; n += 3) {
      specks[n] = (random() - 0.5) * 60;
      specks[n + 1] = -0.5 - random() * 26;
      specks[n + 2] = RADIUS - 8 + random() * 26;
    }
    const dust = new T.BufferGeometry();
    dust.setAttribute('position', new T.BufferAttribute(specks, 3));
    const drift = new T.Points(dust, new T.PointsMaterial({ color: '#b8dde0', size: 0.07, transparent: true, opacity: 0.55 }));
    scene.add(drift);

    // Seabed
    const floor = new T.PlaneGeometry(160, 160, 90, 90).rotateX(-Math.PI / 2);
    const heights = floor.attributes.position;
    for (let n = 0; n < heights.count; n++) {
      const x = heights.getX(n);
      const z = heights.getZ(n);
      heights.setY(n, Math.sin(x * 0.16 + z * 0.05) * 0.8 + Math.sin(z * 0.9 + Math.sin(x * 0.25) * 2) * 0.16);
    }
    floor.computeVertexNormals();
    const bed = new T.Mesh(floor, new T.MeshStandardMaterial({ color: '#d9c9a8', roughness: 1, bumpMap: kit.sandy, bumpScale: 1 }));
    bed.position.y = SEABED;
    scene.add(bed);
    const stones = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: '#8d8470', roughness: 1, flatShading: true }), 46);
    for (let n = 0; n < stones.count; n++) {
      const heap = n % 5;
      const size = 0.12 + random() * random() * 1.1;
      place.position.set(-9 + heap * 6.4 + (random() - 0.5) * 5, SEABED + size * 0.2 + 0.4, RADIUS + 3 - (heap % 2) * 7 + (random() - 0.5) * 5);
      place.rotation.set(random() * 6, random() * 6, random() * 6);
      place.scale.set(size * 1.3, size * 0.7, size);
      place.updateMatrix();
      stones.setMatrixAt(n, place.matrix);
    }
    stones.frustumCulled = false;
    scene.add(stones);

    // One camera stop for each level of text: height, distance from the ring's centre, turn, height looked at
    const stops = [
      [7, RADIUS + 38, 0.25, -0.6],
      [1.1, RADIUS + 13, 0.12, 0.1],
      [-4.4, RADIUS + 11.5, -0.05, -3.6],
      [-6.6, RADIUS + 6.6, -0.16, -6.2],
      [-19.5, RADIUS + 11, 0.05, -8.5],
      [-15, RADIUS + 9, 0.3, -12.5],
      [-22, RADIUS + 15, 0.4, -24.6],
    ];
    const look = new T.Vector3();
    let shown = -1;

    PodKit.loop(root, (now) => {
      const goal = depth();
      shown = shown < 0 ? goal : shown + (goal - shown) * 0.09;
      const i = Math.min(stops.length - 2, Math.floor(shown));
      const mix = ease(shown - i);
      const [y, r, a, lookY] = stops[i].map((v, k) => v + (stops[i + 1][k] - v) * mix);
      const time = now / 1000;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const narrow = w / h < 1;
      const away = r + (narrow ? 5 : 0);
      camera.position.set(Math.sin(a) * away, y + Math.sin(time * 0.5) * 0.12, Math.cos(a) * away);
      look.set(0, lookY, RADIUS * 0.55);
      camera.lookAt(look);
      if (narrow) camera.setViewOffset(w, h, 0, h * (0.16 - 0.32 * clamp(1 - shown)), w, h);
      else camera.setViewOffset(w, h, -w * (0.17 + 0.1 * clamp(1 - shown)), 0, w, h);

      const under = clamp(0.5 - camera.position.y / 1.6);
      const deep = clamp((-camera.position.y - 3) / 15);
      scene.background.copy(air).lerp(sea, under).lerp(navy, deep * 0.9);
      scene.fog.color.copy(scene.background);
      scene.fog.near = 45 - 35 * under;
      scene.fog.far = 130 - 84 * under;
      ambient.groundColor.copy(ground).lerp(sea, under);
      ambient.intensity = 1.5 - 0.35 * under;
      sun.intensity = 3 - 1.5 * under - 0.6 * deep;
      water.material.uniforms.time.value = time;
      water.material.uniforms.below.value = under;
      shaftMaterial.uniforms.strength.value = 0.34 * under * (1 - deep * 0.45);
      shafts.visible = drift.visible = under > 0.02;
      drift.position.y = Math.sin(time * 0.15) * 0.8;
      drift.rotation.y = time * 0.004;
      const u = kelp.material.uniforms;
      u.time.value = time;
      u.fog.value.copy(scene.fog.color);
      u.near.value = scene.fog.near;
      u.far.value = scene.fog.far;

      school.forEach((one, n) => {
        const g = groups[one.group];
        // Each school keeps passing the camera: it leaves on one side and returns on the other.
        const across = ((((time * g.v + one.turn) % 1.6) + 1.6) % 1.6) - 0.8;
        const angle = a + across;
        const swing = Math.sin(time * 0.6 + one.wag);
        const radius = g.r + one.out + swing * 0.3;
        place.position.set(Math.sin(angle) * radius, g.y + one.up + Math.sin(time * 0.8 + one.wag * 2) * 0.25, Math.cos(angle) * radius);
        place.rotation.set(0, angle + (g.v < 0 ? Math.PI : 0) + Math.sin(time * 7 + one.wag) * 0.14, 0);
        place.scale.setScalar(Math.max(0.001, one.size * clamp((0.8 - Math.abs(across)) * 8)));
        place.updateMatrix();
        fish.setMatrixAt(n, place.matrix);
      });
      fish.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
    });

    const fit = () => {
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
    };
    const resize = new ResizeObserver(fit);
    resize.observe(canvas);
    fit();
    root.classList.add('live');
    canvas.addEventListener('webglcontextlost', still);
  }
})();
