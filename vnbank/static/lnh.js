/* ---------- Tiền tệ → Lãi suất liên ngân hàng & OMO (NHNN) ----------
   sbv.gov.vn chặn tải tự động, nên anh mở trang NHNN → Ctrl+A, Ctrl+C → dán vào ô bên dưới. */
async function veLnh(el) {
  const d = await api('/api/lnh');
  if (d.loi) { el.innerHTML = `<div class="card"><h3>Lãi suất liên ngân hàng & OMO</h3><span class=dn>Lỗi: ${d.loi}</span></div>`; return; }
  const ngVN = s => s ? s.split('-').reverse().join('/') : '–';
  const bp = (a, b) => a == null || b == null ? '' : (() => { const x = Math.round((a - b) * 100); return `<span class="${x > 0 ? 'dn' : x < 0 ? 'up' : 'mut'}">${x > 0 ? '+' : ''}${x} bp</span>`; })();
  const o = d.omo.at(-1), coDH = d.omo.filter(x => x.du_lich_su), oR = coDH.at(-1);
  const r20 = coDH.length ? coDH.slice(-20).reduce((a, x) => a + x.rong, 0) : null;
  const the = (nhan, v, phu, s) => `<div class="card kpi"><div class="l">${nhan}</div><div class="v">${v}</div><div class="s">${phu || ''}${s ? `<br><span class=mut>${s}</span>` : ''}</div></div>`;
  const kpi = ['ON', '1W', '1M'].map(k => { const x = d.moi[k]; return the(`LS liên NH ${d.ten[k]}`, x ? so(x.ls) + '%' : '–', x ? bp(x.ls, x.truoc) : '', x && k === 'ON' && x.ds ? 'DS ' + so(x.ds / 1e3, 0) + ' nghìn tỷ · ' + ngVN(x.ngay) : ngVN(x && x.ngay)); }).join('')
    + the('OMO trúng thầu (bơm)', o ? so(o.bom, 0) + ' tỷ' : '–', o && o.ls ? 'LS ' + so(o.ls) + '%' : (o && o.hut ? 'tín phiếu hút ' + so(o.hut, 0) + ' tỷ' : ''), o ? ngVN(o.ngay) : '')
    + the('OMO đáo hạn', o && o.du_lich_su ? so(o.dao_han_bom, 0) + ' tỷ' : '–', o && !o.du_lich_su ? '<span class=mut>chưa có số đáo hạn ngày này</span>' : (o && o.nguon_dh === 'uoc_tinh' ? '<span class=mut>ước tính theo kỳ hạn</span>' : ''), o ? ngVN(o.ngay) : '')
    + the('OMO ròng', oR ? `<span class="${oR.rong >= 0 ? 'up' : 'dn'}">${oR.rong >= 0 ? '+' : ''}${so(oR.rong, 0)}</span> tỷ` : '–', r20 != null ? `20 phiên: <span class="${r20 >= 0 ? 'up' : 'dn'}">${r20 >= 0 ? '+' : ''}${so(r20 / 1e3, 1)} nghìn tỷ</span>` : '', oR ? ngVN(oR.ngay) : '');
  const cu = d.moi.ON ? Math.round((Date.now() - new Date(d.moi.ON.ngay)) / 864e5) : null;
  el.innerHTML = `<div class="card lnh">
    <div class="lnh-dau"><h3 style="margin:0">Lãi suất liên ngân hàng & nghiệp vụ thị trường mở <span class=mut style="font-weight:400;font-size:13px">· nguồn NHNN · ${d.so_ngay_lnh} ngày dữ liệu liên NH (file CSV + số NHNN dán vào)${d.csv ? ` · OMO từ file CSV ${ngVN(d.csv.tu)} → ${ngVN(d.csv.den)}` : ''}</span></h3>
      ${cu != null && cu > 4 ? `<span class=dn style="font-size:13px">Số O/N đã cũ ${cu} ngày – dán số mới</span>` : ''}
      <span style="flex:1"></span><button class="pill" id="lnhMoDan">⇣ Cập nhật từ NHNN</button></div>
    <div id="lnhDan" class="lnh-dan" style="display:none">
      <div class="mut" style="font-size:13px;line-height:1.6">
        <b>Cách cập nhật (khoảng 30 giây):</b> bấm mở trang → trên trang NHNN bấm <b>Ctrl+A</b>, <b>Ctrl+C</b> → quay lại đây bấm vào ô rồi <b>Ctrl+V</b> → <b>Lưu</b>.
        Trang <i>Lãi suất</i> cho số liên ngân hàng mới nhất (NHNN công bố chậm 2 ngày làm việc); trang <i>Nghiệp vụ thị trường mở</i> cho kết quả OMO trong ngày.
        Có thể dán cả hai trang một lần. Số OMO trúng thầu/đáo hạn hằng ngày cũng lấy từ file CSV anh để trong thư mục <b>nhap_tien_te</b> (cột VNOMOIS, VNOMOEX) – app tự đọc lại khi file đổi. Muốn bổ sung ngày cũ: mở trang <i>Lịch sử LS liên NH</i>, bấm <b>Xem</b> ở ngày cần lấy, chọn ngày đó ở ô bên dưới rồi dán.</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
        <button class="pill" data-trang="lai_suat">🌐 Trang Lãi suất</button><button class="pill" data-trang="omo">🌐 Trang OMO</button>
        <button class="pill" data-trang="lnh_lich_su">🌐 Lịch sử LS liên NH</button>
        <label class="mut" style="margin-left:auto">Ngày (chỉ khi dán bảng “Xem” không có ngày) <input type="date" id="lnhNgay" class="pill"></label></div>
      <textarea id="lnhTxt" placeholder="Dán nội dung trang NHNN vào đây (Ctrl+V)"></textarea>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><button class="pill on" id="lnhLuu">💾 Lưu</button><span id="lnhKq" style="font-size:13px"></span></div>
    </div>
    <div class="grid k8" style="padding:8px 0 0">${kpi}</div>
    <div class="card" style="margin-top:8px"><div class="lnh-cc">
      <h3 style="margin:0">Lãi suất liên ngân hàng <span class=mut style="font-weight:400;font-size:13px">%/năm · bấm để bật/tắt từng kỳ hạn</span></h3>
      <span id="lnhChon" class="lnh-chon"></span><span style="flex:1"></span><span id="lnhKy" class="lnh-chon"></span></div>
      <div id="lnhC1" style="height:320px;margin-top:6px"></div><div id="lnhLeg" class="mut" style="font-size:12px;margin-top:4px"></div></div>
    <div class="card" style="margin-top:8px"><h3>OMO ròng theo ngày <span style="font-weight:400;font-size:13px"><span style="color:${css('--up')}">▮ bơm ròng</span> · <span style="color:${css('--dn')}">▮ hút ròng</span> (tỷ, trục phải) · <span style="color:#8c6bb1">━ lũy kế ròng</span> (nghìn tỷ, trục trái)</span></h3><div id="lnhC2" style="height:260px"></div></div>
    <div class="card" style="margin-top:8px"><div class="lnh-cc"><h3 style="margin:0">Bảng lãi suất LNH & OMO</h3>
      <span class=mut style="font-size:13px">cột theo lựa chọn kỳ hạn ở biểu đồ</span><span style="flex:1"></span>
      <label class=mut style="font-size:13px"><input type="checkbox" id="lnhCotOmo"> cột OMO</label>
      <span id="lnhSoDong" class="lnh-chon"></span></div><div id="lnhBang" style="overflow:auto;max-height:520px;margin-top:6px"></div></div>
  </div>`;
  // --- dán dữ liệu
  $('#lnhMoDan').onclick = () => { const b = $('#lnhDan'); b.style.display = b.style.display === 'none' ? '' : 'none'; if (b.style.display === '') $('#lnhTxt').focus(); };
  el.querySelectorAll('[data-trang]').forEach(b => b.onclick = () => api('/api/lnh/mo_trang', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({trang: b.dataset.trang})}));
  $('#lnhLuu').onclick = async () => {
    const r = await api('/api/lnh/dan', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({noi_dung: $('#lnhTxt').value, ngay: $('#lnhNgay').value || null})});
    $('#lnhKq').innerHTML = (r.ok ? '<span class=up>✓ Đã lưu.</span> ' + r.tom_tat.join(' · ') : '') + (r.ghi_chu.length ? ` <span class=dn>${r.ghi_chu.join(' ')}</span>` : '');
    if (r.ok) { $('#lnhTxt').value = ''; toast('Đã lưu số NHNN'); setTimeout(() => { xoaCharts(); tienTe(); }, 1200); }
  };
  // --- biểu đồ lãi suất: chọn từng kỳ hạn, kỳ xem; nhớ lựa chọn
  const opt = {timeScale: {timeVisible: false}};
  const MAU = {ON: css('--ac'), '1W': '#d6336c', '2W': '#b5651d', '1M': '#e0962a', '3M': '#8c6bb1', '6M': '#17a2b8', '9M': '#7a8794', '12M': '#2c3e50', U1Y: '#c0392b', OMO: '#2e8b57', KL: '#9aa5b1'};
  const lc = [...d.thu_tu.map(k => [k, d.ten[k]]), ...(d.omo.some(x => x.ls) ? [['OMO', 'LS OMO']] : []), ...((d.lnh.ON || []).some(x => x.ds) ? [['KL', 'KL O/N']] : [])];
  let chon; try { chon = JSON.parse(nho('lnh_chon') || 'null'); } catch (e) {}
  if (!Array.isArray(chon) || !chon.some(k => lc.some(x => x[0] === k))) chon = ['ON', '1W', '1M', 'OMO'];
  let ky = nho('lnh_ky') || '1Y';
  const c1 = moChart($('#lnhC1'), {...opt, leftPriceScale: {visible: false, borderColor: css('--bd')}});
  let ss = [];
  const veC1 = () => {
    ss.forEach(s => c1.removeSeries(s)); ss = [];
    const tu = ky === 'ALL' ? '' : new Date(Date.now() - {'1M': 31, '3M': 92, '6M': 183, '1Y': 366}[ky] * 864e5).toISOString().slice(0, 10);
    const leg = [];
    for (const [k] of lc) {
      if (!chon.includes(k)) continue;
      if (k === 'KL') {
        const s = c1.addHistogramSeries({color: MAU.KL + '66', priceScaleId: 'kl', priceLineVisible: false, lastValueVisible: false});
        c1.priceScale('kl').applyOptions({scaleMargins: {top: 0.72, bottom: 0}});
        const v = d.lnh.ON.filter(x => x.ds && x.ngay >= tu); s.setData(v.map(x => ({time: x.ngay, value: x.ds / 1e3})));
        if (v.length) leg.push(`<span style="color:${MAU.KL}">▮ KL O/N ${so(v.at(-1).ds / 1e3, 0)} nghìn tỷ</span>`); ss.push(s); continue;
      }
      const v = k === 'OMO' ? d.omo.filter(x => x.ls && x.ngay >= tu).map(x => ({ngay: x.ngay, ls: x.ls})) : (d.lnh[k] || []).filter(x => x.ls != null && x.ngay >= tu);
      if (!v.length) continue;
      const s = c1.addLineSeries({color: MAU[k], lineWidth: k === 'ON' ? 2 : 1.5, lineStyle: k === 'OMO' ? 2 : 0, lineType: k === 'OMO' ? 1 : 0,
        priceLineVisible: false, lastValueVisible: true, pointMarkersVisible: v.length < 40});
      s.setData(v.map(x => ({time: x.ngay, value: x.ls}))); ss.push(s);
      leg.push(`<span style="color:${MAU[k]}">━ ${k === 'OMO' ? 'LS OMO' : d.ten[k]} ${so(v.at(-1).ls)}% <span class=mut>(${ngVN(v.at(-1).ngay)})</span></span>`);
    }
    c1.timeScale().fitContent(); $('#lnhLeg').innerHTML = leg.join(' · ') || 'Chưa chọn kỳ hạn nào';
  };
  const veNut = () => {
    $('#lnhChon').innerHTML = lc.map(([k, t]) => `<button class="pill lnh-k ${chon.includes(k) ? 'on' : ''}" data-k="${k}"><i style="background:${MAU[k]}"></i>${t}</button>`).join('')
      + `<button class="pill lnh-k" data-k="*" title="Bật hết / chỉ qua đêm">${chon.length >= lc.length ? 'Chỉ O/N' : 'Tất cả'}</button>`;
    $('#lnhKy').innerHTML = [['1M', '1T'], ['3M', '3T'], ['6M', '6T'], ['1Y', '1N'], ['ALL', 'Tất cả']].map(([k, t]) => `<button class="pill lnh-k ${k === ky ? 'on' : ''}" data-ky="${k}">${t}</button>`).join('');
  };
  $('#lnhChon').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
    chon = k === '*' ? (chon.length >= lc.length ? ['ON'] : lc.map(x => x[0])) : chon.includes(k) ? chon.filter(x => x !== k) : [...chon, k];
    nho('lnh_chon', JSON.stringify(chon)); veNut(); veC1(); veBang(); };
  $('#lnhKy').onclick = e => { const b = e.target.closest('[data-ky]'); if (!b) return; ky = b.dataset.ky; nho('lnh_ky', ky); veNut(); veC1(); };
  veNut(); veC1();
  const c2 = moChart($('#lnhC2'), {...opt, leftPriceScale: {visible: true, borderColor: css('--bd')}});
  c2.addHistogramSeries({priceLineVisible: false, lastValueVisible: false}).setData(coDH.map(x => ({time: x.ngay, value: x.rong, color: (x.rong >= 0 ? css('--up') : css('--dn')) + 'aa'})));
  const chuaDH = d.omo.filter(x => !x.du_lich_su && x.bom);
  if (chuaDH.length) c2.addHistogramSeries({priceLineVisible: false, lastValueVisible: false}).setData(chuaDH.map(x => ({time: x.ngay, value: x.bom, color: css('--mu') + '66'})));
  if (coDH.length) c2.addLineSeries({color: '#8c6bb1', lineWidth: 2, priceScaleId: 'left', priceLineVisible: false}).setData(coDH.map(x => ({time: x.ngay, value: x.luy_ke / 1e3})));
  c2.timeScale().fitContent();
  // --- bảng: cột = kỳ hạn đang chọn; số dòng 20/60/120; cột OMO tùy chọn
  let soDong = +(nho('lnh_sd') || 20), cotOmo = nho('lnh_omo') !== '0';
  $('#lnhCotOmo').checked = cotOmo;
  const tim = (k, n) => (d.lnh[k] || []).find(x => x.ngay === n), om = n => d.omo.find(x => x.ngay === n);
  const tr = '<span class=mut>–</span>';
  function veBang() {
    const kh = d.thu_tu.filter(k => chon.includes(k)), coKL = chon.includes('KL'), coLS = chon.includes('OMO');
    const ngays = [...new Set([...(d.lnh.ON || []).map(x => x.ngay), ...(cotOmo ? d.omo.map(x => x.ngay) : [])])].sort().reverse().slice(0, soDong);
    const bd = (k, n) => { const v = d.lnh[k] || [], i = v.findIndex(x => x.ngay === n); if (i < 1 || v[i].ls == null || v[i - 1].ls == null) return '';
      const x = Math.round((v[i].ls - v[i - 1].ls) * 100); return x ? ` <small class="${x > 0 ? 'dn' : 'up'}">${x > 0 ? '+' : ''}${x}</small>` : ''; };
    $('#lnhBang').innerHTML = `<table><tr><th>Ngày</th>${kh.map(k => `<th class=r style="color:${MAU[k]}">${d.ten[k]}</th>`).join('')}${coKL ? '<th class=r>KL O/N (tỷ)</th>' : ''}${coLS ? '<th class=r>LS OMO</th>' : ''}`
      + (cotOmo ? '<th class=r>OMO trúng thầu</th><th class=r>Đáo hạn</th><th class=r>Tín phiếu hút</th><th class=r>Ròng</th><th>Chi tiết OMO</th>' : '') + '</tr>'
      + ngays.map(n => { const x = om(n);
        return `<tr><td>${ngVN(n)}</td>${kh.map(k => `<td class=r>${tim(k, n) && tim(k, n).ls != null ? so(tim(k, n).ls) + bd(k, n) : tr}</td>`).join('')}`
          + (coKL ? `<td class=r>${tim('ON', n) && tim('ON', n).ds ? so(tim('ON', n).ds, 0) : tr}</td>` : '') + (coLS ? `<td class=r>${x && x.ls ? so(x.ls) : tr}</td>` : '')
          + (cotOmo ? `<td class=r>${x ? so(x.bom, 0) : tr}</td><td class=r>${x && x.du_lich_su ? so(x.dao_han_bom, 0) : tr}</td><td class=r>${x && x.hut ? so(x.hut, 0) : tr}</td>
          <td class=r>${x && x.du_lich_su ? `<span class="${x.rong >= 0 ? 'up' : 'dn'}">${x.rong >= 0 ? '+' : ''}${so(x.rong, 0)}</span>` : tr}</td><td class=mut style="font-size:12px">${x ? x.chi_tiet.join('; ') : ''}</td>` : '') + '</tr>'; }).join('') + '</table>';
    $('#lnhSoDong').innerHTML = [20, 60, 120].map(n => `<button class="pill lnh-k ${n === soDong ? 'on' : ''}" data-sd="${n}">${n} ngày</button>`).join('');
  }
  $('#lnhSoDong').onclick = e => { const b = e.target.closest('[data-sd]'); if (!b) return; soDong = +b.dataset.sd; nho('lnh_sd', soDong); veBang(); };
  $('#lnhCotOmo').onchange = e => { cotOmo = e.target.checked; nho('lnh_omo', cotOmo ? '1' : '0'); veBang(); };
  veBang();
}
