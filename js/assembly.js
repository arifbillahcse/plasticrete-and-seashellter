/* The homepage sequence: one pod, then neighbours, a ring of 36, then tiers, then under water.
   Everything is a function of scroll position, so it can be scrubbed in both directions. */
(() => {
  const { PODS, RADIUS, clamp, ease } = PodKit;
  const TIERS = 6;
  const root = document.querySelector('.assembly');
  const stage = root.querySelector('.assembly-stage');
  const canvas = stage.querySelector('canvas');
  const steps = [...stage.querySelectorAll('.steps li')];
  const bars = [...stage.querySelectorAll('.progress i')];
  const still = () => root.classList.add('still');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return still();
  PodKit.start(root, build, still);

  function build(kit) {
    const { T } = kit;
    const renderer = kit.renderer(canvas);
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(34, 1, 0.1, 400);
    const air = new T.Color('#f7f8f5');
    const sea = new T.Color('#176b83');
    const ground = new T.Color('#a58f6d');
    scene.background = air.clone();
    scene.fog = new T.Fog(air.clone(), 45, 130);
    const { ambient, sun } = kit.light(scene);
    const model = kit.tiers(scene, TIERS);
    const { pods, holes, plants } = model;
    const lines = kit.net();
    const water = kit.sea(sun);
    scene.add(lines, water);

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

    const look = new T.Vector3();
    let shown = -1;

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
          model.pose(pods, index, angle, radius, y, scale);
          model.pose(holes, index, angle, radius, y, scale);
          const dry = clamp((y + 0.2) / 0.8);
          model.pose(plants, index, angle + Math.PI / PODS, RADIUS + 1.35 + (i % 3) * 0.15, y + 0.15, green * dry * (1.25 + (i % 4) * 0.2), i * 1.7);
        }
      }
      model.update();
      plants.visible = green > 0.01;
      lines.position.y = top;
      lines.material.opacity = 0.6 * ease((t - 2) / 0.4);
      lines.visible = lines.material.opacity > 0.01;
    }

    PodKit.loop(root, (now) => {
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
    });

    const size = () => {
      renderer.setSize(stage.clientWidth, stage.clientHeight, false);
      camera.aspect = stage.clientWidth / stage.clientHeight;
      camera.updateProjectionMatrix();
    };
    const resize = new ResizeObserver(size);
    resize.observe(stage);
    size();
    canvas.addEventListener('webglcontextlost', still);
  }
})();
