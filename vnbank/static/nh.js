/* ---------- Ngân hàng: sidebar dọc 5 nhóm + các mục con ---------- */
const NH_NAV = [
  ['DỰ ÁN NGHIÊN CỨU', [['tq', 'Tổng quan ngành'], ['gt', 'Giới thiệu sơ qua về ngân hàng'], ['bg', 'Bảng giá chứng khoán']]],
  ['FLOW PHÂN TÍCH NGÂN HÀNG', [['fd', 'Dashboard'], ['ff', 'Flow phân tích'], ['ft', 'Từ điển &amp; ý nghĩa công thức']]],
  ['NGHIÊN CỨU VỀ TỶ LỆ', [['ldr', 'Tổng quan LDR'], ['lv', 'Phần vượt 100%'], ['lc', 'Công thức &amp; nguồn']]],
  ['RỦI RO', [['rd', 'Dashboard'], ['rr', 'Rủi ro ngân hàng']]],
  ['CODE', [['cd', 'Code định giá'], ['cr', 'Báo cáo theo mẫu'], ['cl', 'Thư viện hàm &amp; dữ liệu']]]
];
const NH_TEN = Object.fromEntries(NH_NAV.flatMap(([, it]) => it.map(([k, t]) => [k, t.replace('&amp;', '&')])));
const NH_NHOM = Object.fromEntries(NH_NAV.flatMap(([g, it]) => it.map(([k]) => [k, g])));

/* ⓘ ý nghĩa và công thức của một mã chỉ tiêu */
async function napTuDien() {
  if (!window.TD_NH) { try { window.TD_NH = await api('/api/ngan_hang/tu_dien'); } catch (e) { window.TD_NH = {}; } }
  return window.TD_NH;
}
function gtNH(ma) {
  const td = window.TD_NH || {}, g = td[ma] || td[String(ma).replace(/(Q|LTM|PS)$/, '')];
  if (!g) return '';
  return `<span class="ic">ⓘ<span class="tip"><b>${g.ten || ma}</b><em>Ý NGHĨA</em>${g.y || ''}` +
    `<em>CÔNG THỨC</em>${g.ct || ''}${g.gc ? `<em>GHI CHÚ</em>${g.gc}` : ''}` +
    `<span class="ft">Nguồn: ${g.nguon}</span></span></span>`;
}

/* tiêu đề + thanh công cụ dùng chung */
function nhDau(muc, sub, phai = '', bc) {
  return `<div class="nhbc">Ngân hàng › ${bc || NH_NHOM[muc]} › <b>${NH_TEN[muc]}</b></div>
    <div class="nhh"><div><h1>${NH_TEN[muc]}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>
    ${phai ? `<div class="rt">${phai}</div>` : ''}</div>`;
}
const nhTab = (ds, k) => `<div class="nhsub">${ds.map(([a, t]) => `<button class="${a === k ? 'on' : ''}" data-nsub="${a}">${t}</button>`).join('')}</div>`;

async function nganHang() {
  const N = await api('/api/ngan_hang');
  let muc = nho('nh_muc') || 'fd';
  if (!NH_TEN[muc]) muc = 'fd';
  const ve = () => {
    const nhom = NH_NHOM[muc];
    M.innerHTML = `<div class="nhwrap"><aside class="nhsb">
      <div class="hd"><i>VN</i><div><b>VN BANK</b><small>RESEARCH<br>WORKSPACE</small></div></div>
      ${NH_NAV.map(([g, it]) => {
        const mo = g === nhom;
        return `<button class="gh" data-ngh="${g}">${g}<u>${mo ? '▾' : '▸'}</u></button>` +
          (mo ? it.map(([k, t]) => `<button class="nv ${k === muc ? 'on' : ''}" data-nmuc="${k}">${t}</button>`).join('') : '');
      }).join('')}
      </aside><div class="nhct" id="nhm"></div></div>`;
    M.querySelectorAll('[data-nmuc]').forEach(b => b.onclick = () => { muc = b.dataset.nmuc; nho('nh_muc', muc); xoaCharts(); ve(); });
    M.querySelectorAll('[data-ngh]').forEach(b => b.onclick = () => {
      const g = b.dataset.ngh; if (g === nhom) return;
      muc = NH_NAV.find(x => x[0] === g)[1][0][0]; nho('nh_muc', muc); xoaCharts(); ve();
    });
    nhTrang(muc, N);
  };
  ve();
}

async function nhTrang(muc, N) {
  const H = $('#nhm');
  setTimeout(() => { try { theoDoiZoom(); } catch (e) {} }, 60);
  if (muc === 'tq') return nhTongQuan();
  if (muc === 'gt') return nhGioiThieu();
  if (muc === 'bg') return nhCoPhieu();
  if (muc === 'ft') return nhTuDien();
  if (muc === 'ldr') return nhLDR('tq');
  if (muc === 'lv') return nhLDR('vuot');
  if (muc === 'lc') return nhLDR('ct');
  if (muc === 'rd') return nhRuiRo('db');
  if (muc === 'rr') return nhRuiRo('nh');
  if (muc === 'cd') return nhCodeDinhGia();
  if (muc === 'cr') return nhCodeBaoCao();
  if (muc === 'cl') return nhThuVien();
  if (!N.D) { H.innerHTML = '<div class="soon">Chưa có file số liệu ngân hàng – chạy nhap_bctc_ngan_hang.bat</div>'; return; }
  if (muc === 'ff') return nhFlowNhom(N);
  return nhDash(N);
}

/* ---------- Flow phân tích: 4 tab con ---------- */
async function nhFlowNhom(N) {
  const H = $('#nhm');
  let t = nho('nh_ff') || 'flow';
  const ve = () => {
    H.innerHTML = nhTab([['flow', 'Flow phân tích'], ['di', 'Data_input'], ['bspl', 'BSPL_View'], ['tm', 'Báo cáo thuyết minh'], ['pdf', 'Nhập BCTC (PDF)']], t) + '<div id="ffm"></div>';
    H.querySelectorAll('[data-nsub]').forEach(b => b.onclick = () => { t = b.dataset.nsub; nho('nh_ff', t); xoaCharts(); ve(); });
    const G = $('#ffm');
    const cu = $('#nhm');
    // các hàm cũ render vào #nhm → tạm đổi đích
    G.id = 'nhm'; cu.id = 'nhm_wrap';
    const tra = () => { G.id = 'ffm'; cu.id = 'nhm'; };
    const xong = p => Promise.resolve(p).then(tra, tra);
    if (t === 'flow') return xong(nhFlow(N));
    if (t === 'di') return xong(nhSoLieu());
    if (t === 'bspl') return xong(nhSheetMot('bspl'));
    if (t === 'pdf') return xong(nhNhapPDF());
    return xong(nhThuyetMinh());
  };
  ve();
}

/* BSPL_View: hiện thẳng một sheet */
async function nhSheetMot(k) {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang tải…</div>';
  const r = await api('/api/ngan_hang/sheet?k=' + k);
  const b = r.bang || [];
  if (!b.length) { H.innerHTML = '<div class="soon">Chưa có sheet này – chạy nhap_bctc_ngan_hang.bat</div>'; return; }
  const nc = Math.max(...b.map(x => x.length), 0);
  const oc = x => {
    if (x == null) return '';
    if (typeof x !== 'number') return String(x);
    if (Number.isInteger(x)) { const t = String(Math.abs(x)); return (t.length === 6 && Math.abs(x) >= 190000) ? String(x) : so(x, 0); }
    const a = Math.abs(x); return so(x, a >= 1000 ? 0 : a >= 10 ? 1 : 3);
  };
  H.innerHTML = `<div class="grid"><div class="card"><h3>${r.ten} <span class=mut style="font-weight:400;font-size:12px">common-size bảng cân đối &amp; kết quả kinh doanh</span></h3>
    <div class="sc" style="max-height:72vh;overflow:auto"><table class="shtb">
    ${b.map(row => `<tr>${Array.from({length: nc}, (_, j) => { const v = row[j]; const num = typeof v === 'number', dau = j === 0 || (j < 3 && typeof v === 'string');
      return `<td class="${num ? 'r' : ''} ${dau ? 'c0' : ''}">${oc(v)}</td>`; }).join('')}</tr>`).join('')}</table></div>
    <div class="wa">${b.length} dòng × ${nc} cột · giữ nguyên như trong workbook</div></div></div>`;
}

/* Báo cáo thuyết minh: gom chỉ tiêu theo số thuyết minh */
/* Báo cáo thuyết minh: dựng lại theo đúng các mục thuyết minh của BCTC ngân hàng,
   lấy thẳng từ kho chỉ tiêu của workbook (không phụ thuộc cột "số thuyết minh" vốn bỏ trống nhiều). */
const TM_MUC = [
  ['td', 'Cho vay và chất lượng tín dụng', [
    {t: 'Chất lượng dư nợ theo nhóm nợ', tong: 'DBS03', con: ['DBS031', 'DBS032', 'DBS033', 'DBS034', 'DBS035'], cc: 1,
     gc: 'Nhóm 1 đủ tiêu chuẩn → nhóm 5 có khả năng mất vốn. Nợ xấu = N3 + N4 + N5.'},
    {t: 'Nợ quá hạn, nợ xấu và dự phòng', con: ['NX01', 'NX02', 'NX03', 'XLDP', 'NX06', 'NX06.1', 'R02', 'R03', 'NX07', 'NX08', 'R09'],
     gc: 'Các dòng "bao gồm xử lý nợ" cộng lại phần đã dùng dự phòng xóa trong kỳ.'},
    {t: 'Dư nợ theo đối tượng khách hàng', tong: 'BS071', con: ['DBS036', 'DBS037'], cc: 1},
    {t: 'Dư nợ theo kỳ hạn', tong: 'BS071', con: ['BSNNH', 'BSNTH', 'BSNDH', 'MN_NH', 'MN_TH', 'MN_DH', 'MN_TDH', 'BSTLTDH'], cc: 1},
    {t: 'Quy mô tín dụng', con: ['BS07', 'BS071', 'BS072', 'BS08', 'DBS0471', 'DBS047']}]],
  ['tp', 'Chứng khoán đầu tư và danh mục trái phiếu', [
    {t: 'Theo danh mục kế toán (AFS / HTM)', tong: 'DBS04', cc: 1,
     con: ['DBS041', 'DBS0411', 'DBS0412', 'DBS0413', 'DBS042', 'DBS0421', 'DBS0422', 'DBS0423', 'DBS0424']},
    {t: 'Theo tổ chức phát hành', tong: 'DBS04', con: ['DBS043', 'DBS044', 'DBS045', 'DBS046'], cc: 1},
    {t: 'Trên bảng cân đối', con: ['BS05', 'BS051', 'BS052', 'BS09', 'BS091', 'BS092', 'BS093']}]],
  ['hd', 'Tiền gửi khách hàng và giấy tờ có giá', [
    {t: 'Tiền gửi theo loại hình và đồng tiền', tong: 'DBS05', cc: 1,
     con: ['DBS051', 'DBS0511', 'DBS0512', 'DBS052', 'DBS0521', 'DBS0522', 'DBS0513', 'DBS0514', 'DBS0515', 'DBS0516']},
    {t: 'Tiền gửi theo đồng tiền và đối tượng', tong: 'DBS05', con: ['DBS053', 'DBS054', 'DBS055'], cc: 1},
    {t: 'Phát hành giấy tờ có giá', tong: 'DBS06', cc: 1,
     con: ['DBS061', 'DBS0611', 'DBS0612', 'DBS062', 'DBS0621', 'DBS0622', 'DBS063']},
    {t: 'Tổng huy động và CASA', con: ['DBS07', 'DBS08', 'R06', 'R07', 'R10']}]],
  ['tn', 'Thu nhập lãi và chi phí lãi', [
    {t: 'Thu nhập lãi và các khoản thu nhập tương tự', tong: 'PL0111', cc: 1,
     con: ['PL01111', 'PL01112', 'PL01113', 'PL01114']},
    {t: 'Chi phí lãi và các chi phí tương tự', tong: 'PL0112', cc: 1, con: ['PL01121', 'PL01122', 'PL01123']},
    {t: 'Biên lãi', con: ['PL011', 'R14', 'R16', 'R17', 'R18', 'R19', 'R15']}]],
  ['nl', 'Thu nhập ngoài lãi', [
    {t: 'Hoạt động dịch vụ', tong: 'PL012',
     con: ['PL0121', 'PL01211', 'PL01213', 'PL0122', 'PL01221', 'PL01223', 'PL01224']},
    {t: 'Ngoại hối, chứng khoán và hoạt động khác',
     con: ['PL013', 'PL014', 'PL0141', 'PL0142', 'PL0143', 'PL015', 'PL0151', 'PL0152', 'PL0154', 'PL016', 'PL0161', 'PL0162', 'PL017']},
    {t: 'Thu dịch vụ mở rộng', con: ['DVFX', 'DVFXCK', 'R29']}]],
  ['cp', 'Chi phí hoạt động, dự phòng và kết quả', [
    {t: 'Chi phí hoạt động', tong: 'PL02', con: ['PL021', 'PL022'], cc: 1},
    {t: 'Chi phí dự phòng rủi ro tín dụng', con: ['PL03', 'R20', 'R21', 'R08']},
    {t: 'Kết quả kinh doanh', con: ['PL01', 'PL04', 'PL05', 'PL07', 'R26', 'R27', 'R11', 'R12', 'R25']}]],
  ['nb', 'Cam kết ngoại bảng và nhân sự', [
    {t: 'Cam kết L/C', tong: 'OBS01', con: ['OBS011', 'OBS012'], cc: 1},
    {t: 'Nhân sự và năng suất lao động', con: ['DBS01', 'DBS02', 'F01', 'F02', 'F03', 'F04', 'F05']}]],
  ['bs', 'Bảng cân đối kế toán theo mục thuyết minh', 'BS']];

async function nhThuyetMinh() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang nạp…</div>';
  await napTuDien();
  const K = await api('/api/ngan_hang/kho');
  if (K.loi) { H.innerHTML = `<div class="soon">${K.loi}</div>`; return; }
  let bc = nho('nh_tm_bc') || 'HN', ky = nho('nh_tm_ky');
  if (!K.ky.includes(ky)) ky = K.ky[K.ky.length - 1];
  let muc = nho('nh_tm_muc'); if (!TM_MUC.some(x => x[0] === muc)) muc = TM_MUC[0][0];
  return nhTMPdf();   // mục này chỉ lấy từ thư mục BCTC (PDF)
  let hien = nho('nh_tm_hien') || 'tien';
  const svck = k => { const m = /^(\d+)T\.(\d+)$/.exec(k || ''); return m ? `${m[1]}T.${String(+m[2] - 1).padStart(2, '0')}` : null; };

  const ve = async () => {
    const M = TM_MUC.find(x => x[0] === muc);
    H.innerHTML = `<div class="nhd"><div class="nhbc">Ngân hàng › Flow phân tích ngân hàng › <b>Báo cáo thuyết minh</b></div>
      <div class="nhh"><div><h1>Báo cáo thuyết minh</h1>
      <p class="sub">Các mục thuyết minh của báo cáo tài chính ngân hàng, dựng thẳng từ kho chỉ tiêu của workbook – mỗi quý nhập BCTC là tự có số mới.</p></div></div>
      <div class="pnl"><div class="rw fl">
        <span class="fg"><span class="lb">MỤC THUYẾT MINH »</span>
        <select class="pill" id="tmmuc">${TM_MUC.map(x => `<option value="${x[0]}" ${x[0] === muc ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></span>
        <span class="fg"><span class="lb">LOẠI BC »</span>
        <select class="pill" id="tmbc">${Object.entries(BCT).map(([k, t]) => `<option value="${k}" ${k === bc ? 'selected' : ''}>${t} (${k})</option>`).join('')}</select></span>
        <span class="fg"><span class="lb">KỲ »</span>
        <select class="pill" id="tmky">${K.ky.slice().reverse().map(k => `<option ${k === ky ? 'selected' : ''}>${k}</option>`).join('')}</select></span>
        <span class="fg"><span class="lb">HIỂN THỊ »</span>
        <select class="pill" id="tmhien">${[['tien', 'Số tiền (tỷ đồng)'], ['cc', '% cơ cấu trong mục'], ['svck', '% so với cùng kỳ']]
          .map(([k, t]) => `<option value="${k}" ${k === hien ? 'selected' : ''}>${t}</option>`).join('')}</select></span>
      </div>
      <div class="nt">${hien === 'cc' ? 'Mỗi khoản mục con tính theo phần trăm của dòng tổng ngay trên nó; mục nào không có dòng tổng thì vẫn hiện số tiền.'
        : hien === 'svck' ? `So sánh với kỳ ${svck(ky) || '–'}; chỉ tiêu tỷ lệ hiển thị chênh lệch điểm phần trăm.`
        : 'Giá trị tiền tệ quy ra tỷ đồng, chỉ tiêu tỷ lệ hiển thị %.'}</div></div>
      <div id="tmb" class="soon">Đang tải…</div></div>`;
    $('#tmmuc').onchange = e => { muc = e.target.value; nho('nh_tm_muc', muc); ve(); };
    $('#tmbc').onchange = e => { bc = e.target.value; nho('nh_tm_bc', bc); ve(); };
    $('#tmky').onchange = e => { ky = e.target.value; nho('nh_tm_ky', ky); ve(); };
    $('#tmhien').onchange = e => { hien = e.target.value; nho('nh_tm_hien', hien); ve(); };

    const r = await api(`/api/ngan_hang/bang_ky?ky=${encodeURIComponent(ky)}&bc=${bc}`);
    const kyT = svck(ky);
    const rT = hien === 'svck' && kyT ? await api(`/api/ngan_hang/bang_ky?ky=${encodeURIComponent(kyT)}&bc=${bc}`) : null;
    const T = $('#tmb'); if (!T) return;
    const banks = r.banks || [];
    const map = {}; (r.rows || []).forEach(x => map[x.ma] = x);
    const mapT = {}; ((rT && rT.rows) || []).forEach(x => mapT[x.ma] = x);
    const tm = {}; (K.chi_tieu || []).forEach(x => { if (x.tm) tm[x.ma] = String(x.tm); });
    const soTM = t => { const n = Number(t); return Number.isFinite(n) ? String(Math.round(n * 100) / 100) : t; };

    /* một số mã trong workbook để f = 'n' nhưng thực chất là tỷ lệ hoặc số người */
    const DD = {NX07: 'p', NX08: 'p', BSTLTDH: 'p', DBS01: 'ng', DBS02: 'ng',
      F01: 'tr', F02: 'tr', F03: 'tr', F04: 'tr', F05: 'tr'};
    const dd = (ma, f) => DD[ma] || f || 'n';
    const o = (v, f) => v == null ? '–' : f === 'p' ? so(v * 100, 2) + '%'
      : f === 'ng' ? so(v, 0) : f === 'tr' ? so(v, 0)
      : so(v / 1000, Math.abs(v / 1000) >= 100 ? 0 : 1);
    const oCC = (v, t, f) => (f === 'p' || f === 'ng' || f === 'tr') ? o(v, f) : (v == null || !t ? '–' : so(v / t * 100, 1) + '%');
    const oO = (ma, i, f0, tongV) => {
      const f = dd(ma, f0);
      const v = (map[ma] || {}).v?.[i];
      if (hien === 'cc') return oCC(v, tongV == null ? null : tongV, f);
      if (hien === 'svck') { const p = (mapT[ma] || {}).v?.[i];
        if (v == null || p == null) return '–';
        if (f === 'p') { const d = (v - p) * 100; return `<span class="${d >= 0 ? 'up' : 'dn'}">${(d >= 0 ? '+' : '') + so(d, 2)} đpt</span>`; }
        if (!p) return '–'; const d = (v / p - 1) * 100; return `<span class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '+' : ''}${so(d, 1)}%</span>`; }
      return o(v, f);
    };

    const bang = (ten, ds, tongMa, gc) => {
      const co = ds.filter(m => map[m]);
      if (!co.length && !(tongMa && map[tongMa])) return '';
      const mang = (tongMa && map[tongMa] ? [tongMa] : []).concat(co.filter(m => m !== tongMa));
      return `<div class="card nhc"><h3>${ten}${gtNH(tongMa || mang[0]) || ''}</h3>
        ${gc ? `<div class="mut sub2">${gc}</div>` : ''}
        <div class="sc"><table class="rkt" style="min-width:760px"><tr><th>Khoản mục</th><th>Mã</th><th>TM</th>
          ${banks.map(b => `<th class="r" style="color:${BC[b] || 'inherit'}">${b}</th>`).join('')}</tr>
        ${mang.map(m => { const x = map[m], la = m === tongMa;
          return `<tr class="${la ? 'g2' : ''}"><td style="${la ? 'font-weight:700' : 'padding-left:20px'}">${x.ten}</td>
            <td class="mut" style="font-size:11px">${m}</td><td class="mut" style="font-size:11px">${tm[m] ? soTM(tm[m]) : ''}</td>
            ${banks.map((b, i) => `<td class="r">${la && hien === 'cc' ? o(x.v[i], dd(m, x.f)) : oO(m, i, x.f, (map[tongMa] || {}).v?.[i])}</td>`).join('')}</tr>`; }).join('')}
        </table></div></div>`;
    };

    let h = '';
    if (M[2] === 'BS') {
      const ds = (K.chi_tieu || []).filter(x => x.nhom === 'Bảng cân đối' && /^[A-Z]/.test(String(x.tm || '')) && map[x.ma]);
      const khoa = t => String(t).split('.').map(p => (/^\d+$/.test(p) ? String(p).padStart(3, '0') : p)).join('.');
      ds.sort((a, b) => khoa(a.tm).localeCompare(khoa(b.tm)));
      h = `<div class="card nhc"><h3>Bảng cân đối kế toán · kỳ ${ky}</h3>
        <div class="mut sub2">Giữ đúng thứ tự mục A / B / C của thuyết minh bảng cân đối trong workbook · ${ds.length} khoản mục</div>
        <div class="sc" style="max-height:74vh;overflow:auto"><table class="rkt" style="min-width:820px">
        <tr><th>Mục</th><th>Khoản mục</th><th>Mã</th>${banks.map(b => `<th class="r" style="color:${BC[b] || 'inherit'}">${b}</th>`).join('')}</tr>
        ${ds.map(x => { const c = (String(x.tm).match(/\./g) || []).length;
          return `<tr><td class="mut" style="font-size:11px">${x.tm}</td>
            <td style="padding-left:${6 + c * 18}px;${c ? '' : 'font-weight:700'}">${x.ten}</td>
            <td class="mut" style="font-size:11px">${x.ma}</td>
            ${banks.map((b, i) => `<td class="r">${oO(x.ma, i, x.f, null)}</td>`).join('')}</tr>`; }).join('')}
        </table></div></div>`;
    } else {
      h = M[2].map(k => bang(k.t, k.con, k.tong, k.gc)).join('');
    }
    T.className = '';
    T.innerHTML = (h || '<div class="soon">Mục này chưa có số ở kỳ đang chọn</div>') +
      `<p class="src">Nguồn: workbook ${(K.nguon && K.nguon.file) || 'BC ĐTCT'} · kỳ ${ky} · ${BCT[bc]} (${bc}) · ${banks.length} ngân hàng có số.</p>`;
  };
  ve();
}


/* ---------- Giới thiệu sơ qua về ngân hàng ---------- */
async function nhGioiThieu() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang tải…</div>';
  const d = await api('/api/ngan_hang/tong_quan');
  const ds = d.ds || [];
  const tong = (k) => ds.reduce((s, x) => s + (x[k] || 0), 0);
  const tb = (k) => { const v = ds.map(x => x[k]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  H.innerHTML = nhDau('gt', 'Bức tranh chung: quy mô, cơ cấu nhóm và cách đọc một ngân hàng') + `<div id="nhhs"></div><div class="grid k8">
    <div class="card kpi"><div class="l">Ngân hàng theo dõi</div><div class="v">${ds.length}</div><div class="s mut">niêm yết HOSE · HNX · UPCoM</div></div>
    <div class="card kpi"><div class="l">Tổng tài sản toàn nhóm</div><div class="v">${so(tong('ta') / 1e6, 2)}</div><div class="s mut">triệu tỷ đồng</div></div>
    <div class="card kpi"><div class="l">Vốn hóa toàn nhóm</div><div class="v">${so(tong('mc') / 1000, 0)}</div><div class="s mut">nghìn tỷ đồng</div></div>
    <div class="card kpi"><div class="l">ROE bình quân</div><div class="v">${so(tb('roe'), 1)}%</div><div class="s mut">NIM ${so(tb('nim'), 2)}% · NPL ${so(tb('npl'), 2)}%</div></div></div>
    <div class="grid c2">
      <div class="card"><h3>Ngân hàng kiếm tiền bằng cách nào</h3>
        <p style="font-size:13.5px;line-height:1.85;margin:0">Ngân hàng huy động tiền gửi với lãi suất <b>COF</b> rồi cho vay với lợi suất <b>YEA</b>. Chênh lệch chia cho tài sản sinh lời ra <b>NIM</b> – nguồn thu lõi, thường chiếm 70–80% tổng thu nhập hoạt động (<b>TOI</b>). Phần còn lại là thu ngoài lãi: dịch vụ, bảo hiểm, ngoại hối, chứng khoán.<br><br>
        Từ TOI trừ <b>chi phí hoạt động</b> (đo bằng <b>CIR</b>) và <b>chi phí dự phòng rủi ro tín dụng</b> ra lợi nhuận trước thuế. Dự phòng là chỗ lợi nhuận bị ăn mòn nhiều nhất khi nợ xấu tăng, nên đọc ngân hàng luôn phải soi cả hai phía: biên lãi và chất lượng tài sản.</p></div>
      <div class="card"><h3>Bốn câu hỏi khi mở một ngân hàng</h3>
        <ol style="font-size:13.5px;line-height:1.9;margin:0;padding-left:18px">
          <li><b>Tăng trưởng đến từ đâu?</b> Tín dụng tăng bao nhiêu, NIM giữ được không.</li>
          <li><b>Chi phí vốn đang đi về đâu?</b> CASA giảm là COF sẽ tăng, NIM sẽ co.</li>
          <li><b>Nợ xấu và bộ đệm.</b> NPL, nợ nhóm 2, và LLR có đủ dày không.</li>
          <li><b>Thanh khoản và vốn.</b> LDR còn dư địa cho vay không, CAR có chỗ tăng trưởng không.</li>
        </ol>
        <p class="mut" style="font-size:12.5px;margin:10px 0 0">Mục <b>Flow phân tích</b> đi lần lượt 13 bước theo đúng mạch này.</p></div>
    </div>
    <div class="grid"><div class="card"><h3>Nhóm ngân hàng</h3>
      <table><tr><th>Nhóm</th><th class=r>Số mã</th><th class=r>Tổng tài sản (nghìn tỷ)</th><th class=r>Vốn hóa (nghìn tỷ)</th><th class=r>ROE bq</th><th class=r>NPL bq</th><th>Mã</th></tr>
      ${[['BIG4', 'Quốc doanh (Big 4)'], ['TMCP', 'TMCP tư nhân']].map(([k, t]) => {
        const g = ds.filter(x => x.nhom === k); if (!g.length) return '';
        const m = (f) => { const v = g.map(x => x[f]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
        return `<tr><td><b>${t}</b></td><td class=r>${g.length}</td><td class=r>${so(g.reduce((s, x) => s + (x.ta || 0), 0) / 1000, 0)}</td>
          <td class=r>${so(g.reduce((s, x) => s + (x.mc || 0), 0) / 1000, 0)}</td><td class=r>${so(m('roe'), 1)}%</td><td class=r>${so(m('npl'), 2)}%</td>
          <td>${g.slice(0, 10).map(x => `<b style="color:${BC[x.ma] || 'inherit'}">${x.ma}</b>`).join(' · ')}</td></tr>`;
      }).join('')}</table></div></div>`;
  nhHoSo($('#nhhs'), d);
}


/* ---------- Hồ sơ từng ngân hàng (trong mục Giới thiệu sơ qua) ---------- */
async function nhHoSo(box, tq) {
  if (!box) return;
  const ds = (tq && tq.ds) || [], NHANH = ['VCB', 'BID', 'CTG', 'TCB', 'VPB', 'MBB', 'ACB'];
  let ma = nho('nh_hs_ma') || 'VCB', tab = nho('nh_hs_tab') || 'hs';
  if (!ds.find(x => x.ma === ma)) ma = ds[0]?.ma || 'VCB';
  const p = v => v == null ? '–' : !v ? '0%' : so(v * 100, v * 100 < 1 ? 3 : 2) + '%';
  const ve = async () => {
    nho('nh_hs_ma', ma); nho('nh_hs_tab', tab);
    const x = ds.find(y => y.ma === ma) || {};
    box.innerHTML = `<div style="margin:4px 0 14px">
      <div style="font-size:12px;letter-spacing:.12em;color:var(--ac);font-weight:700">GIỚI THIỆU SƠ QUA VỀ NGÂN HÀNG</div>
      <h2 style="margin:4px 0 2px">${ma} · ${x.ten || ''}</h2>
      <div class="mut" style="font-size:13px">Bấm mã nhanh hoặc chọn ở ô bên dưới để đổi ngân hàng.</div></div>
     <div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
       <span class="mut" style="font-size:12px;letter-spacing:.1em">NGÂN HÀNG</span>
       <select id="hsma" style="padding:6px 8px;border:1px solid var(--bd);border-radius:7px;background:var(--panel);color:inherit;font-weight:600">${ds.map(y => `<option value="${y.ma}" ${y.ma === ma ? 'selected' : ''}>${y.ma} · ${y.ten}</option>`).join('')}</select>
       ${NHANH.map(m => `<button class="pill ${m === ma ? 'on' : ''}" data-hsm="${m}">${m}</button>`).join('')}</div>
       <div class="mut" style="font-size:12px;margin-top:8px" id="hsnguon">● đang tải…</div></div>
     <div class="card" id="hsdau"></div>
     <div class="tabs" style="padding:4px 0 8px">${[['hs', 'Hồ sơ doanh nghiệp'], ['ct', 'Công ty con & liên kết'], ['ld', 'Ban lãnh đạo'], ['cd', 'Cổ đông lớn'], ['kt', 'Kiểm toán độc lập']].map(([k, t]) => `<button class="pill ${k === tab ? 'on' : ''}" data-hst="${k}">${t}</button>`).join('')}</div>
     <div class="card" id="hsnd"><div class="soon">Đang tải…</div></div>`;
    box.querySelector('#hsma').onchange = e => { ma = e.target.value; ve(); };
    box.querySelectorAll('[data-hsm]').forEach(b => b.onclick = e => { e.stopPropagation(); ma = b.dataset.hsm; ve(); });
    box.querySelectorAll('[data-hst]').forEach(b => b.onclick = e => { e.stopPropagation(); tab = b.dataset.hst; box.querySelectorAll('[data-hst]').forEach(c => c.classList.toggle('on', c === b)); veNd(); });
    window._hs = null; const r = await api('/api/ngan_hang/ho_so?ma=' + ma); if (ma !== r.ma) return; window._hs = r;
    api('/api/ngan_hang/ho_so_vnd?ma=' + ma).then(v => { if (window._hs && window._hs.ma === v.ma) { Object.assign(window._hs, v, {vnd_xong: true}); if (tab === 'hs' || tab === 'ld') veNd(); } }).catch(() => {});
    $('#hsnguon').innerHTML = `<span style="color:var(--up)">●</span> Công ty con, cổ đông, ban lãnh đạo: SSI · kiểm toán: TCBS · dữ liệu lấy ngày ${r.ngay_lay || '–'} · giới thiệu doanh nghiệp: VNDirect (tự cập nhật)`;
    const the = (l, v) => `<div class="card kpi" style="margin:0"><div class="l">${l}</div><div class="v">${v}</div></div>`;
    $('#hsdau').innerHTML = `<div style="font-size:12px;letter-spacing:.12em;color:var(--ac);font-weight:700">${x.nhom || ''} · ${x.san || ''}</div>
      <h2 style="margin:4px 0 2px">${r.ten_day_du || r.ho_so?.vnName || ma}</h2><div class="mut" style="font-size:13px">${ma} · ${x.ten || ''}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:12px">
        ${the(`Giá đóng cửa ${tq.ngay_gia || ''}`, x.gia != null ? so(x.gia, 2) + 'k' : '–')}
        ${the('Vốn hóa', x.mc != null ? so(x.mc / 1000, 0) + ' nghìn tỷ' : '–')}
        ${the('Tổng tài sản', x.ta != null ? so(x.ta / 1000, 0) + ' nghìn tỷ' : '–')}
        ${the('ROE · NPL', `${x.roe != null ? so(x.roe, 1) + '%' : '–'} · ${x.npl != null ? so(x.npl, 2) + '%' : '–'}`)}</div>`;
    veNd();
  };
  const veNd = () => {
    const r = window._hs || {}, N = $('#hsnd'); if (!N) return;
    if (!window._hs) { N.innerHTML = '<div class="soon">Đang tải…</div>'; return; }
    if (tab === 'hs') {
      const h = r.ho_so || {};
      const dong = (l, v) => v ? `<tr><td class=mut style="width:170px">${l}</td><td>${v}</td></tr>` : '';
      N.innerHTML = (h.vnSummary ? `<p style="font-size:14px;line-height:1.8;margin:0 0 12px;white-space:pre-line">${String(h.vnSummary).replace(/<[^>]+>/g, '')}</p>` : `<div class="mut" style="font-size:13px;margin-bottom:8px">${!r.vnd_xong ? 'Đang lấy phần giới thiệu từ VNDirect…' : r.loi_ho_so ? 'Chưa lấy được giới thiệu từ VNDirect: ' + r.loi_ho_so : 'Chưa có phần giới thiệu.'}</div>`) +
        `<table style="font-size:13.5px">${dong('Tên đầy đủ', r.ten_day_du)}${dong('Tên tiếng Anh', h.enName)}${dong('Ngày thành lập', h.foundDate ? h.foundDate.split('-').reverse().join('/') : '')}${dong('Mã số thuế', h.taxCode)}${dong('Sàn niêm yết', h.floor)}
          ${dong('Địa chỉ', h.vnAddress)}${dong('Điện thoại', h.phone)}${dong('Website', h.website ? `<a href="${h.website}" target="_blank">${h.website}</a>` : '')}${dong('Email', h.email)}
          ${dong('Số nhân viên', h.employees ? so(h.employees, 0) : '')}${dong('Số chi nhánh', h.branches ? so(h.branches, 0) : '')}</table>`;
    } else if (tab === 'ct') {
      const ct = r.cong_ty_con || [];
      N.innerHTML = ct.length ? `<table style="font-size:13.5px"><tr><th>#</th><th>Tên công ty</th><th>Quan hệ</th><th class=r>Tỷ lệ sở hữu</th></tr>${ct.map((c, i) => `<tr><td class=mut>${i + 1}</td><td>${c.ten}</td><td><span class="${c.loai === 'Công ty con' ? 'up' : ''}">${c.loai}</span></td><td class=r><b>${c.ty_le == null || c.ty_le === 0 ? '<span class=mut>chưa công bố</span>' : p(c.ty_le)}</b></td></tr>`).join('')}</table>
        <div class="mut" style="font-size:12px;margin-top:6px">${ct.filter(c => c.loai === 'Công ty con').length} công ty con · ${ct.filter(c => c.loai !== 'Công ty con').length} công ty liên kết · nguồn SSI</div>` : '<div class="mut" style="font-size:13px">SSI không ghi nhận công ty con / liên kết của ngân hàng này.</div>';
    } else if (tab === 'ld') {
      const l = r.ban_lanh_dao;
      if (l) {
        const o = (t, v) => `<div class="card kpi" style="margin:0"><div class="l">${t}</div><div class="v" style="font-size:17px">${v || '–'}</div></div>`;
        const ds2 = (t, a) => `<div><h3 style="margin:14px 0 6px">${t} <span class=mut style="font-weight:400;font-size:13px">${a.length} người</span></h3><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:4px 14px;font-size:13.5px">${a.map(n => `<div style="padding:4px 0;border-bottom:1px solid var(--bd)">${n}</div>`).join('')}</div></div>`;
        N.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${o('Chủ tịch HĐQT', l.ct)}${o('Tổng Giám đốc', l.tgd)}${o('Trưởng Ban kiểm soát', l.bks)}${o('Kế toán trưởng', l.ktt)}</div>
          ${ds2('Hội đồng quản trị (ngoài Chủ tịch)', l.hdqt || [])}${ds2('Phó Tổng Giám đốc', l.ptgd || [])}<div class="mut" style="font-size:12px;margin-top:8px">Nguồn SSI, lấy ngày ${r.ngay_lay}.</div>`;
      } else {
        const v = r.lanh_dao_vnd || [];
        N.innerHTML = v.length ? `<table style="font-size:13.5px"><tr><th>Họ tên</th><th>Chức vụ</th><th>Ngày cập nhật</th></tr>${v.map(y => `<tr><td><b>${y.ten}</b></td><td>${y.vai_tro}</td><td class=mut>${(y.ngay || '').split('-').reverse().join('/')}</td></tr>`).join('')}</table>
          <div class="mut" style="font-size:12px;margin-top:6px">Nguồn VNDirect (app tự lấy) – chỉ gồm những người có nắm cổ phiếu nên có thể chưa đủ thành viên.</div>` : `<div class="mut" style="font-size:13px">${!r.vnd_xong ? 'Đang lấy ban lãnh đạo từ VNDirect…' : 'Chưa có dữ liệu ban lãnh đạo' + (r.loi_lanh_dao ? ': ' + r.loi_lanh_dao : '') + '.'}</div>`;
      }
    } else if (tab === 'cd') {
      const cd = (r.co_dong || []).filter(c => c.ty_le > 0), tong = cd.reduce((s, c) => s + c.ty_le, 0);
      if (!cd.length) { N.innerHTML = '<div class="mut" style="font-size:13px">Chưa có dữ liệu cổ đông.</div>'; return; }
      const MAU = ['#0040c0', '#d6336c', '#2e8b57', '#e0962a', '#8c6bb1', '#17a2b8', '#c0392b', '#b5651d', '#1abc9c', '#6c5ce7', '#e84393', '#00b894'];
      const lat = [...cd.map((c, i) => ({...c, mau: MAU[i % MAU.length]})), ...(tong < .9999 ? [{ten: 'Cổ đông khác / tự do chuyển nhượng', ty_le: 1 - tong, mau: css('--grid') || '#d9dde3', khac: true}] : [])];
      const R = 210, cx = 230, cy = 230; let g = -Math.PI / 2;
      const cung = lat.map(c => { const a = c.ty_le * 2 * Math.PI, x1 = cx + R * Math.cos(g), y1 = cy + R * Math.sin(g), g2 = g + a, x2 = cx + R * Math.cos(g2), y2 = cy + R * Math.sin(g2), gm = g + a / 2; g = g2;
        const d = a >= 2 * Math.PI - 1e-6 ? `M${cx - R},${cy}A${R},${R} 0 1 1 ${cx + R},${cy}A${R},${R} 0 1 1 ${cx - R},${cy}Z` : `M${cx},${cy}L${x1},${y1}A${R},${R} 0 ${a > Math.PI ? 1 : 0} 1 ${x2},${y2}Z`;
        const nh = c.ty_le >= .04 ? `<text x="${cx + R * .66 * Math.cos(gm)}" y="${cy + R * .66 * Math.sin(gm)}" text-anchor="middle" dominant-baseline="middle" font-size="15" font-weight="700" fill="${c.khac ? '#555' : '#fff'}">${so(c.ty_le * 100, 1)}%</text>` : '';
        return `<path d="${d}" fill="${c.mau}" stroke="var(--panel)" stroke-width="2"><title>${c.ten}: ${p(c.ty_le)}</title></path>${nh}`; }).join('');
      const nn = cd.filter(c => c.loai === 'Nhà nước').reduce((s, c) => s + c.ty_le, 0), ng = cd.filter(c => c.loai === 'Nước ngoài').reduce((s, c) => s + c.ty_le, 0);
      N.innerHTML = `<h3 style="margin:0 0 4px">Cơ cấu cổ đông lớn · ${ma}</h3><div class="mut" style="font-size:12.5px;margin-bottom:8px">Tổng ${cd.length} cổ đông lớn nắm <b>${p(tong)}</b> · Nhà nước ${p(nn)} · Nước ngoài ${p(ng)} · phần còn lại là cổ đông khác / tự do chuyển nhượng</div>
        <div style="display:flex;gap:26px;align-items:center;flex-wrap:wrap">
          <svg viewBox="0 0 460 460" style="width:min(460px,100%);flex:0 0 auto">${cung}</svg>
          <div style="flex:1;min-width:320px"><table style="font-size:14px;width:100%"><tr><th></th><th>Cổ đông</th><th>Loại</th><th class=r>Tỷ lệ</th><th class=r>Ngày công bố</th></tr>
            ${lat.map(c => `<tr><td><span style="display:inline-block;width:14px;height:14px;border-radius:3px;background:${c.mau};border:1px solid var(--bd)"></span></td><td style="white-space:normal"><b>${c.ten}</b></td><td class=mut>${c.loai || ''}</td><td class=r><b>${p(c.ty_le)}</b></td><td class="r mut">${c.ngay || ''}</td></tr>`).join('')}</table></div></div>
        <div class="mut" style="font-size:12px;margin-top:8px">Nguồn SSI, lấy ngày ${r.ngay_lay}. Tỷ lệ theo ngày công bố gần nhất của từng cổ đông, nên các cổ đông có ngày công bố cũ có thể đã thay đổi.</div>`;
    } else if (tab === 'kt') {
      const kt = r.kiem_toan || [];
      N.innerHTML = kt.length ? `<table style="font-size:13.5px"><tr><th>Năm báo cáo</th><th>Đơn vị kiểm toán</th><th></th></tr>${kt.map((k, i) => { const doi = kt[i + 1] && k.don_vi.join() !== kt[i + 1].don_vi.join();
          return `<tr><td><b>${k.nam}</b>${k.nam >= new Date().getFullYear() ? ' <span class=mut>(soát xét bán niên)</span>' : ''}</td><td>${k.don_vi.join('<br>')}</td><td>${doi ? '<span class="dn" style="font-size:12px">đổi đơn vị so với năm trước</span>' : ''}</td></tr>`; }).join('')}</table>
        <div class="mut" style="font-size:12px;margin-top:6px">Nguồn TCBS. Ngân hàng đổi đơn vị kiểm toán là chuyện bình thường (luân chuyển theo quy định), nhưng nên đọc kỹ thuyết minh năm đổi.</div>` : '<div class="mut" style="font-size:13px">Chưa có dữ liệu kiểm toán.</div>';
    }
  };
  await ve();
}

/* ---------- Bảng giá cổ phiếu ngân hàng ---------- */
async function nhCoPhieu() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang tải…</div>';
  const rows = await api('/api/bang_gia?nhom=ngan_hang');
  H.innerHTML = nhDau('bg', 'Giá, thanh khoản và hiệu suất một năm của nhóm ngân hàng') + `<div class="grid c2">
    <div class="card"><h3>Giá cổ phiếu ngân hàng</h3><table><tr><th>Mã</th><th class=r>Giá</th><th class=r>%</th><th class=r>1 tháng</th><th class=r>GTGD 20p</th><th>20 phiên</th></tr>
    ${rows.map(x => `<tr class="hov" data-ma="${x.ma}"><td><b style="color:${BC[x.ma] || 'inherit'}">${x.ma}</b></td><td class=r>${so(x.gia)}</td><td class=r>${pct(x.pct)}</td><td class=r>${pct(x.pct1m)}</td><td class=r>${so(x.gtgd, 1)}</td><td>${spark(x.spark)}</td></tr>`).join('')}</table></div>
    <div class="card"><h3>Hiệu suất 1 năm · các ngân hàng lớn (gốc = 100)</h3><div id="nhc" style="height:380px"></div></div></div>`;
  H.onclick = e => { const r = e.target.closest('[data-ma]'); if (r) location.hash = '#bieu-do/' + r.dataset.ma; };
  if (!$('#nhc')) return;
  const c = moChart($('#nhc'), {timeScale: {timeVisible: false}}), t0 = Date.now() / 1000 - 365 * 86400;
  for (const b of Object.keys(BC)) {
    const a = (await api(`/api/nen?ma=${b}&khung=1D`)).filter(r => r.time >= t0);
    if (a.length) c.addLineSeries({color: BC[b], lineWidth: 2, priceLineVisible: false, lastValueVisible: false, title: b}).setData(a.map(r => ({time: r.time, value: r.close / a[0].close * 100})));
  }
  c.timeScale().fitContent();
}

/* ---------- Từ điển & ý nghĩa công thức ---------- */
async function nhTuDien() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang tải…</div>';
  const r = await api('/api/ngan_hang/sheet?k=tu_dien');
  const b = (r.bang || []).filter(row => row.some(x => x != null && String(x).trim() !== ''));
  let tim = '';
  const ve = () => {
    const t = tim.toLowerCase();
    const rows = b.filter((row, i) => i === 0 || !t || row.some(x => String(x || '').toLowerCase().includes(t)));
    H.innerHTML = nhDau('ft', `${Math.max(b.length - 1, 0)} chỉ tiêu · ý nghĩa và công thức lấy từ sheet Từ điển chỉ số của workbook`,
      `<input class="pill" id="tdtim" placeholder="tìm chỉ số… (NIM, LDR, CASA)" style="width:240px" value="${tim}">`) +
      `<div class="grid"><div class="card"><div class="sc" style="max-height:74vh;overflow:auto">
      <table class="shtb">${rows.map((row, i) => `<tr>${row.map((v, j) => `<td class="${j === 0 ? 'c0' : ''}" style="${i === 0 ? 'font-weight:700' : ''}">${v == null ? '' : String(v)}</td>`).join('')}</tr>`).join('')}</table>
      </div><div class="wa">${Math.max(rows.length - 1, 0)} dòng</div></div></div>`;
    const inp = $('#tdtim'); if (!inp) return; inp.oninput = e => { tim = e.target.value; const p = e.target.selectionStart; ve(); const n = $('#tdtim'); n.focus(); n.setSelectionRange(p, p); };
  };
  if (!b.length) { H.innerHTML = nhDau('ft', '') + '<div class="soon">Chưa có sheet Từ điển chỉ số – chạy nhap_bctc_ngan_hang.bat</div>'; return; }
  ve();
}

/* ================= NGHIÊN CỨU VỀ TỶ LỆ ================= */
const nhBanks = D => D.banks.filter(b => BC[b]);
const nhLay = (D, ma, b, k) => { const r = D.v[ma]; if (!r || !r[b]) return null; const i = D.ky.indexOf(k); return i < 0 ? null : r[b][i]; };
const nhP = (D, ma, b, k) => { const v = nhLay(D, ma, b, k); return v == null ? null : v * 100; };
const mauLDR = v => v == null ? 'var(--mu)' : v >= 100 ? '#d0342c' : v >= 95 ? '#e0962a' : v >= 90 ? '#c9a227' : '#0e8a6a';
const capLDR = v => v == null ? '' : v >= 100 ? '<span class="tag bd">Vượt 100%</span>' : v >= 95 ? '<span class="tag wn">Cao</span>' : v >= 90 ? '<span class="tag wn">Theo dõi</span>' : '<span class="tag ok">Còn dư địa</span>';

function nhCotSVG(nhan, gia_tri, {tran = null, dv = '%', cao = 250, mau = null} = {}) {
  const n = nhan.length || 1, W = 1000, H = cao, pad = {l: 56, r: 16, t: 34, b: 30};
  const vs = gia_tri.filter(v => v != null);
  const mx = Math.max(...vs, tran || 0) * 1.14 || 1;
  const gw = (W - pad.l - pad.r) / n, bw = Math.min(gw * .5, 74);
  const Y = v => pad.t + (1 - v / mx) * (H - pad.t - pad.b);
  const luoi = [0, .25, .5, .75, 1].map(p => { const v = mx * p; return `<line x1="${pad.l}" y1="${Y(v)}" x2="${W - pad.r}" y2="${Y(v)}" stroke="${css('--grid')}"/><text x="${pad.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(v, 0)}${dv}</text>`; }).join('');
  const cot = nhan.map((t, i) => { const v = gia_tri[i]; if (v == null) return '';
    const x = pad.l + i * gw + (gw - bw) / 2, c = mau ? mau(v, t) : mauLDR(v);
    return `<rect x="${x}" y="${Y(v)}" width="${bw}" height="${Y(0) - Y(v)}" rx="4" fill="${c}" opacity=".92"/>
      <text x="${x + bw / 2}" y="${Y(v) - 7}" text-anchor="middle" font-size="${n > 14 ? 10.5 : 12.5}" font-weight="700" fill="${c}">${n > 14 ? so(v, Math.abs(v) >= 100 ? 0 : 1) : so(v, 1) + dv}</text>
      <text x="${x + bw / 2}" y="${Y(0) + 20}" text-anchor="middle" font-size="${n > 14 ? 10.5 : 12}" fill="${css('--mu')}">${t}</text>`; }).join('');
  const tr = tran == null ? '' : `<line x1="${pad.l}" y1="${Y(tran)}" x2="${W - pad.r}" y2="${Y(tran)}" stroke="#d0342c" stroke-width="1.5" stroke-dasharray="6 4"/>
    <text x="${W - pad.r}" y="${Y(tran) - 7}" text-anchor="end" font-size="11" font-weight="700" fill="#d0342c">${n > 14 ? '' : 'Ngưỡng ' + tran + dv}</text>`;
  return `<svg width="100%" viewBox="0 0 ${W} ${H}">${luoi}${tr}${cot}</svg>`;
}

function nhDuongSVG(ky, ds, {dv = '%', cao = 250, tran = null} = {}) {
  const W = 1000, H = cao, pad = {l: 56, r: 70, t: 18, b: 28};
  const vs = ds.flatMap(d => d.v).filter(v => v != null);
  if (!vs.length) return '<div class="soon">Chưa có số</div>';
  let mx = Math.max(...vs, tran || -1e9), mn = Math.min(...vs, tran == null ? 1e9 : tran);
  const pd = (mx - mn) * .12 || 1; mx += pd; mn -= pd;
  const X = i => pad.l + i * (W - pad.l - pad.r) / Math.max(ky.length - 1, 1);
  const Y = v => pad.t + (mx - v) * (H - pad.t - pad.b) / (mx - mn || 1);
  const luoi = [0, .25, .5, .75, 1].map(p => { const v = mn + (mx - mn) * p; return `<line x1="${pad.l}" y1="${Y(v)}" x2="${W - pad.r}" y2="${Y(v)}" stroke="${css('--grid')}"/><text x="${pad.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(v, 1)}${dv}</text>`; }).join('');
  const tr = tran == null ? '' : `<line x1="${pad.l}" y1="${Y(tran)}" x2="${W - pad.r}" y2="${Y(tran)}" stroke="#d0342c" stroke-dasharray="5 4"/>`;
  const line = ds.map(d => { const pts = d.v.map((v, i) => v == null ? null : [X(i), Y(v)]).filter(Boolean);
    if (!pts.length) return '';
    return `<polyline fill="none" stroke="${d.mau}" stroke-width="${d.dam ? 2.6 : 1.8}" ${d.dut ? 'stroke-dasharray="5 4"' : ''} points="${pts.map(p => p.join(',')).join(' ')}"/>
      <text x="${pts[pts.length - 1][0] + 5}" y="${pts[pts.length - 1][1] + 4}" font-size="11" font-weight="700" fill="${d.mau}">${d.ten}</text>`; }).join('');
  const nhan = ky.map((k, i) => `<text x="${X(i)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${css('--mu')}">${k}</text>`).join('');
  return `<svg width="100%" viewBox="0 0 ${W} ${H}">${luoi}${tr}${line}${nhan}</svg>`;
}

async function nhLDR(che) {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang nạp số liệu…</div>';
  const D = await api('/api/ngan_hang/ldr_ssi');
  if (D.loi) { H.innerHTML = `<div class="soon">${D.loi}</div>`; return; }
  let muc2 = nho('nh_ldr_m') || '1';            // mục 1 = LDR cơ bản, mục 2 = cộng vốn chủ
  const mauNH = b => BC[b] || css('--ac');
  const nt = v => so(v / 1000, Math.abs(v) >= 100000 ? 0 : 1);    // tỷ → nghìn tỷ

  const ve = () => {
    const k = muc2 === '2' ? 'ldr2' : 'ldr1', kd = muc2 === '2' ? 'D2' : 'D1';
    const ds = D.ds.slice().sort((a, b) => b[k] - a[k]);
    const bq = ds.reduce((s, x) => s + x[k], 0) / ds.length;
    const vuot = ds.filter(x => x[k] >= 100);
    const loc = `<select class="pill" id="ldrm"><option value="1" ${muc2 === '1' ? 'selected' : ''}>Mục 1 · LDR cơ bản</option>
      <option value="2" ${muc2 === '2' ? 'selected' : ''}>Mục 2 · kế hoạch dự phòng thanh khoản (cộng vốn chủ)</option></select>`;
    const nguon = `<p class="src">Nguồn: ${D.nguon}; lấy đến ngày ${D.cap_nhat}. ${ds.length} ngân hàng có số${(D.thieu || []).length ? '; chưa có: ' + D.thieu.map(x => x.ma).join(', ') + ' (' + D.thieu[0].ly_do + ')' : ''}.</p>`;

    if (che === 'ct') { H.innerHTML = nhDau('lc', 'Công thức LDR tự tính, ánh xạ khoản mục và đối chiếu với LDR theo quy định') + nhCongThuc(D) + nguon; return; }

    const bangCT = (rows, them = '') => `<div class="sc"><table><tr><th>NH</th><th class=r>LDR mục 1</th><th class=r>LDR mục 2</th>
      <th class=r>L · cho vay + đầu tư GTCG</th><th class=r>D mục 1</th><th class=r>Bid − Offer MM</th><th class=r>L − D</th><th></th></tr>
      ${rows.map(x => `<tr><td><b style="color:${mauNH(x.ma)}">${x.ma}</b></td>
        <td class=r><b style="color:${mauLDR(x.ldr1)}">${so(x.ldr1, 1)}%</b></td>
        <td class=r style="color:${mauLDR(x.ldr2)}">${so(x.ldr2, 1)}%</td>
        <td class=r>${nt(x.L)}</td><td class=r>${nt(x.D1)}</td>
        <td class="r ${x.rong > 0 ? '' : 'mut'}">${nt(x.rong)}</td>
        <td class="r ${x.vuot > 0 ? 'dn' : 'up'}">${x.vuot > 0 ? '+' : ''}${nt(x.vuot)}</td>
        <td>${capLDR(x[k])}</td></tr>`).join('')}</table></div>
      <div class="wa">Đơn vị nghìn tỷ đồng. Bid − Offer MM dương là vay ròng liên ngân hàng, được cộng vào D; âm thì bỏ qua. L − D dương là số tiền cần tăng ở D hoặc giảm ở L để LDR về 100%.${them}</div>`;

    if (che === 'vuot') {
      const v2 = ds.filter(x => x[k] >= 100).sort((a, b) => (b.L - b[kd]) - (a.L - a[kd]));
      H.innerHTML = nhDau('lv', `Ngân hàng có LDR từ 100% trở lên · ${D.ten_ky}`, loc) + `
        <div class="grid k8">
          <div class="card kpi"><div class="l">Số NH vượt 100%</div><div class="v ${v2.length ? 'dn' : 'up'}">${v2.length}/${ds.length}</div><div class="s mut">${D.ten_ky}</div></div>
          <div class="card kpi"><div class="l">LDR cao nhất</div><div class="v dn">${so(ds[0][k], 1)}%</div><div class="s mut">${ds[0].ma}</div></div>
          <div class="card kpi"><div class="l">Tổng phần vượt</div><div class="v">${so(v2.reduce((s, x) => s + x.L - x[kd], 0) / 1000, 0)}</div><div class="s mut">nghìn tỷ đồng cần bù</div></div>
          <div class="card kpi"><div class="l">Vượt lớn nhất về số tiền</div><div class="v">${v2.length ? so((v2[0].L - v2[0][kd]) / 1000, 0) : '–'}</div><div class="s mut">${v2.length ? v2[0].ma + ' · nghìn tỷ' : ''}</div></div>
        </div>
        <div class="grid"><div class="card"><h3>Phần vượt 100% = L − D (nghìn tỷ đồng)</h3>
          ${v2.length ? nhCotSVG(v2.map(x => x.ma), v2.map(x => (x.L - x[kd]) / 1000), {tran: null, dv: '', cao: 250, mau: () => '#d0342c'}) : '<div class="soon">Không có ngân hàng nào vượt 100%</div>'}
          <div class="wa">Số tiền cần tăng ở D hoặc giảm ở L để LDR về đúng 100%.</div></div></div>
        <div class="grid"><div class="card"><h3>Chi tiết các ngân hàng vượt mốc</h3>${bangCT(v2)}</div></div>` + nguon;
      gan(); return;
    }

    H.innerHTML = nhDau('ldr', `LDR tự tính theo công thức riêng · ${D.ten_ky} · ${ds.length} ngân hàng`, loc) + `
      <div class="grid k8">
        <div class="card kpi"><div class="l">LDR bình quân</div><div class="v">${so(bq, 1)}%</div><div class="s mut">${ds.length} ngân hàng có số</div></div>
        <div class="card kpi"><div class="l">Số NH từ 100% trở lên</div><div class="v ${vuot.length ? 'dn' : 'up'}">${vuot.length}/${ds.length}</div><div class="s mut">${vuot.slice(0, 6).map(x => x.ma).join(', ')}${vuot.length > 6 ? '…' : ''}</div></div>
        <div class="card kpi"><div class="l">Cao nhất</div><div class="v dn">${so(ds[0][k], 1)}%</div><div class="s mut">${ds[0].ma}</div></div>
        <div class="card kpi"><div class="l">Thấp nhất</div><div class="v up">${so(ds[ds.length - 1][k], 1)}%</div><div class="s mut">${ds[ds.length - 1].ma}</div></div>
      </div>
      <div class="grid"><div class="card"><h3>LDR từng ngân hàng · ${muc2 === '2' ? 'mục 2 (D gồm vốn chủ)' : 'mục 1 (cơ bản)'}</h3>
        ${nhCotSVG(ds.map(x => x.ma), ds.map(x => x[k]), {tran: 100, cao: 290})}
        <div class="wa">Xanh dưới 90% · vàng 90–95% · cam 95–100% · đỏ từ 100% trở lên. Đường đứt là mốc 100%.</div></div></div>
      <div class="grid"><div class="card"><h3>Bảng chi tiết</h3>${bangCT(ds, ' Xem cách tính ở mục Công thức & nguồn.')}</div></div>` + nguon;
    gan();

    function gan() { const s = $('#ldrm'); if (s) s.onchange = e => { muc2 = e.target.value; nho('nh_ldr_m', muc2); ve(); }; }
  };
  ve();
}

function nhCongThuc(D) {
  const li = (d, t) => `<div style="display:flex;gap:10px;padding:7px 0;border-top:1px solid var(--grid)"><b class="${d === '+' ? 'up' : 'dn'}" style="width:14px">${d}</b><div>${t}</div></div>`;
  const anhXa = [
    ['Tín dụng thị trường 1', 'Cho vay khách hàng', 'loans_to_customers_2', 'Gộp, trước dự phòng'],
    ['Đầu tư giấy tờ có giá', 'Chứng khoán đầu tư', 'investment_securities', 'Không gồm chứng khoán kinh doanh'],
    ['Huy động thị trường 1', 'Tiền gửi khách hàng', 'customer_deposits', '—'],
    ['Bid MM', 'Tiền gửi của TCTD + Vay các TCTD', 'deposits_and_borrowings_from_other_credit_institutions', 'Ngân hàng nhận vốn liên ngân hàng'],
    ['Offer MM', 'Tiền gửi tại TCTD khác + Cho vay TCTD khác', 'deposits_and_loans_to_other_credit_institutions (gộp)', 'Ngân hàng cấp vốn liên ngân hàng'],
    ['Phát hành giấy tờ có giá', 'Phát hành giấy tờ có giá', 'valuable_papers_issued', '—'],
    ['Tiền gửi Kho bạc Nhà nước', 'Nợ Chính phủ & NHNN', 'due_from_government_and_central_bank', 'Ước tính: SSI không tách riêng tiền gửi Kho bạc; khoản này còn gồm vay NHNN nên có thể cao hơn thực tế, nhất là ở BIG4'],
    ['Vốn chủ sở hữu', 'Vốn chủ sở hữu', 'owners_equity', 'Cuối quý']];
  return `
    <div class="grid"><div class="card"><h3>Công thức LDR tự tính</h3>
      <div class="mut" style="font-size:12px;margin-bottom:8px">Theo định nghĩa riêng. Khác LDR theo TT22/TT50 (so sánh bên dưới).</div>
      <div class="code" style="height:auto;padding:10px 14px;font-weight:700">LDR = L / D × 100%</div>
      ${li('+', '<b>L</b> = Tín dụng thị trường 1 + min[Bid − Offer MM, 0] + Đầu tư giấy tờ có giá')}
      ${li('+', '<b>D (mục 1 · LDR cơ bản)</b> = Huy động thị trường 1 + max[Bid − Offer MM, 0] + Phát hành giấy tờ có giá + 20% × Tiền gửi Kho bạc Nhà nước')}
      ${li('+', '<b>D (mục 2 · kế hoạch dự phòng thanh khoản)</b> = D (mục 1) + Vốn chủ sở hữu. Dùng theo nguyên tắc quản trị rủi ro thanh khoản, khi lập kế hoạch dự phòng thanh khoản.')}
      ${li('+', 'Bid − Offer MM chỉ được tính khi dương (vay ròng liên ngân hàng, cộng vào D); khi âm thì bỏ qua, không trừ vào L.')}
      ${li('+', 'Phần vượt 100% = L − D: số tiền cần tăng ở D hoặc giảm ở L để LDR về 100%.')}
    </div></div>
    <div class="grid"><div class="card"><h3>Ánh xạ khoản mục sang số liệu SSI</h3>
      <div class="sc"><table><tr><th>Cấu phần</th><th>Khoản mục trên bảng cân đối</th><th>Trường dữ liệu SSI</th><th>Ghi chú</th></tr>
      ${anhXa.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td class="mut" style="font-size:11.5px;font-family:Consolas,monospace">${r[2]}</td><td class="mut" style="white-space:normal">${r[3]}</td></tr>`).join('')}
      </table></div></div></div>
    <div class="grid"><div class="card"><h3>Đối chiếu: LDR theo TT50/2026</h3>
      <div class="mut" style="font-size:12px;margin-bottom:8px">Nội dung chép từ dashboard VN Bank Research Workspace của anh: TT50 Điều 12 · tối đa 95% (TT22: 85%) · tính theo VNĐ, ngoại tệ quy đổi.</div>
      <b>L – Tổng dư nợ cho vay (khoản 2–3)</b>
      ${li('+', 'Dư nợ gốc nội bảng ngân hàng chịu rủi ro từ hoạt động cho vay cá nhân, tổ chức (gồm cả khoản cho vay phát sinh từ nhận ủy thác)')}
      ${li('+', 'Dư nợ gốc nội bảng ủy thác cho TCTD, chi nhánh NH nước ngoài khác cho vay')}
      ${li('−', 'Dư nợ cho vay TCTD, chi nhánh NH nước ngoài khác tại Việt Nam')}
      ${li('−', 'Dư nợ vay tái cấp vốn NHNN không nhằm hỗ trợ thanh khoản')}
      <div style="height:10px"></div><b>D – Tổng tiền gửi (khoản 4–5)</b>
      ${li('+', 'Tiền gửi của tổ chức (trừ tiền gửi của TCTD khác, tiền ký quỹ và vốn chuyên dùng, tiền gửi không kỳ hạn của Kho bạc, 80% tiền gửi có kỳ hạn của Kho bạc)')}
      ${li('+', 'Tiền gửi của cá nhân (trừ tiền ký quỹ và tiền gửi vốn chuyên dùng)')}
      ${li('+', 'Trái phiếu ngân hàng phát hành trong nước đủ điều kiện tính vốn cấp 2')}
      ${li('+', 'Nguồn vốn ủy thác cấp tín dụng của Chính phủ, cá nhân, tổ chức khác mà ngân hàng nhận và chịu rủi ro')}
      ${li('+', 'Chênh lệch dương giữa số dư được cấp tín dụng/nhận tiền gửi từ TCTD khác và số dư cấp tín dụng/gửi tại TCTD khác')}
      ${li('+', 'Nguồn vay nước ngoài (gồm trái phiếu phát hành ra thị trường quốc tế)')}
      ${li('+', 'Vốn điều lệ, vốn được cấp, các quỹ, thặng dư vốn cổ phần (trừ lỗ lũy kế, nguyên giá tài sản cố định, góp vốn mua cổ phần và cổ phiếu quỹ)')}
      ${li('+', 'Lợi nhuận chưa phân phối (trừ lãi, phí phải thu; cộng lãi, phí phải trả)')}
      ${li('+', 'Chênh lệch tỷ giá do đánh giá lại vốn chủ sở hữu gốc ngoại tệ')}
      ${li('−', 'Dư nợ gốc nội bảng các hoạt động cấp tín dụng khác không phải cho vay đối với khách hàng không phải TCTD')}
      ${li('−', 'Số dư đầu tư trái phiếu doanh nghiệp (trừ trái phiếu do TCTD khác phát hành và trái phiếu đặc biệt của VAMC)')}
      ${li('−', 'Dư nợ gốc nội bảng ủy thác cho TCTD khác thực hiện cấp tín dụng không phải cho vay')}
      <div class="wa">Vì D theo quy định gồm cả vốn tự có, trái phiếu, vay nước ngoài, nên LDR theo quy định thường khác LDR tự tính. Phần này em chép lại từ dashboard của anh, chưa tự đối chiếu với văn bản thông tư.</div>
    </div></div>`;
}

async function nhRuiRo(che) {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang nạp số liệu…</div>';
  await napTuDien();
  let bc = nho('nh_rr_bc') || 'HN';
  let D = await api('/api/ngan_hang/dash?bc=' + bc);
  if (D.loi) { H.innerHTML = `<div class="soon">${D.loi}</div>`; return; }
  let ky = nho('nh_rr_ky'); if (!D.ky.includes(ky)) ky = D.ky[D.ky.length - 1];
  let nh1 = nho('nh_rr_nh') || 'MBB';

  const ve = () => {
    const bs = nhBanks(D).filter(b => nhLay(D, 'R03', b, ky) != null);
    if (!bs.includes(nh1)) nh1 = bs[0];
    const g = (ma, b) => nhP(D, ma, b || nh1, ky);
    const tb = ma => { const v = bs.map(b => nhP(D, ma, b, ky)).filter(x => x != null); return v.length ? v.reduce((a, c) => a + c, 0) / v.length : null; };
    const loc = `${Object.entries(BCT).map(([k, t]) => `<button class="pill ${k === bc ? 'on' : ''}" data-rbc="${k}">${t}</button>`).join('')}
      <select class="pill" id="rky">${D.ky.slice().reverse().map(k => `<option ${k === ky ? 'selected' : ''}>${k}</option>`).join('')}</select>`;

    if (che === 'db') {
      const sx = bs.slice().sort((a, b) => (nhP(D, 'R03', b, ky) || 0) - (nhP(D, 'R03', a, ky) || 0));
      const cb = [];
      bs.forEach(b => {
        const npl = g('R03', b), llr = g('R09', b), n2 = g('R01', b), ldr = g('R10', b), cc = g('R20', b);
        if (npl != null && npl >= NG_RR.npl) cb.push([b, 'bd', `nợ xấu ${so(npl, 2)}% từ ngưỡng ${NG_RR.npl}% trở lên`]);
        if (llr != null && llr < NG_RR.llr) cb.push([b, 'bd', `bao phủ nợ xấu ${so(llr, 1)}% dưới ${NG_RR.llr}%`]);
        if (n2 != null && n2 >= NG_RR.n2) cb.push([b, 'wn', `nợ nhóm 2 ${so(n2, 2)}% – chỉ báo sớm cho nợ xấu 2 quý tới`]);
        if (ldr != null && ldr >= NG_RR.ldr) cb.push([b, 'wn', `LDR ${so(ldr, 1)}% – dư nợ vượt nguồn huy động`]);
        if (cc != null && cc >= NG_RR.cc) cb.push([b, 'wn', `chi phí tín dụng ${so(cc, 2)}% – dự phòng ăn mạnh vào lợi nhuận`]);
      });
      const o = (v, mx) => v == null ? '' : `background:rgba(${v >= 0 ? '208,52,44' : '14,138,106'},${Math.min(Math.abs(v) / mx, 1) * .22})`;
      H.innerHTML = nhDau('rd', `Bức tranh rủi ro toàn nhóm · kỳ ${ky} · ${BCT[bc]}`, loc, 'Rủi ro') + `
        <div class="grid k8">
          <div class="card kpi"><div class="l">Nợ xấu bình quân</div><div class="v">${so(tb('R03'), 2)}%</div><div class="s mut">${bs.filter(b => g('R03', b) >= NG_RR.npl).length} NH từ ${NG_RR.npl}% trở lên</div></div>
          <div class="card kpi"><div class="l">Bao phủ nợ xấu (LLR)</div><div class="v">${so(tb('R09'), 1)}%</div><div class="s mut">${bs.filter(b => g('R09', b) < 100).length}/${bs.length} NH dưới 100%</div></div>
          <div class="card kpi"><div class="l">Nợ nhóm 2 bình quân</div><div class="v">${so(tb('R01'), 2)}%</div><div class="s mut">chỉ báo sớm nợ xấu</div></div>
          <div class="card kpi"><div class="l">Chi phí tín dụng bình quân</div><div class="v">${so(tb('R20'), 2)}%</div><div class="s mut">dự phòng / dư nợ bình quân</div></div>
        </div>
        <div class="grid"><div class="card"><h3>Tỷ lệ nợ xấu từng ngân hàng – kỳ ${ky} ${gtNH('R03')}</h3>
          ${nhCotSVG(sx, sx.map(b => g('R03', b)), {tran: NG_RR.npl, cao: 250, mau: v => v >= NG_RR.npl ? '#d0342c' : v >= 2 ? '#e0962a' : '#0e8a6a'})}
          <div class="wa">Đường đứt là ngưỡng cảnh báo ${NG_RR.npl}%.</div></div></div>
        <div class="grid c2">
          <div class="card"><h3>Phân nhóm nợ và bộ đệm dự phòng ${gtNH('R09')}</h3>
            <table><tr><th>Chỉ tiêu (%)</th>${bs.map(b => `<th class=r style="color:${BC[b]}">${b}</th>`).join('')}</tr>
            ${[['R01', 'Nợ nhóm 2', 3], ['R02', 'Nợ quá hạn', 6], ['R03', 'Nợ xấu (NPL)', 3], ['NX07', 'NQH gồm nợ đã xử lý', 8], ['R20', 'Chi phí tín dụng', 2.5]]
              .map(([m, t, mx]) => `<tr><td>${t}</td>${bs.map(b => { const v = nhP(D, m, b, ky); return `<td class=r style="${o(v, mx)}">${v == null ? '–' : so(v, 2)}</td>`; }).join('')}</tr>`).join('')}
            <tr><td>Bao phủ nợ xấu (LLR)</td>${bs.map(b => { const v = g('R09', b); return `<td class=r style="${v == null ? '' : `background:rgba(${v < 100 ? '208,52,44' : '14,138,106'},${Math.min(Math.abs(v - 100) / 80, 1) * .2})`}">${v == null ? '–' : so(v, 1)}</td>`; }).join('')}</tr>
            </table><div class="wa">Ô càng đỏ càng xấu; riêng dòng LLR thì càng xanh càng dày dự phòng.</div></div>
          <div class="card"><h3>Cảnh báo đang bật <span class=mut style="font-weight:400;font-size:12px">${cb.length} mục</span></h3>
            ${cb.length ? `<div style="font-size:13.2px;line-height:2">${cb.map(([b, c, t]) => `<div><span class="tag ${c}">${c === 'bd' ? 'Rủi ro' : 'Theo dõi'}</span> <b style="color:${BC[b]}">${b}</b> – ${t}</div>`).join('')}</div>`
              : '<div class="soon">Không có ngân hàng nào chạm ngưỡng ở kỳ này</div>'}
            <div class="wa">Ngưỡng: NPL ≥ ${NG_RR.npl}% · LLR &lt; ${NG_RR.llr}% · nợ nhóm 2 ≥ ${NG_RR.n2}% · LDR ≥ ${NG_RR.ldr}% · chi phí tín dụng ≥ ${NG_RR.cc}%.</div></div>
        </div>
        <div class="grid"><div class="card"><h3>Bảng chỉ tiêu rủi ro ${gtNH('R03')}</h3>
          <table><tr><th>NH</th><th class=r>Nợ xấu</th><th class=r>Nợ nhóm 2</th><th class=r>Nợ quá hạn</th><th class=r>LLR</th><th class=r>DP/Nợ quá hạn</th><th class=r>Chi phí tín dụng</th><th class=r>LDR</th><th class=r>Nợ xấu (tỷ)</th><th>Mức</th></tr>
          ${sx.map(b => { const npl = g('R03', b), nx2 = nhLay(D, 'NX02', b, ky);
            return `<tr><td><b style="color:${BC[b]}">${b}</b></td>
              <td class=r><b>${so(npl, 2)}%</b></td><td class=r>${so(g('R01', b), 2)}%</td><td class=r>${so(g('R02', b), 2)}%</td>
              <td class=r>${so(g('R09', b), 1)}%</td><td class=r>${so(g('R08', b), 1)}%</td><td class=r>${so(g('R20', b), 2)}%</td>
              <td class=r>${so(g('R10', b), 1)}%</td><td class=r>${so(nx2 == null ? null : nx2 / 1000, 0)}</td>
              <td>${capRR(npl, NG_RR.npl)}</td></tr>`; }).join('')}</table>
          <div class="wa">Nợ xấu quy ra tiền lấy từ chỉ tiêu NX02 của workbook, đơn vị tỷ đồng.</div></div></div>`;
      gan(); return;
    }

    /* --- Rủi ro một ngân hàng --- */
    const ks = D.ky.slice(-8);
    const vt = (ma, nguoc) => { const v = g(ma); if (v == null) return null;
      const all = bs.map(b => nhP(D, ma, b, ky)).filter(x => x != null).sort((a, b2) => a - b2);
      const i = all.filter(x => x < v).length; const p = all.length > 1 ? i / (all.length - 1) : 0;
      return nguoc ? 1 - p : p; };
    const thanh = (t, ma, nguoc) => { const v = g(ma), p = vt(ma, nguoc);
      const mau = p == null ? 'var(--mu)' : p > .7 ? '#d0342c' : p > .4 ? '#e0962a' : '#0e8a6a';
      return `<div style="display:grid;grid-template-columns:120px 1fr 70px;gap:8px;align-items:center;font-size:13px;padding:3px 0">
        <span>${t}</span><div class="barw"><i style="width:${p == null ? 0 : p * 100}%;background:${mau}"></i></div><b style="text-align:right">${so(v, 2)}%</b></div>`; };
    const i0 = D.ky.indexOf(ky);
    H.innerHTML = nhDau('rr', `Soi rủi ro từng ngân hàng · kỳ ${ky} · ${BCT[bc]}`, loc, 'Rủi ro') + `
      <div style="display:flex;gap:6px;flex-wrap:wrap;padding:10px 16px 0">
        ${bs.map(b => `<button class="pill ${b === nh1 ? 'on' : ''}" data-rnh="${b}"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${BC[b]};margin-right:6px"></span>${b}</button>`).join('')}</div>
      <div class="grid k8">
        <div class="card kpi"><div class="l">Nợ xấu (NPL)</div><div class="v">${so(g('R03'), 2)}%</div><div class="s mut">nhóm ${so(tb('R03'), 2)}%</div></div>
        <div class="card kpi"><div class="l">Bao phủ nợ xấu</div><div class="v">${so(g('R09'), 1)}%</div><div class="s mut">nhóm ${so(tb('R09'), 1)}%</div></div>
        <div class="card kpi"><div class="l">Nợ nhóm 2</div><div class="v">${so(g('R01'), 2)}%</div><div class="s mut">nhóm ${so(tb('R01'), 2)}%</div></div>
        <div class="card kpi"><div class="l">Chi phí tín dụng</div><div class="v">${so(g('R20'), 2)}%</div><div class="s mut">nhóm ${so(tb('R20'), 2)}%</div></div>
      </div>
      <div class="grid c2">
        <div class="card"><h3>${nh1} · diễn biến rủi ro qua các kỳ ${gtNH('R03')} ${gtNH('R01')}</h3>
          ${nhDuongSVG(ks, [{ten: 'Nợ xấu', mau: '#d0342c', v: ks.map(k => nhP(D, 'R03', nh1, k)), dam: 1},
                            {ten: 'Nợ nhóm 2', mau: '#e0962a', v: ks.map(k => nhP(D, 'R01', nh1, k))},
                            {ten: 'Nợ quá hạn', mau: '#8c6bb1', v: ks.map(k => nhP(D, 'R02', nh1, k))}], {cao: 280})}
          <div class="wa">Nợ nhóm 2 đi lên trước thường kéo theo nợ xấu 1–2 quý sau.</div></div>
        <div class="card"><h3>Vị thế trong nhóm ${bs.length} ngân hàng ${gtNH('R09')}</h3>
          ${thanh('Nợ xấu', 'R03')}${thanh('Nợ nhóm 2', 'R01')}${thanh('Nợ quá hạn', 'R02')}
          ${thanh('Bao phủ nợ xấu', 'R09', true)}${thanh('Chi phí tín dụng', 'R20')}${thanh('LDR', 'R10')}
          <div class="wa">Thanh càng dài càng rủi ro so với nhóm (riêng bao phủ nợ xấu đã đảo chiều: thấp là rủi ro).</div>
          <div style="margin-top:10px;font-size:13px;line-height:1.9">
            ${g('R09') != null && g('R09') < 100 ? `Bao phủ nợ xấu <b>${so(g('R09'), 1)}%</b> dưới 100% – mỗi đồng nợ xấu chưa có đủ một đồng dự phòng.<br>` : ''}
            ${g('R01') != null && nhP(D, 'R01', nh1, D.ky[i0 - 4]) != null && g('R01') > nhP(D, 'R01', nh1, D.ky[i0 - 4]) ? `Nợ nhóm 2 tăng <b>${so(g('R01') - nhP(D, 'R01', nh1, D.ky[i0 - 4]), 2)} điểm</b> so với 4 kỳ trước.<br>` : ''}
            ${g('R10') != null && g('R10') >= 100 ? `LDR <b>${so(g('R10'), 1)}%</b> – dư nợ đã vượt nguồn huy động.` : ''}
          </div></div>
      </div>
      <div class="grid"><div class="card"><h3>${nh1} · nợ và dự phòng theo kỳ <span class=mut style="font-weight:400;font-size:12px">tỷ đồng và %</span></h3>
        <div class="sc"><table style="min-width:760px"><tr><th>Chỉ tiêu</th>${ks.slice().reverse().map(k => `<th class=r>${k}</th>`).join('')}</tr>
        ${[['NX02', 'Nợ xấu (tỷ)', 0], ['NX01', 'Nợ quá hạn (tỷ)', 0], ['NX03', 'Dự phòng cho vay KH (tỷ)', 0],
           ['R03', '% Nợ xấu', 1], ['R01', '% Nợ nhóm 2', 1], ['R09', '% Bao phủ nợ xấu', 1], ['R20', '% Chi phí tín dụng', 1]]
          .map(([m, t, p]) => `<tr><td>${t}</td>${ks.slice().reverse().map(k => { const v = p ? nhP(D, m, nh1, k) : nhLay(D, m, nh1, k);
            return `<td class=r>${v == null ? '–' : (p ? so(v, 2) + '%' : so(v / 1000, 0))}</td>`; }).join('')}</tr>`).join('')}
        </table></div></div></div>
      <div class="grid"><div class="card"><h3>So với cả nhóm – kỳ ${ky}</h3>
        <table><tr><th>NH</th><th class=r>Nợ xấu</th><th class=r>Nợ nhóm 2</th><th class=r>LLR</th><th class=r>Chi phí tín dụng</th><th class=r>LDR</th><th>Mức</th></tr>
        ${bs.slice().sort((a, b) => (nhP(D, 'R03', a, ky) || 0) - (nhP(D, 'R03', b, ky) || 0)).map(b => `<tr${b === nh1 ? ' style="background:var(--acbg)"' : ''}>
          <td><b style="color:${BC[b]}">${b}</b></td><td class=r>${so(g('R03', b), 2)}%</td><td class=r>${so(g('R01', b), 2)}%</td>
          <td class=r>${so(g('R09', b), 1)}%</td><td class=r>${so(g('R20', b), 2)}%</td><td class=r>${so(g('R10', b), 1)}%</td>
          <td>${capRR(g('R03', b), NG_RR.npl)}</td></tr>`).join('')}</table></div></div>`;
    gan();

    function gan() {
      H.querySelectorAll('[data-rbc]').forEach(b => b.onclick = async () => { bc = b.dataset.rbc; nho('nh_rr_bc', bc); H.innerHTML = '<div class="soon">Đang tải…</div>'; D = await api('/api/ngan_hang/dash?bc=' + bc); if (!D.ky.includes(ky)) ky = D.ky[D.ky.length - 1]; ve(); });
      H.querySelectorAll('[data-rnh]').forEach(b => b.onclick = () => { nh1 = b.dataset.rnh; nho('nh_rr_nh', nh1); ve(); });
      const s = $('#rky'); if (s) s.onchange = e => { ky = e.target.value; nho('nh_rr_ky', ky); ve(); };
    }
  };
  ve();
}

/* ================= CODE ================= */
const MAU_SCRIPT = `# TEN: Script mới
# Biến có sẵn: KY, BC, BANKS · hàm: nh, chuoi, peer, xep_hang, gia, bang, ve, cot, chu, canh_bao

MA = ['VCB', 'CTG', 'BID', 'MBB', 'VPB', 'TCB', 'HDB', 'ACB']

kq = []
for m in MA:
    roe = nh(m, 'R12', KY)        # ROE lũy kế, %
    npl = nh(m, 'R03', KY)        # nợ xấu, %
    if roe is None:
        continue
    kq.append({'Mã': m, 'ROE %': round(roe, 2), 'NPL %': round(npl, 2) if npl else None})

chu(f'Kỳ {KY} · {len(kq)} ngân hàng')
bang(kq, sap_xep='ROE %', giam=True, ten='ROE và nợ xấu')
`;
const MAU_BAOCAO = `# TEN: Mẫu mới

# BÁO CÁO {{ma}} — {{ten_nh}}
Kỳ {{ky}} · {{bc}} · phát hành {{ngay}}

## 1. Tóm tắt
{{ma}} đạt TOI {{toi}} tỷ ({{toi_svck}}) và LNTT {{lntt}} tỷ ({{lntt_svck}}), hạng {{rank_lntt}}.

## 2. Rủi ro
Nợ xấu {{npl}}%, bao phủ {{llr}}%, LDR {{ldr}}%.
{% if ldr > 100 %}
Cảnh báo: LDR vượt 100%.
{% endif %}

bang('chi_tieu_chinh', ky=5)
`;

function nhVeMuc(m) {
  if (m.loai === 'chu') return `<div class="card" style="font-size:13.5px">${m.noi_dung}</div>`;
  if (m.loai === 'bang') {
    const soC = v => typeof v === 'number' ? so(v, Math.abs(v) >= 1000 ? 0 : 2) : (v == null ? '–' : String(v));
    const toMau = c => /upside|lệch|chênh/i.test(c);
    return `<div class="card"><h3>${m.ten}</h3><div class="sc"><table><tr>${m.cot.map(c => `<th class="${c === m.cot[0] ? '' : 'r'}">${c}</th>`).join('')}</tr>
      ${m.rows.map(r => `<tr>${m.cot.map((c, i) => { const v = r[c]; const ma = String(r[m.cot[0]] || '');
        return i === 0 ? `<td><b style="color:${BC[ma] || 'inherit'}">${soC(v)}</b></td>`
          : `<td class="r ${typeof v === 'number' && toMau(c) ? (v > 0 ? 'up' : v < 0 ? 'dn' : '') : ''}">${soC(v)}</td>`; }).join('')}</tr>`).join('')}
      </table></div></div>`;
  }
  if (m.loai === 'cot') {
    return `<div class="card"><h3>${m.ten}</h3>${nhCotSVG(m.nhan, m.v, {dv: m.dv || '', cao: 250})}</div>`;
  }
  if (m.loai === 'thac') {
    const n = m.nhan.length, W = 1100, H = 340, pl = 64, pr = 16, pt = 30, pb = 62;
    const T = new Set(m.tong || []); let luy = 0; const day = [], dinh = [];
    m.v.forEach((x, i) => { x = x || 0;
      if (T.has(i)) { day.push(0); dinh.push(x); luy = x; }
      else { day.push(Math.min(luy, luy + x)); dinh.push(Math.max(luy, luy + x)); luy += x; } });
    const mx = Math.max(...dinh, 0) * 1.12 || 1; let mn = Math.min(...day, 0); mn = mn < 0 ? mn * 1.12 : 0;
    const Y = y => pt + (mx - y) / (mx - mn) * (H - pt - pb), gw = (W - pl - pr) / n, bw = Math.min(gw * .62, 86);
    let g = [0, .25, .5, .75, 1].map(p => { const y = mn + (mx - mn) * p;
      return `<line x1="${pl}" y1="${Y(y)}" x2="${W - pr}" y2="${Y(y)}" stroke="${css('--grid')}"/><text x="${pl - 7}" y="${Y(y) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(y, 0)}</text>`; }).join('');
    m.nhan.forEach((t, i) => { const x = pl + i * gw + (gw - bw) / 2, la = T.has(i), v = m.v[i] || 0;
      const mau = la ? css('--ac') : (v >= 0 ? css('--up') : css('--dn')), y0 = Y(dinh[i]), y1 = Y(day[i]);
      g += `<rect x="${x}" y="${y0}" width="${bw}" height="${Math.max(y1 - y0, 1.5)}" rx="3" fill="${mau}" opacity=".92"><title>${t}: ${so(v, 0)} ${m.dv || ''}</title></rect>`;
      g += `<text x="${x + bw / 2}" y="${y0 - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="${mau}">${la ? so(v, 0) : (v >= 0 ? '+' : '') + so(v, 0)}</text>`;
      if (i < n - 1) { const ym = Y(la || v >= 0 ? dinh[i] : day[i]);
        g += `<line x1="${x + bw}" y1="${ym}" x2="${x + gw}" y2="${ym}" stroke="${css('--mu')}" stroke-dasharray="3 3" opacity=".6"/>`; }
      const tu = String(t).split(' '), k = Math.ceil(tu.length / 2);
      g += `<text x="${x + bw / 2}" y="${H - 36}" text-anchor="middle" font-size="11" fill="${css('--tx')}">${tu.slice(0, k).join(' ')}</text>` +
        `<text x="${x + bw / 2}" y="${H - 21}" text-anchor="middle" font-size="11" fill="${css('--tx')}">${tu.slice(k).join(' ')}</text>`; });
    return `<div class="card nhc"><h3>${m.ten}</h3><div class="mut sub2">${m.dv || ''} · xanh = làm tăng, đỏ = làm giảm</div>
      <svg width="100%" viewBox="0 0 ${W} ${H}">${g}</svg></div>`;
  }
  if (m.loai === 've') {
    const W = 1000, H = 300, pad = {l: 60, r: 24, t: 20, b: 34};
    const xs = m.diem.map(d => d.x), ys = m.diem.map(d => d.y);
    if (!xs.length) return `<div class="card"><h3>${m.ten}</h3><div class="soon">Không có điểm nào</div></div>`;
    const xmin = Math.min(...xs), xmax = Math.max(...xs), ymin = Math.min(...ys), ymax = Math.max(...ys);
    const dx = (xmax - xmin) || 1, dy = (ymax - ymin) || 1;
    const X = v => pad.l + (v - xmin + dx * .1) / (dx * 1.2) * (W - pad.l - pad.r);
    const Y = v => pad.t + (1 - (v - ymin + dy * .14) / (dy * 1.28)) * (H - pad.t - pad.b);
    const n = m.diem.length, sx = xs.reduce((a, b) => a + b, 0) / n, sy = ys.reduce((a, b) => a + b, 0) / n;
    const sxx = xs.reduce((a, v) => a + (v - sx) ** 2, 0);
    const b1 = sxx ? m.diem.reduce((a, d) => a + (d.x - sx) * (d.y - sy), 0) / sxx : 0, b0 = sy - b1 * sx;
    const luoi = [0, .25, .5, .75, 1].map(p => { const v = ymin - dy * .14 + (dy * 1.28) * p;
      return `<line x1="${pad.l}" y1="${Y(v)}" x2="${W - pad.r}" y2="${Y(v)}" stroke="${css('--grid')}"/><text x="${pad.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(v, 2)}</text>`; }).join('');
    const hq = sxx ? `<line x1="${X(xmin)}" y1="${Y(b0 + b1 * xmin)}" x2="${X(xmax)}" y2="${Y(b0 + b1 * xmax)}" stroke="${css('--mu')}" stroke-dasharray="5 4"/>` : '';
    return `<div class="card"><h3>${m.ten}</h3><svg width="100%" viewBox="0 0 ${W} ${H}">${luoi}${hq}
      ${m.diem.map(d => `<circle cx="${X(d.x)}" cy="${Y(d.y)}" r="6" fill="${BC[d.n] || css('--ac')}" opacity=".9"/>
        <text x="${X(d.x)}" y="${Y(d.y) - 11}" text-anchor="middle" font-size="11" font-weight="700" fill="${BC[d.n] || css('--ac')}">${d.n}</text>`).join('')}
      <text x="${(W) / 2}" y="${H - 6}" text-anchor="middle" font-size="11.5" fill="${css('--mu')}">${m.nx} →</text></svg>
      <div class="wa">Trục đứng: ${m.ny}. Đường đứt là hồi quy của cả nhóm – điểm nằm dưới đường đang rẻ hơn mặt bằng.</div></div>`;
  }
  return '';
}

async function nhCodeDinhGia() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang nạp…</div>';
  const S = await api('/api/ngan_hang/code/ds');
  if (S.loi) { H.innerHTML = `<div class="soon">${S.loi}</div>`; return; }
  let file = nho('nh_cd_file'); if (!S.script.some(x => x.file === file)) file = (S.script[0] || {}).file;
  let ky = nho('nh_cd_ky'); if (!S.ky.includes(ky)) ky = S.ky[S.ky.length - 1];
  let bc = nho('nh_cd_bc') || 'HN', nd = '', kq = null;

  const ve = () => {
    H.innerHTML = nhDau('cd', 'Viết Python chạy thẳng trên số liệu đã nhập – không phải chép số ra Excel',
      `<select class="pill" id="cdky">${S.ky.slice().reverse().map(k => `<option ${k === ky ? 'selected' : ''}>${k}</option>`).join('')}</select>
       ${Object.entries(BCT).map(([k, t]) => `<button class="pill ${k === bc ? 'on' : ''}" data-cbc="${k}">${t}</button>`).join('')}
       <button class="pill" id="cdluu">Lưu</button><button class="pill on" id="cdchay">▶ Chạy</button>`) +
      `<div class="grid" style="grid-template-columns:210px minmax(0,1fr);align-items:start">
        <div class="card fls">
          <div class="t">SCRIPT CỦA ANH</div>
          ${S.script.map(x => `<button class="${x.file === file ? 'on' : ''}" data-cf="${x.file}">${x.ten}<i>${x.sua}</i></button>`).join('') || '<div class="wa">chưa có script nào</div>'}
          <div class="t" style="margin-top:8px">THÊM</div>
          <button data-cmoi="1">+ Script mới</button>
        </div>
        <div>
          <div class="edt"><div class="h"><b id="cdten">${file || 'script mới'}</b><span class="m">Python · thư viện vnbank</span>
            <span class="f"><button data-cins="nh">nh()</button><button data-cins="xep_hang">xep_hang()</button><button data-cins="bang">bang()</button><button data-cins="ve">ve()</button><button class="run" id="cdchay2">▶ Chạy (Ctrl+Enter)</button></span></div>
            <textarea id="cdsrc" spellcheck="false"></textarea>
            <div class="out" id="cdout">Bấm ▶ Chạy để xem kết quả.</div></div>
          <div id="cdkq" style="margin-top:12px"></div>
        </div></div>`;
    $('#cdsrc').value = nd;
    H.querySelectorAll('[data-cf]').forEach(b => b.onclick = async () => { file = b.dataset.cf; nho('nh_cd_file', file); kq = null; await tai(); });
    H.querySelector('[data-cmoi]').onclick = async () => {
      const t = prompt('Tên file mới (không dấu, ví dụ dinh_gia_moi.py)', 'script_moi.py'); if (!t) return;
      const r = await api('/api/ngan_hang/code/luu', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({loai: 'script', file: t, noi_dung: MAU_SCRIPT})});
      if (!r.ok) return toast(r.loi); toast('Đã tạo ' + r.file); nho('nh_cd_file', r.file); nhCodeDinhGia();
    };
    H.querySelectorAll('[data-cbc]').forEach(b => b.onclick = () => { bc = b.dataset.cbc; nho('nh_cd_bc', bc); nd = $('#cdsrc').value; ve(); });
    H.querySelectorAll('[data-cins]').forEach(b => b.onclick = () => {
      const t = $('#cdsrc'), m = {nh: `nh('MBB', 'R10', KY)`, xep_hang: `xep_hang('R12', KY)`, bang: `bang(kq, sap_xep='ROE %', giam=True, ten='Bảng')`, ve: `ve(kq, x='ROE %', y='P/B', nhan='Mã')`}[b.dataset.cins];
      const p = t.selectionStart; t.value = t.value.slice(0, p) + m + t.value.slice(t.selectionEnd); t.focus(); t.setSelectionRange(p + m.length, p + m.length);
    });
    $('#cdky').onchange = e => { ky = e.target.value; nho('nh_cd_ky', ky); };
    $('#cdluu').onclick = luu;
    $('#cdchay').onclick = chay; $('#cdchay2').onclick = chay;
    $('#cdsrc').onkeydown = e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); chay(); }
      if (e.key === 'Tab') { e.preventDefault(); const t = e.target, p = t.selectionStart; t.value = t.value.slice(0, p) + '    ' + t.value.slice(t.selectionEnd); t.setSelectionRange(p + 4, p + 4); }
    };
    if (kq) veKQ(kq);
  };

  const tai = async () => {
    const r = await api(`/api/ngan_hang/code/doc?loai=script&file=${encodeURIComponent(file)}`);
    nd = r.noi_dung || MAU_SCRIPT; ve();
  };
  const luu = async () => {
    const r = await api('/api/ngan_hang/code/luu', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({loai: 'script', file, noi_dung: $('#cdsrc').value})});
    toast(r.ok ? 'Đã lưu ' + r.file : r.loi);
  };
  const chay = async () => {
    nd = $('#cdsrc').value;
    $('#cdout').textContent = 'Đang chạy…'; $('#cdout').className = 'out';
    const r = await api('/api/ngan_hang/code/chay', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({file, nguon: nd, ky, bc})});
    kq = r; veKQ(r);
  };
  const veKQ = r => {
    const o = $('#cdout'); if (!o) return;
    if (r.loi) { o.className = 'out loi'; o.textContent = '✕ ' + r.loi; $('#cdkq').innerHTML = ''; return; }
    o.className = 'out';
    o.textContent = `▶ Chạy xong trong ${so(r.giay, 2)} giây · kỳ ${r.ky} · ${BCT[r.bc] || r.bc}\n` +
      r.muc.map(m => `✓ ${m.loai}: ${m.ten || ''}${m.rows ? ' – ' + m.rows.length + ' dòng' : ''}${m.diem ? ' – ' + m.diem.length + ' điểm' : ''}`).join('\n') +
      ((r.tep || []).length ? '\n' + r.tep.map(t => `⤓ đã xuất ${t.ten}`).join('\n') : '') +
      (r.canh_bao.length ? `\n⚠ ${r.canh_bao.length} cảnh báo` : '') + (r.in ? '\n' + r.in.trim() : '');
    const tep = (r.tep || []).length ? `<div class="grid" style="padding:0 0 12px"><div class="card">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h3 style="margin:0">Báo cáo đã xuất</h3>
      <span class=mut style="font-size:12px">lưu trong thư mục <b>bao_cao</b> của vnbank-local</span></div>
      <table style="margin-top:6px"><tr><th>Tệp</th><th>Định dạng</th><th style="width:150px"></th></tr>
      ${r.tep.map(t => `<tr><td><b>${t.ten}</b></td><td class=mut>${({doc: 'Word', xlsx: 'Excel', md: 'Markdown', html: 'HTML'})[t.dinh_dang] || t.dinh_dang}</td>
        <td><a class="pill" href="/api/ngan_hang/bao_cao/tai?f=${encodeURIComponent(t.ten)}" target="_blank" style="text-decoration:none">⤓ Tải về</a></td></tr>`).join('')}</table></div></div>` : '';
    $('#cdkq').innerHTML = tep + `<div class="grid c2" style="padding:0">${r.muc.map(nhVeMuc).join('')}</div>` +
      (r.canh_bao.length ? `<div class="grid" style="padding:12px 0 0"><div class="card"><h3>Cảnh báo từ script</h3>
        <div style="font-size:13.2px;line-height:1.95">${r.canh_bao.map(c => `<div><span class="tag ${c.muc === 'luu_y' ? 'wn' : 'bd'}">${c.muc === 'luu_y' ? 'Lưu ý' : 'Cảnh báo'}</span> ${c.noi_dung}</div>`).join('')}</div></div></div>` : '');
  };
  if (!file) { H.innerHTML = nhDau('cd', '') + '<div class="soon">Chưa có script nào trong thư mục code\\ngan_hang</div>'; return; }
  await tai();
}

async function nhCodeBaoCao() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang nạp…</div>';
  const S = await api('/api/ngan_hang/code/ds');
  if (S.loi) { H.innerHTML = `<div class="soon">${S.loi}</div>`; return; }
  let mau = nho('nh_cr_mau'); if (!S.mau.some(x => x.file === mau)) mau = (S.mau[0] || {}).file;
  let ky = nho('nh_cr_ky'); if (!S.ky.includes(ky)) ky = S.ky[S.ky.length - 1];
  let ma = nho('nh_cr_ma'); if (!S.bank.includes(ma)) ma = S.bank.includes('MBB') ? 'MBB' : S.bank[0];
  let bc = nho('nh_cr_bc') || 'HN', nd = '', kq = null;

  const veXem = r => {
    const o = $('#crout'); if (!o) return;
    if (r.loi) { o.className = 'out loi'; o.textContent = '✕ ' + r.loi; $('#crxem').innerHTML = ''; return; }
    o.className = 'out';
    o.textContent = `✓ ${Object.keys(r.truong).length} trường đã khớp số liệu ${r.ky} của ${r.ma}` +
      (r.thieu.length ? `\n⚠ chưa có trường: ${r.thieu.join(', ')}` : '') +
      `\n▶ Dựng xong – xem bản xem trước bên dưới`;
    const soC = (v, p) => v == null ? '–' : (p ? so(v, 2) + '%' : so(v / 1, 0));
    $('#crxem').innerHTML = `<div class="rpv">${r.khoi.map(k => {
      if (k.loai === 'van') return k.noi_dung.split('\n').map(d => { const t = d.trim();
        if (!t) return '';
        if (t.startsWith('###')) return `<h3>${t.replace(/^#+\s*/, '')}</h3>`;
        if (t.startsWith('##')) return `<h2>${t.replace(/^#+\s*/, '')}</h2>`;
        if (t.startsWith('#')) return `<h1>${t.replace(/^#+\s*/, '')}</h1>`;
        return `<p>${t.replace(/\{\{(\w+)\}\}/g, '<span class="phl">{{$1}}</span>')}</p>`; }).join('');
      if (k.loai === 'bang') { const d = k.du_lieu;
        return `<h3>${d.ten}</h3><table><tr><th>Chỉ tiêu</th>${d.ky.map(x => `<th class=r>${x}</th>`).join('')}</tr>
          ${d.rows.map(x => `<tr><td>${x.ten}</td>${x.v.map(v => `<td class=r>${soC(v, x.p)}</td>`).join('')}</tr>`).join('')}</table>`; }
      if (k.loai === 'bieu_do') { const d = k.du_lieu;
        return `<h3>Biểu đồ ${d.ten}</h3>${nhDuongSVG(d.ky, d.ds.map((s2, i) => ({ten: s2.ten, mau: [ '#d6336c', '#2b7fd4', '#e0962a'][i % 3], v: s2.v, dam: !i})), {dv: d.p ? '%' : '', cao: 240})}`; }
      return '';
    }).join('')}</div>`;
  };
  const dung = async () => {
    nd = $('#crsrc').value;
    $('#crout').textContent = 'Đang dựng…'; $('#crout').className = 'out';
    const r = await api('/api/ngan_hang/bao_cao/dung', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({mau, nguon: nd, ma, ky, bc})});
    kq = r; veXem(r);
  };
  const ve = () => {
    H.innerHTML = nhDau('cr', 'Soạn mẫu một lần, đổi mã và kỳ là ra báo cáo mới – xuất được ra Word',
      `<select class="pill" id="crma">${S.bank.map(b => `<option ${b === ma ? 'selected' : ''}>${b}</option>`).join('')}</select>
       <select class="pill" id="crky">${S.ky.slice().reverse().map(k => `<option ${k === ky ? 'selected' : ''}>${k}</option>`).join('')}</select>
       ${Object.entries(BCT).map(([k, t]) => `<button class="pill ${k === bc ? 'on' : ''}" data-rbc2="${k}">${t}</button>`).join('')}
       <button class="pill" id="crluu">Lưu mẫu</button><button class="pill" id="crword">⤓ Word</button><button class="pill on" id="crtao">▶ Tạo báo cáo</button>`) +
      `<div class="grid" style="grid-template-columns:210px minmax(0,1fr);align-items:start">
        <div class="card fls">
          <div class="t">MẪU BÁO CÁO</div>
          ${S.mau.map(x => `<button class="${x.file === mau ? 'on' : ''}" data-rf="${x.file}">${x.ten}<i>${x.sua}</i></button>`).join('') || '<div class="wa">chưa có mẫu nào</div>'}
          <div class="t" style="margin-top:8px">THÊM</div><button data-rmoi="1">+ Mẫu mới</button>
          <div class="t" style="margin-top:8px">TRƯỜNG HAY DÙNG</div>
          <div class="wa" style="line-height:1.9">${['ma', 'ten_nh', 'ky', 'ngay', 'toi', 'toi_svck', 'lntt', 'lntt_svck', 'rank_lntt', 'nim', 'cof', 'casa', 'cir', 'roe', 'npl', 'no_n2', 'llr', 'ldr', 'pb', 'pe', 'gia'].map(t => `<span class="phl" data-rins="${t}" style="cursor:pointer">{{${t}}}</span>`).join(' ')}</div>
        </div>
        <div>
          <div class="edt"><div class="h"><b>${mau || 'mẫu mới'}</b><span class="m">mẫu · {{trường}} · {% if %} · bang() · bieu_do()</span>
            <span class="f"><button data-rins2="bang">bang()</button><button data-rins2="bieu_do">bieu_do()</button><button data-rins2="if">{% if %}</button><button class="run" id="crtao2">▶ Tạo (Ctrl+Enter)</button></span></div>
            <textarea id="crsrc" spellcheck="false" style="min-height:360px"></textarea>
            <div class="out" id="crout">Bấm ▶ Tạo báo cáo để xem bản xem trước.</div></div>
          <div id="crxem" style="margin-top:12px"></div>
        </div></div>`;
    $('#crsrc').value = nd;
    H.querySelectorAll('[data-rf]').forEach(b => b.onclick = async () => { mau = b.dataset.rf; nho('nh_cr_mau', mau); kq = null; await tai(); });
    H.querySelector('[data-rmoi]').onclick = async () => {
      const t = prompt('Tên mẫu mới (ví dụ bao_cao_nganh.md)', 'mau_moi.md'); if (!t) return;
      const r = await api('/api/ngan_hang/code/luu', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({loai: 'mau', file: t, noi_dung: MAU_BAOCAO})});
      if (!r.ok) return toast(r.loi); nho('nh_cr_mau', r.file); nhCodeBaoCao();
    };
    const chen = t => { const x = $('#crsrc'), p = x.selectionStart; x.value = x.value.slice(0, p) + t + x.value.slice(x.selectionEnd); x.focus(); x.setSelectionRange(p + t.length, p + t.length); };
    H.querySelectorAll('[data-rins]').forEach(b => b.onclick = () => chen(`{{${b.dataset.rins}}}`));
    H.querySelectorAll('[data-rins2]').forEach(b => b.onclick = () => chen({bang: "bang('chi_tieu_chinh', ky=5)", bieu_do: "bieu_do('toi_lntt', quy=8)", if: "{% if ldr > 100 %}\nCảnh báo: LDR vượt 100%.\n{% endif %}"}[b.dataset.rins2]));
    H.querySelectorAll('[data-rbc2]').forEach(b => b.onclick = () => { bc = b.dataset.rbc2; nho('nh_cr_bc', bc); nd = $('#crsrc').value; ve(); });
    $('#crma').onchange = e => { ma = e.target.value; nho('nh_cr_ma', ma); dung(); };
    $('#crky').onchange = e => { ky = e.target.value; nho('nh_cr_ky', ky); dung(); };
    $('#crluu').onclick = async () => { const r = await api('/api/ngan_hang/code/luu', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({loai: 'mau', file: mau, noi_dung: $('#crsrc').value})}); toast(r.ok ? 'Đã lưu ' + r.file : r.loi); };
    $('#crtao').onclick = dung; $('#crtao2').onclick = dung;
    $('#crword').onclick = async () => {
      const r = await api('/api/ngan_hang/bao_cao/xuat', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({mau, nguon: $('#crsrc').value, ma, ky, bc, dinh_dang: 'doc'})});
      if (!r.ok) return toast(r.loi);
      toast('Đã xuất ' + r.ten); window.open('/api/ngan_hang/bao_cao/tai?f=' + encodeURIComponent(r.ten), '_blank');
    };
    $('#crsrc').onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); dung(); } };
    if (kq) veXem(kq);
  };
  const tai = async () => { const r = await api(`/api/ngan_hang/code/doc?loai=mau&file=${encodeURIComponent(mau)}`); nd = r.noi_dung || MAU_BAOCAO; ve(); await dung(); };
  if (!mau) { H.innerHTML = nhDau('cr', '') + '<div class="soon">Chưa có mẫu nào trong thư mục code\\bao_cao</div>'; return; }
  await tai();
}

async function nhThuVien() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang nạp…</div>';
  const [S, K] = await Promise.all([api('/api/ngan_hang/code/ds'), api('/api/ngan_hang/kho')]);
  const HAM = [
    ["nh(ma, chi_tieu, ky)", 'Một giá trị trong kho BC ĐTCT', "nh('MBB', 'R10', '9T.26')"],
    ["chuoi(ma, chi_tieu, n)", 'Chuỗi n kỳ gần nhất: [(kỳ, giá trị)…]', "chuoi('MBB', 'PL01', 8)"],
    ["peer(chi_tieu, ky)", 'Giá trị của cả nhóm: {mã: giá trị}', "peer('R14Q', KY)"],
    ["xep_hang(chi_tieu, ky)", 'Xếp hạng: [(hạng, mã, giá trị)…]', "xep_hang('R12', KY)"],
    ["gia(ma, tu, den)", 'Giá cổ phiếu theo ngày từ SQLite', "gia('MBB', '2026-01-01', None)"],
    ["bang(du_lieu, sap_xep, giam, ten)", 'Hiện bảng kết quả trong app', "bang(kq, sap_xep='Upside %')"],
    ["ve(du_lieu, x, y, nhan)", 'Biểu đồ phân tán kèm đường hồi quy', "ve(kq, x='ROE %', y='P/B')"],
    ["cot(nhan, gia_tri, ten, dv)", 'Biểu đồ cột', "cot(ma, ldr, ten='LDR', dv='%')"],
    ["chu(noi_dung)", 'Ghi một dòng diễn giải', "chu(f'Kỳ {KY}')"],
    ["canh_bao(dieu_kien, noi_dung)", 'Ghi cảnh báo khi điều kiện đúng', "canh_bao(ldr > 100, 'LDR cao')"],
    ["bao_cao(tieu_de, phu_de)", 'Mở một báo cáo để xuất ra Word / Excel', "bc = bao_cao('BÁO CÁO NGÀNH', f'Kỳ {KY}')"],
    ["bc.muc(ten) · bc.doan(…)", 'Thêm đầu mục và đoạn văn vào báo cáo', "bc.muc('1. Tóm tắt'); bc.doan('…')"],
    ["bc.gach_dau_dong([…])", 'Thêm danh sách gạch đầu dòng', "bc.gach_dau_dong(['NIM 3,5%', 'NPL 1,9%'])"],
    ["bc.bang(du_lieu, ten, sap_xep)", 'Chèn bảng vào báo cáo', "bc.bang(rows, ten='Xếp hạng', sap_xep='LNTT')"],
    ["bc.cot(nhan, gia_tri, ten, dv)", 'Chèn biểu đồ cột vào báo cáo', "bc.cot(ma, ldr, ten='LDR', dv='%')"],
    ["bc.chuoi_tg(ky, ds, ten)", 'Chèn biểu đồ đường theo kỳ', "bc.chuoi_tg(ky, [{'ten':'NIM','v':v}])"],
    ["bc.xuat(ten, dinh_dang)", "Xuất file: 'doc' (Word), 'xlsx' (Excel), 'md'", "bc.xuat('bao_cao_nganh', 'doc')"],
    ["so(x, n) · pct(x)", 'Định dạng số và phần trăm kiểu Việt Nam', "so(58956, 0)  ->  58.956"],
    ["hom_nay", 'Ngày hôm nay dạng dd/mm/yyyy', "bao_cao('…', f'lập ngày {hom_nay}')"]
  ];
  const RIENG = [['GIA', 'Giá cổ phiếu (nghìn đồng)'], ['MC', 'Vốn hóa (tỷ)'], ['PB', 'P/B'], ['PE', 'P/E'],
    ['BVPS', 'Giá trị sổ sách / cổ phiếu'], ['BETA', 'Beta (bảng mặc định, sửa trong nh_api.py)'], ['SO_CP', 'Số cổ phiếu lưu hành']];
  const nhom = {};
  (K.chi_tieu || []).forEach(x => { const t = (x.ma.match(/^[A-Z]+/) || ['?'])[0]; (nhom[t] = nhom[t] || []).push(x); });
  const top = Object.entries(nhom).sort((a, b) => b[1].length - a[1].length).slice(0, 8);
  H.innerHTML = nhDau('cl', 'Hàm, mã chỉ tiêu và biến dùng được trong Code định giá và Báo cáo theo mẫu') + `
    <div class="grid"><div class="card"><h3>Hàm truy cập dữ liệu <span class=mut style="font-weight:400;font-size:12px">có sẵn, không cần import</span></h3>
      <table><tr><th style="width:270px">Hàm</th><th>Mô tả</th><th style="width:300px">Ví dụ</th></tr>
      ${HAM.map(([a, b, c]) => `<tr><td><code class="phl">${a}</code></td><td style="white-space:normal">${b}</td><td><code class="phl">${c}</code></td></tr>`).join('')}</table>
      <div class="wa">Biến có sẵn: <code class="phl">KY</code> kỳ đang chọn · <code class="phl">BC</code> loại báo cáo · <code class="phl">BANKS</code> danh sách ngân hàng · <code class="phl">hom_nay</code>.
      File xuất ra nằm trong thư mục <b>bao_cao</b> của vnbank-local và hiện kèm nút tải về ngay sau khi chạy.</div></div></div>
    <div class="grid c2">
      <div class="card"><h3>Nhóm mã chỉ tiêu <span class=mut style="font-weight:400;font-size:12px">${(K.chi_tieu || []).length} mã trong Data_input</span></h3>
        <table><tr><th>Tiền tố</th><th class=r>Số mã</th><th>Ví dụ</th></tr>
        ${top.map(([t, g]) => `<tr><td><code class="phl">${t}</code></td><td class=r>${g.length}</td><td style="white-space:normal">${g.slice(0, 2).map(x => `<code class="phl">${x.ma}</code> ${x.ten}`).join(' · ')}</td></tr>`).join('')}</table>
        <div class="wa">Hậu tố <code class="phl">Q</code> là số trong quý, <code class="phl">PS</code> là phát sinh trong kỳ, <code class="phl">LTM</code> là 12 tháng gần nhất.</div></div>
      <div class="card"><h3>Chỉ tiêu ngoài workbook</h3>
        <table><tr><th>Mã</th><th>Ý nghĩa</th></tr>${RIENG.map(([a, b]) => `<tr><td><code class="phl">${a}</code></td><td style="white-space:normal">${b}</td></tr>`).join('')}</table>
        <div class="wa">Lấy từ bảng tổng quan ngành của app (giá, vốn hóa cập nhật hằng ngày).</div></div>
    </div>
    <div class="grid c2">
      <div class="card"><h3>Script hiện có</h3><table><tr><th>Tên</th><th>File</th><th class=r>Dòng</th><th class=r>Sửa lần cuối</th></tr>
        ${(S.script || []).map(x => `<tr><td>${x.ten}</td><td><code class="phl">${x.file}</code></td><td class=r>${x.dong}</td><td class=r>${x.sua}</td></tr>`).join('') || '<tr><td colspan=4 class=mut>chưa có</td></tr>'}</table>
        <div class="wa">Nằm trong thư mục <b>code\\ngan_hang</b> của vnbank-local.</div></div>
      <div class="card"><h3>Mẫu báo cáo hiện có</h3><table><tr><th>Tên</th><th>File</th><th class=r>Dòng</th><th class=r>Sửa lần cuối</th></tr>
        ${(S.mau || []).map(x => `<tr><td>${x.ten}</td><td><code class="phl">${x.file}</code></td><td class=r>${x.dong}</td><td class=r>${x.sua}</td></tr>`).join('') || '<tr><td colspan=4 class=mut>chưa có</td></tr>'}</table>
        <div class="wa">Nằm trong <b>code\\bao_cao</b>; báo cáo xuất ra lưu ở thư mục <b>bao_cao</b>.</div></div>
    </div>`;
}

/* ---------- Nhập BCTC từ file PDF ---------- */
async function nhNhapPDF() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang đọc thư mục nhap_bctc…</div>';
  const L = await api('/api/ngan_hang/pdf/ds');
  let tep = nho('nh_pdf_tep'); if (!(L.ds || []).some(x => x.ten === tep)) tep = (L.ds[0] || {}).ten || '';
  let nh = nho('nh_pdf_nh') || '', ky = '', bc = nho('nh_pdf_bc') || 'HN', cot = 0;
  let D = null, gan = {};          // gan[bangIdx+'-'+dongIdx] = mã

  const dau = () => `<div class="nhd"><div class="nhbc">Ngân hàng › Flow phân tích ngân hàng › <b>Nhập BCTC (PDF)</b></div>
    <div class="nhh"><div><h1>Nhập BCTC từ file PDF</h1>
    <p class="sub">Thả file thuyết minh BCTC (PDF) vào thư mục <code>nhap_bctc</code>, app tách bảng và gợi ý mã chỉ tiêu; anh soát lại một lần rồi lưu.
    Quy tắc gán được nhớ theo từng ngân hàng nên quý sau cùng mẫu PDF là tự gán.</p></div></div>`;

  if (!L.ds || !L.ds.length) {
    H.innerHTML = dau() + `<div class="card nhc"><h3>Chưa có file PDF nào</h3>
      <div class="mut sub2">Chép file BCTC (.pdf) vào thư mục dưới đây rồi mở lại trang này.</div>
      <div class="code" style="height:auto;padding:10px 12px">${L.muc || 'nhap_bctc'}</div>
      <div class="wa">PDF dạng văn bản (bản công bố của ngân hàng) đọc được ngay. PDF scan thành ảnh thì phải OCR trước, app chưa làm việc đó.</div></div></div>`;
    return;
  }

  const ve = () => {
    H.innerHTML = dau() + `
      <div class="pnl"><div class="rw fl">
        <span class="fg"><span class="lb">FILE PDF »</span>
        <select class="pill" id="pdftep">${L.ds.map(x => `<option ${x.ten === tep ? 'selected' : ''}>${x.ten}</option>`).join('')}</select></span>
        <span class="fg"><span class="lb">NGÂN HÀNG »</span>
        <select class="pill" id="pdfnh"><option value="">— chọn —</option>${(D && D.banks || []).map(b => `<option ${b === nh ? 'selected' : ''}>${b}</option>`).join('')}</select></span>
        <span class="fg"><span class="lb">LOẠI BC »</span>
        <select class="pill" id="pdfbc">${Object.entries(BCT).map(([k, t]) => `<option value="${k}" ${k === bc ? 'selected' : ''}>${t} (${k})</option>`).join('')}</select></span>
        <span class="fg"><span class="lb">KỲ »</span><input class="pill" id="pdfky" style="width:110px" value="${ky}" placeholder="9T.26"></span>
        <span class="fg"><span class="lb">CỘT SỐ »</span>
        <select class="pill" id="pdfcot">${[0, 1].map(i => `<option value="${i}" ${i === cot ? 'selected' : ''}>Cột ${i + 1}${D && D.bang[0] && D.bang[0].ngay[i] ? ' · ' + D.bang[0].ngay[i] : ''}</option>`).join('')}</select></span>
        <button class="pill" id="pdfluu" style="font-weight:600">Lưu vào app</button>
      </div>
      <div class="nt">Cột số: báo cáo thuyết minh thường có hai cột – kỳ này và đầu năm. Chọn cột ứng với kỳ anh muốn nhập.
      Dòng nào để trống mã thì không lưu.</div></div>
      <div id="pdfnd"><div class="soon">Đang tách bảng…</div></div></div>`;
    $('#pdftep').onchange = e => { tep = e.target.value; nho('nh_pdf_tep', tep); D = null; gan = {}; ve(); nap(); };
    $('#pdfnh').onchange = e => { nh = e.target.value; nho('nh_pdf_nh', nh); gan = {}; nap(); };
    $('#pdfbc').onchange = e => { bc = e.target.value; nho('nh_pdf_bc', bc); };
    $('#pdfky').oninput = e => ky = e.target.value.trim();
    $('#pdfcot').onchange = e => { cot = +e.target.value; veBang(); };
    $('#pdfluu').onclick = luu;
  };

  const nap = async () => {
    const T = $('#pdfnd'); if (T) T.innerHTML = '<div class="soon">Đang tách bảng…</div>';
    D = await api(`/api/ngan_hang/pdf/doc?f=${encodeURIComponent(tep)}&nh=${nh}`);
    if (D.loi) { if ($('#pdfnd')) $('#pdfnd').innerHTML = `<div class="soon">${D.loi}</div>`; return; }
    if (!ky && D.ky) { ky = D.ky; const e = $('#pdfky'); if (e) e.value = ky; }
    if (!nh) { const m = /^([A-Z]{3})/.exec(tep); if (m && (D.banks || []).includes(m[1])) nh = m[1]; }
    ve(); veBang();
  };

  const dsct = () => (window.KHO_CT || []);

  const veBang = () => {
    const T = $('#pdfnd'); if (!T || !D || !D.bang) return;
    let tong = 0, auto = 0;
    D.bang.forEach((b, bi) => b.dong.forEach((d, di) => { tong++; const k = bi + '-' + di;
      if (gan[k] === undefined) gan[k] = d.ma || ''; if (gan[k]) auto++; }));
    T.innerHTML = `<div class="info2">ⓘ Đọc được <b>${D.bang.length} bảng</b>, <b>${tong} dòng số</b> trong ${D.ten}.
        App tự gán được <b>${auto}</b> dòng; dòng nền vàng là chưa chắc, anh soát lại.</div>` +
      D.bang.map((b, bi) => `<div class="card nhc"><h3>${b.tieu_de || 'Bảng ' + (b.i + 1)} <span class="mut" style="font-weight:400;font-size:12px">· trang ${b.trang}${b.don_vi ? ' · đơn vị ' + b.don_vi : ''}${b.ngay.length ? ' · ' + b.ngay.join(' / ') : ''}</span></h3>
        <div class="sc"><table class="rkt" style="min-width:860px">
        <tr><th>Khoản mục trong PDF</th><th class="r">Số (cột ${cot + 1})</th><th>Mã chỉ tiêu trong app</th><th>Độ khớp</th></tr>
        ${b.dong.map((d, di) => { const k = bi + '-' + di, v = d.so[cot], ng = gan[k];
          const cls = !ng ? 'chuagan' : (d.nguon_ma === 'da_nho' ? 'danho' : '');
          return `<tr class="${cls}"><td>${d.nhan}</td>
            <td class="r">${v == null ? '–' : so(v / 1000, 0)}</td>
            <td><select class="pill pdfm" data-k="${k}" style="min-width:240px">
              <option value="">— bỏ qua —</option>
              ${(d.y || []).map(y => `<option value="${y.ma}" ${y.ma === ng ? 'selected' : ''}>${y.ma} · ${y.ten}</option>`).join('')}
              ${ng && !(d.y || []).some(y => y.ma === ng) ? `<option value="${ng}" selected>${ng}</option>` : ''}
            </select></td>
            <td class="mut" style="font-size:11px">${d.nguon_ma === 'da_nho' ? 'đã nhớ từ lần trước'
              : (d.y && d.y[0] ? Math.round(d.y[0].diem * 100) + '%' : '–')}</td></tr>`; }).join('')}
        </table></div></div>`).join('') +
      `<p class="src">Số hiển thị quy ra tỷ đồng để dễ soát; khi lưu app giữ nguyên đơn vị gốc của workbook (triệu đồng).</p>`;
    T.querySelectorAll('.pdfm').forEach(e => e.onchange = () => { gan[e.dataset.k] = e.value; });
  };

  const luu = async () => {
    if (!nh) return toast('Chọn ngân hàng trước');
    if (!ky) return toast('Nhập kỳ, ví dụ 9T.26');
    const dong = [];
    D.bang.forEach((b, bi) => b.dong.forEach((d, di) => { const ma = gan[bi + '-' + di];
      if (ma && d.so[cot] != null) dong.push({ma, nhan: d.nhan, gt: d.so[cot] * (b.he_so || 1), trang: b.trang}); }));
    if (!dong.length) return toast('Chưa có dòng nào được gán mã');
    const r = await post('/api/ngan_hang/pdf/luu', {nh, ky, bc, tep, dong});
    if (r.loi) return toast(r.loi);
    toast(`Đã lưu ${r.so_dong} khoản mục của ${nh} kỳ ${ky} · nhớ ${r.nho} quy tắc gán`);
  };

  ve(); nap();
}


/* ---------- Báo cáo thuyết minh: chỉ đọc từ thư mục BCTC (PDF) ---------- */
async function nhTMPdf() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang quét thư mục BCTC…</div>';
  const L = await api('/api/ngan_hang/tm/ds');
  const ds = L.ds || [];
  const co = ds.filter(x => x.ky !== '?');
  let nh = nho('nh_tm_nh'), bc = nho('nh_tm_bc2') || 'HN', ky = nho('nh_tm_ky2'), ban = nho('nh_tm_ban') || 'tu_lap';
  const TEN_BAN = {tu_lap: 'Tự lập', soat_xet: 'Soát xét / kiểm toán'};
  const kys = [...new Set(co.map(x => x.ky))].sort().reverse();
  if (!kys.includes(ky)) ky = kys[0];
  const trong = (k, b) => co.filter(x => x.ky === k && x.bc === b);
  let nhs = [...new Set(trong(ky, bc).map(x => x.nh))].sort();
  if (!nhs.includes(nh)) nh = nhs[0];
  let D = null, muc = nho('nh_tm_no') || '', tim = '';

  const ve = () => {
    nhs = [...new Set(trong(ky, bc).map(x => x.nh))].sort();
    const ht = trong(ky, bc);
    const bans = [...new Set(ht.filter(x => x.nh === nh).map(x => x.ban || 'tu_lap'))].sort();
    if (!bans.includes(ban)) ban = bans[0] || 'tu_lap';
    const ns = (D && D.notes) || [];
    const loc = ns.filter(n => !tim || (n.t + ' ' + n.no).toLowerCase().includes(tim.toLowerCase()));
    const n0 = loc.find(n => n.no === muc) || loc[0];
    const chua = ht.filter(x => x.loi || x.so_muc === 0);
    H.innerHTML = `<div class="nhd"><div class="nhbc">Ngân hàng › Flow phân tích ngân hàng › <b>Báo cáo thuyết minh</b></div>
      <div class="nhh"><div><h1>Báo cáo thuyết minh</h1>
      <p class="sub">Đọc thẳng từ file BCTC (PDF) trong thư mục <code>${L.goc || ''}</code> – không lấy từ nguồn nào khác.</p></div></div>
      <div class="pnl"><div class="rw fl">
        <span class="fg"><span class="lb">KỲ »</span>
        <select class="pill" id="tmky2">${kys.map(k => `<option ${k === ky ? 'selected' : ''}>${k}</option>`).join('')}</select></span>
        <span class="fg"><span class="lb">LOẠI BC »</span>
        <select class="pill" id="tmlo">${[['HN', 'Hợp nhất'], ['RL', 'Riêng lẻ']].map(([k, t]) =>
          `<option value="${k}" ${k === bc ? 'selected' : ''}>${t} (${k})</option>`).join('')}</select></span>
        <span class="fg"><span class="lb">NGÂN HÀNG »</span>
        <select class="pill" id="tmnh">${nhs.map(x => `<option ${x === nh ? 'selected' : ''}>${x}</option>`).join('')}</select></span>
        ${bans.length > 1 ? `<span class="fg"><span class="lb">BẢN »</span>
        <select class="pill" id="tmban">${bans.map(x => `<option value="${x}" ${x === ban ? 'selected' : ''}>${TEN_BAN[x] || x}</option>`).join('')}</select></span>` : ''}
        <span class="fg"><span class="lb">TÌM »</span><input class="pill" id="tmtim2" style="width:190px" value="${tim}" placeholder="tên khoản mục"></span>
        <button class="pill" id="tmlai">Đọc lại từ PDF</button>
        <button class="pill" id="tmkho">Thư mục ▾</button>
      </div>
      <div class="nt">${D ? `${ns.length} mục thuyết minh · file <b>${D.tep || ''}</b>${D.doc_luc ? ' · đọc lúc ' + D.doc_luc : ''}` : 'Đang tải…'}
        ${chua.length ? ` · ${chua.length} file kỳ này là bản scan thành ảnh nên chưa đọc được (${chua.map(x => x.nh).join(', ')}).` : ''}</div>
      <div id="tmds" style="display:none"></div></div>
      ${D && D.loi ? `<div class="card nhc"><h3>Chưa đọc được file này</h3><div class="mut sub2">${D.loi}</div>
        <div class="wa">BCTC bản scan phải OCR mới có lớp chữ. Anh tải bản "tra cứu" (bản chữ) của ngân hàng đó về cùng thư mục là app đọc được ngay.</div></div>` : ''}
      <div class="tmwrap"><div class="tmnav">${loc.map(n => `<button class="${n0 && n.no === n0.no ? 'on' : ''}" data-no="${n.no}">
        <b>${n.no}</b> ${n.t}</button>`).join('') || '<div class="mut" style="padding:10px">Chưa có mục nào</div>'}</div>
        <div class="tmct" id="tmct"></div></div></div>`;
    $('#tmky2').onchange = e => { ky = e.target.value; nho('nh_tm_ky2', ky); muc = ''; nap(); };
    $('#tmlo').onchange = e => { bc = e.target.value; nho('nh_tm_bc2', bc); muc = ''; nap(); };
    $('#tmnh').onchange = e => { nh = e.target.value; nho('nh_tm_nh', nh); muc = ''; nap(); };
    const eb = $('#tmban'); if (eb) eb.onchange = e => { ban = e.target.value; nho('nh_tm_ban', ban); muc = ''; nap(); };
    $('#tmtim2').oninput = e => { tim = e.target.value; ve();
      const i2 = $('#tmtim2'); if (i2) { i2.focus(); i2.setSelectionRange(i2.value.length, i2.value.length); } };
    $('#tmlai').onclick = () => nap(true);
    $('#tmkho').onclick = () => { const b2 = $('#tmds');
      b2.style.display = b2.style.display === 'none' ? 'block' : 'none';
      b2.innerHTML = `<div class="sc" style="margin-top:8px"><table class="rkt" style="min-width:700px">
        <tr><th>Ngân hàng</th><th>Loại BC</th><th>Kỳ</th><th>File PDF</th><th>Bản</th><th class="r">MB</th><th class="r">Số mục</th><th>Trạng thái</th></tr>
        ${ds.map(x => `<tr><td><b>${x.nh}</b></td><td>${x.bc === 'HN' ? 'Hợp nhất' : 'Riêng lẻ'}</td><td>${x.ky}</td>
          <td class="mut" style="font-size:11.5px">${x.tep}</td><td>${x.ban === 'soat_xet' ? 'Soát xét' : 'Tự lập'}</td><td class="r">${so(x.kb / 1024, 1)}</td>
          <td class="r">${x.so_muc == null ? '–' : x.so_muc}</td>
          <td class="${x.loi || x.so_muc === 0 ? 'dn' : (x.da_doc ? 'up' : 'mut')}">${x.loi ? 'bản scan – cần OCR' : (x.da_doc ? (x.ocr ? 'đã đọc (OCR)' : 'đã đọc') : 'chưa đọc')}</td></tr>`).join('')}
        </table></div>`; };
    H.querySelectorAll('[data-no]').forEach(b => b.onclick = () => { muc = b.dataset.no; nho('nh_tm_no', muc); ve(); });
    if (n0) veMuc(n0);
  };

  const veMuc = (n) => {
    const T = $('#tmct'); if (!T) return;
    T.innerHTML = `<div class="card nhc"><h3>${n.no}. ${n.t}</h3>
      <div class="mut sub2">${nh} · ${bc === 'HN' ? 'Hợp nhất' : 'Riêng lẻ'} · kỳ ${ky} · bản ${TEN_BAN[ban] || ban} · trang ${n.pg} của file PDF · đơn vị triệu đồng</div></div>` +
      n.tables.map(t => {
        const nc = t.cols.length, pt = t.cols.map(c => c === '%');
        const cot = nc >= 2 && !pt[0] && !pt[1];
        const ng = new Set((t.nghi || []).map(q => q[0] + '-' + q[1]));
        const huy = t.khop === 'khop' ? '<span class="tmk ok" title="Cộng các dòng con bằng đúng dòng tổng">✓ khớp cộng dọc</span>'
          : t.khop === 'lech' ? '<span class="tmk le" title="Cộng các dòng con không bằng dòng tổng – có thể do OCR đọc sai một số, hoặc bảng có dòng trừ/dòng con lồng nhau">⚠ lệch cộng dọc – soát lại</span>' : '';
        return `<div class="card nhc">${t.h || huy ? `<h3 style="font-size:14px">${t.h || ''} ${huy}</h3>` : ''}
        <div class="sc"><table class="rkt" style="min-width:${360 + nc * 120}px">
        <tr><th>Khoản mục</th>${t.cols.map(c => `<th class="r">${c}</th>`).join('')}${cot ? '<th class="r">Thay đổi</th>' : ''}</tr>
        ${t.rows.map((r, ri) => { const v = r.slice(2);
          const td = !cot || v[0] == null || v[1] == null || !v[1] ? '' :
            `<td class="r ${v[0] >= v[1] ? 'up' : 'dn'}">${(v[0] / v[1] - 1 >= 0 ? '+' : '') + so((v[0] / v[1] - 1) * 100, 1)}%</td>`;
          return `<tr class="${r[0] < 0 ? 'g2' : ''}"><td style="padding-left:${6 + Math.max(r[0], 0) * 18}px;${r[0] < 0 ? 'font-weight:700' : ''}">${r[1]}</td>
            ${v.map((x, j) => `<td class="r ${ng.has(ri + '-' + j) ? 'ocrn' : ''}" ${ng.has(ri + '-' + j) ? 'title="OCR đọc số này chưa chắc chắn – đối chiếu lại với file PDF"' : ''}>${x == null ? '' : (pt[j] ? so(x, 2) + '%' : so(x / 1000, 0))}</td>`).join('')}
            ${cot ? (td || '<td class="r"></td>') : ''}</tr>`; }).join('')}
        </table></div></div>`; }).join('') +
      `<p class="src">Số quy ra tỷ đồng. Nguồn: file ${D.tep || ''} trong thư mục BCTC của anh${D.ocr ? ' – bản scan, đọc bằng OCR: ô nền vàng là số OCR chưa chắc, bảng có dấu ⚠ là cộng dọc chưa khớp' : (D.nguon === 'app_doc_pdf' ? ' – app tự đọc' : '')}.</p>`;
  };

  const nap = async (lai) => {
    const T = $('#tmct'); if (T) T.innerHTML = '<div class="soon">Đang đọc file PDF…</div>';
    D = await api(`/api/ngan_hang/tm/doc?nh=${nh}&bc=${bc}&ky=${encodeURIComponent(ky)}&ban=${ban}${lai ? '&lai=1' : ''}`);
    ve();
  };
  if (!nhs.length) { H.innerHTML = `<div class="soon">Chưa thấy file BCTC nào trong ${L.goc || 'thư mục BCTC'}</div>`; return; }
  nap();
}
