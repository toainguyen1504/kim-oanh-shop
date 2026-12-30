import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const status = document.querySelector("#status");
const views = [];
let angle = 0;
function rotate(value) {
  angle = value;
  for (const view of views) view.draw();
}
for (const button of document.querySelectorAll("[data-angle]"))
  button.onclick = () => rotate((Number(button.dataset.angle) * Math.PI) / 180);

function release(root) {
  const resources = new Set();
  root.traverse((o) => {
    if (o.geometry) resources.add(o.geometry);
    for (const m of [o.material].flat().filter(Boolean)) {
      resources.add(m);
      for (const v of Object.values(m)) if (v?.isTexture) resources.add(v);
    }
    o.skeleton?.dispose();
  });
  for (const item of resources) {
    if (item.isTexture) item.image?.close?.();
    item.dispose();
  }
}

function createView(host) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12);
  camera.position.z = 4;
  const scene = new T.Scene(),
    pivot = new T.Group();
  const key = new T.DirectionalLight(0xfff6ed, 2);
  key.position.set(3, 4, 4);
  scene.add(pivot, key, new T.HemisphereLight(0xfffaf4, 0xe5d2c9, 1.7));
  const canvas = renderer.domElement;
  const draw = () => {
    pivot.rotation.y = angle;
    renderer.render(scene, camera);
  };
  const resize = () => {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const half = Math.max(1.11, (0.62 * h) / w);
    Object.assign(camera, {
      top: half,
      bottom: -half,
      left: (-half * w) / h,
      right: (half * w) / h,
    });
    camera.updateProjectionMatrix();
    draw();
  };
  new ResizeObserver(resize).observe(host);
  let last;
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    last = e.clientX;
  };
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    rotate(angle + ((e.clientX - last) * Math.PI) / host.clientWidth);
    last = e.clientX;
  };
  const view = {
    draw,
    set(root) {
      const box = new T.Box3().setFromObject(root, true);
      const height = box.max.y - box.min.y;
      if (!(height > 0 && Number.isFinite(height))) {
        release(root);
        throw Error("Empty model");
      }
      const center = box.getCenter(new T.Vector3());
      root.position.sub(center);
      if (pivot.children.length) release(pivot);
      pivot.clear().add(root);
      pivot.scale.setScalar(2 / height);
      host.replaceChildren(canvas);
      resize();
    },
  };
  views.push(view);
  return view;
}
async function parse(bytes) {
  const manager = new T.LoadingManager();
  manager.setURLModifier((url) => {
    if (/^(blob:|data:)/.test(url)) return url;
    throw Error("Only embedded assets are supported");
  });
  return (await new GLTFLoader(manager).parseAsync(bytes, "")).scene;
}
async function start() {
  const original = createView(document.querySelector("#original"));
  const candidate = createView(document.querySelector("#candidate"));
  const input = document.querySelector("input");
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    input.value = "";
    if (file.size > 30000000) {
      status.textContent = "Tệp vượt quá 30 MB.";
      return;
    }
    input.disabled = true;
    status.textContent = "Đang đọc nhân vật…";
    try {
      const bytes = await file.arrayBuffer();
      if (new DataView(bytes).getUint32(0, true) !== 0x46546c67)
        throw Error("Invalid GLB");
      candidate.set(await parse(bytes));
      status.textContent =
        file.name + " · " + (file.size / 1e6).toFixed(2) + " MB";
    } catch {
      status.textContent =
        "Không đọc được mẫu. Hãy chọn GLB có nhúng sẵn vật liệu và ảnh.";
    } finally {
      input.disabled = false;
    }
  };
  const response = await fetch("/assets/velvet.glb");
  original.set(await parse(await response.arrayBuffer()));
}
start().catch(() => {
  document.querySelector("#original").textContent =
    "Không tải được mẫu gốc. Kiểm tra WebGL và tệp đầm.";
});
