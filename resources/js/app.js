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
function show(title, body, kind = "") {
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
let slide = 0;
function changeSlide(d) {
  slide = wrap(slide + d, 3);
  const [img, label, a, b, id] = slides[slide];
  $("#campaign").src = "./assets/" + img + ".webp";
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
let category = 0,
  size = "",
  order = "";
function reset() {
  category = 0;
  size = order = "";
  grid();
}
function grid() {
  $("#tabs").innerHTML = categories
    .map(
      (v, i) =>
        `<button data-tab="${i}" aria-pressed="${category === i}">${v}</button>`,
    )
    .join("");
  const items = all.filter(
    (p) =>
      (!category || p.type === categories[category]) &&
      (!size || p.sizes.includes(size)),
  );
  if (order) items.sort((a, b) => (a.price - b.price) * Number(order));
  $("#summary").innerHTML =
    size || order
      ? `${items.length} sản phẩm ${size ? "· Cỡ " + size : ""} <button data-action="reset">Xóa bộ lọc ×</button>`
      : "";
  $("#grid").innerHTML =
    items
      .map(
        (p) =>
          `<article><button data-id="${p.id}" class="product"><div class="frame"><img src="${photo(p.id)}" loading="lazy" alt="${p.color}"><img src="${photo(p.id, "rack")}" loading="lazy" alt=""></div><span>${p.name}</span><small>${money(p.price)}</small></button><button class="love" data-like="${p.id}" aria-label="Yêu thích ${p.name}" aria-pressed="${likes.has(p.id)}"><i data-lucide="heart"></i></button></article>`,
      )
      .join("") || "<p>Chưa có mẫu phù hợp.</p>";
  icons();
}
function filter() {
  show(
    "Bộ lọc",
    `<form id="filters"><label>Kích cỡ<select name="size"><option value="">Tất cả kích cỡ</option><option>S</option><option>M</option><option>L</option></select></label><label>Sắp xếp<select name="order"><option value="">Mới nhất</option><option value="1">Giá tăng dần</option><option value="-1">Giá giảm dần</option></select></label><button class="cta dark">Áp dụng</button><button type="button" data-action="reset">Xóa bộ lọc</button></form>`,
  );
  const form = $("#filters");
  form.elements.size.value = size;
  form.elements.order.value = order;
  form.onsubmit = (e) => {
    e.preventDefault();
    size = form.elements.size.value;
    order = form.elements.order.value;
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
  const field = $("input");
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
    likes.size
      ? list(
          all.filter((p) => likes.has(p.id)),
          true,
        )
      : "Nhấn biểu tượng trái tim để lưu sản phẩm yêu thích.",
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
 <p>${money(p.price)} · ${p.color}</p><p>${p.tip}</p>
 <fieldset><legend>Chọn kích cỡ</legend>${["S", "M", "L"].map((s) => `<button ${p.sizes.includes(s) ? "" : "disabled"} aria-pressed="false" data-size="${s}">${s}</button>`).join("")}</fieldset>
 <details><summary>Hướng dẫn chọn kích cỡ</summary>${sizing}</details>
 <button class="cta dark" id="add" disabled>Thêm vào giỏ hàng <i data-lucide="shopping-bag"></i></button><small>Sản phẩm minh họa · Chưa mở bán</small></div>`,
    "detail",
  );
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
  const buttons = document.querySelectorAll("[data-size]");
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        selected = b.dataset.size;
        buttons.forEach((v) => v.setAttribute("aria-pressed", b === v));
        $("#add").disabled = false;
      }),
  );
  $("#add").onclick = () => {
    const existing = cart.find((v) => v.id === id && v.size === selected);
    if (existing?.qty >= 99) return note("Mỗi kích cỡ chỉ được thêm tối đa 99 sản phẩm.");
    if (existing) existing.qty++;
    else cart.push({ id, size: selected, qty: 1 });
    save();
    const start = $(".view img").getBoundingClientRect();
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
  };
}
function bag() {
  const lines = cart
    .map(
      ({ id, size, qty }, i) =>
        `<div class="line"><img src="${photo(id)}" alt=""><div>${all[id].name}<small>Cỡ ${size} · ${money(all[id].price * qty)}</small><div class="flex items-center"><button data-dec="${i}" aria-label="Giảm" ${qty === 1 ? "disabled" : ""}>−</button>${qty}<button data-inc="${i}" aria-label="Tăng" ${qty === 99 ? "disabled" : ""}>+</button></div></div><button data-remove="${i}" aria-label="Xóa"><i data-lucide="trash-2"></i></button></div>`,
    )
    .join("");
  show(
    "Giỏ hàng",
    (lines
      ? `${lines}<p>Tạm tính　${money(cart.reduce((s, v) => s + all[v.id].price * v.qty, 0))}</p><small>Đây là bản dùng thử. Bạn chưa thể đặt hàng.</small>`
      : "<p>Giỏ hàng của bạn đang trống.</p>") +
      '<a href="#new" class="cta dark">Tiếp tục mua sắm</a>',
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
swipe($("#stage"), (d) => setRack(rack + d));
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
    close();
  },
  menu: () => show("Menu", $("#nav").innerHTML, "mobileMenu"),
  sizing: () => show("Hướng dẫn chọn kích cỡ", sizing),
  rackDetail: () => detail(rack),
  lookDetail: () => detail(look),
};
$("#piece").onclick = actions.rackDetail;
$("#fallback").onclick = actions.rackDetail;
document.addEventListener("click", (e) => {
  if (e.target.closest("a") && dialog.open) close();
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.action) actions[d.action]();
  if (d.slide) changeSlide(+d.slide);
  if (d.tab) {
    category = +d.tab;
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
    bag();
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
function animateBag(flying, start, end) {
  const paper = document.createElement("div");
  paper.className = "paper-bag";
  paper.innerHTML = '<img alt="" src="./assets/KO-Charcoal.svg">';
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
      { left, top: top + 50, opacity: 0 },
      { top, opacity: 1, duration: 0.24 },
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
