import * as T from "three";
import { parse, localMuse } from "./local-muse";

const status = document.querySelector("#status");
const views = [];
let angle = 0;
function rotate(value) {
  angle = value;
  for (const button of document.querySelectorAll("[data-angle]"))
    button.setAttribute(
      "aria-pressed",
      String(
        Math.abs(
          Math.cos(angle - (Number(button.dataset.angle) * Math.PI) / 180) - 1,
        ) < 1e-6,
      ),
    );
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

function createView(host, offset = 0) {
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
    pivot.rotation.y = angle + offset;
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
    set(root, nextOffset = offset) {
      const box = new T.Box3().setFromObject(root, true);
      const height = box.max.y - box.min.y;
      if (!(height > 0 && Number.isFinite(height))) {
        release(root);
        throw Error("Empty model");
      }
      offset = nextOffset;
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
async function start() {
  const original = createView(document.querySelector("#original"));
  const bytes = await (await fetch("/assets/velvet.glb")).arrayBuffer();
  original.set(await parse(bytes));
  const candidate = createView(document.querySelector("#candidate"), Math.PI);
  candidate.set(await parse(bytes));
  rotate(0);
  const input = document.querySelector("input");
  const use = document.querySelector("#use"),
    clear = document.querySelector("#clear");
  let current;
  const saved = await localMuse().catch(() => null);
  clear.hidden = !saved;
  clear.onclick = async () => {
    try {
      await localMuse(null);
      location.reload();
    } catch {
      status.textContent = "Không thể xóa mẫu trên máy.";
    }
  };
  use.onclick = async () => {
    try {
      await localMuse(current);
      location.href = "/#/p/2";
    } catch {
      status.textContent =
        "Không lưu được tệp. Kiểm tra dung lượng và quyền lưu trữ.";
    }
  };
  async function load(file, restoring = false) {
    if (!file) return;
    input.value = "";
    use.hidden = true;
    if (file.size > 30000000) {
      status.textContent = "Tệp vượt quá 30 MB.";
      return;
    }
    input.disabled = true;
    status.textContent = "Đang đọc nhân vật…";
    try {
      const bytes = restoring ? file.bytes : await file.arrayBuffer();
      if (new DataView(bytes).getUint32(0, true) !== 0x46546c67)
        throw Error("Invalid GLB");
      candidate.set(await parse(bytes), 0);
      current = { name: file.name, size: file.size, bytes };
      use.hidden = restoring;
      document.querySelector("main > p").textContent =
        "Đầm nhung đỏ · So sánh phom dáng";
      document.querySelector("article h2").textContent = "Ma-nơ-canh";
      document.querySelector("article + article h2").textContent =
        "Nhân vật thử";
      document.querySelector("nav + p").textContent =
        "Kéo ngang để xoay cả hai mẫu.";
      status.textContent =
        file.name + " · " + (file.size / 1e6).toFixed(2) + " MB";
    } catch {
      status.textContent =
        "Không đọc được mẫu. Hãy chọn GLB có nhúng sẵn vật liệu và ảnh.";
    } finally {
      input.disabled = false;
    }
  }
  input.onchange = () => load(input.files[0]);
  if (saved) await load(saved, true);
}
start().catch(() => {
  document.querySelector("input").disabled = true;
  document.querySelector("#candidate").textContent = "Không có bản xem trước.";
  document.querySelector("#original").textContent =
    "Không tải được mẫu gốc. Kiểm tra WebGL và tệp đầm.";
});
