import { mountPages } from "./pages";
import {
  createIcons,
  ArrowLeft,
  ArrowRight,
  Heart,
  Menu,
  X,
  ShoppingBag,
  SlidersHorizontal,
  Search,
  Trash2,
} from "lucide";
import { gsap } from "gsap";
import { products as all, clean, money } from "./catalog";
const $ = (s) => document.querySelector(s);
const icons = () =>
  createIcons({
    icons: {
      ArrowLeft,
      ArrowRight,
      Heart,
      Menu,
      X,
      ShoppingBag,
      SlidersHorizontal,
      Search,
      Trash2,
    },
    attrs: { "stroke-width": 1.5 },
  });
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function animate(target) {
  if (!reduced.matches)
    gsap.fromTo(
      target,
      { opacity: 0.3, y: 12 },
      { y: 0, opacity: 1, duration: 0.48, overwrite: true },
    );
}
const photo = (id, type = "look") => "./assets/" + type + "-" + id + ".webp";
const wrap = (v, n = all.length) => (v + n) % n;
const dialog = $("dialog");
const content = $("#content");
let viewer;
function stopViewer() {
  viewer?.dispose();
  viewer = null;
}
dialog.addEventListener("close", stopViewer);
function show(title, body, kind = "") {
  stopViewer();
  toggleMenu(false);
  dialog.className = kind;
  content.innerHTML = '<h2 id="title">' + title + "</h2>" + body;
  icons();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
const close = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target === dialog) close();
};
const read = (k) => {
  try {
    const v = JSON.parse(localStorage.getItem(k));
    if (Array.isArray(v)) return v;
  } catch {}
  return [];
};
const likes = new Set(
  read("ko-favorites").filter((i) => Number.isInteger(i) && all[i]),
);
let cart = read("ko-cart").filter(
  (v) =>
    v &&
    Number.isInteger(v.id) &&
    all[v.id]?.sizes.includes(v.size) &&
    Number.isInteger(v.qty) &&
    v.qty > 0 &&
    v.qty <= 99,
);
function save() {
  $("#count").textContent = cart.reduce((n, v) => n + v.qty, 0);
  $("[data-action=likes]").classList.toggle("filled", !!likes.size);
  try {
    localStorage.setItem("ko-cart", JSON.stringify(cart));
    localStorage.setItem("ko-favorites", JSON.stringify([...likes]));
  } catch {}
}
let timer;
function note(msg) {
  clearTimeout(timer);
  $("#notice").textContent = msg;
  timer = setTimeout(() => ($("#notice").textContent = ""), 2600);
}
const slides = [
  ["winter", "Bộ sưu tập mùa đông", "Sắc ấm", "ngày đông", 0],
  ["story-0", "Phong cách công sở", "Thanh lịch", "nơi công sở", 1],
  ["story-1", "Bộ sưu tập mùa lễ hội", "Sắc đỏ", "đêm tiệc", 2],
];
const campaignPhoto = (img) => "./assets/" + img + ".webp";
let slide = 0;
function changeSlide(d) {
  slide = wrap(slide + d, 3);
  const [img, label, a, b, id] = slides[slide];
  $("#campaign").src = campaignPhoto(img);
  if (!reduced.matches)
    gsap.fromTo(
      "#campaign",
      { scale: 1.07, opacity: 0.6 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.95,
        ease: "power2.out",
        overwrite: true,
      },
    );
  $("#campaign").alt = all[id].name;
  $("#edition").textContent = label;
  $("h1").innerHTML = a + " <em>" + b + "</em>";
  $("#current").textContent = "0" + (slide + 1);
  $(".meter b").style.width = ((slide + 1) * 100) / 3 + "%";
  animate(".intro");
}
$("#discover").onclick = (e) => {
  if (slide) {
    e.preventDefault();
    detail(slides[slide][4]);
  } else reset();
};
const categories = ["Tất cả", ...new Set(all.map((p) => p.type))];
const mega = $("#mega"),
  header = $("header");
function toggleMenu(open) {
  mega.hidden = !open;
  $("[data-action=shopMenu]").setAttribute("aria-expanded", open);
}
const links = categories
  .map(
    (label, i) =>
      `<a href="#/san-pham/${i}" data-category="${i}">${i ? label : "Tất cả sản phẩm"}</a>`,
  )
  .join("");
const browse =
  '<a href="#/bo-suu-tap">Bộ sưu tập</a><a href="#/lookbook">Lookbook</a><a href="#/cua-hang">Cửa hàng &amp; liên hệ</a>';
mega.innerHTML = `<div><p class="eyebrow">Danh mục</p>${links}</div><div><p class="eyebrow">Khám phá</p>${browse}<a href="#closet">Tủ đồ 3D</a><a href="#looks">Gợi ý phối đồ</a><button data-action="model">Đầm nhung 360°</button></div>${[1, 2].map((id) => `<button data-id="${id}"><img src="${photo(id)}" alt="">${all[id].title}</button>`).join("")}`;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !mega.hidden) {
    toggleMenu(false);
    $("[data-action=shopMenu]").focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!header.contains(e.target)) toggleMenu(false);
});
header.addEventListener("pointerleave", (event) => {
  if (event.pointerType === "mouse" && !mega.hidden && !mega.contains(document.activeElement))
    toggleMenu(false);
});
window.matchMedia("(max-width: 800px)").addEventListener("change", () => toggleMenu(false));
let lastY = 0;
window.addEventListener(
  "scroll",
  () => {
    if (Math.abs(scrollY - lastY) < 8) return;
    if (!mega.hidden) toggleMenu(false);
    header.classList.toggle(
      "away",
      scrollY > 150 && scrollY > lastY && mega.hidden && !dialog.open,
    );
    lastY = scrollY;
  },
  { passive: true },
);
const prices = [
  "Mọi mức giá",
  "Dưới 250.000 ₫",
  "250.000 – 350.000 ₫",
  "Trên 350.000 ₫",
];
let category = 0,
  size = "",
  order = "",
  color = "",
  price = 0;
function reset() {
  category = price = 0;
  size = order = color = "";
  grid();
}
function matches(p, sz, cost, shade) {
  return (
    (!category || p.type === categories[category]) &&
    (!sz || p.sizes.includes(sz)) &&
    (!shade || shade === p.color) &&
    [
      true,
      p.price < 250000,
      p.price >= 250000 && p.price <= 350000,
      p.price > 350000,
    ][cost]
  );
}
const reveal = new IntersectionObserver((entries) =>
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    reveal.unobserve(target);
    animate(target);
  }),
);
function grid() {
  reveal.disconnect();
  $("#tabs").innerHTML = categories
    .map(
      (v, i) =>
        `<button data-tab="${i}" aria-pressed="${category === i}">${v}</button>`,
    )
    .join("");
  const items = all.filter((p) => matches(p, size, price, color));
  if (order) items.sort((a, b) => (a.price - b.price) * Number(order));
  const filters = [
    size && "Cỡ " + size,
    color,
    price && prices[price],
    order && (order === "1" ? "Giá tăng dần" : "Giá giảm dần"),
  ].filter(Boolean);
  $("#summary").innerHTML = filters.length
    ? `${items.length} sản phẩm · ${filters.join(" · ")} <button data-action="reset">Xóa bộ lọc ×</button>`
    : "";
  $("#grid").innerHTML =
    items
      .map(
        (p) => `<article>
 <button data-id="${p.id}" class="product" aria-label="Xem nhanh ${p.name}"><div class="frame"><img src="${photo(p.id)}" loading="lazy" alt="${p.color}"><img src="${photo(p.id, "rack")}" loading="lazy" alt=""><span class="peek">Xem nhanh</span></div>
 </button><a class="product-link" href="#/p/${p.id}">${p.name}<small>${money(p.price)}</small></a>
 <button class="love" data-like="${p.id}" aria-label="Yêu thích ${p.name}" aria-pressed="${likes.has(p.id)}"><i data-lucide="heart"></i></button>
 <button data-quick="${p.id}" class="quick" aria-label="Thêm nhanh ${p.name}" aria-expanded="false">＋</button>
 <div class="sizes" hidden>Chọn cỡ để thêm ${p.sizes.map((v) => `<button data-add="${p.id}" data-variant="${v}">${v}</button>`).join("")}</div></article>`,
      )
      .join("") ||
    "<p>Chưa có mẫu phù hợp. Bạn thử chọn màu hoặc kích cỡ khác nhé.</p>";
  document.querySelectorAll("article").forEach((el) => reveal.observe(el));
  icons();
}
function filter() {
  show(
    "Bộ lọc",
    `<form id="filters">
 <label>Màu sắc<select name="color"><option value="">Tất cả màu</option>${[...new Set(all.map((p) => p.color))].map((c) => `<option>${c}</option>`).join("")}</select></label>
 <label>Kích cỡ<select name="size"><option value="">Tất cả kích cỡ</option><option>S</option><option>M</option><option>L</option></select></label>
 <label>Khoảng giá<select name="price">${prices.map((v, i) => `<option value="${i}">${v}</option>`).join("")}</select></label>
 <label>Sắp xếp<select name="order"><option value="">Mới nhất</option><option value="1">Giá tăng dần</option><option value="-1">Giá giảm dần</option></select></label>
 <button class="cta dark"></button><button type="button" data-action="reset">Xóa bộ lọc</button></form>`,
  );
  const form = $("#filters"),
    fields = form.elements;
  for (const [k, v] of Object.entries({ size, order, color, price }))
    fields[k].value = v;
  form.onchange = () => {
    const n = all.filter((p) =>
      matches(p, fields.size.value, fields.price.value, fields.color.value),
    ).length;
    $("#filters .cta").textContent = n
      ? "Xem " + n + " sản phẩm"
      : "Áp dụng · 0 sản phẩm";
  };
  form.onchange();
  form.onsubmit = (e) => {
    e.preventDefault();
    size = fields.size.value;
    color = fields.color.value;
    price = +fields.price.value;
    order = fields.order.value;
    grid();
    close();
  };
}
function list(items, heart = false) {
  return (
    items
      .map(
        (p) =>
          `<div class="line"><button data-id="${p.id}"><img alt="" src="${photo(p.id)}"><span>${p.name}<small>${p.color} · ${money(p.price)}</small></span></button>${heart ? `<button aria-label="Bỏ yêu thích" data-like="${p.id}"><i data-lucide="x"></i></button>` : ""}</div>`,
      )
      .join("") || "<p>Chưa có sản phẩm phù hợp.</p>"
  );
}
function search() {
  show(
    "Tìm kiếm",
    '<input type="search" placeholder="Tìm theo tên, loại hoặc màu sắc…" aria-label="Tìm sản phẩm"><div id="results"></div>',
  );
  const field = $("#content input");
  field.oninput = () =>
    ($("#results").innerHTML = list(
      all.filter((p) =>
        clean(p.name + " " + p.color).includes(clean(field.value)),
      ),
    ));
  field.oninput();
  field.focus();
}
function favorites() {
  show(
    "Yêu thích",
    '<a class="more" href="#/yeu-thich">Xem danh sách yêu thích →</a>' +
      (likes.size
        ? list(
            all.filter((p) => likes.has(p.id)),
            true,
          )
        : "Nhấn biểu tượng trái tim để lưu sản phẩm yêu thích."),
    "favorites",
  );
}
const sizing =
  "<p>Số đo tham khảo (cm) · Ngực / Eo / Hông</p><p>S　80–84 / 60–64 / 86–90<br>M　85–89 / 65–69 / 91–95<br>L　90–94 / 70–74 / 96–100</p>";
function detail(id) {
  const p = all[id];
  show(
    p.name,
    `<button class="view" aria-label="Chuyển ảnh sản phẩm"><img src="${photo(id)}" alt="${p.name}"></button>
 <div class="details"><div class="flex gap-2">${["Ảnh người mẫu", "Ảnh sản phẩm"].map((s, i) => `<button aria-pressed="${!i}" data-pic="${i}">${s}</button>`).join("")}</div>
 <p>${money(p.price)} · ${p.color}</p><p>${p.tip}</p>${id === 2 ? '<button id="rotateDress">Xem đầm 360° ↗</button>' : ""}
 <fieldset><legend>Chọn kích cỡ</legend>${["S", "M", "L"].map((s) => `<button ${p.sizes.includes(s) ? "" : "disabled"} aria-pressed="false" data-size="${s}">${s}</button>`).join("")}</fieldset>
 <details><summary>Hướng dẫn chọn kích cỡ</summary>${sizing}</details>
 <button class="cta dark" id="add" disabled>Thêm vào giỏ hàng <i data-lucide="shopping-bag"></i></button><small>Sản phẩm minh họa · Chưa mở bán</small><a class="more" href="#/p/${p.id}">Xem trang sản phẩm →</a></div>`,
    "detail",
  );
  if (id === 2) $("#rotateDress").onclick = () => openModel(selected);
  let selected,
    angle = 0;
  function swap(i) {
    angle = i;
    $(".view img").src = photo(id, i ? "rack" : "look");
    document
      .querySelectorAll("[data-pic]")
      .forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  }
  $(".view").onclick = () => swap(1 - angle);
  document
    .querySelectorAll("[data-pic]")
    .forEach((b, j) => (b.onclick = () => swap(j)));
  const buttons = document.querySelectorAll("#content [data-size]");
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        selected = b.dataset.size;
        $("#content .more").href = "#/p/" + id + "/" + selected;
        buttons.forEach((v) => v.setAttribute("aria-pressed", b === v));
        $("#add").disabled = false;
      }),
  );
  $("#add").onclick = () => add(id, selected, $(".view img"));
}
function add(id, selected, image) {
  const p = all[id];
  if (!p.sizes.includes(selected)) return;
  const existing = cart.find((v) => v.id === id && v.size === selected);
  if (existing?.qty >= 99)
    return note("Mỗi kích cỡ chỉ được thêm tối đa 99 sản phẩm.");
  if (existing) existing.qty++;
  else cart.push({ id, size: selected, qty: 1 });
  save();
  const start = image.getBoundingClientRect();
  refreshPages();
  header.classList.remove("away");
  close();
  if (!reduced.matches) {
    const end = $("[data-action=bag]").getBoundingClientRect();
    const flying = new Image();
    flying.alt = "";
    flying.src = photo(id, "rack");
    flying.className = "fly";
    document.body.append(flying);
    animateBag(flying, start, end);
  }
  note("Đã thêm " + p.name + " (cỡ " + selected + ") vào giỏ hàng");
}
function bag(refresh = false) {
  const lines = cart
    .map(
      ({ id, size, qty }, i) =>
        `<div class="line"><img src="${photo(id)}" alt=""><div>${all[id].name}<small>Cỡ ${size} · ${money(all[id].price * qty)}</small><div class="flex items-center"><button data-dec="${i}" aria-label="Giảm" ${qty === 1 ? "disabled" : ""}>−</button>${qty}<button data-inc="${i}" aria-label="Tăng" ${qty === 99 ? "disabled" : ""}>+</button></div></div><button data-remove="${i}" aria-label="Xóa"><i data-lucide="trash-2"></i></button></div>`,
    )
    .join("");
  show(
    "Giỏ hàng",
    (lines
      ? `${lines}<p>Tạm tính　${money(cart.reduce((s, v) => s + all[v.id].price * v.qty, 0))}</p><a class="cta dark" href="#/gio-hang">Xem giỏ hàng</a><a class="more" href="#/dat-hang">Đặt hàng thử →</a>`
      : "<p>Giỏ hàng của bạn đang trống.</p>") +
      '<a href="#/san-pham" class="more">Tiếp tục mua sắm</a>',
    "bagDrawer",
  );
  if (!refresh && !reduced.matches)
    gsap.fromTo(
      dialog,
      { xPercent: 100 },
      { xPercent: 0, duration: 0.32, clearProps: "transform" },
    );
}
let rack = 0,
  look = 1,
  scene;
function setRack(i) {
  rack = wrap(i);
  const p = all[rack];
  $("#piece").innerHTML = p.name + "<small>" + money(p.price) + "</small>";
  $("#fallback").src = photo(rack, "rack");
  scene?.select(rack);
  if (wearing) portrait();
}
function setLook(i) {
  look = wrap(i);
  const p = all[look];
  $("#portraits").innerHTML = [-1, 0, 1]
    .map(
      (n) =>
        `<button data-look="${n}"><img loading="lazy" src="${photo(wrap(i + n))}" alt="${all[wrap(i + n)].name}"></button>`,
    )
    .join("");
  $("#lookTitle").textContent = p.title;
  $("#lookCta").textContent = "Xem " + p.type.toLocaleLowerCase("vi-VN");
  $("#caption").textContent = p.tip;
  $("#lookIndex").textContent = "0" + (look + 1) + " / 06";
  animate("#portraits");
}
function swipe(node, move) {
  let x, y;
  node.addEventListener(
    "touchstart",
    (e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    },
    { passive: true },
  );
  node.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0],
      d = x - t.clientX;
    if (Math.abs(d) > 45 && Math.abs(d) > Math.abs(y - t.clientY))
      move(Math.sign(d));
  });
}
let wearing = false;
const stage = $("#stage"),
  worn = new Image();
worn.className = "worn";
worn.hidden = true;
stage.append(worn);
function portrait() {
  worn.src = photo(rack);
  worn.alt = all[rack].name + " trên người mẫu";
  animate(worn);
}
$("#wear").onclick = () => {
  wearing = !wearing;
  stage.classList.toggle("on-model", wearing);
  worn.hidden = !wearing;
  $("#wear").textContent = wearing ? "Xem trên móc" : "Xem người mẫu";
  $("#wear").setAttribute("aria-pressed", wearing);
  if (wearing) portrait();
  else animate(stage);
};
$("#zoom").onclick = () => {
  const on = stage.classList.toggle("zoomed");
  $("#zoom").textContent = on ? "Thu nhỏ" : "Phóng to";
  $("#zoom").setAttribute("aria-pressed", on);
};
let origin,
  dragging = false;
stage.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  origin = {
    x: e.clientX,
    y: e.clientY,
    t: performance.now(),
    id: e.pointerId,
  };
};
stage.onpointermove = (e) => {
  if (e.pointerId !== origin?.id) return;
  const dx = e.clientX - origin.x;
  if (
    !dragging &&
    Math.abs(dx) > 7 &&
    Math.abs(dx) > Math.abs(e.clientY - origin.y)
  ) {
    stage.setPointerCapture(e.pointerId);
    dragging = true;
  }
  if (!dragging) return;
  if (!wearing && scene && !reduced.matches)
    scene.drag((dx / stage.clientHeight) * 4.6);
  else if (!reduced.matches)
    stage.style.setProperty("--drag", dx * 0.55 + "px");
};
function endDrag(e) {
  if (e.pointerId !== origin?.id) return;
  if (dragging) {
    const dx = origin.x - e.clientX,
      speed = dx / Math.max(40, performance.now() - origin.t);
    stage.style.removeProperty("--drag");
    const step =
      Math.abs(dx) > 35 || Math.abs(speed) > 0.38 ? Math.sign(dx) : 0;
    setRack(rack + (e.type === "pointercancel" ? 0 : step));
  }
  origin = null;
  dragging = false;
}
stage.onpointerup = stage.onpointercancel = endDrag;
worn.onclick = () => detail(rack);
async function openModel(selected) {
  show(
    "Đầm nhung cổ vuông",
    '<div id="turntable">Đang tải mẫu 3D…</div><div class="turn"><button aria-label="Xoay trái">↶</button><span>Kéo ngang để xoay</span><button aria-label="Xoay phải">↷</button></div><small>Ma-nơ-canh 3D minh họa phom đầm. Vui lòng xem ảnh sản phẩm để đối chiếu.</small><button class="cta dark" id="dressDetail">Xem chi tiết đầm</button>',
    "model",
  );
  const host = $("#turntable");
  $("#dressDetail").onclick = () => {
    if (location.hash.startsWith("#/p/2") && !selected) {
      close();
      return;
    }
    detail(2);
    if (selected)
      document.querySelector('[data-size="' + selected + '"]')?.click();
  };
  function fallback() {
    host.innerHTML = '<img src="' + photo(2) + '" alt="Đầm nhung đỏ">';
    if (host.isConnected)
      $(".turn").textContent =
        "Không thể hiển thị 3D. Bạn đang xem ảnh sản phẩm.";
  }
  try {
    const { studio } = await import("./studio");
    const active = await studio(host, "./assets/velvet.glb", fallback);
    if (!host.isConnected || !dialog.open) {
      active?.dispose();
      return;
    }
    viewer = active;
    if(import.meta.env.DEV){
      const note=host.parentElement.querySelector("small");
      if(active.preview)note.textContent="KO Muse · Bản thử riêng trên trình duyệt này. ";
      const link=document.createElement("a");
      link.href="/muse.html";
      link.textContent=active.preview?"Đổi hoặc xóa mẫu":"Thử nhân vật 3D";
      link.style.textDecoration="underline";
      note.append(" ",link);
    }
    $(".turn button").onclick = () => active.rotate(-Math.PI / 4);
    $(".turn button:last-child").onclick = () => active.rotate(Math.PI / 4);
  } catch {
    fallback();
  }
}
swipe($("#portraits"), (d) => setLook(look + d));
swipe($("#hero"), changeSlide);
const actions = {
  close,
  search,
  likes: favorites,
  bag,
  filter,
  reset: () => {
    reset();
    if (location.hash.startsWith("#/san-pham"))
      history.replaceState(null, "", "#/san-pham");
    close();
  },
  menu: () =>
    show(
      "Khám phá",
      links +
        browse +
        '<a href="#closet">Tủ đồ 3D</a><a href="#looks">Gợi ý phối đồ</a><button data-action="model">Xem đầm 360°</button>',
      "mobileMenu",
    ),
  shopMenu: () => toggleMenu(mega.hidden),
  model: () => openModel(),
  sizing: () => show("Hướng dẫn chọn kích cỡ", sizing),
  rackDetail: () => detail(rack),
  lookDetail: () => detail(look),
};
$("#piece").onclick = actions.rackDetail;
$("#fallback").onclick = actions.rackDetail;
document.addEventListener("click", (e) => {
  const link = e.target.closest("a");
  if (link || !e.target.closest("header")) toggleMenu(false);

  if (link && dialog.open) close();
  const previous = $("[data-quick][aria-expanded=true]");
  if (previous) {
    previous.setAttribute("aria-expanded", false);
    previous.nextElementSibling.hidden = true;
  }
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.quick && previous !== b) {
    b.setAttribute("aria-expanded", true);
    b.nextElementSibling.hidden = false;
  }
  if (d.add) add(+d.add, d.variant, b.closest("article").querySelector("img"));
  if (d.action) actions[d.action]();
  if (d.slide) changeSlide(+d.slide);
  if (d.tab) {
    category = +d.tab;
    if (location.hash.startsWith("#/san-pham"))
      history.replaceState(null, "", "#/san-pham/" + category);
    grid();
  }
  if (d.id) detail(+d.id);
  if (d.rack) setRack(rack + Number(d.rack));
  if (d.look) +d.look ? setLook(look + Number(d.look)) : detail(look);
  if (d.like) {
    const id = +d.like;
    if (likes.has(id)) likes.delete(id);
    else likes.add(id);
    save();
    b.setAttribute("aria-pressed", likes.has(id));
    refreshPages();
    if (dialog.open) {
      grid();
      favorites();
    }
  }
  if (d.remove || d.inc || d.dec) {
    if (d.remove) cart.splice(+d.remove, 1);
    else cart[+(d.inc || d.dec)].qty += d.inc ? 1 : -1;
    const top = dialog.scrollTop;
    save();
    refreshPages();
    bag(true);
    dialog.scrollTop = top;
  }
});
save();
grid();
setRack(0);
setLook(1);
const observer = new IntersectionObserver(
  (entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    observer.disconnect();
    if (!reduced.matches)
      import("./rack")
        .then(({ mount }) =>
          mount(
            $("#stage"),
            all.map((p) => photo(p.id, "rack")),
            (i) => (i === rack ? detail(i) : setRack(i)),
          ),
        )
        .then((s) => {
          scene = s;
          setRack(rack);
        })
        .catch(() => ($("#fallback").hidden = false));
  },
  { rootMargin: "300px" },
);
observer.observe($("#stage"));
const refreshPages = mountPages({
  all,
  photo,
  money,
  likes,
  sizing,
  add,
  save,
  note,
  campaignPhoto,
  getCart: () => cart,
  categoryPage(i) {
    category = i;
    size = order = color = "";
    price = 0;
    grid();
  },
  clearCart() {
    cart = [];
    save();
  },
});

function animateBag(flying, start, end) {
  const paper = document.createElement("div");
  paper.className = "paper-bag";
  paper.innerHTML =
    '<div class="bag-face"><img alt="" src="./assets/KO-Charcoal.svg"></div><div class="bag-side"></div><div class="bag-back"></div><div class="bag-floor"></div>';
  document.body.append(paper);
  const left = innerWidth / 2 - 49,
    top = innerHeight * 0.55;
  gsap
    .timeline({
      onComplete: () => {
        flying.remove();
        paper.remove();
      },
    })
    .fromTo(
      paper,
      {
        left,
        top: top + 50,
        opacity: 0,
        transformPerspective: 540,
        rotationY: -52,
        rotationX: -20,
      },
      { top, opacity: 1, rotationY: -22, rotationX: -9, duration: 0.35 },
    )
    .fromTo(
      flying,
      {
        left: start.left + start.width / 2 - 60,
        top: start.top + start.height / 2 - 60,
      },
      { left: left - 11, top: top - 135, duration: 0.34 },
      0,
    )
    .to(flying, {
      top: top - 20,
      scale: 0.3,
      duration: 0.24,
      ease: "power2.in",
    })
    .set(flying, { opacity: 0 })
    .to(paper, {
      left: end.left - 27,
      top: end.top - 23,
      scale: 0.1,
      opacity: 0,
      duration: 0.42,
      ease: "power2.inOut",
    });
}
