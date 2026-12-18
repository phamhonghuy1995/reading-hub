/* ---------- Báo cáo: Mẫu 1–4 (hằng ngày/tuần), Mẫu 5 (phân tích ngân hàng theo flow 12 bước) ----------
   App tự điền số liệu; các ô [✎ …] là phần anh tự viết. Lưu trong vnbank.db, xuất Word/.md vào bao_cao\hang_ngay.
   Mẫu 5 lưu theo kỳ BCTC + mã (khóa 9T.26_RL_MBB hoặc 9T.26_RL_VCB-CTG-BID), không theo ngày giao dịch. */
const BCN_MAU = [['6', 'Mẫu 6 · Bản tin ngày'], ['7', 'Mẫu 7 · Bản tin tuần'], ['3', 'Mẫu 3 · Ngày đầy đủ'], ['4', 'Mẫu 4 · Tuần'], ['1', 'Mẫu 1 · Nhanh cuối ngày'], ['2', 'Mẫu 2 · Tiêu chí ngân hàng'], ['5', 'Mẫu 5 · Phân tích ngân hàng (flow 12 bước)'], ['8', 'Mẫu 8 · Phân tích chứng quyền'], ['9', 'Mẫu 9 · Phái sinh VN30F'], ['10', 'Mẫu 10 · Kịch bản xu hướng VN30F']];
let BCN_LOC = null;              // tab "Nghiên cứu CW & Phái sinh" chỉ hiện Mẫu 8, 9
const BCN8_DS = 'TCB,MBB,VPB';
const bcnDsMau = m => m === '8' ? (nho('bcn8_ds') || BCN8_DS) : m === '10' ? (nho('bcn10_ds') || '1600, 31/03/2027, 18/09/2026') : (nho('bcn_ds') || BCN_DS);
const bcnDmNhan = m => m === '10' ? ['Mục tiêu, hết hạn, đỉnh bắt đầu', 'Mức mục tiêu thấp nhất, ngày kết thúc kịch bản, ngày đỉnh bắt đầu xu hướng – vd: 1600, 31/03/2027, 18/09/2026'] : m === '8' ? ['Mã cơ sở', 'Mã cổ phiếu cơ sở của CW, cách nhau bằng dấu phẩy'] : ['Danh mục', 'Mã ngân hàng cho Mẫu 2, cách nhau bằng dấu phẩy'];
const BCN5_DS = 'VCB,CTG,BID,MBB,TCB';
const bcn5Ten = k => { const [ky, bc, ma] = (k || '').split('_'); return `${ky} · ${bc === 'HN' ? 'hợp nhất' : 'riêng lẻ'} · ${(ma || '').replace(/-/g, ', ')}`; };
const BCN_DS = 'VCB,BID,CTG,TCB,MBB,VPB,ACB,HDB';

function bcnEsc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function bcnDong(t) {
  return bcnEsc(t).replace(/\[✎ ([^\]]*)\]/g, '<mark class="bcn-o">$1</mark>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}
function bcnHtmlCore(md, bd, tm) {
  bd = bd || {};
  const out = []; let bang = [];
  const xaBang = () => {
    if (!bang.length) return;
    const [dau, canh, ...than] = bang;
    const phai = (canh || []).map(c => c.trim().endsWith(':'));
    out.push('<table class="bcn-tb"><tr>' + dau.map((c, i) => `<th${phai[i] ? ' class=r' : ''}>${bcnDong(c.trim())}</th>`).join('') + '</tr>' +
      than.map(r => '<tr>' + r.map((c, i) => `<td class="${phai[i] ? 'r ' : ''}${bcnDau(c)}">${bcnDong(c.trim())}</td>`).join('') + '</tr>').join('') + '</table>');
    bang = [];
  };
  for (const d of md.split('\n')) {
    const t = d.trim();
    if (t.startsWith('|')) { bang.push(t.replace(/^\||\|$/g, '').split('|')); continue; }
    xaBang();
    if (!t) continue;
    const mb = t.match(BD_DONG);
    if (mb) { out.push(bd[mb[1]] ? `<div class="bcn-bd">${bdSvg(bd[mb[1]], tm).svg}</div>` : `<p class="mut bcn-bd0">📊 ${bcnEsc(t.replace(BD_DONG, '').trim())} – chưa có số liệu (bấm ⟳ Lấy lại số liệu)</p>`); continue; }
    if (t.startsWith('### ')) out.push(`<h3 class="bcn-h3">${bcnDong(t.slice(4))}</h3>`);
    else if (t.startsWith('## ')) out.push(`<h2>${bcnDong(t.slice(3))}</h2>`);
    else if (t.startsWith('# ')) out.push(`<h1>${bcnDong(t.slice(2))}</h1>`);
    else if (t.startsWith('> ')) out.push(`<p class="bcn-cb">${bcnDong(t.slice(2))}</p>`);
    else if (t.startsWith('- ')) out.push(`<p class="bcn-li" style="margin-left:${12 + (d.length - d.trimStart().length) * 8}px">• ${bcnDong(t.slice(2))}</p>`);
    else out.push(`<p>${bcnDong(t)}</p>`);
  }
  xaBang(); return out.join('');
}

/* Dấu của một ô số: '+1,2%' → tăng, '-3 bp' → giảm (tô xanh / đỏ) */
function bcnDau(c) { const t = (c || '').trim().replace(/\*/g, ''); return /^\+\d/.test(t) && !/^\+0(,0+)?( |%|$)/.test(t) ? 'tang' : /^[-−]\d/.test(t) ? 'giam' : ''; }

/* Khối bố cục của bản tin (Mẫu 6, 7): :::dau, :::kpi, :::hop, :::cot/:::giua, :::chu_thich – xem vnbank/ban_tin.py */
function bcnHtml(md, bd, tm) {
  const L = md.split('\n');
  if (!L.some(d => d.trim().startsWith(':::'))) return bcnHtmlCore(md, bd, tm);
  const out = []; let buf = [], i = 0, banTin = false;
  const xa = () => { if (buf.length) out.push(bcnHtmlCore(buf.join('\n'), bd, tm)); buf = []; };
  const lay = dung => { const r = []; while (i < L.length && !dung.includes(L[i].trim())) r.push(L[i++]); return r; };
  while (i < L.length) {
    const t = L[i].trim();
    if (!t.startsWith(':::')) { buf.push(L[i++]); continue; }
    xa(); i++;
    const [lenh, ...du] = t.slice(3).split(' '), arg = du.join(' ').trim();
    if (lenh === 'dau') {
      banTin = true; const [a, b, c] = arg.split('|').map(x => x.trim());
      out.push(`<div class="bti-dau"><div><div class="bti-dau-t">${bcnDong(a || '')}</div><div class="bti-dau-p">${bcnDong(b || '')}</div></div><div class="bti-dau-r">${bcnDong(c || '')}</div></div>`);
    } else if (lenh === 'kpi') {
      const r = lay([':::']); i++;
      out.push('<div class="bti-kpi">' + r.filter(x => x.trim()).map(x => { const [n, v, d, g] = x.split('|').map(y => (y || '').trim());
        return `<div class="bti-o"><div class="bti-o-n">${bcnDong(n)}</div><div class="bti-o-v">${bcnDong(v)}</div><div class="bti-o-d ${bcnDau(d) || bcnDau(v)}">${bcnDong(d || '')}</div><div class="bti-o-g">${bcnDong(g || '')}</div></div>`; }).join('') + '</div>');
    } else if (lenh === 'hop') {
      const r = lay([':::']); i++;
      out.push(`<div class="bti-hop">${arg ? `<div class="bti-hop-t">${bcnDong(arg)}</div>` : ''}${bcnHtmlCore(r.join('\n'), bd, tm)}</div>`);
    } else if (lenh === 'cot') {
      const a = lay([':::giua', ':::']); let b = [];
      if (i < L.length && L[i].trim() === ':::giua') { i++; b = lay([':::']); }
      i++;
      const tc = Object.assign({}, tm || {}, {w: 480});         // biểu đồ trong cột: khung hẹp để chữ không bị thu nhỏ
      out.push(`<div class="bti-cot"><div>${bcnHtmlCore(a.join('\n'), bd, tc)}</div><div>${bcnHtmlCore(b.join('\n'), bd, tc)}</div></div>`);
    } else if (lenh === 'chu_thich') out.push(`<p class="bti-ct">${bcnDong(arg)}</p>`);
  }
  xa();
  return banTin ? `<div class="btin">${out.join('')}</div>` : out.join('');
}

/* Xuất PDF: mở trang in khổ A4 (nền trắng, biểu đồ màu in) → hộp thoại In → "Lưu thành PDF" */
const BD_IN = {chu: '#1f2937', phu: '#6b7280', luoi: '#e5e7eb', nen: 'none', mo: .75};
function bcnIn(md, bd, ten) {
  const css = [...document.styleSheets].map(ss => { try { return [...ss.cssRules].map(r => r.cssText).join('\n'); } catch (e) { return ''; } }).join('\n');
  const w = window.open('', '_blank');
  if (!w) { toast('Trình duyệt chặn cửa sổ in – cho phép pop-up rồi bấm lại'); return; }
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${bcnEsc(ten)}</title><style>${css}
    html,body{background:#fff!important;color:#1f2937!important;height:auto!important;overflow:visible!important}
    body{margin:0;font-family:"Segoe UI",Arial,sans-serif}.bcn-xem{max-height:none!important;overflow:visible!important;font-size:12.5px;padding:0}
    @page{size:A4;margin:11mm 10mm}
    .bti-cot,.bti-hop,.bti-kpi,.bcn-bd,table,.bti-dau{break-inside:avoid}h2{break-after:avoid}
  </style></head><body><div class="bcn-xem in">${bcnHtml(md, bd, BD_IN)}</div>
  <script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>`);
  w.document.close();
}

async function baoCaoNgay() {
  const DSM = BCN_LOC ? BCN_MAU.filter(x => BCN_LOC.includes(x[0])) : BCN_MAU.filter(x => x[0] !== '9' && x[0] !== '10'), KM = BCN_LOC ? 'bcn_mau_cw' : 'bcn_mau';
  let mau = nho(KM) || DSM[0][0], ngay = '', daLuu = false, doi = false, bd = {};
  if (!DSM.some(x => x[0] === mau)) mau = DSM[0][0];
  let bc5 = nho('bcn5_bc') || 'RL', nhieu5 = nho('bcn5_nhieu') === '1', meta5 = null, ky5 = '', ma5 = nho('bcn5_ma') || 'MBB';
  M.innerHTML = `<div class="bcn">
   <aside class="card bcn-ds"><h3>Đã lưu</h3><div id="bcnDs" class="mut">…</div></aside>
   <section class="bcn-chinh">
    <div class="card bcn-bar">
     <span id="bcnMau">${DSM.map(([k, t]) => `<button class="pill ${k === mau ? 'on' : ''}" data-mau="${k}">${t}</button>`).join(' ')}</span>
     <label class="mut" id="bcnNgayW">Ngày <input type="date" id="bcnNgay" class="pill"></label>
     <label class="mut" id="bcnDmW">Danh mục <input id="bcnDm" class="pill" style="width:190px" title="Mã ngân hàng cho Mẫu 2, cách nhau bằng dấu phẩy" value="${bcnDsMau(mau)}"></label>
     <span id="bcn5" class="bcn5" style="display:none">
      <span class="bcn5-nhom"><button class="pill" data-nh5="0" title="Phân tích 1 ngân hàng, so với kỳ trước, cùng kỳ, đầu năm và xếp hạng trong nhóm">1 mã</button><button class="pill" data-nh5="1" title="So sánh ngang nhiều ngân hàng">Nhiều mã</button></span>
      <select class="pill" id="bcn5Ma" title="Ngân hàng"></select>
      <input id="bcn5Ds" class="pill" style="width:190px" title="Danh mục so sánh, cách nhau bằng dấu phẩy" value="${nho('bcn5_ds') || BCN5_DS}">
      <label class="mut">Kỳ <select class="pill" id="bcn5Ky"></select></label>
      <span class="bcn5-nhom"><button class="pill" data-bc5="RL" title="Báo cáo riêng lẻ">Riêng lẻ</button><button class="pill" data-bc5="HN" title="Báo cáo hợp nhất">Hợp nhất</button></span>
     </span>
     <span style="flex:1"></span>
     <button class="pill" id="bcnMoi" title="Điền lại số liệu mới nhất từ app (phần anh đã viết sẽ bị thay)">⟳ Lấy lại số liệu</button>
     <button class="pill" id="bcnO" title="Chọn ô [✎ …] tiếp theo để gõ đè (F2)">✎ Ô trống tiếp ▸</button>
     <button class="pill on" id="bcnLuu" title="Ctrl+S">💾 Lưu</button>
     <button class="pill" id="bcnPdf" title="Mở trang in A4 – chọn &quot;Lưu thành PDF&quot; (Save as PDF)">Xuất PDF</button>
     <button class="pill" id="bcnDoc">Xuất Word</button>
     <button class="pill" id="bcnMd">Xuất .md</button>
     <button class="pill" id="bcnTm" title="Mở thư mục bao_cao\\hang_ngay">📁</button>
     <button class="pill" id="bcnXoa" title="Xóa bản đã lưu của ngày này">🗑</button>
    </div>
    <div class="mut bcn-tt" id="bcnTt">…</div>
    <div class="bcn-2">
     <div class="card"><h3>Soạn <span class="mut" style="font-weight:400;font-size:12px">· gõ đè lên các ô vàng [✎ …]</span></h3><textarea id="bcnSoan" spellcheck="false"></textarea></div>
     <div class="card"><h3>Xem trước</h3><div id="bcnXem" class="bcn-xem"></div></div>
    </div>
   </section></div>`;
  const soan = $('#bcnSoan'), xem = $('#bcnXem');
  const conTrong = () => (soan.value.match(/\[✎/g) || []).length;
  const trangThai = (them = '') => {
    const n = conTrong();
    $('#bcnTt').innerHTML = `<b>${BCN_MAU.find(x => x[0] === mau)[1]}</b> · ${mau === '5' ? bcn5Ten(ngay) : 'phiên ' + (ngay ? ngay.split('-').reverse().join('/') : '–')} · ` +
      (doi ? '<span class=dn>● chưa lưu thay đổi</span>' : daLuu ? '<span class=up>✓ đã lưu</span>' : '<span class=mut>bản nháp app tự điền, chưa lưu</span>') +
      ` · ${n ? `còn <b>${n}</b> ô cần viết` : '<span class=up>đã viết hết các ô</span>'}${them}`;
  };
  const veXem = () => { xem.innerHTML = bcnHtml(soan.value, bd); trangThai(); };
  const veDs = async () => {
    const ds = (await api('/api/bao_cao_ngay/ds')).filter(x => DSM.some(m => m[0] === x.mau));
    const dong = x => `<div class="bcn-muc ${x.ngay === ngay && x.mau === mau ? 'on' : ''}" data-ngay="${x.ngay}" data-m="${x.mau}">
        <b>${x.mau === '5' ? bcn5Ten(x.ngay) : x.ngay.split('-').reverse().join('/')}</b>${x.mau === '5' ? '' : ' · Mẫu ' + x.mau}<br><small class=mut>sửa ${x.sua_luc}${x.con_trong ? ` · còn ${x.con_trong} ô` : ' · xong'}</small></div>`;
    const p5 = ds.filter(x => x.mau === '5'), ngayDs = ds.filter(x => x.mau !== '5');
    $('#bcnDs').innerHTML = ds.length
      ? (p5.length ? '<div class="bcn-nhom">Phân tích ngân hàng (Mẫu 5)</div>' + p5.map(dong).join('') : '') +
        (ngayDs.length ? '<div class="bcn-nhom">Báo cáo ngày / tuần</div>' + ngayDs.map(dong).join('') : '')
      : '<span class=mut style="font-size:13px">Chưa có báo cáo nào. Viết xong bấm Lưu.</span>';
  };
  const mo = async (moi = false) => {
    if (doi && !confirm('Báo cáo đang có thay đổi chưa lưu. Bỏ thay đổi?')) return;
    $('#bcnDmW').style.display = (mau === '1' || mau === '5' || mau === '9') ? 'none' : '';
    { const [t, y] = bcnDmNhan(mau); $('#bcnDmW').firstChild.textContent = t + ' '; $('#bcnDm').title = y; }
    $('#bcnNgayW').style.display = mau === '5' ? 'none' : '';
    $('#bcn5').style.display = mau === '5' ? '' : 'none';
    $('#bcnTt').textContent = 'Đang lấy số liệu…';
    const dm = $('#bcnDm').value.trim(); if (mau !== '9') nho(mau === '8' ? 'bcn8_ds' : mau === '10' ? 'bcn10_ds' : 'bcn_ds', dm); nho(KM, mau);
    let url;
    if (mau === '5') {
      if (!meta5 || meta5.bc !== bc5) await nap5();
      const ds5 = $('#bcn5Ds').value.trim(); nho('bcn5_ds', ds5); nho('bcn5_bc', bc5); nho('bcn5_nhieu', nhieu5 ? '1' : '0'); nho('bcn5_ma', ma5);
      url = `/api/bao_cao_ngay/tao?mau=5&bc=${bc5}&ky=${encodeURIComponent(ky5)}&` +
        (nhieu5 ? `nhieu=1&ds=${encodeURIComponent(ds5)}` : `ma=${ma5}`) + (moi ? '&moi=1' : '');
    } else url = `/api/bao_cao_ngay/tao?mau=${mau}&ngay=${$('#bcnNgay').value || ''}&ds=${encodeURIComponent(dm)}${moi ? '&moi=1' : ''}`;
    const r = await api(url);
    if (r.loi) { $('#bcnTt').innerHTML = `<span class=dn>Lỗi: ${bcnEsc(r.loi)}</span>`; return; }
    ngay = r.ngay; if (mau !== '5') $('#bcnNgay').value = r.ngay; soan.value = r.noi_dung; bd = r.bieu_do || {}; daLuu = r.da_luu; doi = false;
    veXem(); if (r.da_luu) trangThai(` · sửa lần cuối ${r.sua_luc}`); veDs();
  };
  const luu = async () => {
    const r = await api('/api/bao_cao_ngay/luu', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ngay, mau, noi_dung: soan.value})});
    if (r.ok) { daLuu = true; doi = false; trangThai(); veDs(); toast('Đã lưu báo cáo ' + ngay.split('-').reverse().join('/')); } else toast(r.loi || 'Lỗi lưu');
  };
  const xuat = async dd => {
    let anh = {};
    try { anh = await bdAnh(soan.value, bd); } catch (e) { toast('Không vẽ được biểu đồ để xuất – xuất phần chữ'); }
    const r = await api('/api/bao_cao_ngay/xuat', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ngay, mau, noi_dung: soan.value, dinh_dang: dd, anh})});
    if (!r.ok) { toast(r.loi || 'Lỗi xuất'); return; }
    toast('Đã xuất ' + r.ten); trangThai(` · đã xuất <a href="/api/bao_cao_ngay/tai?f=${encodeURIComponent(r.ten)}">${r.ten}</a>`);
  };
  const oTiep = () => {
    const v = soan.value, tu = soan.selectionEnd;
    let i = v.indexOf('[✎', tu); if (i < 0) i = v.indexOf('[✎');
    if (i < 0) { toast('Đã viết hết các ô trống'); return; }
    const j = v.indexOf(']', i); soan.focus(); soan.setSelectionRange(i, j < 0 ? i + 2 : j + 1);
    const dongSo = v.slice(0, i).split('\n').length; soan.scrollTop = Math.max(0, (dongSo - 5) * 20);
  };

  // ----- Mẫu 5: chế độ, mã, kỳ, riêng lẻ / hợp nhất
  const ve5 = () => {
    document.querySelectorAll('[data-nh5]').forEach(b => b.classList.toggle('on', (b.dataset.nh5 === '1') === nhieu5));
    document.querySelectorAll('[data-bc5]').forEach(b => b.classList.toggle('on', b.dataset.bc5 === bc5));
    $('#bcn5Ma').style.display = nhieu5 ? 'none' : ''; $('#bcn5Ds').style.display = nhieu5 ? '' : 'none';
  };
  const nap5 = async () => {
    const m = await api('/api/bao_cao_ngay/flow_meta?bc=' + bc5); meta5 = {...m, bc: bc5};
    if (!m.ky || !m.ky.length) { toast('Chưa có kho BC ĐTCT – chạy nhap_bctc_ngan_hang.bat'); return; }
    if (!m.ky.includes(ky5)) ky5 = m.ky_moi;
    $('#bcn5Ky').innerHTML = m.ky.map(k => `<option ${k === ky5 ? 'selected' : ''}>${k}</option>`).join('');
    $('#bcn5Ma').innerHTML = m.banks.map(b => `<option ${b === ma5 ? 'selected' : ''}>${b}</option>`).join('');
    if (!m.banks.includes(ma5)) ma5 = m.banks[0];
    ve5();
  };
  const doi5 = fn => { if (doi && !confirm('Báo cáo đang có thay đổi chưa lưu. Bỏ thay đổi?')) { ve5(); return; } doi = false; fn(); mo(); };
  $('#bcn5').onclick = e => {
    const a = e.target.closest('[data-nh5]'), b = e.target.closest('[data-bc5]');
    if (a && (a.dataset.nh5 === '1') !== nhieu5) doi5(() => { nhieu5 = a.dataset.nh5 === '1'; ve5(); });
    if (b && b.dataset.bc5 !== bc5) doi5(() => { bc5 = b.dataset.bc5; meta5 = null; ve5(); });
  };
  $('#bcn5Ma').onchange = e => doi5(() => { ma5 = e.target.value; });
  $('#bcn5Ky').onchange = e => doi5(() => { ky5 = e.target.value; });
  $('#bcn5Ds').onchange = () => doi5(() => {});
  ve5();

  soan.oninput = () => { doi = true; veXem(); };
  soan.onkeydown = e => {
    if (e.key === 'F2' || (e.key === 'Tab' && !e.shiftKey && conTrong())) { e.preventDefault(); oTiep(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); luu(); }
  };
  $('#bcnMau').onclick = e => { const b = e.target.closest('[data-mau]'); if (!b || b.dataset.mau === mau) return;
    if (doi && !confirm('Báo cáo đang có thay đổi chưa lưu. Bỏ thay đổi?')) return; doi = false;
    mau = b.dataset.mau; $('#bcnDm').value = bcnDsMau(mau); document.querySelectorAll('#bcnMau .pill').forEach(x => x.classList.toggle('on', x === b)); mo(); };
  $('#bcnNgay').onchange = () => mo();
  $('#bcnDm').onchange = () => { if (!daLuu) { doi = false; mo(true); } else toast('Bấm “Lấy lại số liệu” để áp dụng danh mục mới'); };
  $('#bcnMoi').onclick = () => { if (daLuu && !confirm('Lấy lại số liệu sẽ thay toàn bộ nội dung đang soạn (bản đã lưu chỉ đổi khi anh bấm Lưu). Tiếp tục?')) return; doi = false; mo(true); };
  $('#bcnO').onclick = oTiep;
  $('#bcnLuu').onclick = luu;
  $('#bcnPdf').onclick = () => bcnIn(soan.value, bd, (BCN_MAU.find(x => x[0] === mau) || ['', 'Báo cáo'])[1] + ' ' + ngay);
  $('#bcnDoc').onclick = () => xuat('doc');
  $('#bcnMd').onclick = () => xuat('md');
  $('#bcnTm').onclick = async () => { const r = await api('/api/bao_cao_ngay/mo_thu_muc', {method: 'POST'}); if (!r.ok) toast(r.loi || 'Không mở được thư mục'); };
  $('#bcnXoa').onclick = async () => { if (!daLuu || !confirm(`Xóa bản đã lưu Mẫu ${mau} ${mau === '5' ? bcn5Ten(ngay) : 'ngày ' + ngay}?`)) return;
    await api('/api/bao_cao_ngay/xoa', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ngay, mau})}); daLuu = false; mo(true); };
  $('#bcnDs').onclick = e => { const d = e.target.closest('[data-ngay]'); if (!d) return;
    if (doi && !confirm('Báo cáo đang có thay đổi chưa lưu. Bỏ thay đổi?')) return; doi = false;
    mau = d.dataset.m;
    if (mau === '5') {
      const [k, b, m] = d.dataset.ngay.split('_'); ky5 = k; if (b !== bc5) { bc5 = b; meta5 = null; }
      nhieu5 = (m || '').includes('-'); if (nhieu5) $('#bcn5Ds').value = m.replace(/-/g, ','); else ma5 = m;
      if (meta5) { $('#bcn5Ky').value = ky5; $('#bcn5Ma').value = ma5; } ve5();
    } else { $('#bcnNgay').value = d.dataset.ngay; $('#bcnDm').value = bcnDsMau(mau); }
    document.querySelectorAll('#bcnMau .pill').forEach(x => x.classList.toggle('on', x.dataset.mau === mau)); mo(); };
  window.onbeforeunload = () => (location.hash.startsWith('#bao-cao') && doi) ? 'Chưa lưu' : undefined;
  await mo();
}

/* ---------- Biểu đồ minh họa (Mẫu 3, 4, 5, 8, 9) ----------
   Trong bài, dòng "📊 [bd:id] Tiêu đề" được thay bằng hình; số liệu biểu đồ do server trả kèm (r.bieu_do).
   Vẽ bằng SVG tự viết: xem trước dùng màu theo giao diện, xuất Word dùng nền trắng. */
const BD_MAU = ['#2563eb', '#f59e0b', '#10b981', '#a855f7', '#ef4444', '#0891b2', '#84cc16', '#64748b'];
const BD_TANG = '#16a34a', BD_GIAM = '#dc2626';
const BD_DONG = /^📊 \[bd:([\w-]+)\]/;
const bdSo = (v, d = 1) => v == null ? '–' : Number(v).toLocaleString('vi-VN', {maximumFractionDigits: d, minimumFractionDigits: 0});
function bdBuoc(min, max, n = 5) {
  if (min === max) { min -= 1; max += 1; }
  const tho = (max - min) / n, mu = Math.pow(10, Math.floor(Math.log10(tho))), r = tho / mu;
  const b = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mu;
  const a = Math.floor(min / b) * b, z = Math.ceil(max / b) * b, ds = [];
  for (let x = a; x <= z + b / 2; x += b) ds.push(+x.toFixed(10));
  return {min: a, max: z, ds, le: b < 1 ? Math.min(3, Math.ceil(-Math.log10(b))) : 0};
}
function bdSvg(s, tm) {
  tm = Object.assign({chu: 'currentColor', phu: 'currentColor', luoi: 'rgba(128,128,128,.22)', nen: 'none', mo: .6}, tm || {});
  const W = (tm && tm.w) || 720, esc = bcnEsc, ch = s.chuoi.filter(c => c.gt && c.gt.some(v => v != null));
  const tx = (x, y, t, k = {}) => `<text x="${x}" y="${y}" fill="${k.fill || tm.chu}" font-size="${k.size || 11}" ${k.anchor ? `text-anchor="${k.anchor}"` : ''} ${k.w ? `font-weight="${k.w}"` : ''} ${k.op ? `opacity="${k.op}"` : ''}>${esc(String(t))}</text>`;
  const out = [];
  let T = 24;
  out.push(tx(0, 15, s.tieu_de, {size: 13, w: 600}));
  const chuGiai = s.loai !== 'ngang' && (ch.length > 1 || s.loai === 'duong');
  if (chuGiai) {
    let x = 0;
    ch.forEach((c, i) => {
      const m = BD_MAU[i % BD_MAU.length], dai = c.ten.length * 6.2 + 26;
      if (x + dai > W) { x = 0; T += 16; }
      if (c.kieu === 'nen') out.push(`<rect x="${x + 1}" y="${T + 2}" width="5" height="11" fill="${BD_TANG}"/><rect x="${x + 8}" y="${T + 2}" width="5" height="11" fill="${BD_GIAM}"/>`);
      else out.push(c.kieu === 'cot' || s.loai !== 'duong' ? `<rect x="${x}" y="${T + 3}" width="12" height="9" fill="${m}" opacity="${c.kieu === 'cot' && c.truc === 'phai' ? .45 : .9}"/>`
        : `<line x1="${x}" x2="${x + 14}" y1="${T + 8}" y2="${T + 8}" stroke="${m}" stroke-width="2" ${c.kieu === 'net_dut' ? 'stroke-dasharray="4 3"' : ''}/>`);
      out.push(tx(x + 18, T + 12, c.ten, {size: 11})); x += dai;
    });
    T += 24;
  } else T += 6;
  if (s.dv && s.loai !== 'ngang') out.push(tx(W, 15, 'Đơn vị: ' + s.dv, {anchor: 'end', size: 10.5, op: tm.mo}));
  let H;
  if (s.loai === 'ngang') {
    const gt = ch[0].gt, n = s.nhan.length, hang = 21, Lb = 190, R = 60;
    H = T + n * hang + 26;
    const vs = gt.filter(v => v != null), lo = Math.min(0, ...vs), hi = Math.max(0, ...vs);
    const Lx = Lb + (lo < 0 ? 56 : 0), sx = v => Lx + (v - lo) / ((hi - lo) || 1) * (W - Lx - R), x0 = sx(0), noi = new Set(s.noi_bat || []);
    out.push(`<line x1="${x0}" x2="${x0}" y1="${T - 4}" y2="${T + n * hang}" stroke="${tm.chu}" opacity=".35"/>`);
    s.nhan.forEach((t, i) => {
      const v = gt[i], y = T + i * hang, dam = noi.has(t);
      out.push(tx(Lb - 8, y + 14, t.length > 30 ? t.slice(0, 29) + '…' : t, {anchor: 'end', w: dam ? 700 : 400}));
      if (v == null) return;
      const a = sx(Math.min(0, v)), b = sx(Math.max(0, v)), mau = s.noi_bat && s.noi_bat.length && !lo ? (dam ? BD_MAU[0] : '#94a3b8') : v >= 0 ? BD_TANG : BD_GIAM;
      out.push(`<rect x="${a}" y="${y + 4}" width="${Math.max(1, b - a)}" height="${hang - 8}" rx="2" fill="${mau}" opacity="${dam || !s.noi_bat ? .9 : .75}"/>`);
      out.push(tx(v >= 0 ? b + 4 : a - 4, y + 14, bdSo(v, Math.abs(v) >= 100 ? 0 : 2) + (s.dv === '%' ? '%' : ''), {anchor: v >= 0 ? 'start' : 'end', size: 10.5, w: dam ? 700 : 400}));
    });
  } else {
    H = T + 200 + 34;
    const trai = ch.filter(c => c.truc !== 'phai'), phai = ch.filter(c => c.truc === 'phai');
    const L = 54, R = phai.length ? 58 : (s.loai === "duong" ? 46 : 14), B = H - 34, n = s.nhan.length, pw = W - L - R, band = pw / n;
    const mien = (ds, tu0) => {
      let v = [];
      if (s.loai === 'chong') s.nhan.forEach((_, i) => { let d = 0, a = 0; ds.forEach(c => { const x = c.gt[i]; if (x > 0) d += x; else if (x < 0) a += x; }); v.push(d, a); });
      else ds.forEach(c => [c.gt, c.kieu === 'nen' ? c.h : null, c.kieu === 'nen' ? c.l : null].forEach(a => a && a.forEach(x => x != null && v.push(x))));
      if (tu0 || s.moc_0) v.push(0);
      const lo = Math.min(...v), hi = Math.max(...v), pad = s.loai === 'chong' ? 0 : (hi - lo) * (tu0 ? .05 : .08);
      return bdBuoc(tu0 && lo >= 0 ? 0 : lo - pad, hi + pad, 5);
    };
    const coCot = s.loai !== 'duong' || trai.some(c => c.kieu === 'cot');
    const tl = mien(trai, coCot), tp = phai.length ? mien(phai, phai.some(c => c.kieu === 'cot')) : null;
    const sy = (v, t) => B - (v - t.min) / ((t.max - t.min) || 1) * (B - T), xc = i => L + (i + .5) * band;
    tl.ds.forEach(v => { const y = sy(v, tl); out.push(`<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="${tm.luoi}"/>`, tx(L - 6, y + 4, bdSo(v, tl.le), {anchor: 'end', size: 10.5, op: tm.mo})); });
    if (tp) tp.ds.forEach(v => out.push(tx(W - R + 6, sy(v, tp) + 4, bdSo(v, tp.le), {size: 10.5, op: tm.mo})));
    if (tl.min < 0 && tl.max > 0) out.push(`<line x1="${L}" x2="${W - R}" y1="${sy(0, tl)}" y2="${sy(0, tl)}" stroke="${tm.chu}" opacity=".45"/>`);
    const buocNhan = Math.max(1, Math.ceil(n / 8));
    s.nhan.forEach((t, i) => { if (i % buocNhan === 0 || i === n - 1 && n - 1 - i < buocNhan && (n - 1) % buocNhan > buocNhan / 2) out.push(tx(xc(i), B + 16, t, {anchor: 'middle', size: 10.5, op: tm.mo})); });
    if (s.loai === 'duong') {
      ch.forEach((c, k) => {
        const t = c.truc === 'phai' ? tp : tl, m = BD_MAU[k % BD_MAU.length];
        if (c.kieu === 'nen') {
          // nến Nhật: c.o/c.h/c.l + gt = giá đóng cửa; tăng xanh, giảm đỏ
          const w = Math.max(1, band * .62); let cuoi = -1;
          c.gt.forEach((v, i) => {
            const o = c.o[i], h = c.h[i], l = c.l[i]; if (v == null || o == null) return; cuoi = i;
            const mau = v >= o ? BD_TANG : BD_GIAM, ya = sy(Math.max(o, v), t), yb = sy(Math.min(o, v), t);
            out.push(`<line x1="${xc(i).toFixed(1)}" x2="${xc(i).toFixed(1)}" y1="${sy(h, t).toFixed(1)}" y2="${sy(l, t).toFixed(1)}" stroke="${mau}" stroke-width="1"/>`,
              `<rect x="${(xc(i) - w / 2).toFixed(1)}" y="${ya.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(.8, yb - ya).toFixed(1)}" fill="${mau}"/>`);
          });
          if (cuoi >= 0) out.push(tx(xc(cuoi) + 5, sy(c.gt[cuoi], t) + 4, bdSo(c.gt[cuoi], Math.abs(c.gt[cuoi]) >= 100 ? 0 : 2), {size: 10, fill: c.gt[cuoi] >= c.o[cuoi] ? BD_TANG : BD_GIAM, w: 600}));
        } else if (c.kieu === 'cot') {
          const y0 = sy(Math.max(t.min, Math.min(0, t.max)), t), w = Math.max(1, band * .7);
          c.gt.forEach((v, i) => { if (v == null) return; const y = sy(v, t);
            const mau = c.truc === 'phai' ? m : v >= 0 ? BD_TANG : BD_GIAM;
            out.push(`<rect x="${xc(i) - w / 2}" y="${Math.min(y, y0)}" width="${w}" height="${Math.max(.5, Math.abs(y0 - y))}" fill="${mau}" opacity="${c.truc === 'phai' ? .28 : .75}"/>`); });
        } else {
          let d = '', moi = true;
          c.gt.forEach((v, i) => { if (v == null) { moi = true; return; } d += `${moi ? 'M' : 'L'}${xc(i).toFixed(1)},${sy(v, t).toFixed(1)}`; moi = false; });
          out.push(`<path d="${d}" fill="none" stroke="${m}" stroke-width="${c.kieu === 'net_dut' ? 1.4 : 2}" ${c.kieu === 'net_dut' ? 'stroke-dasharray="5 3"' : ''} stroke-linejoin="round"/>`);
          // ít điểm và ít đường: ghi số mọi điểm; còn lại chỉ ghi số điểm cuối
          const ghi = n <= 12 && ch.filter(x => x.kieu !== 'cot').length <= 2;
          let cuoi = -1; c.gt.forEach((v, i) => { if (v != null) cuoi = i; });
          c.gt.forEach((v, i) => {
            if (v == null || !(ghi || i === cuoi)) return;
            if (n <= 12) out.push(`<circle cx="${xc(i)}" cy="${sy(v, t)}" r="3" fill="${m}"/>`);
            out.push(tx(xc(i) + (ghi ? 0 : (phai.length ? -4 : 4)), sy(v, t) + (ghi || phai.length ? -7 : 4), bdSo(v, Math.abs(v) >= 100 ? 0 : 2), {anchor: ghi ? 'middle' : phai.length ? 'end' : 'start', size: 10, fill: m, w: ghi ? 400 : 600}));
          });
        }
      });
    } else {
      const nc = ch.length, chong = s.loai === 'chong', w = chong ? band * .55 : Math.min(34, band * .78 / nc), y0 = sy(Math.max(tl.min, Math.min(0, tl.max)), tl);
      const ghiSo = chong ? n * nc <= 24 : n * nc <= 30;
      s.nhan.forEach((_, i) => {
        let d = 0, a = 0;
        ch.forEach((c, k) => {
          const v = c.gt[i]; if (v == null) return;
          const m = nc === 1 && s.moc_0 ? (v >= 0 ? BD_TANG : BD_GIAM) : BD_MAU[k % BD_MAU.length];
          let x, ya, yb;
          if (chong) { x = xc(i) - w / 2; if (v >= 0) { ya = sy(d + v, tl); yb = sy(d, tl); d += v; } else { ya = sy(a, tl); yb = sy(a + v, tl); a += v; } }
          else { x = xc(i) - nc * w / 2 + k * w; const y = sy(v, tl); ya = Math.min(y, y0); yb = Math.max(y, y0); }
          out.push(`<rect x="${x + (chong ? 0 : 1)}" y="${ya}" width="${chong ? w : w - 2}" height="${Math.max(.5, yb - ya)}" fill="${m}" opacity=".88"/>`);
          if (ghiSo && (!chong || yb - ya > 13)) out.push(tx(x + w / 2, chong ? (ya + yb) / 2 + 4 : (v >= 0 ? ya - 4 : yb + 12), bdSo(v, Math.abs(v) >= 100 ? 0 : 1),
            {anchor: 'middle', size: 10, fill: chong ? '#fff' : tm.chu}));
        });
      });
    }
  }
  if (s.nguon) out.push(tx(0, H - 4, 'Ghi chú: ' + s.nguon, {size: 10, op: tm.mo}));
  return {w: W, h: H, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Segoe UI,Arial,sans-serif" style="max-width:100%;height:auto;background:${tm.nen}">${tm.nen !== 'none' ? `<rect width="${W}" height="${H}" fill="${tm.nen}"/>` : ''}${out.join('')}</svg>`};
}
/* Hình PNG nền trắng cho file Word: {id: {png (base64), w, h}} */
async function bdAnh(md, bd) {
  const out = {}, tm = {chu: '#1f2937', phu: '#6b7280', luoi: '#e5e7eb', nen: '#ffffff', mo: .75, w: md.includes(':::dau') ? 480 : 720};
  for (const d of md.split('\n')) {
    const m = d.trim().match(BD_DONG); if (!m || !bd[m[1]] || out[m[1]]) continue;
    const {w, h, svg} = bdSvg(bd[m[1]], tm);
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await new Promise((ok, loi) => { img.onload = ok; img.onerror = loi; });
    const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2;
    const g = cv.getContext('2d'); g.scale(2, 2); g.drawImage(img, 0, 0, w, h);
    out[m[1]] = {png: cv.toDataURL('image/png').split(',')[1], w, h};
  }
  return out;
}


// ===== Mục Báo cáo: 2 tab — Báo cáo ngày (cũ) | Nghiên cứu về ngành (mới, 12/12/2026) =====
const BC_TAB = [['ngay', 'Báo cáo ngày'], ['nganh', 'Nghiên cứu về ngành'], ['cwps', 'Nghiên cứu CW & Phái sinh']];
function bcTabBar(tab) {
  return `<div class="tabs bc-tabs" style="padding:0 0 8px;display:flex;gap:6px">${BC_TAB.map(([k, t]) => `<button class="pill ${k === tab ? 'on' : ''}" data-bctab="${k}">${t}</button>`).join('')}</div>`;
}
function bcGanTab() {
  M.querySelectorAll('[data-bctab]').forEach(b => b.onclick = () => { nho('bc_tab', b.dataset.bctab); baoCao(); });
}
async function baoCao() {
  const tab = nho('bc_tab') || 'ngay';
  if (tab === 'nganh') {
    M.innerHTML = bcTabBar(tab) + `<iframe id="bcNganh" src="static/nganh/nganh.html?v=20261212" title="Nghiên cứu về ngành"
      style="width:100%;height:calc(100vh - 120px);border:1px solid var(--line,#ddd);border-radius:10px;background:transparent"></iframe>`;
    bcGanTab();
    return;
  }
  BCN_LOC = tab === 'cwps' ? ['8', '9', '10'] : null;
  await baoCaoNgay();
  M.insertAdjacentHTML('afterbegin', bcTabBar(tab));
  bcGanTab();
}
