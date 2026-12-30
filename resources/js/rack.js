import * as T from "three";
import { gsap } from "gsap";

// Garments are shallow curved photo surfaces. The metal rail, hooks and camera
// are rendered in 3D. Keep a DOM control for every action on the canvas.
export async function mount(host, images, pick) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  const canvas = renderer.domElement;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.z = 8;
  const loader = new T.TextureLoader();
  const textures = await Promise.all(
    images.map((path) => loader.loadAsync(path)),
  );
  const metal = new T.MeshStandardMaterial({
    color: 0xb39472,
    metalness: 0.6,
    roughness: 0.33,
  });
  const rod = new T.Mesh(new T.CylinderGeometry(0.038, 0.038, 36, 32), metal);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, 1.91, 0);
  scene.add(rod);
  const light = new T.DirectionalLight(0xfff0de, 3);
  light.position.set(3, 6, 5);
  scene.add(light, new T.HemisphereLight(0xffffff, 0xa07861, 2.3));
  const cloth = new T.PlaneGeometry(3.28, 3.28, 48, 18);
  const vertices = cloth.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      y = vertices.getY(i);
    vertices.setZ(
      i,
      0.12 * (1 - x * x) + 0.035 * Math.sin(11 * x) * (1 - y * 0.45),
    );
  }
  const garments = [...textures, ...textures].map((map) => {
    map.repeat.y = 0.92;
    map.colorSpace = T.SRGBColorSpace;
    const group = new T.Group();
    const hook = new T.Mesh(
      new T.TorusGeometry(0.105, 0.018, 10, 32, Math.PI * 1.55),
      metal,
    );
    hook.position.y = 1.91;
    hook.rotation.z = -Math.PI / 2;
    const stem = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.57), metal);
    stem.position.y = 1.54;
    const item = new T.Mesh(
      cloth,
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        alphaTest: 0.14,
        side: T.DoubleSide,
      }),
    );
    item.position.y = -0.17;
    const pivot = new T.Group();
    pivot.position.y = 1.91;
    item.position.y -= 1.91;
    pivot.add(item);
    group.add(hook, stem, pivot);
    group.userData.pivot = pivot;
    scene.add(group);
    return group;
  });
  let index,
    slot = 0,
    pending = false,
    visible = true,
    active = true;
  // Estimate sustained animation cost, excluding the first frame after idle.
  let quality = Math.min(
      devicePixelRatio,
      navigator.hardwareConcurrency <= 4 ? 1 : 1.6,
    ),
    slow = 0,
    previous = 0;
  const render = () => {
    if (pending || !active || !visible) return;
    pending = true;
    requestAnimationFrame((now) => {
      const elapsed = now - previous;
      previous = now;
      slow = elapsed > 30 && elapsed < 250 ? slow + 1 : 0;
      if (slow >= 5 && quality > 0.8) {
        slow = 0;
        quality = Math.max(0.8, quality - 0.3);
        renderer.setPixelRatio(quality);
      }
      pending = false;
      if (active && visible) renderer.render(scene, camera);
    });
  };
  function select(i) {
    const first = index === undefined;
    const count = images.length;
    slot += first ? i : ((i - index + count * 1.5) % count) - count / 2;
    index = i;
    garments.forEach((g, j) => {
      const n = garments.length;
      const delta = ((j - (slot % n) + n * 1.5) % n) - n / 2;
      const to = { x: delta * 2.58, z: delta ? -0.95 : 0, y: delta ? 0.22 : 0 };
      g.userData.x = to.x;
      const pivot = g.userData.pivot;
      const swing = T.MathUtils.clamp(
        (to.x - g.position.x) * 0.045,
        -0.12,
        0.12,
      );
      if (!first && Math.abs(g.position.x - to.x) < 10) {
        gsap.killTweensOf(pivot.rotation);
        gsap
          .timeline({ onUpdate: render })
          .to(pivot.rotation, { z: swing, duration: 0.15 })
          .to(pivot.rotation, {
            z: 0,
            duration: 1.1,
            ease: "elastic.out(1,.47)",
          });
      }
      const angle = -Math.sign(delta) * 0.8;
      // Wrap outside view, never fly across the selected piece.
      if (first || Math.abs(g.position.x - to.x) > 12) {
        Object.assign(g.position, to);
        g.rotation.y = angle;
      } else {
        const opts = {
          duration: 0.54,
          ease: "power2.out",
          overwrite: true,
          onUpdate: render,
        };
        gsap.to(g.position, { ...opts, ...to });
        gsap.to(g.rotation, { ...opts, y: angle });
      }
    });
    render();
  }
  const ray = new T.Raycaster();
  canvas.onclick = (e) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: ((e.clientX - r.left) * 2) / r.width - 1,
        y: 1 - ((e.clientY - r.top) * 2) / r.height,
      },
      camera,
    );
    const hit = ray.intersectObjects(garments, true)[0];
    if (hit) {
      let root = hit.object;
      while (root.parent !== scene) root = root.parent;
      pick(garments.indexOf(root) % images.length);
    }
  };
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    camera.aspect = w / h;
    camera.position.z = Math.max(8, 6.25 / camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(quality);
    renderer.setSize(w, h, false);
    render();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    render();
  });
  io.observe(host);
  host.append(canvas);
  host.querySelector("img").hidden = true;
  const fallback = () => {
    active = false;
    ro.disconnect();
    io.disconnect();
    canvas.remove();
    host.querySelector("img").hidden = false;
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    textures.forEach((t) => t.dispose());
    renderer.dispose();
  };
  canvas.addEventListener("webglcontextlost", fallback, { once: true });
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener(
    "change",
    fallback,
    { once: true },
  );
  return {
    drag(dx) {
      if (!active) return;
      for (const g of garments) {
        gsap.killTweensOf(g.position);
        g.position.x = g.userData.x + T.MathUtils.clamp(dx, -2.6, 2.6);
        const pivot = g.userData.pivot;
        gsap.killTweensOf(pivot.rotation);
        pivot.rotation.z = T.MathUtils.clamp(-dx * 0.055, -0.1, 0.1);
      }
      render();
    },
    select: (i) => {
      if (active) select(i);
    },
  };
}
