import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Development only. A local GLB must never fetch textures from remote URLs.
export async function parse(bytes) {
  if (
    bytes.byteLength > 30000000 ||
    new DataView(bytes).getUint32(0, true) !== 0x46546c67
  )
    throw Error("Invalid GLB");
  const manager = new T.LoadingManager();
  manager.setURLModifier((url) => {
    if (/^(blob:|data:)/.test(url)) return url;
    throw Error("Only embedded assets are supported");
  });
  return (await new GLTFLoader(manager).parseAsync(bytes, "")).scene;
}

export async function localMuse(value) {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open("ko-muse-preview", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("models");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(
        "models",
        value === undefined ? "readonly" : "readwrite",
      );
      const models = tx.objectStore("models");
      const req =
        value === undefined
          ? models.get("velvet")
          : value === null
            ? models.delete("velvet")
            : models.put(value, "velvet");
      tx.oncomplete = () => resolve(req.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function previewModel() {
  const record = await localMuse();
  if (!record) return;
  const scene = await parse(record.bytes);
  const box = new T.Box3().setFromObject(scene, true);
  const size = box.getSize(new T.Vector3());
  const scale = Math.min(1.74 / size.y, 0.96 / Math.hypot(size.x, size.z));
  if (!Number.isFinite(scale) || scale <= 0) throw Error("Empty model");
  const center = box.getCenter(new T.Vector3());
  scene.position.sub(center);
  const model = new T.Group();
  model.add(scene);
  model.scale.setScalar(scale);
  model.position.y = (scale * size.y) / 2;
  return model;
}
