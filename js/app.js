(() => {
'use strict';
const D = window.NOI_DUNG, KD = window.KHOI_DONG || {}, LN = window.LOI_NHAN || [], HINH = window.HINH;
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const main = $('#noi-dung');
if (!D) { main.innerHTML = '<p class="khung cho">Chưa tải được nội dung ôn. Kiểm tra lại thư mục data rồi tải lại trang.</p>'; return; }

/* ---------- Lưu trữ: mỗi ô một khóa riêng để hai tab không ghi đè nhau ---------- */
const PRE = 'ndh:', tam = {};
let luuDuoc = true;
try { localStorage.setItem(PRE + 'thu', '1'); localStorage.removeItem(PRE + 'thu'); } catch { luuDuoc = false; }
const lay = (k, md = null) => { try { const v = luuDuoc ? localStorage.getItem(PRE + k) : tam[k]; return v == null ? md : JSON.parse(v); } catch { return md; } };
const ghi = (k, v) => {
  const s = JSON.stringify(v);
  try { if (luuDuoc) { localStorage.setItem(PRE + k, s); return; } } catch { luuDuoc = false; bao('Trình duyệt không lưu thêm được. Hãy chép bài ra chỗ khác trước khi đóng trang.'); }
  tam[k] = s;
};
const xoa = k => { delete tam[k]; try { localStorage.removeItem(PRE + k); } catch {} };

/* ---------- Dữ liệu ---------- */
const CAU = D.cau_hoi, byId = Object.fromEntries(CAU.map((c, i) => [c.id, { ...c, so: i + 1 }]));
const THU_TU = CAU.map(c => c.id);
const TT = ['Chưa học', 'Đang học', 'Đã chắc'];
const tt = id => lay('tt:' + id, 0);
const cauTiep = () => THU_TU.find(i => tt(i) < 2) || null;
const THI = new Date(D.thi).getTime();

/* ---------- Chữ ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dam = (s, lo) => esc(s).replace(/\*\*(.+?)\*\*/g, lo
  ? '<span class="lo" role="button" tabindex="0" aria-label="Từ khóa đang che, bấm để hiện" data-act="lo"><span aria-hidden="true">$1</span></span>'
  : '<strong>$1</strong>');
const md = (s, lo) => s.split(/\n{2,}/).map(p => {
  let h = '', ul = [], dong = [];
  const xd = () => { if (dong.length) h += `<p>${dong.join('<br>')}</p>`; dong = []; };
  const xu = () => { if (ul.length) h += `<ul>${ul.map(x => `<li>${x}</li>`).join('')}</ul>`; ul = []; };
  p.split('\n').forEach(l => { if (l.startsWith('- ')) { xd(); ul.push(dam(l.slice(2), lo)); } else { xu(); dong.push(dam(l, lo)); } });
  xd(); xu(); return h;
}).join('');
// Lời thoại dạng "Tên (1): – …" thành bong bóng
const deBai = s => {
  let h = '', ds = [], nguoi = [];
  const xt = () => { if (ds.length) h += `<div class="thoai">${ds.join('')}</div>`; ds = []; };
  s.split('\n').forEach(l => {
    const m = l.match(/^(.{1,24}?)(?: \((\d+)\))?:\s–\s(.+)$/);
    if (m) {
      if (!nguoi.includes(m[1])) nguoi.push(m[1]);
      ds.push(`<p class="noi${nguoi.indexOf(m[1]) % 2 ? ' phai' : ''}"><b>${esc(m[1])}${m[2] ? ` (${m[2]})` : ''}</b><span>${dam(m[3])}</span></p>`);
    } else { xt(); h += `<p>${dam(l)}</p>`; }
  });
  xt(); return h;
};
const nguon = s => s.split(' · ').map(x => x.replace(/^DC /, 'Đại cương ngôn ngữ học T2, trang ').replace(/^CS /, 'Cơ sở ngữ dụng học, trang ').replace(/^Y /, 'Yule, trang ')).join('; ') + '.';
const conLai = ms => {
  const p = Math.max(0, Math.floor(ms / 60000)), n = Math.floor(p / 1440), g = Math.floor(p % 1440 / 60), f = p % 60;
  if (n >= 2) return `${n} ngày ${g} giờ`;
  const gio = n * 24 + g;
  return gio ? `${gio} giờ${f ? ` ${f} phút` : ''}` : f ? `${f} phút` : 'chưa đầy 1 phút';
};
const dongHo = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const ngayThi = new Date(THI).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' });

/* ---------- Thông báo, hộp hỏi ---------- */
let henTin;
function bao(s) { const t = $('#tin'); t.textContent = s; t.classList.add('hien'); clearTimeout(henTin); henTin = setTimeout(() => t.classList.remove('hien'), 4500); }
function hoi(chu, co, lam) {
  const h = $('#hop'); $('#hop-chu').textContent = chu; $('#hop-co').textContent = co;
  $('#hop-co').onclick = () => { h.close(); lam(); }; $('#hop-khong').onclick = () => h.close(); h.showModal();
}
async function chep(s, xong) {
  try { await navigator.clipboard.writeText(s); bao(xong); return; } catch {}
  const t = document.createElement('textarea'); t.value = s; t.className = 'an'; document.body.append(t); t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch {}
  t.remove();
  if (ok) return bao(xong);
  const o = $('#chep-tay') || main.appendChild(Object.assign(document.createElement('div'), { id: 'chep-tay', className: 'khung' }));
  o.innerHTML = '<label class="nhan" for="o-chep">Trình duyệt chặn sao chép. Hãy chọn hết phần dưới và chép bằng tay.</label><textarea id="o-chep" class="viet" readonly rows="8"></textarea>';
  $('#o-chep').value = s; $('#o-chep').focus(); $('#o-chep').select();
}

/* ---------- Mảnh dùng chung ---------- */
const oViet = (k, nhan, goi, dong = 8) => `<label class="nhan" for="o-${k.replace(':', '-')}">${nhan}</label><textarea class="viet" id="o-${k.replace(':', '-')}" data-luu="${k}" rows="${dong}" placeholder="${goi}">${esc(lay(k, ''))}</textarea>`;
const danhSachTich = (k, ds, mo) => {
  const v = (k.startsWith('thi:') ? layThi()?.[k.slice(4)] : lay(k)) || [];
  return `<fieldset class="tich" data-tich="${k}"><legend>Tự chấm: bài của bạn có ý nào?</legend>${ds.map((x, i) => `<div class="mot"><label><input type="checkbox" id="t-${k.replace(':', '-')}-${i}" value="${i}"${v.includes(i) ? ' checked' : ''}><span>${esc(x)}</span></label>${mo ? `<div class="mo">${mo[i]}</div>` : ''}</div>`).join('')}<p class="diem" aria-live="polite">${diem(v.length, ds.length)}</p></fieldset>`;
};
const diem = (n, m) => n === m ? `Đủ cả ${m} ý.` : `Có ${n} trên ${m} ý.`;
const gat = (ten, nhom, ds, chon, act) => `<div class="gat" role="radiogroup" aria-label="${ten}">${ds.map(([v, n]) => `<label><input type="radio" name="${nhom}" id="${nhom}-${v}" value="${v}" data-doi="${act}"${String(v) === String(chon) ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>`;
const khoiDong = id => {
  const k = KD[id]; if (!k) return '';
  return `<div class="kd" data-kd="${id}"><p class="kd-hoi">${esc(k.hoi)}</p><div class="phim">${k.chon.map((x, i) => `<button type="button" data-act="kd" data-i="${i}">${esc(x)}</button>`).join('')}</div><p class="kd-vi" aria-live="polite"></p></div>`;
};

/* ---------- Trang chủ ---------- */
const DAI = [['c08', 'Câu này dẫn tới kết luận nào?'], ['c04', '“Kia” ở đâu so với “tôi”?'], ['c09', 'Phương châm nào bị phạm?'], ['c13', 'Phần nào được ngầm hiểu?'], ['c05', 'Nói ra là làm việc gì?'], ['c10', 'Thể diện nào bị đe dọa?'], ['c11', 'Lời đáp nào được chờ đợi?']];
const nutHoc = () => { const t = cauTiep(); return t ? [`#${t}`, `${CAU.some(c => tt(c.id)) ? 'Học tiếp' : 'Bắt đầu từ'} câu ${byId[t].so}`] : ['#thi-thu', 'Làm đề thi thử']; };
function trangChu() {
  const [h, n] = nutHoc(), chac = CAU.filter(c => tt(c.id) === 2).length;
  return `<section class="hero"><h1 tabindex="-1">Nói ít,<br><em>hiểu nhiều</em></h1>
  <p class="lead">Ôn 13 câu Ngữ dụng học, mỗi câu 4 bước. <span data-hero></span></p>
  <div class="hang giua"><a class="btn" href="${h}">${n}</a></div>
  <div class="dai" aria-hidden="true"><div>${DAI.map(([i, s]) => `<a href="#${i}" tabindex="-1"><span>${s}</span>${HINH(i)}<span class="gia"><i></i><i></i></span></a>`).join('')}</div></div></section>
  <section class="khung ds-khoi" id="s-on-bai"><h2>13 câu cần ôn</h2>
  <p class="dan">Đã chắc ${chac} trên ${CAU.length} câu. Nếu thiếu giờ, học 6 câu trọng tâm trước.</p>
  <ul class="ds">${CAU.map(c => `<li><a href="#${c.id}"><i class="tt tt${tt(c.id)}" aria-hidden="true"></i><span><b>Câu ${byId[c.id].so}.</b> ${esc(c.ten)}<small>${TT[tt(c.id)]}${c.trong_tam ? ' <em>Trọng tâm</em>' : ''}</small></span></a></li>`).join('')}<li><a href="#tong-hop"><i class="tt" aria-hidden="true"></i><span><b>Đề tổng hợp.</b> Phân tích một đoạn thoại bằng lý thuyết của nhiều câu<small>Làm sau cùng</small></span></a></li></ul></section>
  <section class="khung ds-khoi"><h2>Kế hoạch đến giờ thi</h2><ol class="kh">${D.ke_hoach.map(k => `<li><b>${esc(k.khi)}</b><span>${esc(k.viec)}</span></li>`).join('')}</ol></section>`;
}

/* ---------- Trang câu hỏi ---------- */
const BUOC = [['doc', 'Đọc', ''], ['dien', 'Điền từ', '-dien'], ['viet', 'Viết lại', '-viet'], ['b', 'Ứng dụng', '-b']];
const dauCau = (c, b) => `<div class="khung"><header class="dau-cau"><div><h1 tabindex="-1">Câu ${c.so}. ${esc(c.ten).replace(/(Kết|nghĩa|dụng) học/g, '$1\u00a0học')}</h1><p class="phu">Nguồn: ${esc(nguon(c.nguon))}</p></div>${HINH(c.id)}</header>
  <nav class="buoc" aria-label="Bốn bước học câu này"><ol>${BUOC.map(([v, n, h], i) => `<li><a id="buoc-${v}" href="#${c.id}${h}"${v === b ? ' aria-current="step"' : ''}><i>${i + 1}</i>${n}</a></li>`).join('')}</ol></nav>`;
const sauCau = c => { const s = CAU[c.so]; return s ? [`#${s.id}`, `sang câu ${c.so + 1}`] : ['#tong-hop', 'sang đề tổng hợp']; };
let hienDoiChieu = {};
function phanA(c, muc) {
  const a = c.phan_a, k = 'a:' + c.id, xem = hienDoiChieu[k];
  const tiep = (v, phu) => { const b = BUOC.find(x => x[0] === v); return `<a class="btn${phu ? ' btn--neutral' : ''}" href="#${c.id}${b[2]}">Bước tiếp: ${b[1].toLowerCase()}</a>`; };
  let than;
  if (muc === 'viet') than = `<p class="lam">Gập sách lại, viết những gì bạn nhớ. Bài tự lưu khi gõ.</p>${oViet(k, 'Bài viết của bạn', 'Mở bài bằng định nghĩa, rồi đi từng ý…', 12)}
    ${xem ? danhSachTich('at:' + c.id, a.y_chinh.map(y => y.tieu_de), a.y_chinh.map(y => md(y.noi_dung))) : ''}<div class="hang">${xem ? `${tiep('b')}<button class="btn btn--neutral" type="button" data-act="chep-a" data-id="${c.id}">Sao chép để nhờ Claude chấm</button>` : `<button class="btn" type="button" data-act="hien" data-k="${k}">Đối chiếu với đáp án</button>${tiep('b', 1)}`}</div>`;
  else than = `<div class="y${muc === 'dien' ? ' dien' : ''}">${muc === 'dien' ? '<div class="hang lo-dk"><p class="phu" data-lo></p><button class="btn btn--neutral" type="button" data-act="lo-het">Hiện hết</button></div>' : ''}${a.y_chinh.map(y => `<section><h3>${esc(y.tieu_de)}</h3>${md(y.noi_dung, muc === 'dien')}</section>`).join('')}</div>
    ${muc === 'doc' ? `<div class="hai meo"><div><h3>Mẹo nhớ</h3><p>${esc(a.meo_nho)}</p></div><div class="loi"><h3>Lỗi hay gặp</h3><p>${esc(a.loi_hay_gap)}</p></div></div>` : ''}<div class="hang">${tiep(muc === 'doc' ? 'dien' : 'viet')}</div>`;
  return `${dauCau(c, muc)}<article class="to"><p class="cau"><b>Câu hỏi:</b> ${esc(a.cau_hoi)}</p>${than}</article></div>`;
}
function thanB(id, b, cuoi = '', cho = '') {
  const k = 'b:' + id, g = Math.min(lay('gy:' + id, 0), b.goi_y.length), n = b.goi_y.length;
  return `<div class="hai lam-b"><div class="de"><h2>Đề bài</h2>${deBai(b.de)}<div data-goi="${id}"><h3>Gợi ý từng bước</h3><ol class="goi">${b.goi_y.map((x, i) => `<li${i < g ? '' : ' hidden'}>${esc(x)}</li>`).join('')}</ol><button class="btn btn--neutral" type="button" data-act="goi"${g >= n ? ' hidden' : ''}>Mở gợi ý ${g + 1}</button></div></div>
  <div>${oViet(k, 'Bài làm của bạn', 'Dựng ngữ cảnh trước, rồi phân tích từng ý…', 14)}${hienDoiChieu[k] ? '' : `<div class="hang"><button class="btn" type="button" data-act="hien" data-k="${k}">Xem bài mẫu và tự chấm</button>${cho}</div>`}</div></div>
  ${hienDoiChieu[k] ? `<div class="hai mau"><section><h2>Bài mẫu</h2>${md(b.dap_an)}</section><div>${danhSachTich('bt:' + id, b.tieu_chi)}<div class="hang"><button class="btn btn--neutral" type="button" data-act="chep-b" data-id="${id}">Sao chép để nhờ Claude chấm</button></div></div></div>${cuoi}` : ''}`;
}
const phanB = c => {
  const [h, n] = sauCau(c);
  return `${dauCau(c, 'b')}<article class="to">${thanB(c.id, c.phan_b, `<div class="luyen"><h2>Luyện thêm</h2>${khoiDong(c.id)}${c.luyen_nhanh.map(x => `<details class="ln"><summary>${esc(x.hoi)}</summary><p>${dam(x.dap)}</p></details>`).join('')}</div>
  <div class="hang xong"><button class="btn" type="button" data-act="xong" data-id="${c.id}" data-v="2" data-href="${h}">Đã chắc, ${n}</button><button class="btn btn--neutral" type="button" data-act="xong" data-id="${c.id}" data-v="1" data-href="${h}">Cần ôn lại, ${n}</button></div>`, `<a class="btn btn--neutral" href="${h}">Bỏ qua, ${n}</a>`)}</article></div>`;
};
const tongHop = () => `<div class="khung"><header class="dau-cau"><div><h1 tabindex="-1">Đề tổng hợp</h1><p class="phu">Một đoạn thoại, dùng gần hết lý thuyết của 13 câu.</p></div></header><article class="to">${thanB('th', D.de_tong_hop)}</article></div>`;

/* ---------- Thi thử ---------- */
const tenDe = q => q === 'th' ? 'Đề tổng hợp' : `Câu ${byId[q].so}. ${byId[q].ten}`;
const layThi = () => { const t = lay('thi'); return t && (t.q === 'th' || byId[t.q]) ? t : null; };
const dangThi = () => { const t = layThi(); return t && !t.nop ? t : null; };
function nopBai(het) {
  const t = dangThi(); if (!t) return;
  t.nop = Date.now(); t.het = !!het; t.ta = []; t.tb = []; ghi('thi', t);
  const ls = lay('ls', []); ls.unshift({ id: t.bd, q: t.q, phut: Math.max(1, Math.round((Math.min(t.nop, t.kt) - t.bd) / 60000)) }); ghi('ls', ls.slice(0, 20));
  if (tuyen().trang === 'thi-thu') ve(); else bao('Hết giờ. Bài thi đã nộp, mở mục Thi thử để xem đáp án.');
  nhip();
}
function thiThu() {
  const t = layThi();
  if (!t) {
    const ls = lay('ls', []);
    return `<div class="khung hep"><header class="dau-cau"><div><h1 tabindex="-1">Thi thử</h1><p class="phu">Làm bài trong thời gian giới hạn. Gợi ý và đáp án bị ẩn đến khi nộp.</p></div></header><article class="to">
    <h2>Chọn đề</h2>${gat('Chọn đề', 'de', [['uu', 'Câu trọng tâm'], ['nn', 'Cả 13 câu'], ['th', 'Đề tổng hợp']], lay('de', 'uu'), 'de')}
    <h2>Thời gian</h2><p class="phu">Chọn gần với thời gian thi thật của bạn.</p>${gat('Thời gian làm bài', 'phut', [30, 45, 60, 90].map(x => [x, x + ' phút']), lay('phut', 60), 'phut')}
    <div class="hang"><button class="btn" type="button" data-act="bat-dau">Bắt đầu làm bài</button></div></article>
    ${ls.length ? `<h2 class="ls-dau">Các lần đã thi</h2><ul class="ls">${ls.map(x => `<li><b>${esc(x.q === 'th' || byId[x.q] ? tenDe(x.q) : 'Đề cũ')}</b><span>${new Date(x.id).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' })}, làm ${x.phut} phút${x.m ? `, tự chấm ${x.d} trên ${x.m} ý` : ''}</span></li>`).join('')}</ul>` : ''}</div>`;
  }
  const c = t.q === 'th' ? null : byId[t.q], b = c ? c.phan_b : D.de_tong_hop;
  const o = (p, nhan, goi) => `<label class="nhan" for="thi-${p}">${nhan}</label><textarea class="viet" id="thi-${p}" data-thi="${p}" rows="12" placeholder="${goi}">${esc(t[p] || '')}</textarea>`;
  if (!t.nop) return `<div class="khung hep dang-thi"><header class="dau-cau"><div><h1 tabindex="-1">${esc(tenDe(t.q))}</h1><p class="phu">Bài tự lưu. Hết giờ web sẽ tự nộp.</p></div></header>
    ${c ? `<article class="to"><h2>Phần A. Lý thuyết</h2><p class="cau">${esc(c.phan_a.cau_hoi)}</p>${o('a', 'Bài làm phần A', 'Viết câu trả lời…')}</article>` : ''}
    <article class="to"><h2>${c ? 'Phần B. Ứng dụng' : 'Đề bài'}</h2><div class="de">${deBai(b.de.replace(/^Đề tổng hợp\. /, ''))}</div>${o('b', c ? 'Bài làm phần B' : 'Bài làm', 'Viết phân tích…')}</article>
    <p class="hang"><button class="btn btn--neutral" type="button" data-act="bo-thi">Bỏ bài này</button></p></div>`;
  const cua = p => t[p]?.trim() ? `<div class="bai">${esc(t[p])}</div>` : '<p class="phu">Bạn để trống phần này.</p>';
  const tich = (p, ds, mo) => danhSachTich('thi:' + p, ds, mo);
  return `<div class="khung"><header class="dau-cau"><div><h1 tabindex="-1">Kết quả: ${esc(tenDe(t.q))}</h1><p class="phu">${t.het ? 'Hết giờ, bài đã tự nộp.' : 'Đã nộp bài.'} So với đáp án rồi tích những ý bạn có.</p></div></header>
    ${c ? `<article class="to"><h2>Phần A. Lý thuyết</h2><div class="hai"><section><h3>Bài của bạn</h3>${cua('a')}</section><div>${tich('ta', c.phan_a.y_chinh.map(y => y.tieu_de), c.phan_a.y_chinh.map(y => md(y.noi_dung)))}</div></div></article>` : ''}
    <article class="to"><h2>${c ? 'Phần B. Ứng dụng' : 'Bài phân tích'}</h2><details class="ln"><summary>Xem lại đề</summary><div class="de">${deBai(b.de)}</div></details><div class="hai"><section><h3>Bài của bạn</h3>${cua('b')}</section><section><h3>Bài mẫu</h3>${md(b.dap_an)}</section></div>${tich('tb', b.tieu_chi)}</article>
    <div class="hang"><button class="btn" type="button" data-act="chep-thi">Sao chép để nhờ Claude chấm</button><button class="btn btn--neutral" type="button" data-act="de-khac">Thi đề khác</button></div></div>`;
}

/* ---------- Tra nhanh ---------- */
let timChu = '';
const chuan = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
function ketQuaTra() {
  const q = chuan(timChu.trim()), co = (...x) => !q || x.some(s => chuan(s).includes(q));
  const n = D.cap_de_nham.filter(x => co(x.a, x.b, x.khac)), t = D.thuat_ngu.filter(x => co(x.vi, x.en));
  if (!n.length && !t.length) return `<p>Không thấy “${esc(timChu)}”. Thử từ ngắn hơn, hoặc gõ tiếng Anh.</p>`;
  return `${n.length ? `<h2>Cặp dễ nhầm</h2><ul class="cap">${n.map(x => `<li><b>${esc(x.a)}</b><b>${esc(x.b)}</b><p>${esc(x.khac)}</p></li>`).join('')}</ul>` : ''}${t.length ? `<h2>Thuật ngữ Việt – Anh</h2><dl class="tnv">${t.map(x => `<div><dt>${esc(x.vi)}</dt><dd lang="en">${esc(x.en)}</dd></div>`).join('')}</dl>` : ''}`;
}
const traNhanh = () => `<div class="khung"><header class="dau-cau"><div><h1 tabindex="-1">Tra nhanh</h1><p class="phu">Gõ không dấu cũng tìm được.</p></div></header><article class="to"><label class="nhan" for="tim">Tìm thuật ngữ hoặc cặp dễ nhầm</label><input class="o" id="tim" type="search" autocomplete="off" value="${esc(timChu)}" placeholder="Ví dụ: ham ngon, face"><div id="kq" aria-live="polite">${ketQuaTra()}</div>
  <h2>Khung làm phần B</h2><ol class="kb">${D.khung_phan_b.map(k => `<li><b>${esc(k.buoc.replace(/^Bước \d+ – /, ''))}</b><p>${esc(k.noi_dung)}</p></li>`).join('')}</ol></article></div>`;

/* ---------- Điều hướng ---------- */
function tuyen() {
  const h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^(c\d\d)(?:-(b|dien|viet))?$/);
  if (m && byId[m[1]]) return { trang: 'cau', id: m[1], phan: m[2] || 'doc' };
  if (['thi-thu', 'tra-nhanh', 'tong-hop'].includes(h)) return { trang: h };
  return { trang: 'chu', cuon: h === 'on-bai' ? 's-on-bai' : null };
}
let truoc = null;
function ve() {
  const r = tuyen(), khoa = r.trang + (r.id || '') + (r.phan || ''), moi = khoa !== truoc, y = scrollY;
  const c = r.id && byId[r.id];
  main.innerHTML = r.trang === 'chu' ? trangChu() : r.trang === 'cau' ? (r.phan === 'b' ? phanB(c) : phanA(c, r.phan)) : { 'thi-thu': thiThu, 'tra-nhanh': traNhanh, 'tong-hop': tongHop }[r.trang]();
  document.title = (r.trang === 'chu' ? '' : ($('h1')?.textContent || '') + ' – ') + 'Ôn thi Ngữ dụng học';
  $$('[data-nav]').forEach(a => { const n = a.dataset.nav, on = n === r.trang || n === 'on-bai' && (r.cuon || ['cau', 'tong-hop'].includes(r.trang)); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $$('textarea.viet').forEach(cao); demLo(); nhip();
  if (r.cuon) $('#' + r.cuon)?.scrollIntoView({ block: 'start' });
  else if (moi) scrollTo(0, 0); else scrollTo(0, y);
  if (moi && truoc !== null && !r.cuon) $('h1')?.focus({ preventScroll: true });
  truoc = khoa;
}
const cao = t => { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 2, 0) + 'px'; };
function demLo() { const e = $('[data-lo]'); if (!e) return; const a = $$('.dien .lo'), n = a.filter(x => x.classList.contains('mo-ra')).length; e.textContent = `Đọc câu, nhớ từ bị che rồi bấm để kiểm tra. Đã mở ${n} trên ${a.length} từ.`; const b = $('[data-act="lo-het"]'); if (b) b.textContent = n === a.length ? 'Che lại' : 'Hiện hết'; }

/* ---------- Đồng hồ ---------- */
function nhip() {
  const con = THI - Date.now(), t = dangThi();
  if (t && Date.now() >= t.kt) return nopBai(true);
  const h = $('[data-hero]'); if (h) { const s = con > 0 ? `Thi lúc ${ngayThi}, còn ${conLai(con)}.` : 'Đã đến giờ thi. Chúc bạn làm bài tốt.'; if (h.textContent !== s) h.textContent = s; }
  const b = $('#bao-thi');
  if (!t) { if (!b.hidden) { b.hidden = true; b.innerHTML = ''; } return; }
  const o = tuyen().trang === 'thi-thu';
  if (b.hidden || b.dataset.o !== String(o)) { b.hidden = false; b.dataset.o = o; b.innerHTML = `<span role="timer">Còn <b></b></span>${o ? '<button class="btn" type="button" data-act="nop">Nộp bài</button>' : '<a class="btn" href="#thi-thu">Về bài thi</a>'}`; }
  $('b', b).textContent = dongHo(t.kt - Date.now()); b.classList.toggle('gap', t.kt - Date.now() < 300000);
}
setInterval(nhip, 1000);
document.addEventListener('visibilitychange', () => document.hidden || nhip());

/* ---------- Thay đổi trạng thái ---------- */
function datTT(id, v, im) {
  const cu = tt(id); if (cu === v) return; ghi('tt:' + id, v);
  if (v === 2 && !im) bao(LN.length ? LN[Math.floor(Math.random() * LN.length)] : `Câu ${byId[id].so}: đã chắc. ${CAU.filter(c => tt(c.id) === 2).length} trên ${CAU.length} câu.`);
}
const batDauHoc = id => { if (byId[id] && tt(id) === 0) datTT(id, 1); };

/* ---------- Nội dung nhờ chấm ---------- */
const loiNho = phan => `Bạn là giảng viên môn Ngữ dụng học, chấm bài thi tự luận của sinh viên. Hãy chấm bài làm dưới đây bằng tiếng Việt, ngắn gọn và cụ thể:
1. Cho điểm tham khảo trên thang 10.
2. Chỉ ra ý còn thiếu so với tiêu chí.
3. Chỉ ra chỗ sai hoặc lập luận yếu, trích đúng câu đó trong bài.
4. Gợi ý cách sửa từng chỗ, viết lại mẫu một đoạn yếu nhất.
Bài mẫu chỉ để tham khảo. Nếu bài làm lập luận khác bài mẫu mà hợp lý thì vẫn chấp nhận.

${phan.join('\n\n')}`;
const bo = s => s.replace(/\*\*/g, '');
const khoi = (ten, de, tc, mau, bai) => `=== ${ten} ===\nĐỀ:\n${bo(de)}\n\nTIÊU CHÍ:\n${tc.map(x => '- ' + x).join('\n')}\n\nBÀI MẪU:\n${bo(mau)}\n\nBÀI LÀM CỦA SINH VIÊN:\n${bai?.trim() || '(để trống)'}`;
const khoiA = (c, bai) => khoi('PHẦN A, LÝ THUYẾT', c.phan_a.cau_hoi, c.phan_a.y_chinh.map(y => y.tieu_de), c.phan_a.y_chinh.map(y => `${y.tieu_de}: ${y.noi_dung}`).join('\n'), bai);
const khoiB = (b, bai) => khoi('PHẦN B, ỨNG DỤNG', b.de, b.tieu_chi, b.dap_an, bai);
const DA_CHEP = 'Đã sao chép. Mở Claude và dán vào.';
const chepBai = (bai, s) => bai.some(x => x?.trim()) ? chep(s, DA_CHEP) : bao('Bạn chưa viết gì. Viết bài rồi hãy sao chép.');

/* ---------- Sự kiện ---------- */
const lam = {
  'bo-qua': (e, ev) => { ev.preventDefault(); main.focus(); },
  kd: e => {
    const o = e.closest('.kd'), k = KD[o.dataset.kd], dung = +e.dataset.i === k.dung;
    e.classList.remove('sai'); void e.offsetWidth; e.classList.add(dung ? 'dung' : 'sai');
    $('.kd-vi', o).textContent = dung ? 'Đúng. ' + k.vi : 'Chưa đúng. Thử lại nhé.'; $('.kd-vi', o).className = 'kd-vi ' + (dung ? 'ok' : 'chua');
    if (dung) $$('[data-act="kd"]', o).forEach(b => b.disabled = b !== e);
  },
  lo: e => { e.classList.toggle('mo-ra'); const mo = e.classList.contains('mo-ra'); e.firstElementChild.setAttribute('aria-hidden', !mo); e.setAttribute('aria-label', mo ? e.textContent : 'Từ khóa đang che, bấm để hiện'); demLo(); if (tuyen().id) batDauHoc(tuyen().id); },
  'lo-het': () => { const a = $$('.dien .lo'), mo = a.some(x => !x.classList.contains('mo-ra')); a.forEach(x => { if (x.classList.contains('mo-ra') !== mo) lam.lo(x); }); },
  goi: e => { const o = e.closest('[data-goi]'), an = $$('li[hidden]', o); if (!an.length) return; an[0].hidden = false; const n = $$('li', o).length - an.length + 1; e.textContent = `Mở gợi ý ${n + 1}`; e.hidden = an.length === 1; ghi('gy:' + o.dataset.goi, n); batDauHoc(o.dataset.goi); },
  hien: e => {
    const k = e.dataset.k, di = () => { hienDoiChieu[k] = 1; batDauHoc(k.slice(2)); ve(); ($('.mau h2') || $('.tich'))?.scrollIntoView({ block: 'start' }); };
    lay(k, '').trim() ? di() : hoi('Bạn chưa viết gì. Tự viết vài ý trước sẽ nhớ lâu hơn. Vẫn xem đáp án?', 'Xem đáp án', di);
  },
  xong: e => { datTT(e.dataset.id, +e.dataset.v); location.hash = e.dataset.href; },
  'chep-a': e => { const c = byId[e.dataset.id], b = lay('a:' + c.id, ''); chepBai([b], loiNho([khoiA(c, b)])); },
  'chep-b': e => { const i = e.dataset.id, b = lay('b:' + i, ''); chepBai([b], loiNho([khoiB(i === 'th' ? D.de_tong_hop : byId[i].phan_b, b)])); },
  'chep-thi': () => { const t = layThi(), c = byId[t.q]; chepBai([t.a, t.b], loiNho([...(c ? [khoiA(c, t.a)] : []), khoiB(c ? c.phan_b : D.de_tong_hop, t.b)])); },
  'bat-dau': () => {
    const de = lay('de', 'uu'), cu = lay('ls', [])[0]?.q;
    let ds = THU_TU.filter(i => de === 'nn' || byId[i].trong_tam); if (ds.length > 1) ds = ds.filter(i => i !== cu);
    const bd = Date.now(); ghi('thi', { q: de === 'th' ? 'th' : ds[Math.floor(Math.random() * ds.length)], bd, kt: bd + lay('phut', 60) * 60000, a: '', b: '' });
    truoc = 'thi'; ve(); scrollTo(0, 0);
  },
  nop: () => { const t = dangThi(), co = p => t[p]?.trim(); const trong = t.q !== 'th' && !co('a') || !co('b'); hoi(trong ? 'Bài còn phần để trống. Nộp luôn?' : 'Nộp bài và xem đáp án?', 'Nộp bài', () => { nopBai(); scrollTo(0, 0); }); },
  'bo-thi': () => hoi('Bỏ bài này? Phần đã viết sẽ mất.', 'Bỏ bài', () => { xoa('thi'); truoc = 'bo'; ve(); }),
  'de-khac': () => { xoa('thi'); truoc = 'khac'; ve(); }
};
document.addEventListener('click', ev => { const e = ev.target.closest('[data-act]'); if (e && lam[e.dataset.act]) lam[e.dataset.act](e, ev); });
document.addEventListener('keydown', ev => {
  const l = ev.target.closest?.('.lo'); if (l && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); lam.lo(l); return; }
});
document.addEventListener('input', ev => {
  const e = ev.target;
  if (e.classList.contains('viet')) cao(e);
  if (e.dataset.luu) { ghi(e.dataset.luu, e.value); if (e.value.trim()) batDauHoc(e.dataset.luu.slice(2)); }
  if (e.dataset.thi) { const t = dangThi(); if (t) { t[e.dataset.thi] = e.value; ghi('thi', t); } }
  if (e.id === 'tim') { timChu = e.value; $('#kq').innerHTML = ketQuaTra(); }
});
document.addEventListener('change', ev => {
  const e = ev.target, f = e.closest('[data-tich]');
  if (f && e.type === 'checkbox') {
    const v = $$('input:checked', f).map(x => +x.value), n = $$('input', f).length, k = f.dataset.tich;
    $('.diem', f).textContent = diem(v.length, n);
    if (k.startsWith('thi:')) {
      const t = layThi(); t[k.slice(4)] = v; ghi('thi', t);
      const ls = lay('ls', []), x = ls.find(y => y.id === t.bd); if (x) { x.d = $$('[data-tich] input:checked').length; x.m = $$('[data-tich] input').length; ghi('ls', ls); }
    } else ghi(k, v);
  }
  const d = e.dataset.doi; if (!d) return;
  if (d === 'de') ghi('de', e.value);
  if (d === 'phut') ghi('phut', +e.value);
});
addEventListener('hashchange', ve);
addEventListener('scroll', () => $('#nav').classList.toggle('cuon', scrollY > 24), { passive: true });
addEventListener('resize', () => $$('textarea.viet').forEach(cao));
document.fonts?.ready.then(() => $$('textarea.viet').forEach(cao));
ve(); $('#nav').classList.toggle('cuon', scrollY > 24);
if (!luuDuoc) bao('Trình duyệt này không cho lưu. Bài viết sẽ mất khi đóng trang.');
})();
