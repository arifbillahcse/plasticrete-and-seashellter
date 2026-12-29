/**
 * A schematic of the Seashellter ring: 36 hexagonal pods per tier, seen from slightly above.
 * World units: ring radius = 1, z = 0 is the waterline. The view is orthographic.
 */
const PODS = 36;
const STEP = (Math.PI * 2) / PODS; // 10 degree facets
const HEX = (2 * Math.tan(STEP / 2)) / Math.sqrt(3); // hexagon radius at which neighbours touch
const RISE = HEX * 1.5; // height of one honeycomb course
const TILT = 0.3;
const FRONT = -1.3; // where the water is cut away
const ABOVE = 0.38; // illustrative share of the structure above water
const LIGHT = [-0.45, -0.45, 0.77];

const SAND = [240, 214, 150];
const STAGES = [
    ['Stage 1: close the ring', 'Thirty-six buoyant pods bolt edge to edge into a ring. Tension lines cross the opening and hold its shape, with a calm lagoon inside.'],
    ['Stage 2: build down', 'A new course of pods goes in underneath. Its buoyancy pushes the first ring up out of the water, so the joints can be made at the surface.'],
    ['Stage 3: deeper and higher', 'Each new course lifts the top further above storm surge, and puts more pod surface below for oysters, mussels and young fish.'],
    ['Stage 3: deeper and higher', 'The structure reaches deeper as it rises. The design relies on that depth for steadiness in rough water.'],
    ['Stage 4: ready to link', 'At its planned height and depth, a ring can be joined to others by floating walkways, forming a living breakwater.'],
];

const project = ([x, y, z]) => [x, -z * Math.cos(TILT) - y * Math.sin(TILT)];

function podFaces(angle, z) {
    const radial = [Math.sin(angle), -Math.cos(angle)];
    const side = [Math.cos(angle), Math.sin(angle)];
    const hex = (r, size) =>
        Array.from({ length: 6 }, (_, k) => {
            const a = Math.PI / 6 + (k * Math.PI) / 3;
            const s = Math.cos(a) * size;
            return [radial[0] * r + side[0] * s, radial[1] * r + side[1] * s, z + Math.sin(a) * size];
        });
    // Tapered at both ends, like the elongated hexagonal pods in Pete's renders.
    const rings = [hex(1.13, HEX * 0.42), hex(1, HEX * 0.98), hex(0.84, HEX * 0.82), hex(0.74, HEX * 0.4)];
    const faces = [];
    for (let i = 0; i < 3; i++) {
        for (let k = 0; k < 6; k++) {
            const n = (k + 1) % 6;
            faces.push({ points: [rings[i][k], rings[i][n], rings[i + 1][n], rings[i + 1][k]] });
        }
    }
    faces.push({ points: rings[0], opening: true }, { points: [...rings[3]].reverse(), opening: true });
    const centre = [radial[0] * 0.93, radial[1] * 0.93, z];
    return faces.map((face) => ({ ...face, normal: outward(face.points, centre) }));
}

function outward(p, centre) {
    const u = p[1].map((v, i) => v - p[0][i]);
    const w = p[2].map((v, i) => v - p[0][i]);
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const length = Math.hypot(...n) || 1;
    n = n.map((v) => v / length);
    const away = n.reduce((sum, v, i) => sum + v * (p[0][i] - centre[i]), 0);
    return away < 0 ? n.map((v) => -v) : n;
}

/** Keep the part of a polygon above (sign 1) or below (sign -1) the waterline. */
function clip(points, sign) {
    const out = [];
    points.forEach((a, i) => {
        const b = points[(i + 1) % points.length];
        const da = a[2] * sign;
        const db = b[2] * sign;
        if (da >= 0) out.push(a);
        if (da >= 0 !== db >= 0) out.push(a.map((v, k) => v + ((b[k] - v) * da) / (da - db)));
    });
    return out;
}

export function mountRing(root) {
    const canvas = root.querySelector('canvas');
    const input = root.querySelector('input');
    const output = root.querySelector('output');
    const ctx = canvas.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let shown = Number(input.value);
    let frame = 0;

    function draw() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        const scale = Math.min(width / 2.5, height / 1.62);
        const ox = width / 2;
        const oy = height * 0.45;
        const at = (p) => {
            const [x, y] = project(p);
            return [ox + x * scale, oy + y * scale];
        };
        const trace = (points) => {
            ctx.beginPath();
            points.forEach((p, i) => (i ? ctx.lineTo(...at(p)) : ctx.moveTo(...at(p))));
            ctx.closePath();
        };

        const horizon = at([0, 1.75, 0])[1];
        const cut = at([0, FRONT, 0])[1];

        // Structure: `shown` may be fractional while a new tier slides in from below.
        const top = shown * RISE * ABOVE + HEX * 0.4;
        const pods = [];
        for (let tier = 0; tier < Math.ceil(shown - 0.001); tier++) {
            const z = top - HEX - tier * RISE;
            const fade = Math.min(1, shown - tier);
            for (let i = 0; i < PODS; i++) {
                const angle = (i + (tier % 2) / 2) * STEP;
                pods.push({ depth: -Math.cos(angle), z, fade, faces: podFaces(angle, z) });
            }
        }
        // Far pods first; within a column, lower tiers first because the view is from above.
        pods.sort((a, b) => b.depth - a.depth || a.z - b.z);

        const paint = (list, sign) => {
            for (const pod of list) {
                ctx.globalAlpha = pod.fade;
                for (const face of pod.faces) {
                    const facing = -face.normal[1] * Math.cos(TILT) + face.normal[2] * Math.sin(TILT);
                    if (facing <= 0) continue;
                    const points = clip(face.points, sign);
                    if (points.length < 3) continue;
                    const light = 0.52 + 0.5 * Math.max(0, face.normal.reduce((s, v, i) => s + v * LIGHT[i], 0));
                    const shade = face.opening ? 0.24 : light;
                    ctx.fillStyle = `rgb(${SAND.map((c) => Math.min(255, c * shade)).join(' ')})`;
                    trace(points);
                    ctx.fill();
                    ctx.strokeStyle = 'rgb(60 44 20 / .35)';
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }
            ctx.globalAlpha = 1;
        };

        // Sky, then the sea surface.
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
        const surface = ctx.createLinearGradient(0, horizon, 0, cut);
        surface.addColorStop(0, '#e6f3f7');
        surface.addColorStop(1, '#9ccbdc');
        ctx.fillStyle = surface;
        ctx.fillRect(0, horizon, width, cut - horizon);
        const deep = ctx.createLinearGradient(0, cut, 0, height);
        deep.addColorStop(0, '#6fb0c8');
        deep.addColorStop(1, '#07384d');
        ctx.fillStyle = deep;
        ctx.fillRect(0, cut, width, height - cut);

        // Growing lines hang below the lagoon.
        const keel = top - HEX * 2 - (shown - 1) * RISE;
        ctx.strokeStyle = 'rgb(30 92 60 / .75)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 13; i++) {
            const x = -0.6 + i * 0.1;
            const [sx, sy] = at([x, -0.35, keel + 0.05]);
            const length = scale * (0.2 + 0.07 * Math.sin(i * 2.4));
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.bezierCurveTo(sx + 7, sy + length * 0.35, sx - 7, sy + length * 0.7, sx + 3, sy + length);
            ctx.stroke();
        }

        paint(pods, -1);

        // Water in front of everything submerged.
        ctx.fillStyle = 'rgb(122 184 206 / .62)';
        ctx.fillRect(0, horizon, width, cut - horizon);
        const haze = ctx.createLinearGradient(0, cut, 0, height);
        haze.addColorStop(0, 'rgb(74 150 178 / .34)');
        haze.addColorStop(1, 'rgb(7 56 77 / .72)');
        ctx.fillStyle = haze;
        ctx.fillRect(0, cut, width, height - cut);
        ctx.strokeStyle = '#0b5c7d';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, cut);
        ctx.lineTo(width, cut);
        ctx.stroke();

        paint(pods.filter((p) => p.depth > 0), 1);

        // Tension lines: each pod is tied to the one 13 places on, which leaves the lagoon open.
        ctx.strokeStyle = 'rgb(19 33 42 / .42)';
        ctx.lineWidth = 0.9;
        const inner = (i) => [Math.sin(i * STEP) * 0.76, -Math.cos(i * STEP) * 0.76, 0.02];
        ctx.beginPath();
        for (let i = 0; i < PODS; i++) {
            ctx.moveTo(...at(inner(i)));
            ctx.lineTo(...at(inner(i + 13)));
        }
        ctx.stroke();

        ctx.fillStyle = '#07384d';
        ctx.font = `italic 500 ${width < 600 ? 14 : 18}px Archivo, Arial, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('Lagoon', ...at([0, -0.02, 0]));

        paint(pods.filter((p) => p.depth <= 0), 1);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#07384d';
        ctx.fillText('Waterline', Math.max(20, (width - 1200) / 2), cut - 9);
    }

    function describe() {
        const tiers = Number(input.value);
        const [title, text] = STAGES[tiers - 1];
        const strong = document.createElement('b');
        strong.textContent = title;
        output.replaceChildren(strong, text);
        input.setAttribute('aria-valuetext', `${tiers} ${tiers === 1 ? 'tier' : 'tiers'} of pods`);
    }

    function step() {
        const gap = Number(input.value) - shown;
        if (Math.abs(gap) < 0.01 || still.matches) {
            shown = Number(input.value);
            frame = 0;
        } else {
            shown += gap * 0.14;
            frame = requestAnimationFrame(step);
        }
        draw();
    }

    input.addEventListener('input', () => {
        describe();
        frame ||= requestAnimationFrame(step);
    });
    const resize = new ResizeObserver(draw);
    resize.observe(canvas);
    document.fonts?.ready.then(draw);
    describe();
}
