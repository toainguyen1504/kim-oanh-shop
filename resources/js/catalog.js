export const products = [
  [
    "Áo khoác cổ đứng",
    "Áo khoác",
    "Nâu camel",
    250000,
    "Dạo phố ngày đông",
    "Phối áo khoác dáng ngắn với quần suông màu kem và áo hai dây trắng. Kéo khóa hờ để lộ lớp áo trong.",
  ],
  [
    "Áo tweed viền ngà",
    "Áo khoác",
    "Xanh navy",
    325000,
    "Nét thanh lịch",
    "Một chiếc sơ mi trắng làm nổi bật viền ngà và hàng nút vàng. Thêm chân váy cùng tông navy cho ngày đến văn phòng.",
  ],
  [
    "Đầm nhung cổ vuông",
    "Đầm",
    "Đỏ rượu",
    395000,
    "Hẹn tối mùa lễ",
    "Để chất nhung đỏ làm điểm nhấn. Một đôi hoa tai nhỏ và giày mũi nhọn là vừa đủ cho buổi hẹn.",
  ],
  [
    "Áo len trễ vai",
    "Áo len",
    "Kem",
    215000,
    "Cuối tuần thảnh thơi",
    "Cân bằng phần cổ áo mềm mại bằng nếp gấp sắc nét của chân váy đen và đôi loafer đơn giản.",
  ],
  [
    "Áo tweed ngọc trai",
    "Áo khoác",
    "Tím nhạt",
    315000,
    "Một chút tím",
    "Kết hợp áo ngắn màu tím với chân váy trắng cạp cao. Chọn phụ kiện màu bạc để tôn hàng nút ngọc trai.",
  ],
  [
    "Áo khoác biker",
    "Áo khoác",
    "Đen",
    345000,
    "Nhịp phố",
    "Thử áo khoác đen cùng áo ôm trắng và chân váy denim xám. Đôi bốt đen hoàn thiện tổng thể.",
  ],
].map(([name, type, color, price, title, tip], id) => ({
  id,
  name,
  type,
  color,
  price,
  title,
  tip,
  sizes: id === 2 ? ["S", "M"] : ["S", "M", "L"],
}));
export const money = (n) => n.toLocaleString("vi-VN") + " ₫";
export const clean = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d")
    .trim();
