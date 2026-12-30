const collections = [
  {
    title: "Sắc ấm ngày đông",
    image: "winter",
    items: [0, 3, 5],
    text: "Áo khoác và áo len cho những ngày se lạnh.",
  },
  {
    title: "Thanh lịch nơi công sở",
    image: "story-0",
    items: [1, 4],
    text: "Hai sắc thái của áo tweed, từ xanh navy đến tím nhạt.",
  },
  {
    title: "Sắc đỏ đêm tiệc",
    image: "story-1",
    items: [2],
    text: "Chất nhung đỏ rượu dưới ánh đèn buổi tối.",
  },
];
const $ = (selector) => document.querySelector(selector);
const link = (url, label, style = "more") =>
  `<a class="${style}" href="#/${url}">${label}</a>`;
const button = (url, label) => link(url, label, "cta dark");
const back = '<a href="#top">Trang chủ</a>';
const empty = (label) =>
  `<div class="empty"><p>${label}</p>${button("san-pham", "Khám phá sản phẩm")}</div>`;

const titles = {
  "san-pham": "Tất cả sản phẩm",
  "bo-suu-tap": "Bộ sưu tập",
  lookbook: "Gợi ý phối đồ",
  "gio-hang": "Giỏ hàng",
  "dat-hang": "Thông tin đặt hàng",
  "yeu-thich": "Yêu thích",
  "gioi-thieu": "Về Kim Oanh",
  "cua-hang": "Cửa hàng & liên hệ",
  "chinh-sach": "Chính sách mua sắm",
  "hoan-tat": "Hoàn tất đặt hàng thử",
};

export function mountPages({
  all,
  photo,
  money,
  likes,
  sizing,
  add,
  save,
  note,
  campaignPhoto,
  getCart,
  categoryPage,
  clearCart,
}) {
  const banner = (item) =>
    `<img src="${campaignPhoto(item.image)}" alt="${item.title}">`;
  const page = $("#page"),
    home = $("#home"),
    baseTitle = document.title;
  let route = "",
    receipt = null;
  const cartTotal = () =>
    getCart().reduce((sum, row) => sum + all[row.id].price * row.qty, 0);
  const cards = (items) =>
    `<div class="tiles">${items.map((p) => `<div class="tile"><a href="#/p/${p.id}"><img src="${photo(p.id)}" alt="${p.color}" loading="lazy"><strong>${p.name}</strong>${money(p.price)}</a><button data-like="${p.id}" aria-pressed="${likes.has(p.id)}" aria-label="Yêu thích ${p.name}">${likes.has(p.id) ? "♥" : "♡"}</button></div>`).join("")}</div>`;
  function product(p) {
    return `<div class="split product-page">
 <div><img class="large" src="${photo(p.id)}" alt="${p.name} màu ${p.color}">
 <div class="thumbs">${["look", "rack"].map((type, i) => `<button data-angle="${type}" aria-pressed="${!i}"><img src="${photo(p.id, type)}" alt="${i ? "Ảnh sản phẩm" : "Ảnh người mẫu"}"></button>`).join("")}
 ${p.id === 2 ? '<button data-action="model">Xoay 360°</button>' : ""}</div></div>
 <div class="buy"><p class="eyebrow">${p.type}</p><h1>${p.name}</h1><p class="price">${money(p.price)}</p>
 <p>Màu sắc · ${p.color}</p><fieldset><legend>Chọn kích cỡ</legend>${["S", "M", "L"].map((s) => `<button data-fit="${s}" aria-pressed="false" ${p.sizes.includes(s) ? "" : "disabled"}>${s}</button>`).join("")}</fieldset>
 <details><summary>Hướng dẫn chọn kích cỡ</summary>${sizing}</details>
 <button class="cta dark" id="addProduct" disabled>Thêm vào giỏ hàng</button>
 <button class="save-look" data-like="${p.id}" aria-pressed="${likes.has(p.id)}">${likes.has(p.id) ? "♥ Đã yêu thích" : "♡ Lưu vào yêu thích"}</button>
 <p>${p.tip}</p><small>Ảnh và giá minh họa. Phụ kiện phối cùng không đi kèm sản phẩm.</small>${link("chinh-sach", "Giao hàng và đổi trả →")}</div></div>
 <h2>Có thể bạn cũng thích</h2>${cards(all.filter((item) => item !== p).slice(0, 3))}`;
  }
  function bindProduct(p) {
    let size;
    page.querySelectorAll("[data-angle]").forEach(
      (b) =>
        (b.onclick = () => {
          page
            .querySelectorAll("[data-angle]")
            .forEach((v) => v.setAttribute("aria-pressed", v === b));
          $(".large").src = photo(p.id, b.dataset.angle);
        }),
    );
    page.querySelectorAll("[data-fit]").forEach(
      (b) =>
        (b.onclick = () => {
          size = b.dataset.fit;
          page
            .querySelectorAll("[data-fit]")
            .forEach((v) => v.setAttribute("aria-pressed", v === b));
          $("#addProduct").disabled = false;
        }),
    );
    $("#addProduct").onclick = () => {
      add(p.id, size, $(".large"));
      $("#page .buy .save-look").insertAdjacentHTML(
        "afterend",
        $("#goBag")
          ? ""
          : '<a class="more" id="goBag" href="#/gio-hang">Xem giỏ hàng →</a>',
      );
    };
  }
  function rows(edit) {
    return getCart()
      .map(({ id, size, qty }, i) => {
        const p = all[id];
        return `<div class="item"><img src="${photo(id)}" alt=""><div><a href="#/p/${id}">${p.name}</a><small>${p.color} · ${money(p.price)}</small>
 ${edit ? `<div class="adjust"><select data-resize="${i}" aria-label="Cỡ ${p.name}">${p.sizes.map((v) => `<option value="${v}" ${size === v ? "selected" : ""}>Cỡ ${v}</option>`).join("")}</select><button aria-label="Giảm số lượng" data-less="${i}" ${qty <= 1 ? "disabled" : ""}>−</button>${qty}<button aria-label="Tăng số lượng" data-more="${i}" ${qty >= 99 ? "disabled" : ""}>+</button></div>` : `Cỡ ${size} · SL ${qty}`}</div>
 <div>${money(qty * p.price)}${edit ? `<button data-delete="${i}">Xóa</button>` : ""}</div></div>`;
      })
      .join("");
  }
  function basket() {
    if (!getCart().length) return empty("Giỏ hàng của bạn đang trống.");
    return `<div class="split"><div>${rows(true)}${link("san-pham", "← Tiếp tục mua sắm")}</div>
 <aside><h2>Tóm tắt đơn hàng</h2><p class="pair">Tạm tính <b>${money(cartTotal())}</b></p><small>Phí giao hàng minh họa được tính ở bước tiếp theo.</small>${button("dat-hang", "Tiến hành đặt hàng thử")}</aside></div>`;
  }
  function checkout() {
    if (!getCart().length)
      return empty("Hãy chọn sản phẩm trước khi đặt hàng thử.");
    return `<form class="split" id="checkout" autocomplete="off"><div>
 <p class="demo">Đây là bản dùng thử. Hãy dùng thông tin giả lập. Không có đơn hàng hay thanh toán thật.</p>
 <label>Họ và tên<input id="buyer" required maxlength="80" pattern=".*\\S.*" placeholder="Ví dụ Nguyễn An"></label>
 <label>Số điện thoại<input id="phone" type="tel" inputmode="numeric" required maxlength="10" pattern="0[0-9]{9}" title="Nhập 10 chữ số bắt đầu bằng 0" placeholder="0900000000"></label>
 <label>Hình thức nhận hàng<select id="delivery"><option value="ship">Giao tận nơi</option><option value="pickup">Nhận tại cửa hàng</option></select></label>
 <label id="addressBox">Địa chỉ nhận hàng<textarea id="address" rows="2" required maxlength="240" aria-label="Địa chỉ nhận hàng" placeholder="Số nhà, tên đường, phường/xã, tỉnh/thành phố"></textarea></label>
 <p id="pay"></p>
 </div><aside><h2>Đơn hàng của bạn</h2><div id="review"></div>${link("gio-hang", "Chỉnh sửa giỏ hàng")}<p class="pair">Tạm tính <span id="subtotal"></span></p><p class="pair">Phí giao hàng <span id="fee"></span></p>
 <p class="pair total" aria-live="polite">Tổng cộng <b id="total"></b></p><button class="cta dark" type="submit">Xác nhận đặt hàng thử</button></aside></form>`;
  }
  function updateInvoice() {
    const ship = $("#delivery").value === "ship",
      fee = ship ? 30000 : 0;
    $("#addressBox").hidden = !ship;
    $("#address").disabled = !ship;
    $("#pay").textContent = ship
      ? "Thanh toán khi nhận hàng · Phí giao hàng mẫu 30.000 ₫."
      : "Thanh toán tại cửa hàng · Địa điểm nhận hàng chưa được xác nhận.";
    $("#review").innerHTML = rows(false);
    $("#subtotal").textContent = money(cartTotal());
    $("#fee").textContent = money(fee);
    $("#total").textContent = money(cartTotal() + fee);
  }
  function bindCheckout() {
    updateInvoice();
    $("#delivery").onchange = updateInvoice;
    $("#address").oninput = (e) =>
      e.target.setCustomValidity(
        e.target.value.trim() ? "" : "Vui lòng nhập địa chỉ nhận hàng.",
      );
    $("#checkout").onsubmit = (e) => {
      e.preventDefault();
      if (!getCart().length) return;
      receipt = {
        count: getCart().reduce((n, r) => n + r.qty, 0),
        total: $("#total").textContent,
        method: $("#delivery").selectedOptions[0].textContent,
      };
      clearCart();
      location.replace("#/hoan-tat");
    };
  }
  const info = {
    "gioi-thieu": `<div class="split story"><img src="${photo(0)}" alt="Áo khoác nâu camel"><div><p class="eyebrow">Kim Oanh Shop</p><h2>Đẹp theo cách của bạn.</h2><p>Từ buổi làm đến buổi hẹn, Kim Oanh chọn những thiết kế nữ dễ phối để bạn mặc theo cách mình thích.</p><p>Thử một chiếc áo tweed với sơ mi cho ngày đi làm, hoặc khoác ngoài áo hai dây khi dạo phố. Trong Lookbook, bạn có thể xem từng cách phối và tìm lại mẫu áo mình thích.</p>${button("lookbook", "Khám phá Lookbook")}</div></div>`,
    "cua-hang": `<div class="split story"><div><h2>Ghé Kim Oanh</h2><p>Địa chỉ, giờ mở cửa và số điện thoại đang chờ shop xác nhận.</p><p>Bản thử chưa kết nối Zalo hoặc Messenger. Bạn có thể sao chép lời nhắn bên cạnh để gửi qua kênh đang liên hệ với shop.</p>${link("chinh-sach", "Thông tin mua sắm →")}</div><aside><h2>Nhờ tư vấn</h2><textarea id="message" aria-label="Lời nhắn tư vấn" rows="5">Chào Kim Oanh, mình muốn được tư vấn về ${
      getCart()
        .map((v) => all[v.id].name + " cỡ " + v.size)
        .join(", ") || "màu sắc và kích cỡ sản phẩm"
    }.</textarea><button id="copy" class="cta dark">Sao chép lời nhắn</button></aside></div>`,
    "chinh-sach": `<div class="copy"><p class="demo">Nội dung dành cho bản trải nghiệm. Shop chưa công bố chính sách bán hàng chính thức.</p><h2>Giao và nhận hàng</h2><p>Phí giao hàng mẫu là 30.000 ₫. Nhận tại cửa hàng được tính 0 ₫ trong bản thử. Không có yêu cầu giao hàng thật.</p><h2>Đổi trả</h2><p>Thời hạn, điều kiện và chi phí đổi trả đang chờ xác nhận. Bạn có thể chuẩn bị câu hỏi cho shop ở trang liên hệ.</p><h2>Thông tin cá nhân</h2><p>Giỏ hàng và mục yêu thích được lưu trong trình duyệt khi được phép. Thông tin người nhận trong biểu mẫu thử không được gửi đến shop hoặc lưu vào giỏ hàng.</p>${link("cua-hang", "Cửa hàng & liên hệ →")}</div>`,
  };
  function view(key, id) {
    switch (key) {
      case "p":
        return product(all[id]);
      case "bo-suu-tap":
        return id === undefined
          ? collections
              .map(
                (item, i) =>
                  `<a class="collection" href="#/bo-suu-tap/${i}">${banner(item)}<div><h2>${item.title}</h2><span>Xem bộ sưu tập →</span></div></a>`,
              )
              .join("")
          : `<p>${collections[id].text}</p>${cards(collections[id].items.map((n) => all[n]))}${link("bo-suu-tap", "← Tất cả bộ sưu tập")}`;
      case "lookbook":
        return all
          .map(
            (p, i) =>
              `<div class="split editorial"><a href="#/p/${p.id}"><img loading="lazy" src="${photo(p.id)}" alt="${p.name}"></a><div><p class="eyebrow">Lookbook　/　0${i + 1}</p><h2>${p.title}</h2><p>${p.tip}</p>${link("p/" + p.id, p.name + " →")}</div></div>`,
          )
          .join("");
      case "yeu-thich":
        return likes.size
          ? cards(all.filter((p) => likes.has(p.id)))
          : empty("Nhấn trái tim để lưu sản phẩm bạn yêu thích.");
      case "gio-hang":
        return basket();
      case "dat-hang":
        return checkout();
      case "hoan-tat":
        return receipt
          ? `<aside class="copy"><p class="eyebrow">Đơn hàng minh họa</p><h2>${receipt.count} sản phẩm · ${receipt.total}</h2><p>${receipt.method}</p><p>Bạn đã hoàn tất trải nghiệm. Shop không nhận đơn và bạn không bị trừ tiền.</p>${button("san-pham", "Tiếp tục mua sắm")}</aside>`
          : empty("Không có đơn hàng thử trong phiên này.");
      default:
        return info[key] || empty("Không tìm thấy trang này.");
    }
  }
  function refresh() {
    if (route === "gio-hang") $("#pageBody").innerHTML = basket();
    if (route === "dat-hang") {
      if (!getCart().length) $("#pageBody").innerHTML = checkout();
      else if ($("#checkout")) updateInvoice();
      else {
        $("#pageBody").innerHTML = checkout();
        bindCheckout();
      }
    }
    if (route === "yeu-thich") $("#pageBody").innerHTML = view(route);
    page.querySelectorAll("[data-like]").forEach((b) => {
      const yes = likes.has(+b.dataset.like);
      b.setAttribute("aria-pressed", yes);
      b.textContent = b.classList.contains("save-look")
        ? yes
          ? "♥ Đã yêu thích"
          : "♡ Lưu vào yêu thích"
        : yes
          ? "♥"
          : "♡";
    });
    document
      .querySelectorAll("#grid [data-like]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", likes.has(+b.dataset.like)),
      );
  }
  page.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset,
      items = getCart();
    if (d.delete !== undefined) items.splice(+d.delete, 1);
    else if (d.more !== undefined) items[+d.more].qty++;
    else if (d.less !== undefined) items[+d.less].qty--;
    else return;
    save();
    refresh();
  });
  page.addEventListener("change", (e) => {
    const i = e.target.dataset.resize;
    if (i === undefined) return;
    const rows = getCart(),
      row = rows[i],
      size = e.target.value;
    const match = rows.find(
      (other) => other !== row && other.id === row.id && other.size === size,
    );
    if (!match) row.size = size;
    else if (match.qty + row.qty > 99) note("Tối đa 99 sản phẩm mỗi cỡ.");
    else {
      match.qty += row.qty;
      rows.splice(+i, 1);
    }
    save();
    refresh();
  });
  function render() {
    $("#notice").textContent = "";
    const hash = location.hash;
    const [key, raw, fit] = hash.startsWith("#/")
      ? hash.slice(2).split("/")
      : [];
    const id =
      raw === undefined ? undefined : /^\d+$/.test(raw) ? Number(raw) : -1;
    route = key || "";
    $("dialog").close();
    $("header").classList.remove("away");
    const catalog = route === "san-pham";
    page.hidden = !route || catalog;
    home.hidden = !page.hidden;
    home.classList.toggle("catalog-only", catalog);
    $("#new h2").textContent = catalog ? "Sản phẩm" : "Hàng mới về";
    let title = Object.hasOwn(titles, key) ? titles[key] : null;
    if (catalog) categoryPage(id >= 0 && id < 4 ? id : 0);
    if (key === "p") title = all[id]?.name;
    if (key === "bo-suu-tap" && raw !== undefined)
      title = collections[id]?.title;
    document.title = route
      ? (title || "Không tìm thấy") + " · Kim Oanh"
      : baseTitle;
    page.replaceChildren();
    if (!page.hidden) {
      page.innerHTML = `<div class="crumb">${back}　/　${key === "p" ? link("san-pham", "Sản phẩm", "") + "　/　" : ""}${title || "Không tìm thấy"}</div>${key !== "p" || !title ? "<h1>" + (title || "Không tìm thấy") + "</h1>" : ""}<div id="pageBody">${title ? view(key, id) : empty("Đường dẫn không hợp lệ.")}</div>`;
      if (key === "p" && title) {
        bindProduct(all[id]);
        if (all[id].sizes.includes(fit))
          page.querySelector("[data-fit=" + fit + "]").click();
      }
      if (key === "dat-hang" && $("#checkout")) bindCheckout();
      if (key === "cua-hang")
        $("#copy").onclick = async () => {
          try {
            await navigator.clipboard.writeText($("#message").value);
            note("Đã sao chép lời nhắn.");
          } catch {
            $("#message").select();
            note("Hãy sao chép phần văn bản đã chọn.");
          }
        };
      page.focus({ preventScroll: true });
    }
    const section = ["#new", "#closet", "#looks"].includes(hash)
      ? $(hash)
      : null;
    if (section) section.scrollIntoView({ behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }
  window.addEventListener("hashchange", render);
  render();
  return refresh;
}
