// Hình minh họa cho 13 chủ đề. Màu lấy từ class trong css/style.css (.xd xanh, .hg hồng, .tm tím, .cm cam).
window.HINH = (() => {
  const t = (x, y, s, c = '') => `<text x="${x}" y="${y}" class="${c}">${s}</text>`;
  const bong = (x, y, w, h, c, trai = true) => {
    const d = trai ? x + 14 : x + w - 26;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" class="${c}"/><path d="M${d} ${y + h - 2}h14l-${trai ? 12 : 2} 11z" class="${c}"/>`;
  };
  const ve = {
    c01: `<path d="M100 20 172 128H28z" class="net"/><circle cx="100" cy="24" r="22" class="xd"/><circle cx="34" cy="122" r="22" class="xd"/><circle cx="166" cy="122" r="22" class="hg"/>${t(100, 28, 'Kết')}${t(34, 126, 'Nghĩa')}${t(166, 126, 'Dụng')}${t(100, 98, 'tín hiệu', 'mo')}`,
    c02: `<rect x="14" y="14" width="172" height="122" rx="26" class="xd nhat"/><rect x="38" y="44" width="124" height="80" rx="20" class="xd"/><rect x="66" y="72" width="68" height="38" rx="14" class="trang"/>${t(100, 34, 'hoàn cảnh')}${t(100, 63, 'thoại trường')}${t(100, 96, 'lời nói')}`,
    c03: `<circle cx="132" cy="76" r="46" class="hg nhat"/><circle cx="132" cy="76" r="28" class="hg"/><circle cx="132" cy="76" r="9" class="trang"/><path d="M22 76h92" class="net day"/><path d="m104 66 12 10-12 10" class="net day"/>${t(50, 64, '“cái ấy”')}`,
    c04: `<path d="M100 128a34 34 0 0 1-34-34M100 128a34 34 0 0 0 34-34M40 94a60 60 0 0 1 120 0M66 94a34 34 0 0 1 68 0" class="net"/><circle cx="100" cy="94" r="16" class="xd"/><circle cx="124" cy="70" r="9" class="hg"/><circle cx="146" cy="55" r="9" class="hg"/>${t(100, 99, 'tôi')}${t(98, 58, 'này')}${t(166, 44, 'kia')}`,
    c05: `<circle cx="100" cy="76" r="62" class="tm nhat"/><circle cx="100" cy="84" r="44" class="tm"/><circle cx="100" cy="92" r="24" class="trang"/>${t(100, 97, 'Tạo')}${t(100, 61, 'Ở lời')}${t(100, 31, 'Mượn lời')}`,
    c06: `${['Tái hiện', 'Điều khiển', 'Cam kết', 'Biểu cảm', 'Tuyên bố'].map((s, i) => `<rect x="${20 + i * 13}" y="${10 + i * 27}" width="108" height="22" rx="11" class="${i === 2 ? 'hg' : 'xd'}"/>${t(74 + i * 13, 25 + i * 27, s)}`).join('')}`,
    c07: `<circle cx="28" cy="100" r="15" class="xd"/><circle cx="172" cy="100" r="15" class="hg"/><path d="M48 100h96" class="net"/><path d="m136 93 9 7-9 7" class="net"/><path d="M34 80C60 10 140 10 163 76" class="net day dut"/><path d="m153 69 11 9 3-14" class="net day"/>${t(97, 118, 'nói thẳng', 'mo')}${t(99, 50, 'nói vòng')}`,
    c08: `<path d="M100 34v84M72 126h56M40 62l120-28" class="net day"/><path d="M20 84h40a20 16 0 0 1-40 0z" class="cm"/><path d="M140 56h40a20 16 0 0 1-40 0z" class="xd"/><path d="M40 62 22 84M40 62l18 22M160 34l-18 22M160 34l18 22" class="net"/>${t(40, 78, 'p')}${t(160, 51, 'q')}`,
    c09: `<rect x="30" y="16" width="66" height="54" rx="12" class="xd"/><rect x="104" y="16" width="66" height="54" rx="12" class="xd"/><rect x="104" y="78" width="66" height="54" rx="12" class="xd"/><rect x="18" y="86" width="66" height="54" rx="12" class="hg" transform="rotate(-9 51 113)"/>${t(63, 48, 'Lượng')}${t(137, 48, 'Chất')}${t(137, 104, 'Quan')}${t(137, 119, 'hệ')}<g transform="rotate(-9 51 113)">${t(51, 111, 'Cách')}${t(51, 126, 'thức')}</g>`,
    c10: `<circle cx="66" cy="72" r="40" class="hg"/><circle cx="142" cy="72" r="28" class="xd"/><circle cx="142" cy="72" r="42" class="net dut"/>${t(66, 76, 'gần gũi')}${t(142, 76, 'tự do')}${t(66, 134, 'dương tính')}${t(142, 134, 'âm tính')}`,
    c11: `${bong(16, 16, 100, 34, 'xd')}${bong(88, 66, 96, 34, 'hg', false)}${t(66, 38, 'Đi không?')}${t(136, 88, 'Ừ, đi!')}<path d="M60 116h80" class="net dut"/>${t(100, 134, 'một cặp', 'mo')}`,
    c12: `${[0, 1, 2, 3, 4].map(i => `<rect x="${20 + i * 16}" y="${12 + i * 10}" width="${160 - i * 32}" height="${126 - i * 20}" rx="${20 - i * 3}" class="${i === 4 ? 'hg' : 'tm nac' + i}"/>`).join('')}${t(100, 80, 'hành vi')}`,
    c13: `<path d="M74 62 100 18l28 44z" class="xd nhat"/><path d="M44 62h114l-20 58-36 18-38-22z" class="xd"/><path d="M8 62h184" class="net day"/>${t(152, 48, 'nói ra')}${t(101, 92, 'ngầm hiểu')}`
  };
  return id => `<svg class="hinh" viewBox="0 0 200 150" aria-hidden="true" focusable="false">${ve[id] || ''}</svg>`;
})();
