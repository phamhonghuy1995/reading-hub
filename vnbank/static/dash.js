/* ---------- Ngân hàng → Dashboard (bố cục theo dashboard VNBank trên Claude) ---------- */
const NHOM_NH = {BIG4: ['VCB', 'CTG', 'BID'], TMCP: ['MBB', 'VPB', 'TCB', 'HDB', 'ACB', 'SHB', 'STB']};
const GT_NH = {
  PL01: ['Tổng các nguồn thu thuần từ hoạt động kinh doanh của ngân hàng trước chi phí hoạt động và dự phòng; thước đo quy mô doanh thu.',
         'Thu nhập lãi thuần + Lãi thuần dịch vụ + Lãi thuần ngoại hối + Lãi thuần mua bán CK kinh doanh + Lãi thuần CK đầu tư + Lãi thuần hoạt động khác + Thu nhập góp vốn, mua cổ phần'],
  PL05: ['Kết quả kinh doanh cuối cùng trước thuế TNDN.', 'TOI − Chi phí hoạt động − Chi phí dự phòng rủi ro tín dụng'],
  PL011: ['Phần chênh lệch giữa thu nhập lãi và chi phí lãi – nguồn thu lõi của ngân hàng.', 'Thu nhập lãi và các khoản tương tự − Chi phí lãi và các chi phí tương tự'],
  PL012: ['Thu thuần từ phí dịch vụ: thanh toán, thẻ, bảo lãnh, bảo hiểm…', 'Thu nhập hoạt động dịch vụ − Chi phí hoạt động dịch vụ'],
  PL04: ['Doanh thu còn lại sau khi trừ chi phí dự phòng rủi ro tín dụng.', 'TOI − Chi phí dự phòng rủi ro tín dụng'],
  PL03: ['Chi phí trích lập dự phòng cho các khoản vay có khả năng mất vốn.', 'Theo thuyết minh chi phí dự phòng rủi ro tín dụng trên BCTC'],
  PL02: ['Chi phí vận hành: nhân viên, tài sản, quản lý…', 'Theo khoản mục chi phí hoạt động trên BCTC'],
  BS01: ['Quy mô toàn bộ tài sản ngân hàng đang nắm giữ.', 'Tổng cộng tài sản trên bảng cân đối kế toán'],
  DBS047: ['Tổng dư nợ tín dụng gồm cho vay khách hàng, trái phiếu TCKT và mua nợ.', 'Cho vay KH (kbg dự phòng) + Trái phiếu TCKT + Mua nợ'],
  DBS07: ['Nguồn vốn huy động từ khách hàng và chứng chỉ tiền gửi.', 'Tiền gửi khách hàng + Chứng chỉ tiền gửi'],
  BS23: ['Phần vốn thuộc về cổ đông.', 'Tổng cộng vốn chủ sở hữu trên bảng cân đối kế toán']
};
const QTD_NH = {PL01: 'PL01PS', PL011: 'PL011PS', PL012: 'PL012PS', PL013: 'PL013PS', PL014: 'PL014PS',
  PL015: 'PL015PS', PL016: 'PL016PS', PL017: 'PL017PS', PLQT1: 'PLQT1PS', PL02: 'PL02PS', PL03: 'PL03PS',
  PL04: 'PL04PS', PL05: 'PL05PS', R11: 'R11Q', R12: 'R12Q', R26: 'R26Q', R27: 'R27Q', R20: 'R20Q',
  R21: 'R21Q', R25: 'R25Q', R29: 'R29Q', R14: 'R14Q', R16: 'R16Q', R17: 'R17Q', R18: 'R18Q', R19: 'R19Q', R15: 'R15Q'};
const MUC_NH = [
  ['all', 'Tất cả'], ['I', 'I. Kết quả kinh doanh'], ['II', 'II. Quy mô'], ['III', 'III. Lãi suất'],
  ['IV', 'IV. Chỉ tiêu hiệu quả'], ['V', 'V. Chỉ tiêu an toàn'], ['XH', 'Xếp hạng ROE & NQH']];

const MAU_D = ['#2b5fd4', '#0e8a6a', '#d6336c', '#e0962a', '#8c6bb1', '#17a2b8'];
const TEN_NH = {VCB: 'Vietcombank', CTG: 'VietinBank', BID: 'BIDV', MBB: 'MB', VPB: 'VPBank',
  TCB: 'Techcombank', HDB: 'HDBank', ACB: 'ACB', SHB: 'SHB', STB: 'Sacombank', LPB: 'LPBank',
  TPB: 'TPBank', VIB: 'VIB', MSB: 'MSB', EIB: 'Eximbank', OCB: 'OCB', SSB: 'SeABank', NAB: 'Nam A Bank'};

/* ---------- phóng to / thu nhỏ từng ô ---------- */
const MUC_ZOOM = [60, 75, 90, 100, 115, 130, 150, 180, 220, 300];
function apZoom(c) {
  const z = +(c.dataset.zoom || 100), w = c.querySelector(':scope > .zw');
  if (!w) return;
  const e = w.firstElementChild; if (!e) return;
  if (e.tagName.toLowerCase() === 'svg') { e.style.width = z + '%'; e.style.minWidth = z > 100 ? z + '%' : ''; }
  else { e.style.zoom = z / 100; }
  const l = c.querySelector(':scope > .zm .zl'); if (l) l.textContent = z + '%';
}
function ganZoom(goc) {
  if (!goc) return;
  goc.querySelectorAll('.card').forEach(c => {
    if (c.querySelector(':scope > .zm')) return;
    const e = c.querySelector(':scope > svg, :scope > .sc, :scope > .kpis');
    if (!e) return;
    const w = document.createElement('div'); w.className = 'zw';
    e.parentNode.insertBefore(w, e); w.appendChild(e);
    const bar = document.createElement('div'); bar.className = 'zm';
    bar.innerHTML = '<button data-z="-" title="Thu nhỏ">−</button><span class="zl">100%</span>' +
      '<button data-z="+" title="Phóng to">+</button><button data-z="f" title="Mở toàn màn hình">⤢</button>';
    c.insertBefore(bar, c.firstChild);
    c.dataset.zoom = c.dataset.zoom || 100;
    bar.onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.z === 'f') return moRongO(c);
      const i = MUC_ZOOM.indexOf(+c.dataset.zoom), j = b.dataset.z === '+' ? i + 1 : i - 1;
      if (j < 0 || j >= MUC_ZOOM.length) return;
      c.dataset.zoom = MUC_ZOOM[j]; apZoom(c);
    };
    apZoom(c);
  });
}
function moRongO(c) {
  document.getElementById('zfs')?.remove();
  const o = document.createElement('div'); o.id = 'zfs';
  const k = c.cloneNode(true); k.dataset.zoom = 100;
  k.querySelector(':scope > .zm')?.remove();
  const sv = k.querySelector(':scope > .zw > svg'); if (sv) { sv.style.width = '100%'; sv.style.minWidth = ''; }
  const sc = k.querySelector(':scope > .zw > .sc'); if (sc) { sc.style.zoom = ''; sc.style.maxHeight = '84vh'; }
  o.innerHTML = '<button class="dong" title="Đóng (Esc)">×</button>';
  o.appendChild(k); document.body.appendChild(o);
  const dong = () => { o.remove(); document.removeEventListener('keydown', ph); };
  const ph = e => { if (e.key === 'Escape') dong(); };
  o.onclick = e => { if (e.target === o || e.target.classList.contains('dong')) dong(); };
  document.addEventListener('keydown', ph);
  ganTip(o);
}
/* tự gắn nút zoom cho mọi thẻ mới vẽ trong vùng nội dung ngân hàng */
let _qsZoom = null;
function theoDoiZoom() {
  const m = document.getElementById('nhm'); if (!m || m._zq) return;
  m._zq = true;
  new MutationObserver(() => { clearTimeout(_qsZoom); _qsZoom = setTimeout(() => ganZoom(m), 60); }).observe(m, {childList: true, subtree: true});
  ganZoom(m);
}

const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/* dòng trong hộp chú thích */
const tipRow = (mau, ten, gt2) => `<div class="rw">${mau ? `<i style="background:${mau}"></i>` : ''}${ten}<span>${gt2}</span></div>`;
const tipBox = (tieu_de, rows, chan) => esc(`<div class="tt">${tieu_de}</div>${rows.join('')}${chan ? `<hr>${chan}` : ''}`);
/* chú giải màu dưới biểu đồ */
const chuGiai = (ds, noiBat) => `<div class="lgx">${ds.map(x =>
  `<b class="${x.ten === noiBat ? 'hl' : ''}"><i style="${x.net ? `background:none;border-top:2px dashed ${x.mau};opacity:.8` : `background:${x.mau}`}"></i>${x.ten}${x.gt != null ? ` <u>${x.gt}</u>` : ''}</b>`).join('')}</div>`;
/* vùng bắt chuột theo cột */
const hitCot = (x, w, H2, tip, guideX) => `<g class="hitg">${guideX != null ?
  `<line class="gu" x1="${guideX}" y1="6" x2="${guideX}" y2="${H2}" stroke="currentColor" stroke-dasharray="3 3"/>` : ''}
  <rect class="ht" x="${x}" y="0" width="${w}" height="${H2}" data-tip="${tip}"/></g>`;
function ganTip(goc) {
  if (!goc) return;
  let t = document.getElementById('nhtip');
  if (!t) { t = document.createElement('div'); t.id = 'nhtip'; document.body.appendChild(t); }
  t.style.display = 'none';
  const an = () => t.style.display = 'none';
  goc.addEventListener('mousemove', e => {
    const h = e.target.closest('[data-tip]');
    if (!h) return an();
    t.innerHTML = h.getAttribute('data-tip'); t.style.display = 'block';
    const w = t.offsetWidth, hh = t.offsetHeight;
    t.style.left = Math.max(8, Math.min(e.clientX + 16, innerWidth - w - 10)) + 'px';
    t.style.top = Math.max(8, Math.min(e.clientY - hh - 14, innerHeight - hh - 8)) + 'px';
  });
  goc.addEventListener('mouseleave', an);
  window.addEventListener('scroll', an, {passive: true});
}
const DAO_DAU = ['PL02', 'PL03', 'PL0122', 'PL0162'];   // chi phí: workbook hiển thị số dương
const daoDau = ma => DAO_DAU.some(m => ma === m || ma === m + 'PS' || ma === m + 'LTM');
const QUY = k => ({'3T': 'Q1', '6T': 'Q2', '9T': 'Q3', '12T': 'Q4'})[(k || '').split('.')[0]] || k;
const kySo = k => { const m = /^(\d+)T\.(\d+)$/.exec(k || ''); return m ? [+m[2], +m[1]] : [0, 0]; };
const kySvck = k => { const m = /^(\d+)T\.(\d+)$/.exec(k || ''); return m ? `${m[1]}T.${String(+m[2] - 1).padStart(2, '0')}` : null; };

async function nhDash(N) {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang nạp dữ liệu…</div>';
  let bc = nho('nhd_bc') || 'HN';
  let D = await api('/api/ngan_hang/dash?bc=' + bc);
  if (!window.TD_NH) { try { window.TD_NH = await api('/api/ngan_hang/tu_dien'); } catch (e) { window.TD_NH = {}; } }
  if (D.loi) { H.innerHTML = `<div class="soon">${D.loi}</div>`; return; }
  const coSo = (k) => D.banks.filter(b => (D.v.PL01?.[b] || [])[D.ky.indexOf(k)] != null);
  let che = nho('nhd_che') || 'chart';
  let ky = nho('nhd_ky'); if (!D.ky.includes(ky)) ky = D.ky[D.ky.length - 1];
  let noi = nho('nhd_noi') || 'MBB';
  let chon = (nho('nhd_chon') || '').split(',').filter(x => D.banks.includes(x));
  let muc = nho('nhd_muc') || 'all';
  let kieu = nho('nhd_kieu') || 'YTD';
  let kieuTL = nho('nhd_tyle') || 'duong';   // mục III, IV, V: 'cot' hoặc 'duong'
  let tan = nho('nhd_tan') || 'quy';         // tần suất trục thời gian: 'quy' hoặc 'nam'
  let sosanh = nho('nhd_sv') || 'tv';        // so với: 'tv' (trung vị), 'khong', hoặc mã NH
  const MA = ma => (kieu === 'QTD' && QTD_NH[ma] && D.v[QTD_NH[ma]]) ? QTD_NH[ma] : ma;
  const mac = () => coSo(ky).filter(b => BC[b]);
  if (!chon.length) chon = mac();

  const gi = (ma, b, k) => { const r = D.v[ma]; if (!r || !r[b]) return null; const i = D.ky.indexOf(k);
    const v = i < 0 ? null : r[b][i]; return v == null ? null : (daoDau(ma) ? -v : v); };
  const laTyLe = ma => /^(R\d|NX07|BSTLTDH)/.test(ma);
  /* chuỗi kỳ dùng cho biểu đồ thời gian: kết thúc ở "đến kỳ", lọc theo tần suất */
  const kyChuoi = (n = 12) => { const i = D.ky.indexOf(ky);
    let a = i < 0 ? D.ky.slice() : D.ky.slice(0, i + 1);
    if (tan === 'nam') { const b = a.filter(k => k.startsWith('12T') || k === ky); if (b.length > 1) a = b; }
    return a.slice(-n); };
  const fmt = (v, ma) => v == null ? '–' : (laTyLe(ma) ? so(v * 100, 2) + '%' : so(v / 1000, Math.abs(v / 1000) >= 100 ? 0 : 1));
  const pc = v => v == null ? '–' : `${v >= 0 ? '+' : ''}${so(v * 100, 1)}%`;

  const ve = () => {
    const ds = chon.filter(b => coSo(ky).includes(b));
    const noi2 = che === 'mot' ? noi : null;   // bỏ bôi nổi ở chế độ so sánh
    /* mốc đối chiếu cho màn "xem một ngân hàng": trung vị nhóm hoặc một ngân hàng khác */
    const tenChuan = sosanh === 'tv' ? `Trung vị ${ds.length} NH` : sosanh;
    const coChuan = sosanh !== 'khong' && (sosanh === 'tv' ? ds.length > 1 : ds.includes(sosanh));
    const chuanSo = (ma, k) => {
      if (!coChuan) return null;
      if (sosanh !== 'tv') return gi(ma, sosanh, k);
      const v = ds.map(b => gi(ma, b, k)).filter(x => x != null).sort((a, b) => a - b);
      if (!v.length) return null;
      const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
    const svck = kySvck(ky), iKy = D.ky.indexOf(ky), kyTr = D.ky[iKy - 1];
    const thieu = D.banks.filter(b => BC[b] && !coSo(ky).includes(b));
    H.innerHTML = `
      <div class="nhd">
        <div class="nhbc">Ngân hàng › Flow phân tích ngân hàng › <b>Dashboard</b></div>
        <div class="nhh"><div><h1>Dashboard</h1>
          <p class="sub">Bảng Summary, biểu đồ so sánh nhiều ngân hàng và chuỗi thời gian của từng ngân hàng – dùng chung một bộ lọc kỳ, loại báo cáo và nhóm ngân hàng.</p></div></div>
        <div class="nhsub" style="margin:10px 0 0">
          ${[['bang', 'Bảng Summary'], ['chart', 'Biểu đồ so sánh'], ['mot', 'Xem một ngân hàng']]
            .map(([k, t]) => `<button class="${k === che ? 'on' : ''}" data-che3="${k}">${t}</button>`).join('')}
        </div>
        <p class="src" style="margin-top:8px">Nguồn: workbook ${D.nguon?.file || 'BC ĐTCT'} · kỳ mới nhất ${D.ky[D.ky.length - 1]}.</p>
        <div class="pnl">
          <div class="rw fl">
            ${che === 'mot' ? `<span class="fg"><span class="lb">NGÂN HÀNG »</span>
            <select class="pill" id="nhdnh">${ds.map(b => `<option value="${b}" ${b === noi ? 'selected' : ''}>${b} - ${TEN_NH[b] || b}</option>`).join('')}</select></span>` : ''}
            <span class="fg"><span class="lb">LOẠI BC »</span>
            <select class="pill" id="nhdbc">${Object.entries(BCT).map(([k, t]) => `<option value="${k}" ${k === bc ? 'selected' : ''}>${t} (${k})</option>`).join('')}</select></span>
            <span class="fg"><span class="lb">ĐẾN KỲ »</span>
            <select class="pill" id="nhdky">${D.ky.slice().reverse().map((k, i) => `<option ${k === ky ? 'selected' : ''}>${k}${i === 0 ? ' · mới' : ''}</option>`).join('')}</select></span>
            <span class="fg"><span class="lb">TẦN SUẤT »</span>
            <select class="pill" id="nhdtan">${[['quy', 'Theo quý'], ['nam', 'Theo năm']].map(([k, t]) => `<option value="${k}" ${k === tan ? 'selected' : ''}>${t}</option>`).join('')}</select></span>
            <span class="fg"><span class="lb">KQKD »</span>
            <select class="pill" id="nhdkieu">${[['QTD', 'Phát sinh trong quý'], ['YTD', 'Lũy kế từ đầu năm']].map(([k, t]) => `<option value="${k}" ${k === kieu ? 'selected' : ''}>${t}</option>`).join('')}</select></span>
            ${che === 'mot' ? `<span class="fg"><span class="lb">SO VỚI »</span>
            <select class="pill" id="nhdsv">${[['tv', `Trung vị ${ds.length} NH`], ['khong', 'Không so sánh'],
              ...ds.filter(b => b !== noi).map(b => [b, b + ' - ' + (TEN_NH[b] || b)])]
              .map(([k, t]) => `<option value="${k}" ${k === sosanh ? 'selected' : ''}>${t}</option>`).join('')}</select></span>` : ''}
          </div>
          <div class="nt">${che === 'mot' ? `Đang xem <b>${noi} - ${TEN_NH[noi] || noi}</b> từ ${kyChuoi(16)[0]} đến ${ky} (${kyChuoi(16).length} kỳ). Chỉ tiêu tỷ lệ (NIM, ROE…) giữ đúng cách tính của workbook: QTD = trong quý, YTD = lũy kế, LTM = 12 tháng gần nhất.`
            : `Tần suất <b>${tan === 'nam' ? 'theo năm (chỉ lấy kỳ 12T)' : 'theo quý'}</b>; các biểu đồ chuỗi thời gian kết thúc ở kỳ <b>${ky}</b>.`}</div>
        </div>
        <div class="pnl">
          <div class="rw"><span class="lb">${che === 'mot' ? 'NHÓM ĐỐI CHIẾU »' : 'SO SÁNH »'}</span>
            ${D.banks.filter(b => BC[b]).map(b => `<button class="c dot ${ds.includes(b) ? 'on' : ''} ${coSo(ky).includes(b) ? '' : 'off'}" data-nh2="${b}"><i style="background:${BC[b]}"></i>${b}</button>`).join('')}
            <span style="width:10px"></span>
            <button class="c ${ds.length === mac().length ? 'on' : ''}" data-grp="all">Tất cả</button>
            <button class="c" data-grp="BIG4">BIG4 niêm yết</button>
            <button class="c" data-grp="TMCP">TMCP tư nhân</button>
            ${che === 'mot' ? '' : '<a class="lk" data-xemmot="1">Xem một ngân hàng theo thời gian ›</a>'}</div>
          <div class="nt">${thieu.length ? `${thieu.join(', ')} chưa có số kỳ ${ky} nên không hiển thị. ` : ''}${che === 'mot'
            ? `Nhóm ${ds.length} ngân hàng này dùng để tính <b>thứ hạng</b> và <b>trung vị</b> trong thẻ Chỉ tiêu chính và các biểu đồ.`
            : `Đang so sánh ${ds.length}/${mac().length} ngân hàng. Bấm từng mã để thêm/bớt (tối thiểu 2). Thứ hạng trong bảng tính lại trong nhóm đang chọn.`}</div>
          <div class="nt">Tính từ sheet Data_input của workbook, đúng mã chỉ tiêu gốc – không nhập lại bằng tay.
            ${kieu === 'QTD' ? 'Đang xem <b>số phát sinh riêng của quý</b> (QTD): kỳ 9T.26 nghĩa là quý 3/2026. Khoản mục bảng cân đối luôn là số thời điểm cuối kỳ nên không đổi.' : 'Đang xem <b>số lũy kế từ đầu năm</b> (YTD): kỳ 9T.26 là 9 tháng đầu năm 2026.'}</div>
          <div class="info2">ⓘ Kỳ <b>${ky} · ${BCT[bc]} (${bc})</b> có số của <b>${coSo(ky).filter(b => BC[b]).join(', ')}</b>.${thieu.length ? ` ${thieu.join(', ')} để trống "–" cho tới khi nhập BCTC; thứ hạng chỉ tính trong các ngân hàng đã có số.` : ''}</div>
        </div>
        ${(che === 'chart' || che === 'mot') ? `<div class="chips">${MUC_NH.filter(([k]) => che === 'chart' || k !== 'XH').map(([k, t]) => `<button class="c ${k === muc ? 'on' : ''}" data-muc="${k}">${t}</button>`).join('')}
          ${che === 'chart' ? `<span style="width:14px"></span><span class="lb">TỶ LỆ VẼ KIỂU</span>
          ${[['duong', 'Đường theo thời gian'], ['cot', 'Cột tại một kỳ']].map(([k, t]) => `<button class="c ${k === kieuTL ? 'on' : ''}" data-tyle="${k}">${t}</button>`).join('')}` : ''}</div>` : ''}
        <div id="nhdnd"></div></div>`;

    H.querySelectorAll('[data-che3]').forEach(b => b.onclick = () => { che = b.dataset.che3; nho('nhd_che', che); ve(); });
    H.querySelectorAll('[data-muc]').forEach(b => b.onclick = () => { muc = b.dataset.muc; nho('nhd_muc', muc); ve(); });
    H.querySelectorAll('[data-kieu]').forEach(b => b.onclick = () => { kieu = b.dataset.kieu; nho('nhd_kieu', kieu); ve(); });
    H.querySelectorAll('[data-tyle]').forEach(b => b.onclick = () => { kieuTL = b.dataset.tyle; nho('nhd_tyle', kieuTL); ve(); });
    H.querySelectorAll('[data-noi]').forEach(b => b.onclick = () => { noi = b.dataset.noi; nho('nhd_noi', noi); ve(); });
    H.querySelectorAll('[data-nh2]').forEach(b => b.onclick = () => { const x = b.dataset.nh2;
      let n2 = chon.includes(x) ? chon.filter(y => y !== x) : [...chon, x];
      if (n2.filter(y => coSo(ky).includes(y)).length < 2) return toast('Giữ tối thiểu 2 ngân hàng');
      chon = n2; nho('nhd_chon', chon.join(',')); ve(); });
    H.querySelectorAll('[data-grp]').forEach(b => b.onclick = () => { const g = b.dataset.grp;
      chon = g === 'all' ? mac() : mac().filter(x => NHOM_NH[g].includes(x)); nho('nhd_chon', chon.join(',')); ve(); });
    const xm = H.querySelector('[data-xemmot]'); if (xm) xm.onclick = () => { che = 'mot'; nho('nhd_che', che); ve(); };
    $('#nhdky').onchange = e => { ky = e.target.value.replace(' · mới', ''); nho('nhd_ky', ky); ve(); };
    const dd = (id, f) => { const e2 = $('#' + id); if (e2) e2.onchange = ev => { f(ev.target.value); ve(); }; };
    dd('nhdnh', v => { noi = v; nho('nhd_noi', noi); });
    dd('nhdtan', v => { tan = v; nho('nhd_tan', tan); });
    dd('nhdkieu', v => { kieu = v; nho('nhd_kieu', kieu); });
    dd('nhdsv', v => { sosanh = v; nho('nhd_sv', sosanh); });
    $('#nhdbc').onchange = async e => { bc = e.target.value; nho('nhd_bc', bc);
      $('#nhdnd').innerHTML = '<div class="soon">Đang tải…</div>'; D = await api('/api/ngan_hang/dash?bc=' + bc); ve(); };

    const ND = $('#nhdnd');
    setTimeout(() => { ganTip(ND); theoDoiZoom(); ganZoom(H); }, 0);
    if (che === 'bang') { ND.innerHTML = veBangSummary(N, ds, noi2); return; }
    if (che === 'mot') {
      ND.innerHTML = veMot1();
      ND.querySelectorAll('[data-noi]').forEach(b => b.onclick = () => { noi = b.dataset.noi; nho('nhd_noi', noi); ve(); });
      const tg = ND.querySelector('[data-thug]');
      if (tg) tg.onclick = () => { const c = ND.querySelector('#nhctc'); const an = c.classList.toggle('gon');
        tg.textContent = an ? 'Mở rộng ▸' : 'Thu gọn ▾'; nho('nhd_gon', an ? '1' : ''); };
      if (nho('nhd_gon') === '1' && tg) tg.click();
      return;
    }
    ND.innerHTML = veBieuDo();

    function veBieuDo() {
      let h = '';
      const co = k => muc === 'all' || muc === k;
      if (co('I')) h += `<div class="sec"><h2>I. Kết quả kinh doanh <span class="mut">(tỷ đồng)</span></h2>
        <span class="mut">TOI theo ${BCT[bc]} (${bc}), Kỳ ${ky}</span></div>` +
        cardStack('Cơ cấu tổng thu nhập hoạt động (TOI)', 'PL01',
          [['PL011', 'Thu nhập lãi thuần', '#8a94a6'], ['PL012', 'Lãi thuần từ hoạt động dịch vụ', '#d6336c'],
           ['PL013', 'Lãi thuần từ HĐKD ngoại hối', '#e0962a'], ['PL014', 'Thu chứng khoán KD', '#2e8b57'],
           ['PL015', 'Thu chứng khoán ĐT', '#17a2b8'], ['PL017', 'Thu nhập từ góp vốn, mua cổ phần', '#8c6bb1'],
           ['PL016', 'Lãi thuần từ hoạt động khác', '#1f77b4']], ds, 'TOI so với cùng kỳ') +
        `<div class="g3">${['PL05', 'PL011', 'PL012'].map(m => cardBar(m, ds)).join('')}</div>` +
        cardRank('PL04', '', 5, 'qoq') + cardRank('PL03', '', 5, 'yoy');
      if (co('II')) h += `<div class="sec"><h2>II. Quy mô <span class="mut">(tỷ đồng)</span></h2></div>` +
        `<div class="g3">${['BS01', 'DBS047', 'DBS07'].map(m => cardBar(m, ds)).join('')}</div>` +
        `<div class="g3">${['BS18', 'BS23', 'R06'].map(m => cardBar(m, ds)).join('')}</div>` +
        cardRank('BS01', '', 5, 'yoy');
      const the = (m) => kieuTL === 'duong' ? cardDuongSS(m, ds) : cardBar(m, ds);
      const nhanTL = kieuTL === 'duong' ? 'đường theo thời gian' : `cột tại kỳ ${ky}`;
      if (co('III')) h += `<div class="sec"><h2>III. Lãi suất <span class="mut">(%, ${nhanTL})</span></h2></div>` +
        `<div class="g3">${['R14', 'R16', 'R17'].map(the).join('')}</div>` +
        `<div class="g3">${['R18', 'R19', 'R15'].map(the).join('')}</div>` +
        cardRank('R14', '', 5, 'diff');
      if (co('IV')) h += `<div class="sec"><h2>IV. Chỉ tiêu hiệu quả <span class="mut">(%, ${nhanTL})</span></h2></div>` +
        `<div class="g3">${['R12', 'R11', 'R26'].map(the).join('')}</div>` +
        `<div class="g3">${['R27', 'R25', 'R29'].map(the).join('')}</div>` +
        cardRank('R12', '', 5, 'diff');
      if (co('V')) h += `<div class="sec"><h2>V. Chỉ tiêu an toàn <span class="mut">(%, ${nhanTL})</span></h2></div>` +
        `<div class="g3">${['R03', 'R02', 'R09'].map(the).join('')}</div>` +
        `<div class="g3">${['R10', 'R20', 'NX07'].map(the).join('')}</div>` +
        cardRank('R03', '', 5, 'diff');
      if (co('XH')) h += `<div class="sec"><h2>Xếp hạng ROE &amp; NQH</h2></div>` + cardXH(ds);
      return h || '<div class="soon">Mục này chưa có biểu đồ</div>';
    }

    /* ---- một ngân hàng: cột theo thời gian ---- */
    function cardCot1(ma0, bank, n = 12) {
      const ma = MA(ma0), tl = laTyLe(ma), ten = (D.ten[ma] || ma).replace(/ - (QTD|YTD)$/, '');
      const kys = kyChuoi(n);
      const v = kys.map(k => { const x = gi(ma, bank, k); return x == null ? null : (tl ? x * 100 : x / 1000); });
      if (!v.some(x => x != null)) return `<div class="card nhc"><h3>${ten}</h3><div class="mut">Chưa có số</div></div>`;
      const W = 440, Hh = 250, pl = 52, pr = 16, pt = 22, pb = 30;
      const cv = coChuan ? kys.map(k => { const x = chuanSo(ma, k); return x == null ? null : (tl ? x * 100 : x / 1000); }) : [];
      const coC = cv.filter(x => x != null).length > 1;
      const co = v.filter(x => x != null);
      let mx = Math.max(...co, ...(coC ? cv.filter(x => x != null) : []), 0), mn = Math.min(...co, ...(coC ? cv.filter(x => x != null) : []), 0);
      const d = (mx - mn) * .16 || 1; mx += d; if (mn < 0) mn -= d;
      const Y = y => pt + (mx - y) / (mx - mn) * (Hh - pt - pb);
      const gw = (W - pl - pr) / kys.length, bw = Math.min(gw * .62, 34);
      let g = [0, .5, 1].map(p2 => { const y = mn + (mx - mn) * p2;
        return `<line x1="${pl}" y1="${Y(y)}" x2="${W - pr}" y2="${Y(y)}" stroke="${css('--grid')}"/>` +
          `<text x="${pl - 5}" y="${Y(y) + 4}" text-anchor="end" font-size="10" fill="${css('--mu')}">${so(y, Math.abs(y) >= 100 ? 0 : 2)}</text>`; }).join('');
      const nhanSo = v.map(y => y == null ? '' : so(y, Math.abs(y) >= 100 ? 0 : 2));
      const rongChu = Math.max(...nhanSo.map(t => t.length)) * 5.4 + 4;
      const buocNhan = Math.max(1, Math.ceil(rongChu / gw));       // giãn nhãn để không đè nhau
      const cuoiI = v.reduce((a, y, i) => y == null ? a : i, -1);
      v.forEach((y, i) => { if (y == null) return;
        const x = pl + i * gw + (gw - bw) / 2, m = BC[bank] || css('--ac');
        g += `<rect x="${x}" y="${Math.min(Y(y), Y(0))}" width="${bw}" height="${Math.max(Math.abs(Y(y) - Y(0)), 1)}" rx="2" fill="${m}" opacity=".9"/>`;
        if (i === cuoiI || (cuoiI - i) % buocNhan === 0)
          g += `<text x="${x + bw / 2}" y="${Math.min(Y(y), Y(0)) - 4}" text-anchor="middle" font-size="9.5" font-weight="${i === cuoiI ? 700 : 400}" fill="${css('--tx')}">${nhanSo[i]}</text>`;
        if (i === cuoiI || (cuoiI - i) % buocNhan === 0 || kys.length <= 8)
          g += `<text x="${x + bw / 2}" y="${Hh - 8}" text-anchor="middle" font-size="9.5" fill="${css('--mu')}">${kieu === 'QTD' ? QUY(kys[i]) + '.' + kys[i].split('.')[1] : kys[i]}</text>`;
        const tr2 = i > 0 ? v[i - 1] : null;
        const rows = [tipRow(m, ten, nhanSo[i] + (tl ? '%' : ' tỷ'))];
        if (coC && cv[i] != null) rows.push(tipRow(css('--mu'), tenChuan, so(cv[i], 2) + (tl ? '%' : ' tỷ')));
        if (tr2 != null) rows.push(tipRow('', 'So kỳ trước', tl ? ((y - tr2 >= 0 ? '+' : '') + so(y - tr2, 2) + ' điểm') : ((y / tr2 - 1 >= 0 ? '+' : '') + so((y / tr2 - 1) * 100, 1) + '%')));
        g += hitCot(pl + i * gw, gw, Hh, tipBox(`${bank} · ${kieu === 'QTD' ? QUY(kys[i]) + '.' + kys[i].split('.')[1] : kys[i]}`, rows)); });
      if (coC) { const pts = cv.map((y, i) => y == null ? null : [pl + i * gw + gw / 2, Y(y)]).filter(Boolean);
        g += `<polyline fill="none" stroke="${css('--mu')}" stroke-width="1.7" stroke-dasharray="5 4" opacity=".8" points="${pts.map(q => q.join(',')).join(' ')}"/>`; }
      const lgC = coC ? chuGiai([{ten: bank, mau: BC[bank] || css('--ac'), gt: nhanSo[cuoiI] + (tl ? '%' : '')},
        {ten: tenChuan, mau: css('--mu'), net: true, gt: cv[cuoiI] == null ? null : so(cv[cuoiI], 2) + (tl ? '%' : '')}]) : '';
      const cuoi = co[co.length - 1], truoc = co.length > 1 ? co[co.length - 2] : null;
      return `<div class="card nhc"><h3>${ten} ${gt(ma0)}</h3>
        <div class="mut sub2">${bank} · ${tl ? '%' : 'tỷ đồng'} · ${kieu === 'QTD' ? 'từng quý' : 'lũy kế'}${truoc != null ? ` · kỳ cuối ${so(cuoi, 2)} (${tl ? ((cuoi - truoc >= 0 ? '+' : '') + so(cuoi - truoc, 2) + ' điểm') : pc(truoc ? cuoi / truoc - 1 : null)})` : ''}</div>
        <svg width="100%" viewBox="0 0 ${W} ${Hh}">${g}</svg>${lgC}</div>`;
    }

    /* ---- một ngân hàng: cơ cấu TOI chồng theo thời gian ---- */
    function cardStack1(bank, n = 12) {
      const PH = [['PL011', 'Thu nhập lãi thuần', '#8a94a6'], ['PL012', 'Lãi thuần dịch vụ', '#d6336c'],
        ['PL013', 'Ngoại hối', '#e0962a'], ['PL014', 'Chứng khoán KD', '#2e8b57'],
        ['PL015', 'Chứng khoán ĐT', '#17a2b8'], ['PL017', 'Góp vốn, mua cổ phần', '#8c6bb1'],
        ['PL016', 'Hoạt động khác', '#1f77b4']];
      const kys = kyChuoi(n);
      const cot = kys.map(k => ({k, p: PH.map(([m]) => { const v = gi(MA(m), bank, k); return v == null ? 0 : v / 1000; }),
        t: (gi(MA('PL01'), bank, k) || 0) / 1000}));
      if (!cot.some(c => c.t)) return '';
      const W = 1360, Hh = 300, pl = 60, pr = 20, pt = 26, pb = 40;
      const mx = Math.max(...cot.map(c => Math.max(c.t, c.p.reduce((a, b) => a + Math.max(b, 0), 0)))) * 1.14 || 1;
      const Y = y => pt + (1 - y / mx) * (Hh - pt - pb);
      const gw = (W - pl - pr) / kys.length, bw = Math.min(gw * .56, 62);
      let g = [0, .25, .5, .75, 1].map(p2 => `<line x1="${pl}" y1="${Y(mx * p2)}" x2="${W - pr}" y2="${Y(mx * p2)}" stroke="${css('--grid')}"/>` +
        `<text x="${pl - 6}" y="${Y(mx * p2) + 4}" text-anchor="end" font-size="10.5" fill="${css('--mu')}">${so(mx * p2, 0)}</text>`).join('');
      cot.forEach((c, i) => { const x = pl + i * gw + (gw - bw) / 2; let acc = Y(0);
        c.p.forEach((v, j) => { if (v <= 0) return; const h2 = Y(0) - Y(v); acc -= h2;
          g += `<rect x="${x}" y="${acc}" width="${bw}" height="${h2}" fill="${PH[j][2]}"/>`; });
        g += `<text x="${x + bw / 2}" y="${Y(c.t) - 6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${css('--tx')}">${so(c.t, 0)}</text>`;
        g += `<text x="${x + bw / 2}" y="${Hh - 14}" text-anchor="middle" font-size="11" fill="${css('--mu')}">${kieu === 'QTD' ? QUY(c.k) + '.' + c.k.split('.')[1] : c.k}</text>`;
        const rows = PH.map(([, t2, m2], j) => c.p[j] ? tipRow(m2, t2, so(c.p[j], 0) + ' tỷ · ' + so(c.t ? c.p[j] / c.t * 100 : 0, 1) + '%') : null).filter(Boolean);
        g += hitCot(pl + i * gw, gw, Hh, tipBox(`${bank} · ${kieu === 'QTD' ? QUY(c.k) + '.' + c.k.split('.')[1] : c.k}`, rows,
          `<div class="rw"><b>Tổng TOI</b><span>${so(c.t, 0)} tỷ</span></div>`)); });
      return `<div class="card nhc"><h3>Cơ cấu tổng thu nhập hoạt động (TOI) ${gt('PL01')}</h3>
        <div class="mut sub2">${bank} · ${BCT[bc]} (${bc}) · ${kieu === 'QTD' ? 'từng quý' : 'lũy kế'} · tỷ đồng</div>
        <div style="font-size:11.5px;margin:2px 0 4px">${PH.map(([, t, m]) => `<span style="margin-right:12px"><i style="display:inline-block;width:9px;height:9px;background:${m};border-radius:2px"></i> ${t}</span>`).join('')}</div>
        <svg width="100%" viewBox="0 0 ${W} ${Hh}">${g}</svg></div>`;
    }

    /* ---- bảng tổng: chỉ tiêu chính của ngân hàng đang xem ---- */
    function veChiTieuChinh(b) {
      /* [mã, nhãn, đơn vị, hướng tốt] – đơn vị: ty | ngty | pct */
      const CTC = [['PL01', 'TOI', 'ty', 1], ['PL05', 'Lợi nhuận trước thuế', 'ty', 1],
        ['BS01', 'Tổng tài sản', 'ngty', 1], ['DBS047', 'Tín dụng', 'ngty', 1], ['DBS07', 'Huy động vốn', 'ngty', 1],
        ['R14', 'NIM', 'pct', 1], ['R12', 'ROE', 'pct', 1], ['R26', 'CIR', 'pct', -1],
        ['R03', 'Tỷ lệ nợ xấu', 'pct', -1], ['R09', 'Bao phủ nợ xấu (LLR)', 'pct', 1],
        ['R06', 'CASA', 'pct', 1], ['R10', 'LDR', 'pct', -1]];
      const iKy = D.ky.indexOf(ky), kyTr = D.ky[iKy - 1], kySv = kySvck(ky);
      const dv = (v, u) => u === 'pct' ? so(v * 100, 2) + '%' : (u === 'ngty' ? so(v / 1e6, 1) : so(v / 1000, 0));
      const nhanDv = u => u === 'pct' ? '' : (u === 'ngty' ? ' (nghìn tỷ đồng)' : ' (tỷ đồng)');
      const o = [];
      for (const [m0, ten, u, huong] of CTC) {
        const m = MA(m0), v = gi(m, b, ky);
        if (v == null) continue;
        const theoKy = /^(R11|R12|R14|R15|R16|R17|R18|R19|R20|R21|R25|R26|R27|R29)/.test(m0);
        const ky2 = !theoKy ? null : (/Q$/.test(m) ? 'quý' : (/LTM$/.test(m) ? '12T' : 'YTD'));
        const bien = (k2) => { if (!k2) return null; const x = gi(m, b, k2); if (x == null) return null;
          return u === 'pct' ? {t: (v - x >= 0 ? '+' : '') + so((v - x) * 100, 2) + ' đpt', s: Math.sign(v - x)}
                             : (x ? {t: (v / x - 1 >= 0 ? '+' : '') + so((v / x - 1) * 100, 1) + '%', s: Math.sign(v / x - 1)} : null); };
        const xh = ds.map(x => [x, gi(m, x, ky)]).filter(x => x[1] != null).sort((p, q) => (q[1] - p[1]) * huong);
        const h2 = xh.findIndex(x => x[0] === b) + 1;
        o.push({ten: ten + (ky2 && u === 'pct' ? ` (${ky2})` : '') + nhanDv(u), ma: m0, v: dv(v, u),
          a: bien(kyTr), b2: bien(kySv), kyTr, kySv, huong, h2, n: xh.length});
      }
      if (!o.length) return '';
      const cl = (x, huong) => !x || !x.s ? '' : ((x.s * huong > 0) ? 'up' : 'dn');
      return `<div class="card nhc ctc" id="nhctc"><h3>Chỉ tiêu chính · ${b} · kỳ ${ky}
          <span class="mut" style="font-weight:400;font-size:12px"> · ${BCT[bc]} (${bc})</span></h3>
        <button class="thug" data-thug="1">Thu gọn ▾</button>
        <div class="kpis">${o.map(x => `<div class="kpiq"><div class="t">${x.ten} ${gt(x.ma)}</div>
          <div class="v">${x.v}</div>
          <div class="d">${x.a ? `<b class="${cl(x.a, x.huong)}">${x.a.t}</b> so với ${x.kyTr}` : ''}${x.a && x.b2 ? ' · ' : ''}${x.b2 ? `<b class="${cl(x.b2, x.huong)}">${x.b2.t}</b> so với ${x.kySv}` : ''}${x.h2 ? ` · hạng ${x.h2}/${x.n}` : ''}</div></div>`).join('')}</div>
        <div class="mut" style="font-size:11px;margin-top:8px">Màu xanh = thay đổi theo chiều tốt lên (với CIR, nợ xấu, LDR thì giảm là tốt). Thứ hạng tính trong ${o[0].n} ngân hàng đang chọn ở nhóm đối chiếu.</div></div>`;
    }

    /* ---- toàn bộ màn "xem một ngân hàng" ---- */
    function veMot1() {
      const b = noi, co = k => muc === 'all' || muc === k;
      let h = veChiTieuChinh(b);
      if (co('I')) h += `<div class="sec"><h2>I. Kết quả kinh doanh <span class="mut">(tỷ đồng)</span></h2>
        <span class="mut">${b} qua các kỳ, ${BCT[bc]} (${bc})</span></div>` +
        cardStack1(b) + `<div class="g3">${['PL05', 'PL011', 'PL012'].map(m => cardCot1(m, b)).join('')}</div>` +
        `<div class="g3">${['PL04', 'PL02', 'PL03'].map(m => cardCot1(m, b)).join('')}</div>`;
      if (co('II')) h += `<div class="sec"><h2>II. Quy mô <span class="mut">(tỷ đồng)</span></h2></div>` +
        `<div class="g3">${['BS01', 'DBS047', 'DBS07'].map(m => cardCot1(m, b)).join('')}</div>` +
        `<div class="g3">${['BS18', 'BS23', 'BSTLTDH'].map(m => cardCot1(m, b)).join('')}</div>`;
      if (co('III')) h += `<div class="sec"><h2>III. Lãi suất <span class="mut">(%, đường theo thời gian)</span></h2></div>` +
        `<div class="g3">${[cardDuong1('NIM · Lợi suất tài sản · Chi phí vốn', [['R14', 'NIM'], ['R16', 'YEA'], ['R17', 'COF']], b),
          cardDuong1('Lợi suất cho vay · Chi phí tiền gửi', [['R18', 'YOL'], ['R19', 'COD']], b),
          cardDuong1('Biên lãi suất · CASA', [['R15', 'Biên lãi'], ['R06', 'CASA']], b)].join('')}</div>`;
      if (co('IV')) h += `<div class="sec"><h2>IV. Chỉ tiêu hiệu quả <span class="mut">(%, đường theo thời gian)</span></h2></div>` +
        `<div class="g3">${[cardDuong1('ROE · ROA', [['R12', 'ROE'], ['R11', 'ROA']], b),
          cardDuong1('CIR · PIR', [['R26', 'CIR'], ['R27', 'PIR']], b),
          cardDuong1('TOI trên tín dụng · Thu dịch vụ', [['R25', 'TOI/TD'], ['R29', 'Thu DV']], b)].join('')}</div>`;
      if (co('V')) h += `<div class="sec"><h2>V. Chỉ tiêu an toàn <span class="mut">(%, đường theo thời gian)</span></h2></div>` +
        `<div class="g3">${[cardDuong1('Nợ xấu · Nợ quá hạn · NQH gồm nợ đã xử lý', [['R03', 'Nợ xấu'], ['R02', 'Nợ quá hạn'], ['NX07', 'NQH + xử lý']], b),
          cardDuong1('Bao phủ nợ xấu · Chi phí tín dụng', [['R09', 'Bao phủ'], ['R20', 'Chi phí TD']], b),
          cardDuong1('LDR · Nợ nhóm 2', [['R10', 'LDR'], ['R01', 'Nợ nhóm 2']], b)].join('')}</div>`;
      h += veMotNH(D, b, bc, gi, fmt, laTyLe);
      return h || '<div class="soon">Mục này chưa có biểu đồ</div>';
    }

    /* ---- thẻ biểu đồ đường theo thời gian ---- */

    function veDuongSVG(kys, chuoi, {W = 430, Hh = 240, dv = '', dam = null, nhanKy = null, don_vi = ''} = {}) {
      const pl = 52, pr = 14, pt = 18, pb = 30;
      const het = chuoi.flatMap(c => c.v).filter(x => x != null);
      if (!het.length) return null;
      let mx = Math.max(...het), mn = Math.min(...het);
      const d = (mx - mn) * .16 || Math.abs(mx) * .1 || 1; mx += d; mn -= d;
      const X = i => pl + i * (W - pl - pr) / Math.max(kys.length - 1, 1);
      const Y = v => pt + (mx - v) / (mx - mn) * (Hh - pt - pb);
      let g = [0, .25, .5, .75, 1].map(p2 => { const v = mn + (mx - mn) * p2;
        return `<line x1="${pl}" y1="${Y(v)}" x2="${W - pr}" y2="${Y(v)}" stroke="${css('--grid')}"/>` +
          `<text x="${pl - 5}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="${css('--mu')}">${so(v, Math.abs(v) >= 100 ? 0 : 2)}</text>`; }).join('');
      chuoi.forEach((c, j) => {
        const pts = c.v.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean);
        if (!pts.length) return;
        const m = c.mau || MAU_D[j % MAU_D.length], day = c.net ? 1.6 : ((dam && c.ten === dam) ? 2.6 : 1.9);
        g += `<polyline fill="none" stroke="${m}" stroke-width="${day}" ${c.net ? 'stroke-dasharray="5 4" opacity=".55"' : ''} points="${pts.map(q => q.join(',')).join(' ')}"/>`;
        if (!c.net) g += pts.map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.3" fill="${m}"/>`).join('');
      });
      // vùng bắt chuột: mỗi kỳ một cột
      const bwh = (W - pl - pr) / Math.max(kys.length, 1);
      kys.forEach((k, i) => {
        const rows = chuoi.map((c, j) => c.v[i] == null ? null :
          tipRow(c.mau || MAU_D[j % MAU_D.length], c.ten, so(c.v[i], 2) + don_vi)).filter(Boolean);
        if (!rows.length) return;
        g += hitCot(X(i) - bwh / 2, bwh, Hh, tipBox(nhanKy ? nhanKy(k) : k, rows), X(i));
      });
      g += kys.map((k, i) => (kys.length > 9 && i % 2) ? '' :
        `<text x="${X(i)}" y="${Hh - 8}" text-anchor="middle" font-size="10" fill="${css('--mu')}">${kieu === 'QTD' ? QUY(k) + '.' + k.split('.')[1] : k}</text>`).join('');
      return `<svg width="100%" viewBox="0 0 ${W} ${Hh}">${g}</svg>`;
    }

    /* một ngân hàng, nhiều chỉ tiêu, theo thời gian */
    function cardDuong1(ten, mas, bank, n = 12) {
      const kys = kyChuoi(n);
      const chuoi = mas.map(x => { const m0 = Array.isArray(x) ? x[0] : x, nhanN = Array.isArray(x) ? x[1] : null;
        const m = MA(m0), tl = laTyLe(m);
        const t0 = nhanN || (D.ten[m] || m).replace(/ - (QTD|YTD)$/, '').replace(/\s*\(.*?\)\s*/g, '').replace(/^%\s*/, '');
        return {ma: m, tl, ten: t0.length > 13 ? t0.slice(0, 12) + '…' : t0,
                v: kys.map(k => { const v = gi(m, bank, k); return v == null ? null : (tl ? v * 100 : v / 1000); })}; })
        .filter(c => c.v.some(x => x != null));
      chuoi.forEach((c, j) => c.mau = c.mau || MAU_D[j % MAU_D.length]);
      const nk = k => `${bank} · ${kieu === 'QTD' ? QUY(k) + '.' + k.split('.')[1] : k}`;
      /* mốc đối chiếu: mỗi chỉ tiêu một đường nét đứt cùng màu */
      if (coChuan) chuoi.slice().forEach(c => {
        const cv = kys.map(k => { const v = chuanSo(c.ma, k); return v == null ? null : (c.tl ? v * 100 : v / 1000); });
        if (cv.some(x => x != null)) chuoi.push({ten: `${c.ten} · ${tenChuan}`, mau: c.mau, net: true, v: cv});
      });
      const sv = veDuongSVG(kys, chuoi, {W: 440, Hh: 240, nhanKy: nk, don_vi: '%'});
      if (!sv) return `<div class="card nhc"><h3>${ten}</h3><div class="mut">Chưa có số</div></div>`;
      const n0 = chuoi.filter(c => !c.net).length, tt = [];
      for (let i = 0; i < n0; i++) { tt.push(chuoi[i]); const md = chuoi.find(c => c.net && c.ten.startsWith(chuoi[i].ten + ' · ')); if (md) tt.push(md); }
      const lg = tt.map(c => { const v = c.v.filter(x => x != null);
        return {ten: c.ten, mau: c.mau, net: c.net, gt: v.length ? so(v[v.length - 1], 2) + '%' : null}; });
      return `<div class="card nhc"><h3>${ten} ${mas.map(x => gt(Array.isArray(x) ? x[0] : x)).join(' ')}</h3>
        <div class="mut sub2">${bank} · ${BCT[bc]} (${bc}) · ${kieu === 'QTD' ? 'từng quý' : 'lũy kế'} · ${kys[0]} → ${kys[kys.length - 1]} · số ở chú giải là kỳ gần nhất</div>
        ${sv}${chuGiai(lg)}</div>`;
    }

    /* một chỉ tiêu, nhiều ngân hàng, theo thời gian */
    function cardDuongSS(ma0, ds2, n = 12) {
      const ma = MA(ma0), tl = laTyLe(ma), ten = (D.ten[ma] || ma).replace(/ - (QTD|YTD)$/, '');
      const kys = kyChuoi(n);
      const chuoi = ds2.map(b => ({ten: b, mau: BC[b],
        v: kys.map(k => { const v = gi(ma, b, k); return v == null ? null : (tl ? v * 100 : v / 1000); })}))
        .filter(c => c.v.some(x => x != null));
      const dv2 = tl ? '%' : '';
      const nk = k => `${ten} · ${kieu === 'QTD' ? QUY(k) + '.' + k.split('.')[1] : k}`;
      const sv = veDuongSVG(kys, chuoi, {W: 450, Hh: 240, dam: noi, nhanKy: nk, don_vi: dv2});
      if (!sv) return `<div class="card nhc"><h3>${ten}</h3><div class="mut">Chưa có số</div></div>`;
      const lg = chuoi.map(c => { const v = c.v.filter(x => x != null);
        return {ten: c.ten, mau: c.mau, gt: v.length ? so(v[v.length - 1], tl ? 2 : 0) + dv2 : null, s: v.length ? v[v.length - 1] : -1e9}; })
        .sort((a, b) => b.s - a.s);
      return `<div class="card nhc"><h3>${ten} ${gt(ma0)}</h3>
        <div class="mut sub2">${BCT[bc]} (${bc}) · ${tl ? '%' : 'tỷ đồng'} · ${kieu === 'QTD' ? 'từng quý' : 'lũy kế'} · ${kys[0]} → ${kys[kys.length - 1]} · số ở chú giải là kỳ gần nhất</div>
        ${sv}${chuGiai(lg, noi)}</div>`;
    }

    /* ---- thẻ biểu đồ cột + đường svck ---- */
    function cardBar(ma0, ds2) {
      const ma = MA(ma0), ten = (D.ten[ma] || ma).replace(' - QTD', ''), tl = laTyLe(ma);
      const sv = kySvck(ky);
      const rows = ds2.map(b => ({b, v: gi(ma, b, ky), p: gi(ma, b, sv)})).filter(x => x.v != null);
      if (!rows.length) return `<div class="card nhc"><h3>${ten}</h3><div class="mut">Chưa có số kỳ ${ky}</div></div>`;
      rows.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
      const hang = rows.findIndex(x => x.b === noi2) + 1;
      const W = 420, Hh = 230, pr = 42, pt = 16, pb = 34;
      const vs = rows.map(x => tl ? x.v * 100 : x.v / 1000);
      const mx = Math.max(...vs, 0), mn = Math.min(...vs, 0), rg = (mx - mn) || 1;
      const nhanY = [0, .25, .5, .75, 1].map(p2 => { const v = mn + (mx - mn) * p2; return so(v, Math.abs(v) >= 100 ? 0 : 2); });
      const pl = Math.max(40, 10 + Math.max(...nhanY.map(t => t.length)) * 6.2);
      const Y = v => pt + (mx - v) * (Hh - pt - pb) / rg;
      const bw = (W - pl - pr) / rows.length;
      const gr = rows.map(x => (x.p == null || x.v == null) ? null : (tl ? x.v - x.p : (x.p ? x.v / x.p - 1 : null)));
      const gok = gr.filter(x => x != null);
      const gmx = Math.max(...gok.map(Math.abs), .01) * 1.15;
      const GY = g => pt + (gmx - g) * (Hh - pt - pb) / (2 * gmx);
      let g = '';
      [0, .25, .5, .75, 1].forEach((p, i2) => { const v = mn + (mx - mn) * p;
        g += `<line x1="${pl}" y1="${Y(v)}" x2="${W - pr}" y2="${Y(v)}" stroke="${css('--grid')}"/><text x="${pl - 5}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="${css('--mu')}">${nhanY[i2]}</text>`; });
      rows.forEach((x, i) => { const v = tl ? x.v * 100 : x.v / 1000, X = pl + i * bw + bw * .18, w = bw * .64;
        g += `<rect x="${X}" y="${Math.min(Y(v), Y(0))}" width="${w}" height="${Math.max(Math.abs(Y(v) - Y(0)), 1)}" fill="${BC[x.b]}" opacity="${x.b === noi2 ? 1 : .82}" rx="2"/>` +
          `<text x="${X + w / 2}" y="${Math.min(Y(v), Y(0)) - 4}" text-anchor="middle" font-size="10" fill="${css('--tx')}" font-weight="${x.b === noi2 ? 700 : 400}">${so(v, Math.abs(v) >= 100 ? 0 : 2)}</text>` +
          `<text x="${X + w / 2}" y="${Hh - 14}" text-anchor="middle" font-size="11" fill="${x.b === noi2 ? BC[x.b] : css('--mu')}" font-weight="${x.b === noi2 ? 700 : 400}">${x.b}</text>`; });
      rows.forEach((x, i) => {
        const v2 = tl ? x.v * 100 : x.v / 1000;
        const r2 = [tipRow(BC[x.b], x.b, so(v2, Math.abs(v2) >= 100 ? 0 : 2) + (tl ? '%' : ' tỷ'))];
        if (gr[i] != null) r2.push(tipRow('', `So với ${sv}`, tl ? ((gr[i] >= 0 ? '+' : '') + so(gr[i] * 100, 2) + ' điểm') : ((gr[i] >= 0 ? '+' : '') + so(gr[i] * 100, 1) + '%')));
        r2.push(tipRow('', 'Xếp hạng', `${i + 1}/${rows.length}`));
        g += hitCot(pl + i * bw, bw, Hh, tipBox(`${ten} · ${ky}`, r2));
      });
      const pts = gr.map((v, i) => v == null ? null : [pl + i * bw + bw / 2, GY(v)]).filter(Boolean);
      if (pts.length > 1) g += `<polyline fill="none" stroke="#e0962a" stroke-width="1.8" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
      pts.forEach(p => g += `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#e0962a"/>`);
      [1, 0, -1].forEach(k => { const v = gmx * k;
        g += `<text x="${W - pr + 5}" y="${GY(v) + 4}" font-size="10" fill="${css('--mu')}">${tl ? so(v * 100, 2) + 'đ' : so(v * 100, 0) + '%'}</text>`; });
      return `<div class="card nhc"><h3>${ten} ${gt(ma0)}</h3>
        <div class="mut sub2">${ky} · ${BCT[bc]} (${bc}) · ${kieu === 'QTD' ? 'từng quý' : 'lũy kế'} · ${tl ? '%' : 'tỷ đồng'}${sv ? ` · cột phải: sv ${sv}` : ''}${hang ? ` · ${noi2} xếp ${hang}/${rows.length}` : ''}</div>
        <svg width="100%" viewBox="0 0 ${W} ${Hh}">${g}</svg>
        ${chuGiai(rows.map(x => ({ten: x.b, mau: BC[x.b], gt: so(tl ? x.v * 100 : x.v / 1000, Math.abs(tl ? x.v * 100 : x.v / 1000) >= 100 ? 0 : 2) + (tl ? '%' : '')})), noi2)}
        <div class="lg"><span><i class="ln" style="background:#e0962a"></i>${tl ? `chênh lệch so ${sv} (điểm %)` : `sv ${sv}`} (trục phải)</span>
          <span class="mut" style="margin-left:auto">Rê chuột vào cột để xem chi tiết</span></div></div>`;
    }

    /* ---- thẻ cơ cấu (cột chồng) ---- */
    function cardStack(ten, maTong0, phan, ds2, nhanLine) {
      const maTong = MA(maTong0), sv = kySvck(ky);
      const rows = ds2.map(b => ({b, t: gi(maTong, b, ky), p: gi(maTong, b, sv),
        cp: phan.map(([m]) => gi(MA(m), b, ky))})).filter(x => x.t != null);
      if (!rows.length) return '';
      rows.sort((a, b) => b.t - a.t);
      const am = [];
      rows.forEach(x => x.cp.forEach((v, i) => { if (v != null && v < 0) am.push(`${x.b}: ${phan[i][1]} ${so(v / 1000, 0)}`); }));
      const W = 1060, Hh = 330, pr = 52, pt = 24, pb = 44;
      const tot = rows.map(x => x.cp.reduce((a, v) => a + Math.max(v || 0, 0), 0) / 1000);
      const mx = Math.max(...tot, ...rows.map(x => x.t / 1000)) * 1.08 || 1;
      const pl = Math.max(50, 12 + so(mx, 0).length * 7);
      const Y = v => pt + (mx - v) * (Hh - pt - pb) / mx;
      const bw = (W - pl - pr) / rows.length;
      const gr = rows.map(x => x.p ? x.t / x.p - 1 : null);
      const gok = gr.filter(x => x != null), gmx = Math.max(...gok.map(Math.abs), .02) * 1.2;
      const GY = g2 => pt + (gmx - g2) * (Hh - pt - pb) / (2 * gmx);
      let g = '';
      [0, .25, .5, .75, 1].forEach(p => { const v = mx * p;
        g += `<line x1="${pl}" y1="${Y(v)}" x2="${W - pr}" y2="${Y(v)}" stroke="${css('--grid')}"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(v, 0)}</text>`; });
      rows.forEach((x, i) => { const X = pl + i * bw + bw * .2, w = bw * .6; let acc = 0;
        if (x.b === noi2) g += `<rect x="${pl + i * bw + 2}" y="${pt - 10}" width="${bw - 4}" height="${Hh - pt - pb + 14}" fill="${BC[x.b]}" opacity=".10" rx="4"/>`;
        x.cp.forEach((v, j) => { if (v == null || v <= 0) return; const h2 = v / 1000;
          g += `<rect x="${X}" y="${Y(acc + h2)}" width="${w}" height="${Math.max(Y(acc) - Y(acc + h2), .6)}" fill="${phan[j][2]}"/>`; acc += h2; });
        g += `<text x="${X + w / 2}" y="${Y(acc) - 6}" text-anchor="middle" font-size="11" font-weight="700" fill="${x.b === noi2 ? BC[x.b] : css('--tx')}">${so(x.t / 1000, 0)}</text>` +
             `<text x="${X + w / 2}" y="${Hh - 18}" text-anchor="middle" font-size="12" font-weight="${x.b === noi2 ? 700 : 400}" fill="${x.b === noi2 ? BC[x.b] : css('--mu')}">${x.b}</text>`; });
      rows.forEach((x, i) => {
        const tong = x.t / 1000;
        const r2 = phan.map(([m, t2, m2], j) => x.cp[j] ? tipRow(m2, t2, so(x.cp[j] / 1000, 0) + ' tỷ · ' + so(tong ? x.cp[j] / 1000 / tong * 100 : 0, 1) + '%') : null).filter(Boolean);
        g += hitCot(pl + i * bw, bw, Hh, tipBox(`${x.b} · ${ky}`, r2,
          `<div class="rw"><b>Tổng ${ten}</b><span>${so(tong, 0)} tỷ</span></div>` +
          (gr[i] != null ? `<div class="rw">So với ${sv}<span>${gr[i] >= 0 ? '+' : ''}${so(gr[i] * 100, 1)}%</span></div>` : '')));
      });
      const pts = gr.map((v, i) => v == null ? null : [pl + i * bw + bw / 2, GY(v)]).filter(Boolean);
      if (pts.length > 1) g += `<polyline fill="none" stroke="#e0962a" stroke-width="2" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
      pts.forEach(p => g += `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#e0962a"/>`);
      g += `<line x1="${pl}" y1="${GY(0)}" x2="${W - pr}" y2="${GY(0)}" stroke="#e0962a" stroke-dasharray="4 4" opacity=".5"/>`;
      [1, .5, 0, -.5, -1].forEach(k => { const v = gmx * k; g += `<text x="${W - pr + 6}" y="${GY(v) + 4}" font-size="11" fill="${css('--mu')}">${so(v * 100, 0)}%</text>`; });
      return `<div class="card nhc"><h3>${ten} ${gt(maTong0)}</h3>
        <div class="mut sub2">${ky} · ${BCT[bc]} (${bc}) · ${kieu === 'QTD' ? 'số riêng quý' : 'lũy kế từ đầu năm'} · tỷ đồng · đường cam: TOI so với cùng kỳ ${sv}</div>
        <svg width="100%" viewBox="0 0 ${W} ${Hh}">${g}</svg>
        <div class="lg">${phan.map(([m, t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>
        <div class="lg"><span><i class="ln" style="background:#e0962a"></i>${nhanLine} (trục phải)</span>
          <span class="mut" style="margin-left:auto">Rê chuột vào cột để xem cơ cấu</span></div>
        ${chuGiai(rows.map(x => ({ten: x.b, mau: BC[x.b], gt: so(x.t / 1000, 0)})), noi2)}
        ${am.length ? `<div class="mut" style="font-size:11.5px;padding:0 2px 2px">Cấu phần âm (không vẽ): ${am.join(' · ')}</div>` : ''}</div>`;
    }

    /* ---- bảng xếp hạng nhiều kỳ ---- */
    function cardRank(ma0, hau0, soKy, kieu2) {
      // bảng so sánh quý luôn dùng số riêng từng quý (QTD), bảng so cùng kỳ dùng lũy kế
      const epQ = kieu2 === 'qoq' || kieu === 'QTD';
      const ma = (epQ && QTD_NH[ma0] && D.v[QTD_NH[ma0]]) ? QTD_NH[ma0] : ma0;
      const hau = epQ ? 'QTD' : (hau0 || 'YTD');
      const tl = laTyLe(ma), ten = (D.ten[ma] || ma).replace(' - QTD', '');
      const i0 = D.ky.indexOf(ky);
      const kys = kieu2 === 'yoy'
        ? Array.from({length: soKy}, (_, i) => kySvck0(ky, i)).filter(k => D.ky.includes(k))
        : D.ky.slice(Math.max(0, i0 - soKy + 1), i0 + 1).reverse();
      if (!kys.length) return '';
      const rows = ds.map(b => ({b, v: kys.map(k => gi(ma, b, k))})).filter(x => x.v[0] != null);
      rows.sort((a, b) => Math.abs(b.v[0]) - Math.abs(a.v[0]));
      const tang = (a, b2) => a == null || b2 == null ? null : (tl ? a - b2 : (b2 ? a / b2 - 1 : null));
      const nhanT = kieu2 === 'yoy' ? kys.slice(1).map(k => `svck ${k.split('.')[1]}`)
        : kys.slice(1).map((k, i) => `${QUY(kys[i])} sv ${QUY(k)}`);
      return `<div class="card nhc"><h3>${ten} · ${hau} ${gt(ma0)}</h3>
        <div class="mut sub2">${tl ? 'ĐVT: %' : 'ĐVT: tỷ'} · ${BCT[bc]} (${bc}) · xếp hạng theo kỳ ${ky} ${hau}</div>
        <div class="sc"><table class="rkt"><tr><th>Rank</th><th>Bank</th>${kys.map(k => `<th class=r>${k}${hau ? ' ' + hau : ''}</th>`).join('')}${nhanT.map(t => `<th class=r>${t}</th>`).join('')}</tr>
        ${rows.map((x, i) => `<tr class="${x.b === noi2 ? 'hl' : ''}"><td><b class="rk ${i < 3 ? 'top' : (i >= rows.length - 1 ? 'bot' : '')}">${i + 1}</b></td>
          <td><i class="dt2" style="background:${BC[x.b]}"></i>${x.b}</td>
          ${x.v.map(v => `<td class=r>${fmt(v, ma)}</td>`).join('')}
          ${x.v.slice(1).map((v, j) => { const t = tang(x.v[j], v);
            return `<td class="r ${t == null ? '' : (t >= 0 ? 'up' : 'dn')}">${t == null ? '–' : (tl ? `${t >= 0 ? '+' : ''}${so(t * 100, 2)}đ` : pc(t))}</td>`; }).join('')}</tr>`).join('')}
        ${!noi2 ? '' : `<tr class="rmb"><td></td><td>Rank ${noi2}</td>
          ${kys.map((k, j) => { const v = ds.map(b => [b, gi(ma, b, k)]).filter(x => x[1] != null).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
            const i = v.findIndex(x => x[0] === noi2); return `<td class=r>${i < 0 ? '–' : i + 1}</td>`; }).join('')}
          ${nhanT.map((_, j) => { const t = ds.map(b => { const a = gi(ma, b, kys[j]), c = gi(ma, b, kys[j + 1]);
              return [b, a == null || c == null ? null : (tl ? a - c : (c ? a / c - 1 : null))]; }).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
            const i = t.findIndex(x => x[0] === noi2); return `<td class=r>${i < 0 ? '–' : i + 1}</td>`; }).join('')}</tr>`}
        </table></div></div>`;
    }
    function kySvck0(k, n) { const m = /^(\d+)T\.(\d+)$/.exec(k); return m ? `${m[1]}T.${String(+m[2] - n).padStart(2, '0')}` : k; }

    function cardXH(ds2) {
      const CT = [['R12', 'ROE - YTD', 1], ['NX07', 'Tỷ lệ NQH (gồm xử lý nợ)', -1], ['R03', '% NPL', -1], ['R14Q', 'NIM - QTD', 1], ['R26', '% CIR', -1], ['R06', '% CASA', 1]];
      const rows = CT.map(([m, t, h]) => { const v = ds2.map(b => [b, gi(m, b, ky)]).filter(x => x[1] != null).sort((a, b) => (b[1] - a[1]) * h);
        return {m, t, h, v}; });
      return `<div class="card nhc"><div class="sc"><table class="rkt"><tr><th>Chỉ tiêu</th>${Array.from({length: Math.max(...rows.map(r => r.v.length))}, (_, i) => `<th class=r>#${i + 1}</th>`).join('')}</tr>
        ${rows.map(r => `<tr><td>${r.t} <span class="mut" style="font-size:11px">${r.h > 0 ? 'cao là tốt' : 'thấp là tốt'}</span></td>
          ${r.v.map(([b, v]) => `<td class="r ${b === noi2 ? 'hl2' : ''}"><i class="dt2" style="background:${BC[b]}"></i><b>${b}</b> <span class=mut>${fmt(v, r.m)}</span></td>`).join('')}</tr>`).join('')}
        </table></div></div>`;
    }
    function gt(ma0) {
      const ma = MA(ma0), td = (window.TD_NH || {});
      const g = td[ma] || td[ma0] || td[String(ma).replace(/(Q|LTM|PS)$/, '')];
      if (g) return `<span class="ic" data-gt="${ma}">ⓘ<span class="tip"><b>${g.ten || D.ten[ma] || ma}</b>` +
        `<em>Ý NGHĨA</em>${g.y || ''}<em>CÔNG THỨC</em>${g.ct || ''}` +
        `${g.gc ? `<em>GHI CHÚ</em>${g.gc}` : ''}<span class="ft">Nguồn: ${g.nguon}</span></span></span>`;
      const h = GT_NH[ma] || GT_NH[ma0]; if (!h) return '';
      return `<span class="ic" data-gt="${ma}">ⓘ<span class="tip"><b>${D.ten[ma] || ma}</b><em>Ý NGHĨA</em>${h[0]}<em>CÔNG THỨC</em>${h[1]}</span></span>`; }
  };
  ve();
}

/* ---- Bảng Summary (dùng lại dữ liệu sheet Summary) ---- */
function veBangSummary(N, ds, noi2) {
  const S = N.S; if (!S) return '<div class="soon">Chưa có sheet Summary</div>';
  const b = S.meta.banks, idx = b.map((x, i) => i).filter(i => ds.includes(b[i]) || !ds.length);
  return `<div class="card nhc"><h3>Bảng Summary · kỳ ${S.meta.per}</h3>
    <div class="mut sub2">So với ${S.meta.prev} và cùng kỳ ${S.meta.yoy} · số liệu nguyên gốc từ sheet Summary</div>
    <div class="sc" style="max-height:72vh;overflow:auto"><table class="rkt"><tr><th>Chỉ tiêu</th>${idx.map(i => `<th class="r ${b[i] === noi2 ? 'hl2' : ''}" style="color:${BC[b[i]] || 'inherit'}">${b[i]}</th>`).join('')}</tr>
    ${(S.secs || []).map(sec => `<tr class="g"><td colspan="${idx.length + 1}">${sec.t}</td></tr>` +
      sec.rows.map(r => `<tr><td>${r.n || ''} ${r.l}</td>${idx.map(i => `<td class="r ${b[i] === noi2 ? 'hl2' : ''}">${fmtNH(r.v[i], r.f)}</td>`).join('')}</tr>` +
        (r.sv || []).map(sv => `<tr class="sv"><td>${sv.l}</td>${idx.map(i => `<td class="r">${sv.v[i] == null ? '–' : pct(sv.v[i] * 100)}</td>`).join('')}</tr>`).join('')).join('')).join('')}
    </table></div></div>`;
}

/* ---- Xem một ngân hàng: chuỗi thời gian ---- */
function veMotNH(D, nh, bc, gi, fmt, laTyLe) {
  const NHOM = [['Kết quả kinh doanh', ['PL01', 'PL011', 'PLQT1', 'PL012', 'PL013', 'PL02', 'PL03', 'PL04', 'PL05',
      'PL01PS', 'PL011PS', 'PLQT1PS', 'PL012PS', 'PL02PS', 'PL03PS', 'PL04PS', 'PL05PS']],
    ['Quy mô', ['BS01', 'DBS047', 'DBS07', 'BS18', 'BS23', 'BSTLTDH', 'R06']],
    ['Lãi suất (QTD)', ['R14', 'R16', 'R17', 'R18', 'R19', 'R15', 'R14Q', 'R16Q', 'R17Q', 'R18Q', 'R19Q', 'R15Q']],
    ['Hiệu quả (YTD)', ['R12', 'R11', 'R26', 'R27', 'R25', 'R29', 'R12Q', 'R11Q', 'R26Q']],
    ['An toàn', ['R03', 'R02', 'R09', 'R10', 'R20', 'NX07']]];
  const kys = D.ky.slice(-14);
  return `<div class="card nhc"><h3><i class="dt2" style="background:${BC[nh]}"></i>${nh} · chuỗi thời gian ${kys[0]} → ${kys[kys.length - 1]}</h3>
    <div class="mut sub2">${BCT[bc]} (${bc}) · giá trị tiền tệ quy ra tỷ đồng, tỷ lệ hiển thị %</div>
    <div class="sc" style="max-height:72vh;overflow:auto"><table class="rkt"><tr><th>Chỉ tiêu</th>${kys.map(k => `<th class=r>${k}</th>`).join('')}</tr>
    ${NHOM.map(([t, ms]) => `<tr class="g"><td colspan="${kys.length + 1}">${t}</td></tr>` +
      ms.filter(m => D.v[m]).map(m => `<tr><td>${D.ten[m] || m}</td>${kys.map(k => `<td class=r>${fmt(gi(m, nh, k), m)}</td>`).join('')}</tr>`).join('')).join('')}
    </table></div></div>`;
}
