/* Pod explorer (modular-architecture.html): one pod to turn and open, then a ring to build. */
(() => {
  const { PODS, RADIUS, PROFILE, ease } = PodKit;
  const MAX_TIERS = 6;
  const root = document.querySelector('.explorer');
  const view3d = root.querySelector('.explorer-view');
  const canvas = view3d.querySelector('canvas');
  const readout = root.querySelector('.readout');
  const podsInput = root.querySelector('#pods');
  const tiersInput = root.querySelector('#tiers');
  const plantsInput = root.querySelector('#planting');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { view: 'pod', roof: 'pointed', yaw: -0.7, pitch: 0.3, touched: calm };

  const notes = {
    pod: 'A long hexagon, tapered at both ends, with an opening at each end.',
    open: 'Inside, a pod is a hollow shell. How the space would be fitted out is still being explored.',
  };

  function describe() {
    root.dataset.view = state.view;
    for (const button of root.querySelectorAll('[data-view]')) button.setAttribute('aria-pressed', button.dataset.view === state.view);
    for (const button of root.querySelectorAll('[data-roof]')) button.setAttribute('aria-pressed', button.dataset.roof === state.roof);
    const pods = Number(podsInput.value);
    const tiers = Number(tiersInput.value);
    root.querySelector('[for=pods] output').textContent = pods;
    root.querySelector('[for=tiers] output').textContent = tiers;
    if (state.view !== 'ring') {
      readout.textContent = notes[state.view];
    } else if (pods < PODS) {
      readout.textContent = `${pods} of 36 pods in place. The ring is still open.`;
    } else {
      readout.textContent = tiers === 1 ? 'Thirty-six pods close the ring.' : `${tiers} tiers of 36 make ${tiers * PODS} pods.`;
    }
  }

  root.querySelector('.explorer-panel').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.view) state.view = button.dataset.view;
    if (button.dataset.roof) state.roof = button.dataset.roof;
    describe();
  });
  podsInput.addEventListener('input', () => {
    // More tiers only make sense on a closed ring.
    if (Number(podsInput.value) < PODS) tiersInput.value = 1;
    describe();
  });
  tiersInput.addEventListener('input', () => {
    if (Number(tiersInput.value) > 1) podsInput.value = PODS;
    describe();
  });
  describe();

  const still = () => root.classList.add('still');
  PodKit.start(root, build, still);

  function build(kit) {
    const { T } = kit;
    const renderer = kit.renderer(canvas);
    const scene = new T.Scene();
    const air = new T.Color('#f7f8f5');
    scene.background = air;
    scene.fog = new T.Fog(air, 60, 150);
    const camera = new T.PerspectiveCamera(32, 1, 0.1, 400);
    const { sun } = kit.light(scene);
    const water = kit.sea(sun);
    const net = kit.net();
    const model = kit.tiers(scene, MAX_TIERS);
    scene.add(water, net);

    // The single pod is built from two halves with a real wall thickness, hinged along the keel.
    const outline = [...PROFILE, ...PROFILE.map(([r, y]) => [r - 0.1, y]).reverse().map(([r, y], i, all) => [r, i === 0 || i === all.length - 1 ? y : y * 0.985])];
    const single = new T.Group();
    single.position.set(0, 0, RADIUS);
    const halves = [0, 1].map((side) => {
      const hinge = new T.Group();
      hinge.position.y = -1;
      const parts = [new T.LatheGeometry([...outline, outline[0]].map(([r, y]) => new T.Vector2(r, y)), 3, side * Math.PI, Math.PI).rotateX(Math.PI / 2)];
      const cut = new T.Shape(outline.map(([r, y]) => new T.Vector2(y, r)));
      for (const flip of [1, -1]) parts.push(new T.ShapeGeometry(cut).scale(1, flip, 1).rotateY(-Math.PI / 2));
      parts.forEach((geometry, i) => {
        const mesh = new T.Mesh(geometry, i ? new T.MeshStandardMaterial({ color: '#c9ab7d', roughness: 1, side: T.DoubleSide }) : kit.podMaterial);
        mesh.position.y = 1;
        mesh.castShadow = mesh.receiveShadow = true;
        hinge.add(mesh);
      });
      single.add(hinge);
      return hinge;
    });
    scene.add(single);

    const size = new Float32Array(PODS * MAX_TIERS);
    size[0] = 1;
    let ringness = 0;
    let opened = 0;
    let roll = 0;
    let spread = 0;
    let tiersShown = 1;
    let green = 0;
    let yaw = state.yaw;
    let pitch = state.pitch;
    const target = new T.Vector3();

    PodKit.loop(root, (now) => {
      const ring = state.view === 'ring';
      const speed = calm ? 1 : 0.075;
      const toward = (value, goal) => value + (goal - value) * speed;
      const wanted = Number(podsInput.value);
      const wantedTiers = Number(tiersInput.value);
      ringness = toward(ringness, ring ? 1 : 0);
      opened = toward(opened, state.view === 'open' ? 1 : 0);
      roll = toward(roll, state.roof === 'flat' && state.view === 'pod' ? Math.PI / 6 : 0);
      spread = toward(spread, wanted / PODS);
      tiersShown = toward(tiersShown, wantedTiers);
      green = toward(green, plantsInput.checked ? 1 : 0);
      if (!state.touched && !state.dragging) state.yaw += 0.0018;
      yaw = toward(yaw, state.yaw);
      pitch = toward(pitch, state.pitch);

      const near = ease(ringness);
      const showSingle = near < 0.04;
      single.visible = showSingle;
      model.pods.visible = model.holes.visible = !showSingle;
      model.plants.visible = !showSingle && green > 0.02;
      net.visible = !showSingle && size[PODS - 1] > 0.5;
      single.rotation.z = roll;
      halves[0].rotation.z = -opened * 0.95;
      halves[1].rotation.z = opened * 0.95;

      const top = 0.15 + (tiersShown - 1) * 0.63 + (calm ? 0 : Math.sin(now / 1100) * 0.05);
      if (!showSingle) {
        for (let tier = 0; tier < MAX_TIERS; tier++) {
          for (let i = 0; i < PODS; i++) {
            const index = tier * PODS + i;
            const order = i > PODS / 2 ? (PODS - i) * 2 : Math.max(0, i * 2 - 1); // fill outwards from the first pod
            const on = tier === 0 ? order < wanted : tier < wantedTiers;
            size[index] = toward(size[index], on ? 1 : 0);
            const s = size[index];
            const angle = ((i + (tier % 2) / 2) * Math.PI * 2) / PODS;
            const y = top - tier * 1.5 - (1 - s) * (tier ? 1.5 : 0);
            const radius = RADIUS + (1 - s) * 3;
            model.pose(model.pods, index, angle, radius, y, s);
            model.pose(model.holes, index, angle, radius, y, s);
            const dry = Math.min(1, Math.max(0, (y + 0.2) / 0.8));
            model.pose(model.plants, index, angle + Math.PI / PODS, RADIUS + 1.35 + (i % 3) * 0.15, y + 0.15, s * green * dry * (1.25 + (i % 4) * 0.2), i * 1.7);
          }
        }
        model.update();
        net.position.y = top;
        net.material.opacity = 0.6 * size[PODS / 2];
      }

      water.position.y = -5.5 * (1 - near);
      water.material.uniforms.time.value = calm ? 0 : now / 1000;

      const w = view3d.clientWidth;
      const h = view3d.clientHeight;
      const narrow = innerWidth <= 1000;
      const reach = (narrow ? 15.5 : 13) + opened * 1.5;
      const ringReach = narrow ? 34 + 34 * Math.max(0, 1.3 - w / h) : 53;
      const distance = reach + (ringReach - reach) * near;
      const tilt = Math.max(0.06, pitch + opened * 0.32 * (1 - near) + near * 0.12);
      target.set(0, -0.6 * near, RADIUS * (1 - near));
      camera.position.set(
        target.x + Math.sin(yaw) * Math.cos(tilt) * distance,
        target.y + Math.sin(tilt) * distance,
        target.z + Math.cos(yaw) * Math.cos(tilt) * distance,
      );
      camera.lookAt(target);
      if (narrow) camera.clearViewOffset();
      else camera.setViewOffset(w, h, -w * (0.19 - 0.02 * near), -h * (0.02 + 0.05 * near), w, h);
      renderer.render(scene, camera);
    });

    // Turn by dragging, with the arrow keys, or with the two buttons.
    const turn = (x, y) => {
      state.touched = true;
      state.yaw += x;
      state.pitch = Math.min(1.15, Math.max(0.05, state.pitch + y));
    };
    let from = null;
    canvas.addEventListener('pointerdown', (e) => {
      from = [e.clientX, e.clientY];
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!from) return;
      turn((from[0] - e.clientX) * 0.007, e.pointerType === 'touch' ? 0 : (e.clientY - from[1]) * 0.005);
      from = [e.clientX, e.clientY];
    });
    for (const name of ['pointerup', 'pointercancel']) canvas.addEventListener(name, () => (from = null));
    canvas.addEventListener('keydown', (e) => {
      const move = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      if (!move) return;
      e.preventDefault();
      turn(...move);
    });
    root.querySelectorAll('[data-turn]').forEach((b) => b.addEventListener('click', () => turn(Number(b.dataset.turn), 0)));

    const fit = () => {
      renderer.setSize(view3d.clientWidth, view3d.clientHeight, false);
      camera.aspect = view3d.clientWidth / view3d.clientHeight;
      camera.updateProjectionMatrix();
    };
    const resize = new ResizeObserver(fit);
    resize.observe(view3d);
    fit();
    canvas.addEventListener('webglcontextlost', still);
  }
})();
