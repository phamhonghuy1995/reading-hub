/* ---------- Báo cáo: Mẫu 1–4 (hằng ngày/tuần), Mẫu 5 (phân tích ngân hàng theo flow 12 bước) ----------
   App tự điền số liệu; các ô [✎ …] là phần anh tự viết. Lưu trong vnbank.db, xuất Word/.md vào bao_cao\hang_ngay.
   Mẫu 5 lưu theo kỳ BCTC + mã (khóa 9T.26_RL_MBB hoặc 9T.26_RL_VCB-CTG-BID), không theo ngày giao dịch. */
const BCN_MAU = [['3', 'Mẫu 3 · Ngày đầy đủ'], ['4', 'Mẫu 4 · Tuần'], ['1', 'Mẫu 1 · Nhanh cuối ngày'], ['2', 'Mẫu 2 · Tiêu chí ngân hàng'], ['5', 'Mẫu 5 · Phân tích ngân hàng (flow 12 bước)']];
const BCN5_DS = 'VCB,CTG,BID,MBB,TCB';
const bcn5Ten = k => { const [ky, bc, ma] = (k || '').split('_'); return `${ky} · ${bc === 'HN' ? 'hợp nhất' : 'riêng lẻ'} · ${(ma || '').replace(/-/g, ', ')}`; };
const BCN_DS = 'VCB,BID,CTG,TCB,MBB,VPB,ACB,HDB';

function bcnEsc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function bcnDong(t) {
  return bcnEsc(t).replace(/\[✎ ([^\]]*)\]/g, '<mark class="bcn-o">$1</mark>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}
function bcnHtml(md) {
  const out = []; let bang = [];
  const xaBang = () => {
    if (!bang.length) return;
    const [dau, canh, ...than] = bang;
    const phai = (canh || []).map(c => c.trim().endsWith(':'));
    out.push('<table class="bcn-tb"><tr>' + dau.map(c => `<th>${bcnDong(c.trim())}</th>`).join('') + '</tr>' +
      than.map(r => '<tr>' + r.map((c, i) => `<td${phai[i] ? ' class=r' : ''}>${bcnDong(c.trim())}</td>`).join('') + '</tr>').join('') + '</table>');
    bang = [];
  };
  for (const d of md.split('\n')) {
    const t = d.trim();
    if (t.startsWith('|')) { bang.push(t.replace(/^\||\|$/g, '').split('|')); continue; }
    xaBang();
    if (!t) continue;
    if (t.startsWith('### ')) out.push(`<h3 class="bcn-h3">${bcnDong(t.slice(4))}</h3>`);
    else if (t.startsWith('## ')) out.push(`<h2>${bcnDong(t.slice(3))}</h2>`);
    else if (t.startsWith('# ')) out.push(`<h1>${bcnDong(t.slice(2))}</h1>`);
    else if (t.startsWith('> ')) out.push(`<p class="bcn-cb">${bcnDong(t.slice(2))}</p>`);
    else if (t.startsWith('- ')) out.push(`<p class="bcn-li" style="margin-left:${12 + (d.length - d.trimStart().length) * 8}px">• ${bcnDong(t.slice(2))}</p>`);
    else out.push(`<p>${bcnDong(t)}</p>`);
  }
  xaBang(); return out.join('');
}

async function baoCao() {
  let mau = nho('bcn_mau') || '3', ngay = '', daLuu = false, doi = false;
  let bc5 = nho('bcn5_bc') || 'RL', nhieu5 = nho('bcn5_nhieu') === '1', meta5 = null, ky5 = '', ma5 = nho('bcn5_ma') || 'MBB';
  M.innerHTML = `<div class="bcn">
   <aside class="card bcn-ds"><h3>Đã lưu</h3><div id="bcnDs" class="mut">…</div></aside>
   <section class="bcn-chinh">
    <div class="card bcn-bar">
     <span id="bcnMau">${BCN_MAU.map(([k, t]) => `<button class="pill ${k === mau ? 'on' : ''}" data-mau="${k}">${t}</button>`).join(' ')}</span>
     <label class="mut" id="bcnNgayW">Ngày <input type="date" id="bcnNgay" class="pill"></label>
     <label class="mut" id="bcnDmW">Danh mục <input id="bcnDm" class="pill" style="width:190px" title="Mã ngân hàng cho Mẫu 2, cách nhau bằng dấu phẩy" value="${nho('bcn_ds') || BCN_DS}"></label>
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
  const veXem = () => { xem.innerHTML = bcnHtml(soan.value); trangThai(); };
  const veDs = async () => {
    const ds = await api('/api/bao_cao_ngay/ds');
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
    $('#bcnDmW').style.display = (mau === '1' || mau === '5') ? 'none' : '';
    $('#bcnNgayW').style.display = mau === '5' ? 'none' : '';
    $('#bcn5').style.display = mau === '5' ? '' : 'none';
    $('#bcnTt').textContent = 'Đang lấy số liệu…';
    const dm = $('#bcnDm').value.trim(); nho('bcn_ds', dm); nho('bcn_mau', mau);
    let url;
    if (mau === '5') {
      if (!meta5 || meta5.bc !== bc5) await nap5();
      const ds5 = $('#bcn5Ds').value.trim(); nho('bcn5_ds', ds5); nho('bcn5_bc', bc5); nho('bcn5_nhieu', nhieu5 ? '1' : '0'); nho('bcn5_ma', ma5);
      url = `/api/bao_cao_ngay/tao?mau=5&bc=${bc5}&ky=${encodeURIComponent(ky5)}&` +
        (nhieu5 ? `nhieu=1&ds=${encodeURIComponent(ds5)}` : `ma=${ma5}`) + (moi ? '&moi=1' : '');
    } else url = `/api/bao_cao_ngay/tao?mau=${mau}&ngay=${$('#bcnNgay').value || ''}&ds=${encodeURIComponent(dm)}${moi ? '&moi=1' : ''}`;
    const r = await api(url);
    if (r.loi) { $('#bcnTt').innerHTML = `<span class=dn>Lỗi: ${bcnEsc(r.loi)}</span>`; return; }
    ngay = r.ngay; if (mau !== '5') $('#bcnNgay').value = r.ngay; soan.value = r.noi_dung; daLuu = r.da_luu; doi = false;
    veXem(); if (r.da_luu) trangThai(` · sửa lần cuối ${r.sua_luc}`); veDs();
  };
  const luu = async () => {
    const r = await api('/api/bao_cao_ngay/luu', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ngay, mau, noi_dung: soan.value})});
    if (r.ok) { daLuu = true; doi = false; trangThai(); veDs(); toast('Đã lưu báo cáo ' + ngay.split('-').reverse().join('/')); } else toast(r.loi || 'Lỗi lưu');
  };
  const xuat = async dd => {
    const r = await api('/api/bao_cao_ngay/xuat', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ngay, mau, noi_dung: soan.value, dinh_dang: dd})});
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
    mau = b.dataset.mau; document.querySelectorAll('#bcnMau .pill').forEach(x => x.classList.toggle('on', x === b)); mo(); };
  $('#bcnNgay').onchange = () => mo();
  $('#bcnDm').onchange = () => { if (!daLuu) { doi = false; mo(true); } else toast('Bấm “Lấy lại số liệu” để áp dụng danh mục mới'); };
  $('#bcnMoi').onclick = () => { if (daLuu && !confirm('Lấy lại số liệu sẽ thay toàn bộ nội dung đang soạn (bản đã lưu chỉ đổi khi anh bấm Lưu). Tiếp tục?')) return; doi = false; mo(true); };
  $('#bcnO').onclick = oTiep;
  $('#bcnLuu').onclick = luu;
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
    } else $('#bcnNgay').value = d.dataset.ngay;
    document.querySelectorAll('#bcnMau .pill').forEach(x => x.classList.toggle('on', x.dataset.mau === mau)); mo(); };
  window.onbeforeunload = () => (location.hash.startsWith('#bao-cao') && doi) ? 'Chưa lưu' : undefined;
  await mo();
}
