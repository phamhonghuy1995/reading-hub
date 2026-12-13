/* ---------- Nhập liệu: sức khỏe dữ liệu + form nhanh + 00_INBOX ---------- */
const nlPost = (u, b) => api(u, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(b || {})});
const ngVN_ = s => s ? s.slice(0, 10).split('-').reverse().join('/') : '–';
const TT_NL = {ok: ['Đủ', 'up'], tre: ['Trễ', 'dn'], chua_co: ['Chưa có', 'ref'], loi: ['Lỗi', 'dn']};

async function nhapLieu() {
  M.innerHTML = `<div class="grid k8" id="nlKpi"></div>
  <div class="grid" style="padding-top:0"><div class="card" id="nlSk"><h3>Sức khỏe dữ liệu</h3><div class="mut">Đang kiểm tra…</div></div></div>
  <div class="grid" style="grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);padding-top:0" id="nlForm">
    <div class="card" id="nlSwap"></div><div class="card" id="nlUt"></div></div>
  <div class="grid" style="padding-top:0"><div class="card" id="nlInbox"></div></div>`;
  await Promise.all([nlSucKhoe(), nlSwap(), nlUt(), nlInbox()]);
}

async function nlSucKhoe() {
  const d = await api('/api/suc_khoe');
  if (d.loi) { $('#nlSk').innerHTML = `<h3>Sức khỏe dữ liệu</h3><span class=dn>${d.loi}</span>`; return; }
  const dem = k => d.ds.filter(x => x.trang_thai === k).length;
  $('#nlKpi').innerHTML = [['Chuỗi theo dõi', d.ds.length, ''], ['Đủ', dem('ok'), 'up'], ['Trễ hạn', dem('tre'), 'dn'], ['Chưa có / lỗi', dem('chua_co') + dem('loi'), 'ref']]
    .map(([l, v, c]) => `<div class="card kpi"><div class="l">${l}</div><div class="v ${c}">${v}</div></div>`).join('');
  const thu = {loi: 0, tre: 1, chua_co: 2, ok: 3};
  const ds = [...d.ds].sort((a, b) => thu[a.trang_thai] - thu[b.trang_thai] || a.cach_nhap.localeCompare(b.cach_nhap));
  $('#nlSk').innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><h3 style="margin:0">Sức khỏe dữ liệu</h3>
      <span class=mut style="font-size:12px">hôm nay ${ngVN_(d.hom_nay)} · trễ tính theo ngày làm việc (chuỗi tháng tính theo ngày lịch)</span>
      <span style="flex:1"></span><button class="pill" id="nlDm">Sửa danh mục</button><button class="pill" id="nlSkLai">⟳ Kiểm tra lại</button></div>
    <table><tr><th>Chuỗi</th><th>Nhóm</th><th>Cách nhập</th><th>Tần suất</th><th class=r>Mới nhất</th><th class=r>Trễ</th><th class=r>Hạn</th><th>Trạng thái</th></tr>
    ${ds.map(x => { const [t, c] = TT_NL[x.trang_thai] || ['?', 'mut'];
      return `<tr><td><b>${x.ten}</b></td><td>${x.nhom}</td><td>${x.cach_nhap}</td><td>${x.tan_suat}</td><td class=r>${ngVN_(x.moc)}</td>
      <td class=r>${x.tre == null ? '–' : x.tre}</td><td class=r>${x.han_tre}</td><td class="${c}"><b>${t}</b>${x.loi ? ` <span class=mut style="font-size:12px" title="${x.loi.replace(/"/g, '')}">(${x.loi.slice(0, 40)})</span>` : ''}</td></tr>`; }).join('')}</table>`;
  $('#nlSkLai').onclick = nlSucKhoe;
  $('#nlDm').onclick = async () => { const r = await nlPost('/api/suc_khoe/mo_danh_muc'); toast(r.ok ? 'Đã mở danh_muc_du_lieu.csv – sửa xong lưu lại rồi bấm Kiểm tra lại' : r.loi); };
}

/* ----- FX swap Bid/Ask ----- */
async function nlSwap() {
  const d = await api('/api/nhap/fx_swap'), kh = d.ky_han || [], hn = new Date().toISOString().slice(0, 10);
  const o = (p, k) => `<td><input data-p="${p}" data-k="${k}" inputmode="decimal" placeholder="${d[p.toLowerCase()]?.[k] ?? ''}" style="width:54px;padding:4px;border:1px solid var(--bd);border-radius:5px;background:var(--bg);color:var(--tx);font:inherit;font-size:13px;text-align:right"></td>`;
  $('#nlSwap').innerHTML = `<h3>FX swap USD/VND – nhập nhanh</h3>
    <div class=mut style="font-size:12px;margin-bottom:6px">Gõ số từ ảnh Telegram vào bảng, hoặc dán cả dãy số (cách nhau dấu cách, ô trống ghi -) theo đúng thứ tự kỳ hạn. Ô mờ là số ngày ${ngVN_(d.ngay_gan_nhat)}.</div>
    <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px;flex-wrap:wrap"><span>Ngày</span><input type="date" id="swNgay" class="pill" value="${hn}">
      <button class="pill" id="swChep">Chép số ngày ${ngVN_(d.ngay_gan_nhat)}</button><button class="pill" id="swXoaO">Xóa ô</button></div>
    <div style="overflow-x:auto"><table style="font-size:13px"><tr><th></th>${kh.map(k => `<th class=r>${k}</th>`).join('')}</tr>
      <tr><td><b>Bid</b></td>${kh.map(k => o('BID', k)).join('')}</tr><tr><td><b>Ask</b></td>${kh.map(k => o('ASK', k)).join('')}</tr></table></div>
    <div class="f" style="margin-top:8px"><label>Hoặc dán dòng Bid</label><input id="swDanB" placeholder="1.0 1.0 0.9 1.2 1.2 1.3 2.2 2.4 - - 2.2 2.2 2.2"></div>
    <div class="f"><label>Dán dòng Ask</label><input id="swDanA"></div>
    <div style="display:flex;gap:8px;align-items:center"><button class="pill on" id="swLuu">Lưu FX swap</button><span id="swTin" class=mut></span></div>
    <div class=mut style="font-size:12px;margin-top:8px">Đã có ${d.so_ngay} ngày · gần đây: ${(d.lich_su || []).map(n => `<span style="white-space:nowrap">${ngVN_(n)} <a href="#" data-xoa="${n}" title="Xóa ngày này" class=mut>×</a></span>`).join(' · ')}</div>`;
  const oList = () => [...document.querySelectorAll('#nlSwap input[data-p]')];
  $('#swChep').onclick = () => oList().forEach(i => { if (i.placeholder !== '') i.value = i.placeholder; });
  $('#swXoaO').onclick = () => { oList().forEach(i => i.value = ''); $('#swDanB').value = $('#swDanA').value = ''; };
  document.querySelectorAll('#nlSwap [data-xoa]').forEach(a => a.onclick = async e => {
    e.preventDefault(); if (!confirm('Xóa FX swap ngày ' + ngVN_(a.dataset.xoa) + '?')) return;
    await nlPost('/api/nhap/fx_swap/xoa', {ngay: a.dataset.xoa}); toast('Đã xóa'); nlSwap(); nlSucKhoe(); });
  $('#swLuu').onclick = async () => {
    const b = {}, a = {}; oList().forEach(i => { if (i.value.trim()) (i.dataset.p === 'BID' ? b : a)[i.dataset.k] = i.value.trim(); });
    const body = {ngay: $('#swNgay').value, bid: b, ask: a, dan_bid: $('#swDanB').value.trim(), dan_ask: $('#swDanA').value.trim()};
    if (!body.dan_bid && !body.dan_ask && (!Object.keys(b).length || !Object.keys(a).length)) { $('#swTin').innerHTML = '<span class=dn>Cần nhập cả Bid và Ask</span>'; return; }
    const r = await nlPost('/api/nhap/fx_swap', body);
    if (!r.ok) { $('#swTin').innerHTML = `<span class=dn>${r.loi}</span>`; return; }
    toast('Đã lưu FX swap ' + ngVN_(r.ngay)); await nlSwap(); if (r.canh_bao) $('#swTin').innerHTML = `<span class=ref>${r.canh_bao}</span>`; nlSucKhoe();
  };
}

/* ----- Ước tính tín dụng / huy động YTD ----- */
async function nlUt() {
  const d = await api('/api/nhap/ut'), hn = new Date(), th = hn.toISOString().slice(0, 7), g = d.goc || {};
  const o = (id, nhan, ph = '') => `<div class="f"><label>${nhan}</label><input id="${id}" inputmode="decimal" placeholder="${ph}"></div>`;
  const ty = v => v == null ? '–' : so(v / 1e6, 2) + ' triệu tỷ';
  $('#nlUt').innerHTML = `<h3>Ước tính tín dụng / huy động YTD (ƯT)</h3>
    <div class=mut style="font-size:12px;margin-bottom:6px">Số dư ƯT = số chính thức ${g.thang || 'T12 năm trước'} × (1 + % YTD). Gốc: TD ${ty(g.tin_dung)} · HĐ ${ty(g.tong_tg)}. Khi Excel có số chính thức của tháng đó thì số chính thức thay ƯT.</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 10px">
      <div class="f"><label>Tháng</label><input id="utThang" type="month" value="${th}"></div>
      <div class="f"><label>Ngày số liệu</label><input id="utNgay" type="date" value="${hn.toISOString().slice(0, 10)}"></div>
      ${o('utTd', 'Tín dụng YTD (%)', 'vd 12.5')}${o('utHd', 'Huy động YTD (%)', 'vd 10.8')}
      ${o('utTdV', 'TD VND YTD (%) – không bắt buộc')}${o('utTdU', 'TD USD YTD (%) – không bắt buộc')}
      ${o('utHdV', 'HĐ VND YTD (%) – không bắt buộc')}${o('utHdU', 'HĐ USD YTD (%) – không bắt buộc')}
    </div>${o('utGhi', 'Nguồn / ghi chú', 'vd Phó Thống đốc, họp báo 12/12')}
    <div style="display:flex;gap:8px;align-items:center"><button class="pill on" id="utLuu">Lưu ƯT</button><span id="utTin" class=mut></span></div>
    ${d.ds?.length ? `<table style="font-size:13px;margin-top:8px"><tr><th>Tháng</th><th>Ngày SL</th><th class=r>TD</th><th class=r>HĐ</th><th class=r>TD VND/USD</th><th>Ghi chú</th><th></th></tr>
      ${d.ds.map(x => `<tr><td>${x.thang}</td><td>${ngVN_(x.ngay_so_lieu)}</td><td class=r>${x.td_ytd == null ? '–' : so(x.td_ytd) + '%'}</td><td class=r>${x.hd_ytd == null ? '–' : so(x.hd_ytd) + '%'}</td>
        <td class=r>${x.td_vnd_ytd == null && x.td_usd_ytd == null ? '' : `${x.td_vnd_ytd == null ? '–' : so(x.td_vnd_ytd)} / ${x.td_usd_ytd == null ? '–' : so(x.td_usd_ytd)}`}</td>
        <td style="white-space:normal">${x.ghi_chu || ''}</td><td><a href="#" class=mut data-utx="${x.nhap_luc}" title="Xóa">×</a></td></tr>`).join('')}</table>` : ''}`;
  document.querySelectorAll('[data-utx]').forEach(a => a.onclick = async e => { e.preventDefault(); if (!confirm('Xóa dòng ƯT này?')) return; await nlPost('/api/nhap/ut/xoa', {nhap_luc: a.dataset.utx}); nlUt(); nlSucKhoe(); });
  $('#utLuu').onclick = async () => {
    const v = id => $('#' + id).value.trim();
    if (!v('utTd') && !v('utHd')) { $('#utTin').innerHTML = '<span class=dn>Nhập ít nhất % tín dụng hoặc % huy động</span>'; return; }
    const r = await nlPost('/api/nhap/ut', {thang: v('utThang'), ngay_so_lieu: v('utNgay'), td_ytd: v('utTd'), hd_ytd: v('utHd'), td_vnd_ytd: v('utTdV'),
      td_usd_ytd: v('utTdU'), hd_vnd_ytd: v('utHdV'), hd_usd_ytd: v('utHdU'), ghi_chu: v('utGhi')});
    if (!r.ok) { $('#utTin').innerHTML = `<span class=dn>${r.loi}</span>`; return; }
    toast('Đã lưu ƯT – trang Tiền tệ tự cập nhật'); nlUt(); nlSucKhoe();
  };
}

/* ----- 00_INBOX ----- */
async function nlInbox(kq) {
  const d = await api('/api/inbox');
  $('#nlInbox').innerHTML = `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">Thư mục 00_INBOX</h3>
      <span class=mut style="font-size:12px">Thả mọi file (CSV macrospyder, Excel M2, file VBMA, Excel HNX, BC ĐTCT…) vào đây. App tự nhận diện, kiểm tra và chuyển đúng thư mục mỗi 15–30 phút, hoặc bấm Xử lý ngay.</span>
      <span style="flex:1"></span><button class="pill" id="ibMo">Mở 00_INBOX</button><button class="pill" id="ibRo">Mở _chua_ro (${d.chua_ro?.length || 0})</button><button class="pill on" id="ibChay">Xử lý ngay (${d.cho?.length || 0} file)</button></div>
    ${d.cho?.length ? `<div style="margin-top:6px">Đang chờ: ${d.cho.map(f => `<code>${f}</code>`).join(', ')}</div>` : '<div class=mut style="margin-top:6px">Không có file chờ.</div>'}
    ${kq?.length ? `<table style="font-size:13px;margin-top:6px"><tr><th>File</th><th>Kết quả</th></tr>${kq.map(x => `<tr><td>${x.tep}</td><td class="${x.ok ? 'up' : 'dn'}">${x.ok ? `→ ${x.dich} · ${x.mo_ta}` : `chưa rõ: ${x.ly_do}`}</td></tr>`).join('')}</table>` : ''}
    <div class=mut style="font-size:12px;margin-top:6px">Quy tắc: CSV có mã VNITB…/VNOMO… → nhap_tien_te · fx_swap*, fi_bond_yield_curve* → nhap_hnx · Excel có sheet M2 → nhap_tien_te · "BC DTCT …xlsx" → nhap_bctc · file trùng tên được sao lưu bản cũ vào du_lieu\\sao_luu\\inbox_cu · file không nhận ra vào _chua_ro.</div>`;
  $('#ibMo').onclick = () => nlPost('/api/inbox/mo', {ten: 'inbox'});
  $('#ibRo').onclick = () => nlPost('/api/inbox/mo', {ten: 'chua_ro'});
  $('#ibChay').onclick = async () => { const r = await nlPost('/api/inbox/xu_ly'); if (!r.ok) return toast(r.loi); toast(`Đã xử lý ${r.kq.length} file`); nlInbox(r.kq); nlSucKhoe(); };
}
