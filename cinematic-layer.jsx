/* global React, THREE */
// CinematicLayer — floating bokeh / particle field rendered with Three.js.
// Warm orange + white glowing motes with a few cool-blue accents, additive
// blending, slow sine-wave drift, and mouse-parallax camera. Transparent
// overlay canvas. Disposes all GPU resources on unmount / re-init.

const { useRef, useEffect } = React;

// soft circular sprite (radial gradient -> transparent)
function makeSprite() {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0.0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.7)");
  grd.addColorStop(0.55, "rgba(255,255,255,0.18)");
  grd.addColorStop(1.0, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, s, s);
  const tex = new THREE.Texture(c);
  tex.needsUpdate = true;
  return tex;
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function CinematicLayer({ warm, cool, count = 220 }) {
  const mountRef = useRef(null);
  const stateRef = useRef({});

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !window.THREE) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const W = () => mount.clientWidth;
    const H = () => mount.clientHeight;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(W(), H());
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, W() / H(), 1, 2000);
    camera.position.z = 520;

    const sprite = makeSprite();
    const warmRgb = hexToRgb(warm);
    const coolRgb = hexToRgb(cool);
    const whiteRgb = [1, 0.96, 0.9];

    const SPREAD_X = 1100;
    const SPREAD_Y = 640;
    const SPREAD_Z = 620;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const base = []; // per-particle drift params

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * SPREAD_X;
      const y = (Math.random() - 0.5) * SPREAD_Y;
      const z = (Math.random() - 0.5) * SPREAD_Z - 60;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // colour mix: ~62% warm, ~26% white, ~12% cool
      const r = Math.random();
      let col;
      if (r < 0.62) col = warmRgb;
      else if (r < 0.88) col = whiteRgb;
      else col = coolRgb;
      // brightness jitter (additive: low = dim mote)
      const b = 0.32 + Math.random() * 0.85;
      colors[i * 3] = col[0] * b;
      colors[i * 3 + 1] = col[1] * b;
      colors[i * 3 + 2] = col[2] * b;

      sizes[i] = 10 + Math.pow(Math.random(), 1.6) * 78;

      base.push({
        x, y, z,
        ax: 12 + Math.random() * 46,        // drift amplitude
        ay: 10 + Math.random() * 40,
        sx: 0.06 + Math.random() * 0.16,    // drift speed
        sy: 0.05 + Math.random() * 0.14,
        px: Math.random() * Math.PI * 2,    // phase
        py: Math.random() * Math.PI * 2,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    // ShaderMaterial so each mote keeps its own size + soft additive glow
    const material = new THREE.ShaderMaterial({
      uniforms: { uTex: { value: sprite }, uScale: { value: H() } },
      vertexShader: `
        attribute float size;
        varying vec3 vColor;
        uniform float uScale;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (uScale / -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform sampler2D uTex;
        varying vec3 vColor;
        void main() {
          vec4 t = texture2D(uTex, gl_PointCoord);
          gl_FragColor = vec4(vColor, 1.0) * t.a;
        }`,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    const points = new THREE.Points(geo, material);
    scene.add(points);

    // mouse parallax
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    function onMove(e) {
      target.x = (e.clientX / window.innerWidth - 0.5);
      target.y = (e.clientY / window.innerHeight - 0.5);
    }
    window.addEventListener("pointermove", onMove, { passive: true });

    function onResize() {
      renderer.setSize(W(), H());
      camera.aspect = W() / H();
      camera.updateProjectionMatrix();
      material.uniforms.uScale.value = H();
    }
    window.addEventListener("resize", onResize);

    const posAttr = geo.attributes.position;
    let raf, t0 = performance.now(), running = true;

    function frame(now) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const t = (now - t0) / 1000;

      if (!reduce) {
        for (let i = 0; i < count; i++) {
          const p = base[i];
          posAttr.array[i * 3] = p.x + Math.sin(t * p.sx + p.px) * p.ax;
          posAttr.array[i * 3 + 1] = p.y + Math.cos(t * p.sy + p.py) * p.ay;
        }
        posAttr.needsUpdate = true;
      }

      // eased parallax
      cur.x += (target.x - cur.x) * 0.045;
      cur.y += (target.y - cur.y) * 0.045;
      camera.position.x = cur.x * 120;
      camera.position.y = -cur.y * 80;
      points.rotation.z = cur.x * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(frame);

    // pause when tab hidden
    function onVis() {
      if (document.hidden) { running = false; cancelAnimationFrame(raf); }
      else if (!running) { running = true; t0 = performance.now() - 0; raf = requestAnimationFrame(frame); }
    }
    document.addEventListener("visibilitychange", onVis);

    stateRef.current = { renderer, geo, material, sprite, scene };

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      geo.dispose();
      material.dispose();
      sprite.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    };
  }, [warm, cool, count]);

  return React.createElement("div", { className: "hero__fx", ref: mountRef });
}

window.CinematicLayer = CinematicLayer;
