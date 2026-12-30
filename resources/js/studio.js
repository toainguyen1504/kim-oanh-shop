import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Render on interaction only. The model has no skeletal animation.
export async function studio(host, url, onFailure) {
  const preview = import.meta.env.DEV
    ? await import("./local-muse")
        .then((m) => m.previewModel())
        .catch(() => null)
    : null;
  const model = preview || (await new GLTFLoader().loadAsync(url)).scene;
  if (!host.isConnected) return;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera();
  camera.position.set(0, 1.12, 4);
  camera.lookAt(0, 0.87, 0);
  scene.add(model, new T.HemisphereLight(0xfff8f0, 0xe3c5b0, 1.6));
  for (const [x, y, z, power] of [
    [3, 4, 3, 2],
    [-2, 3, -2, 3],
  ]) {
    const light = new T.DirectionalLight(0xfff4eb, power);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.34, 48),
    new T.MeshBasicMaterial({
      color: 0x49301d,
      transparent: true,
      opacity: 0.18,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  let pending = false,
    alive = true;
  function render() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (alive) renderer.render(scene, camera);
    });
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const half = Math.max(1.02, (0.51 * h) / w);
    Object.assign(camera, {
      top: half,
      bottom: -half,
      left: (-half * w) / h,
      right: (half * w) / h,
      near: 0.1,
      far: 10,
    });
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(w, h, false);
    render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  host.replaceChildren(canvas);
  canvas.setAttribute(
    "aria-label",
    preview
      ? "Nhân vật thử cục bộ. Kéo ngang để xoay."
      : "Ma-nơ-canh mặc đầm nhung đỏ. Kéo ngang hoặc dùng phím mũi tên để xoay.",
  );
  canvas.tabIndex = 0;
  let x;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    x = e.clientX;
  };
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    rotate((e.clientX - x) * 0.016);
    x = e.clientX;
  };
  function rotate(d) {
    model.rotation.y += d;
    render();
  }
  canvas.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      rotate(e.key === "ArrowRight" ? 0.35 : -0.35);
    }
  };
  function dispose() {
    if (!alive) return;
    alive = false;
    observer.disconnect();
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.skeleton?.dispose();
      for (const material of [o.material].flat().filter(Boolean)) {
        for (const map of Object.values(material))
          if (map?.isTexture) {
            map.image?.close?.();
            map.dispose();
          }
        material.dispose();
      }
    });
    renderer.dispose();
    canvas.remove();
  }
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      dispose();
      onFailure();
    },
    { once: true },
  );
  resize();
  return { rotate, dispose, preview: Boolean(preview) };
}
