const $ = s => document.querySelector(s), M = $('#main');
const TRANG = [['tong-quan','Tổng quan'],['bieu-do','Biểu đồ'],['bo-loc','Bộ lọc'],['backtest','Backtest'],['thong-ke','Thống kê'],['ngan-hang','Ngân hàng'],['demo','Demo trade'],['trai-phieu','Trái phiếu'],['tien-te','Tiền tệ'],['bao-cao','Báo cáo'],['bc-phan-tich','BC phân tích'],['nhap-lieu','Nhập liệu']];
const NHOM = {ngan_hang:'Ngân hàng',vn30:'VN30',theo_doi:'Theo dõi',chi_so:'Chỉ số',phai_sinh:'Phái sinh',fx:'FX',hang_hoa:'Hàng hóa'};
const TEN = {'GC=F':'Vàng','SI=F':'Bạc','CL=F':'Dầu WTI','BZ=F':'Dầu Brent','NG=F':'Khí tự nhiên','HG=F':'Đồng','ZS=F':'Đậu tương','ZC=F':'Ngô','DX-Y.NYB':'DXY','USDVND=X':'USD/VND','EURUSD=X':'EUR/USD','USDJPY=X':'USD/JPY','GBPUSD=X':'GBP/USD','AUDUSD=X':'AUD/USD','USDCNY=X':'USD/CNY','PL=F':'Bạch kim','PA=F':'Palladium','ALI=F':'Nhôm','TIO=F':'Quặng sắt','HRC=F':'Thép HRC','ZW=F':'Lúa mì','ZR=F':'Gạo thô','KC=F':'Cà phê Arabica','SB=F':'Đường','CT=F':'Bông','^IRX':'UST 13 tuần','^FVX':'UST 5 năm','^TNX':'UST 10 năm','^TYX':'UST 30 năm'};
const ten = m => TEN[m] || m;
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const api = async (u, o) => (await fetch(u, o)).json();
const so = (x, d = 2) => x == null ? '–' : Number(x).toLocaleString('vi-VN', {minimumFractionDigits: d, maximumFractionDigits: d});
const pct = x => x == null ? '<span class=mut>–</span>' : `<span class="${x > 0 ? 'up' : x < 0 ? 'dn' : 'ref'}">${x > 0 ? '+' : ''}${so(x)}%</span>`;
const nho = (k, v) => { try { v === undefined ? 0 : localStorage.setItem(k, v); return localStorage.getItem(k); } catch (e) { return null; } };
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('hien'); setTimeout(() => e.classList.remove('hien'), 2500); }
function spark(a, w = 90, h = 24) {
  if (!a || a.length < 2) return '';
  const lo = Math.min(...a), hi = Math.max(...a), r = hi - lo || 1;
  const p = a.map((v, i) => `${(i / (a.length - 1) * w).toFixed(1)},${(h - 2 - (v - lo) / r * (h - 4)).toFixed(1)}`).join(' ');
  return `<svg class="spark" width="${w}" height="${h}"><polyline points="${p}" fill="none" stroke="${a.at(-1) >= a[0] ? css('--up') : css('--dn')}" stroke-width="1.5"/></svg>`;
}
let charts = [];
function moChart(el, opt = {}) {
  const c = LightweightCharts.createChart(el, Object.assign({
    autoSize: true, layout: {background: {color: css('--panel')}, textColor: css('--mu'), fontFamily: 'Segoe UI, Inter, sans-serif'},
    grid: {vertLines: {color: css('--grid')}, horzLines: {color: css('--grid')}}, rightPriceScale: {borderColor: css('--bd')},
    timeScale: {borderColor: css('--bd'), timeVisible: true, secondsVisible: false}, crosshair: {mode: 0}, localization: {locale: 'vi-VN'}}, opt));
  charts.push(c); return c;
}
function xoaCharts() { charts.forEach(c => { try { c.remove(); } catch (e) {} }); charts = []; }

/* ---------- Tổng quan ---------- */
function daoHan(y, m) { const d = new Date(y, m, 1); let n = 0; while (true) { if (d.getDay() === 4 && ++n === 3) return d; d.setDate(d.getDate() + 1); } }
async function tongQuan() {
  const d = await api('/api/ma');
  const the = [...(d.chi_so || []).slice(0, 4), ...(d.phai_sinh || []).slice(0, 1), ...(d.fx || []).filter(x => x.ma === 'USDVND=X' || x.ma === 'DX-Y.NYB'), ...(d.hang_hoa || []).filter(x => x.ma === 'GC=F')];
  let tab = nho('tq_tab') || 'cs';
  M.innerHTML = `<div class="grid k8">${the.map(x => `<div class="card kpi hov" data-ma="${x.ma}"><div class="l">${ten(x.ma)}</div><div class="v">${so(x.gia)}</div><div class="s">${pct(x.pct)}</div></div>`).join('')}</div>
  <div class="grid" style="grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);padding-top:0" id="tqg">
   <div class="card"><div class="tabs" style="padding:0 0 8px">${[['cs', 'Chứng khoán cơ sở'], ['ps', 'Phái sinh'], ['cw', 'Chứng quyền'], ['fx', 'Vàng, ngoại hối']].map(([k, t]) => `<button class="pill ${k === tab ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div><div id="tqtab"></div></div>
   <div style="display:flex;flex-direction:column;gap:10px;min-width:0">
    <div class="card"><div style="display:flex;gap:6px;align-items:center"><h3 style="margin:0">So sánh hiệu suất chỉ số (gốc = 100)</h3><span style="margin-left:auto" id="kyss"></span></div><div id="ss" style="height:280px"></div><div id="ssl" style="font-size:13px"></div></div>
    <div class="card"><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Xếp hạng ngành ICB</h3><span class="mut" style="font-size:12px">bình quân theo GTGD · bấm ngành để xem mã</span><span style="display:flex;gap:2px;border:1px solid var(--bd);border-radius:7px;padding:1px;margin-left:auto"><button class="pill" data-kieu-ng="cot" style="border:0;padding:3px 8px;font-size:12px">▤ Thanh</button><button class="pill" data-kieu-ng="duong" style="border:0;padding:3px 8px;font-size:12px">📈 Đường</button></span><span id="kyng"></span></div><div id="xhn" style="margin-top:6px"></div></div>
   </div></div>`;
  M.onclick = e => { const r = e.target.closest('[data-ma]'); if (r) location.hash = '#bieu-do/' + encodeURIComponent(r.dataset.ma); };
  const kyPills = (el, ds, cur, f) => { el.innerHTML = ds.map(k => `<button class="pill ${k === cur ? 'on' : ''}" data-ky="${k}" style="padding:3px 8px;font-size:12px">${k}</button>`).join(' ');
    el.onclick = e => { const b = e.target.closest('[data-ky]'); if (!b) return; e.stopPropagation(); el.querySelectorAll('[data-ky]').forEach(x => x.classList.toggle('on', x === b)); f(b.dataset.ky); }; };
  // -- so sánh hiệu suất
  const c = moChart($('#ss'), {timeScale: {timeVisible: false}}); const mau = ['#0040c0', '#d6336c', '#2e8b57', '#e0962a', '#8c6bb1', '#17a2b8'];
  const cs = {}; for (const x of d.chi_so || []) cs[x.ma] = await api(`/api/nen?ma=${x.ma}&khung=1D`);
  const ss = {}; Object.keys(cs).forEach((m, i) => ss[m] = c.addLineSeries({color: mau[i % mau.length], lineWidth: 2, priceLineVisible: false, lastValueVisible: false}));
  const veSS = ky => { const ngay = {'1M': 31, '3M': 92, '6M': 183, '1Y': 365, '3Y': 1096}[ky]; const now = Date.now() / 1000; let leg = [];
    Object.entries(cs).forEach(([m, n], i) => { const a = ky === 'YTD' ? n.filter(r => new Date(r.time * 1000).getFullYear() === new Date().getFullYear()) : n.filter(r => r.time >= now - ngay * 86400);
      if (!a.length) { ss[m].setData([]); return; } ss[m].setData(a.map(r => ({time: r.time, value: r.close / a[0].close * 100})));
      leg.push(`<span style="color:${mau[i % mau.length]};margin-right:12px">━ ${m} ${pct((a.at(-1).close / a[0].close - 1) * 100)}</span>`); });
    c.timeScale().fitContent(); $('#ssl').innerHTML = leg.join(''); nho('tq_ss', ky); };
  kyPills($('#kyss'), ['1M', '3M', '6M', 'YTD', '1Y', '3Y'], nho('tq_ss') || '1Y', veSS); veSS(nho('tq_ss') || '1Y');
  // -- xếp hạng ngành
  let kieuNg = nho('tq_kng') || 'cot';
  const MAUNG = ['#0040c0', '#d6336c', '#2e8b57', '#e0962a', '#8c6bb1', '#17a2b8', '#c0392b', '#7a8794', '#b5651d', '#1abc9c', '#9b59b6', '#f39c12', '#2c3e50', '#e84393', '#00b894', '#6c5ce7', '#d35400', '#636e72', '#0984e3'];
  const veNg = async ky => { nho('tq_ng', ky); document.querySelectorAll('[data-kieu-ng]').forEach(b => b.classList.toggle('on', b.dataset.kieuNg === kieuNg));
    if (kieuNg === 'duong') {
      const r = await api('/api/chi_so_nganh?ky=' + (ky === '1D' ? '1W' : ky));
      if (!r.length) { $('#xhn').innerHTML = '<div class="mut" style="font-size:13px">Chưa có dữ liệu ngành.</div>'; return; }
      let an = new Set(JSON.parse(nho('tq_ng_an') || '[]'));
      $('#xhn').innerHTML = `<div id="xhnc" style="height:300px"></div><div id="xhnl" style="display:flex;flex-wrap:wrap;gap:2px 10px;font-size:12px;margin-top:6px"></div>
        <div class="mut" style="font-size:11px;margin-top:4px">Gốc 100 đầu kỳ${ky === '1D' ? ' (1D xem theo 1W)' : ''} · bấm tên ngành để ẩn/hiện · bấm đúp để xem riêng ngành đó</div>`;
      const ch = moChart($('#xhnc'), {timeScale: {timeVisible: false}}), se = {};
      r.forEach((x, i) => { se[x.id] = ch.addLineSeries({color: MAUNG[i % MAUNG.length], lineWidth: 2, priceLineVisible: false, lastValueVisible: false, title: '', visible: !an.has(x.id)}); se[x.id].setData(x.data); });
      ch.timeScale().fitContent();
      const veL = () => $('#xhnl').innerHTML = r.map((x, i) => `<span data-ngl="${x.id}" style="cursor:pointer;white-space:nowrap;${an.has(x.id) ? 'opacity:.35' : ''}"><b style="color:${MAUNG[i % MAUNG.length]}">━</b> ${x.ten} <b class="${x.cuoi >= 0 ? 'up' : 'dn'}">${x.cuoi >= 0 ? '+' : ''}${so(x.cuoi)}%</b></span>`).join('');
      veL();
      const luu = () => { nho('tq_ng_an', JSON.stringify([...an])); r.forEach(x => se[x.id].applyOptions({visible: !an.has(x.id)})); veL(); };
      $('#xhnl').onclick = e => { const t = e.target.closest('[data-ngl]'); if (!t) return; e.stopPropagation(); const id = t.dataset.ngl; an.has(id) ? an.delete(id) : an.add(id); luu(); };
      $('#xhnl').ondblclick = e => { const t = e.target.closest('[data-ngl]'); if (!t) return; e.stopPropagation(); const id = t.dataset.ngl;
        an = an.size === r.length - 1 && !an.has(id) ? new Set() : new Set(r.map(x => x.id).filter(k => k !== id)); luu(); };
      return;
    }
    const r = await api('/api/xep_hang_nganh?ky=' + ky);
    if (!r.length) { $('#xhn').innerHTML = '<div class="mut" style="font-size:13px">Chưa có dữ liệu ngành. App sẽ tự tải lúc chốt ngày 16h05 (hoặc chạy tai_toan_thi_truong.bat).</div>'; return; }
    const mx = Math.max(...r.map(x => Math.abs(x.pct)), 0.01);
    const bo = [...new Set(r.flatMap(x => x.bo_qua || []))];
    $('#xhn').innerHTML = (bo.length ? `<div class="mut" style="font-size:11.5px;padding:2px 2px 6px">Đã loại khỏi bình quân (biến động bất thường, nghi sai dữ liệu): ${bo.join(', ')} · chạy sua_gia.bat để kiểm tra</div>` : '') + r.map((x, i) => `<div class="hov" data-nganh="${x.id}" style="display:grid;grid-template-columns:22px minmax(0,1.3fr) minmax(0,2fr) 62px 64px;gap:6px;align-items:center;font-size:13px;padding:3px 2px;border-radius:5px">
      <span class=mut>${i + 1}</span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.ten}</span>
      <div style="position:relative;height:12px"><div style="position:absolute;left:50%;top:-2px;bottom:-2px;width:1px;background:var(--bd)"></div><div style="position:absolute;${x.pct >= 0 ? 'left:50%' : 'right:50%'};width:${Math.abs(x.pct) / mx * 50}%;height:12px;border-radius:2px;background:${x.pct >= 0 ? css('--up') : css('--dn')}"></div></div>
      <b style="text-align:right" class="${x.pct >= 0 ? 'up' : 'dn'}">${x.pct > 0 ? '+' : ''}${so(x.pct)}%</b><span class=mut style="text-align:right">${x.tang}↑ ${x.giam}↓</span></div>`).join('');
  };
  kyPills($('#kyng'), ['1D', '1W', '1M', '3M', 'YTD', '1Y'], nho('tq_ng') || '1D', veNg); veNg(nho('tq_ng') || '1D');
  document.querySelectorAll('[data-kieu-ng]').forEach(b => b.onclick = e => { e.stopPropagation(); kieuNg = b.dataset.kieuNg; nho('tq_kng', kieuNg); veNg(nho('tq_ng') || '1D'); });
  $('#xhn').onclick = e => { const r = e.target.closest('[data-nganh]'); if (!r) return; e.stopPropagation(); nho('tq_nhom', r.dataset.nganh); tab = 'cs'; moTab(); };
  // -- các thẻ bên trái
  async function moTab() {
    nho('tq_tab', tab); document.querySelectorAll('#tqg [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab)); const T = $('#tqtab');
    if (tab === 'cs') {
      const nh = await api('/api/nhom_bang_gia'); let nhom = nho('tq_nhom') || 'ngan_hang';
      T.innerHTML = `<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><select class="pill" id="nhom"><optgroup label="Nhóm">${nh.filter(x => !x.icb).map(x => `<option value="${x.id}">${x.ten} (${x.n})</option>`).join('')}</optgroup>
        <optgroup label="Ngành ICB">${nh.filter(x => x.icb).map(x => `<option value="${x.id}">${x.ten} (${x.n})</option>`).join('')}</optgroup></select>
        <input id="timma" class="pill" placeholder="Tìm mã…" style="width:110px"><span class="mut" style="margin-left:auto;font-size:12px" id="dem"></span></div><div style="max-height:620px;overflow:auto"><table id="bang"></table></div>`;
      $('#nhom').value = nhom; let rows = [];
      const ve = () => { const tk = $('#timma').value.trim().toUpperCase(); const a = rows.filter(x => !tk || x.ma.includes(tk)); $('#dem').textContent = `${a.length} mã`;
        $('#bang').innerHTML = `<tr><th>Mã</th><th>Sàn</th><th class=r>Giá</th><th class=r>±</th><th class=r>%</th><th class=r>1 tháng</th><th class=r>KL</th><th class=r>GTGD 20p (tỷ)</th><th>20 phiên</th></tr>` +
          a.map(x => `<tr class="hov" data-ma="${x.ma}" title="${x.ten} · ${x.nganh}"><td><b>${x.ma}</b></td><td class=mut>${x.san}</td><td class=r>${so(x.gia)}</td><td class=r>${x.truoc ? `<span class="${x.gia > x.truoc ? 'up' : x.gia < x.truoc ? 'dn' : 'ref'}">${so(x.gia - x.truoc)}</span>` : '–'}</td><td class=r>${pct(x.pct)}</td><td class=r>${pct(x.pct1m)}</td><td class=r>${x.kl == null ? '–' : so(x.kl, 0)}</td><td class=r>${x.gtgd == null ? '–' : so(x.gtgd, 1)}</td><td>${spark(x.spark)}</td></tr>`).join(''); };
      const tai = async () => { nhom = $('#nhom').value; nho('tq_nhom', nhom); $('#bang').innerHTML = '<tr><td class=mut>Đang tải…</td></tr>'; rows = await api('/api/bang_gia?nhom=' + nhom); ve(); };
      $('#nhom').onchange = tai; $('#timma').oninput = ve; tai();
    } else if (tab === 'ps') {
      const vn30 = (d.chi_so || []).find(x => x.ma === 'VN30'), now = new Date(); let y = now.getFullYear(), m = now.getMonth(); if (now > daoHan(y, m)) m++;
      const qm = k => { let x = k + 2; while (x % 3 !== 0) x++; return x - 1; };   // tháng quý (0-index: 2,5,8,11) sau tháng k
      const thang = [m, m + 1]; thang.push(qm(m + 1)); thang.push(thang[2] + 3);
      const dh = i => { const mm = thang[i]; return daoHan(y + Math.floor(mm / 12), mm % 12); };
      T.innerHTML = `<table><tr><th>Hợp đồng</th><th class=r>Giá</th><th class=r>%</th><th class=r>Basis</th><th>Đáo hạn</th><th class=r>Còn (ngày)</th><th>20 phiên</th></tr>${(d.phai_sinh || []).map((x, i) => { const t = dh(i);
        return `<tr class="hov" data-ma="${x.ma}"><td><b>${x.ma}</b></td><td class=r>${so(x.gia, 1)}</td><td class=r>${pct(x.pct)}</td><td class="r ${x.gia - vn30?.gia >= 0 ? 'up' : 'dn'}">${vn30 ? so(x.gia - vn30.gia, 1) : '–'}</td><td>${t.toLocaleDateString('vi-VN')}</td><td class=r>${Math.ceil((t - now) / 864e5)}</td><td>${spark(x.spark)}</td></tr>`; }).join('')}</table>
        <div class="mut" style="font-size:12px;margin-top:6px">Basis = giá hợp đồng − VN30 (${vn30 ? so(vn30.gia) : '–'}). Đáo hạn: thứ Năm tuần thứ 3 của tháng.</div><div id="psc" style="height:300px;margin-top:8px"></div>`;
      const pc = moChart($('#psc'), {timeScale: {timeVisible: false}}); const a = await api('/api/nen?ma=VN30F1M&khung=1D'), b = await api('/api/nen?ma=VN30&khung=1D');
      pc.addLineSeries({color: css('--ac'), lineWidth: 2}).setData(a.slice(-250).map(r => ({time: r.time, value: r.close}))); pc.addLineSeries({color: '#9ca3af', lineWidth: 1.5}).setData(b.slice(-250).map(r => ({time: r.time, value: r.close}))); pc.timeScale().fitContent();
    } else if (tab === 'cw') {
      const cw = await api('/api/chung_quyen'); let loc = nho('cw_loc') || '';
      if (!cw.length) { T.innerHTML = '<div class="soon" style="padding:30px">Chưa có chứng quyền. App lấy danh sách từ SSI (khóa trong cai_dat.yaml) hoặc file chung_quyen.csv lúc chốt ngày 16h05.</div>'; return; }
      const csl = [...new Set(cw.map(x => x.ma_co_so))].sort();
      T.innerHTML = `<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><select class="pill" id="cwcs"><option value="">Tất cả mã cơ sở (${cw.length})</option>${csl.map(m => `<option value="${m}">${m} (${cw.filter(x => x.ma_co_so === m).length})</option>`).join('')}</select><span class="mut" style="font-size:12px;margin-left:auto">Hòa vốn = giá thực hiện + giá CW × tỷ lệ · đòn bẩy = giá cơ sở ÷ (giá CW × tỷ lệ)</span></div><div style="max-height:620px;overflow:auto"><table id="cwb"></table></div>`;
      const ve = () => { const a = cw.filter(x => !loc || x.ma_co_so === loc);
        $('#cwb').innerHTML = `<tr><th>Mã CW</th><th>Cơ sở</th><th class=r>Giá CW</th><th class=r>%</th><th class=r>Giá cơ sở</th><th class=r>Giá TH</th><th class=r>Tỷ lệ</th><th class=r>Còn (ngày)</th><th>Trạng thái</th><th class=r>Hòa vốn</th><th class=r>Cần tăng</th><th class=r>Đòn bẩy</th></tr>` +
          a.map(x => `<tr class="hov" data-ma="${x.ma}" title="${x.ten || ''} · đáo hạn ${x.dao_han}"><td><b>${x.ma}</b></td><td>${x.ma_co_so}</td><td class=r>${so(x.gia)}</td><td class=r>${pct(x.pct)}</td><td class=r>${so(x.gia_cs)}</td><td class=r>${so(x.gia_th)}</td><td class=r>${so(x.ty_le, 2)}</td><td class=r>${x.con_ngay ?? '–'}</td><td class="${x.trang_thai?.startsWith('Có') ? 'up' : 'mut'}">${x.trang_thai || '–'}</td><td class=r>${so(x.hoa_von)}</td><td class=r>${x.can_tang == null ? '–' : pct(x.can_tang)}</td><td class=r>${x.don_bay == null ? '–' : so(x.don_bay, 1) + '×'}</td></tr>`).join(''); };
      $('#cwcs').value = loc; $('#cwcs').onchange = e => { loc = e.target.value; nho('cw_loc', loc); ve(); }; ve();
    } else {
      const tg = await api('/api/ty_gia'); const bang = (ds, nh) => `<h3 style="margin:8px 0 4px">${nh}</h3><table><tr><th>Mã</th><th class=r>Giá</th><th class=r>%</th><th>20 phiên</th></tr>${ds.map(x => `<tr class="hov" data-ma="${x.ma}"><td><b>${ten(x.ma)}</b> <span class=mut style="font-size:12px">${x.ma}</span></td><td class=r>${so(x.gia, x.gia > 100 ? 2 : 4)}</td><td class=r>${pct(x.pct)}</td><td>${spark(x.spark)}</td></tr>`).join('')}</table>`;
      T.innerHTML = bang(d.hang_hoa || [], 'Hàng hóa (yfinance)') + bang(d.fx || [], 'Ngoại hối (yfinance)') + bang(d.tp_my || [], 'Lợi suất TPCP Mỹ, % (yfinance)') +
        `<h3 style="margin:10px 0 4px">Tỷ giá Vietcombank ${tg[0] ? `<span class="mut" style="font-weight:400;font-size:12px">${tg[0].ngay}</span>` : ''}</h3><table><tr><th>Mã</th><th class=r>Mua</th><th class=r>Chuyển khoản</th><th class=r>Bán</th></tr>${tg.filter(x => ['USD', 'EUR', 'JPY', 'CNY', 'GBP', 'AUD', 'SGD', 'KRW'].includes(x.ma)).map(x => `<tr><td><b>${x.ma}</b></td><td class=r>${so(x.mua, 0)}</td><td class=r>${so(x.chuyen_khoan, 0)}</td><td class=r>${so(x.ban, 0)}</td></tr>`).join('')}</table>`;
    }
  }
  document.querySelectorAll('#tqg [data-tab]').forEach(b => b.onclick = e => { e.stopPropagation(); tab = b.dataset.tab; moTab(); });
  moTab();
}

/* ---------- Biểu đồ ---------- */
const KHUNG = [['30m', '30 phút'], ['1H', '1 giờ'], ['4H', '4 giờ'], ['1D', '1 ngày'], ['1W', '1 tuần'], ['1M', '1 tháng'], ['1Q', '1 quý'], ['1Y', '1 năm']];
function ma_(a, n) { const o = []; let s = 0; a.forEach((r, i) => { s += r.close; if (i >= n) s -= a[i - n].close; if (i >= n - 1) o.push({time: r.time, value: s / n}); }); return o; }
function emaA(v, n) { const k = 2 / (n + 1), o = []; let e = null; v.forEach((x, i) => { e = e == null ? x : x * k + e * (1 - k); o.push(i >= n - 1 ? e : null); }); return o; }
function rsiA(v, n = 14) { const o = [null]; let up = 0, dn = 0; for (let i = 1; i < v.length; i++) { const d = v[i] - v[i - 1], u = Math.max(d, 0), w = Math.max(-d, 0);
  if (i <= n) { up += u / n; dn += w / n; o.push(i === n ? 100 - 100 / (1 + up / (dn || 1e-9)) : null); } else { up = (up * (n - 1) + u) / n; dn = (dn * (n - 1) + w) / n; o.push(100 - 100 / (1 + up / (dn || 1e-9))); } } return o; }
function haA(a) { const o = []; a.forEach((r, i) => { const c = (r.open + r.high + r.low + r.close) / 4, op = i ? (o[i - 1].o + o[i - 1].c) / 2 : (r.open + r.close) / 2; o.push({o: op, c}); }); return o.map(x => x.c); }
const CB = [['ma20', 'MA20', '#8c6bb1'], ['ma50', 'MA50', '#e0962a'], ['ma200', 'MA200', '#c0392b'], ['bb', 'Bollinger', '#17a2b8'], ['rsi', 'RSI', ''], ['rsiha', 'RSI HA', ''], ['macd', 'MACD', '']];
const SVGI = {
  tro: '<path d="M5 3l14.5 8.2-6.3 1.7L9.8 19.6z"/>',
  xu_huong: '<path d="M4.5 19L19.5 5"/><circle cx="4.5" cy="19" r="1.8"/><circle cx="19.5" cy="5" r="1.8"/>',
  tia: '<path d="M4.5 19L21 4"/><circle cx="4.5" cy="19" r="1.8"/>',
  ngang: '<path d="M3 12h18"/><circle cx="8" cy="12" r="1.8"/>',
  doc: '<path d="M12 3v18"/><circle cx="12" cy="8" r="1.8"/>',
  kenh: '<path d="M3 15.5L16 4"/><path d="M8 20L21 8.5"/>',
  fibo: '<path d="M3 5h18M3 9.3h18M3 13.6h18M3 18h18"/>',
  hcn: '<rect x="4" y="6.5" width="16" height="11" rx="1"/>',
  elip: '<ellipse cx="12" cy="12" rx="8.2" ry="6"/>',
  brush: '<path d="M4 20c3.6 0 2.8-4.6 5.8-7.8C12.8 9 16 6.4 20 4"/>',
  mui_ten: '<path d="M4 19.5L18.5 5.5"/><path d="M11.5 5.5h7.5v7.5"/>',
  text: '<path d="M5 6.5h14"/><path d="M12 6.5v12"/>',
  thuoc: '<path d="M3 12h18"/><path d="M6 8.5v7M18 8.5v7"/>',
  long: '<path d="M12 4.5l4.5 5.5h-2.7v9.5h-3.6V10H7.5z"/>',
  short: '<path d="M12 19.5L7.5 14h2.7V4.5h3.6V14h2.7z"/>',
  canh_bao: '<path d="M6 16.5v-5a6 6 0 1112 0v5l1.6 1.8H4.4z"/><path d="M10 21h4"/>',
  nc: '<path d="M7 4v8a5 5 0 0010 0V4"/><path d="M7 9h4M13 9h4"/>',
  khoa: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.2 10.5V7.4a3.8 3.8 0 117.6 0v3.1"/>',
  an: '<path d="M2.5 12S6.4 5.5 12 5.5 21.5 12 21.5 12 17.6 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  xoa1: '<path d="M8.5 6.5h12v11h-12L3.5 12z"/><path d="M12 10l5 4M17 10l-5 4"/>',
  xoaht: '<path d="M4 7h16"/><path d="M9.5 7V4h5v3"/><path d="M6.5 7l1 13h9l1-13"/>',
  sk: '<path d="M12 3.2l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.9l-5.8 3.1 1.1-6.4-4.7-4.6 6.5-.9z"/>',
  hoantac: '<path d="M8.5 7.5H4.5v-4"/><path d="M4.8 7.6a8 8 0 1 1 .6 8.8"/>',
  lamlai: '<path d="M15.5 7.5h4v-4"/><path d="M19.2 7.6a8 8 0 1 0-.6 8.8"/>',
  nen: '<path d="M8 4v16M8 7.5h0M16 4v16"/><rect x="5.6" y="7.5" width="4.8" height="9" rx="1"/><rect x="13.6" y="5.5" width="4.8" height="11" rx="1"/>',
  duong: '<path d="M3 17l5-6 4 3.5 4-7 5 4.5"/>',
  vung: '<path d="M3 17l5-6 4 3.5 4-7 5 4.5V21H3z"/>',
  thanh: '<path d="M7 5v14M7 9h3M4 13h3M17 5v14M17 8h3M14 15h3"/>',
  caidat: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>'
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${SVGI[k] || ''}</svg>`;
const CONGCU = [['tro', 'Chọn / di chuyển (Esc)'], ['xu_huong', 'Đường xu hướng'], ['tia', 'Tia – kéo dài một phía'],
  ['ngang', 'Đường ngang'], ['doc', 'Đường dọc'], ['kenh', 'Kênh song song'], ['fibo', 'Fibonacci thoái lui'],
  ['hcn', 'Hình chữ nhật'], ['elip', 'Hình elip'], ['brush', 'Vẽ tay'], ['mui_ten', 'Mũi tên'],
  ['text', 'Ghi chú trên biểu đồ'], ['thuoc', 'Thước đo'], ['long', 'Vị thế mua'], ['short', 'Vị thế bán'], ['canh_bao', 'Cảnh báo giá']];
const SO_DIEM = {ngang: 1, doc: 1, canh_bao: 1, text: 1, xu_huong: 2, tia: 2, mui_ten: 2, thuoc: 2, fibo: 2, hcn: 2, elip: 2, long: 2, short: 2, kenh: 3};
const LOAI_BD = [['nen', 'Nến', 'nen'], ['nen_rong', 'Nến rỗng', 'nen'], ['thanh', 'Thanh OHLC', 'thanh'],
  ['duong', 'Đường', 'duong'], ['vung', 'Vùng', 'vung'], ['ha', 'Heikin Ashi', 'nen']];
const DAI = [['1D', 1], ['5D', 5], ['1M', 30], ['3M', 90], ['6M', 180], ['YTD', 0], ['1Y', 365], ['5Y', 1825], ['Tất cả', -1]];
const FIB = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
async function bieuDo(maChon) {
  const d = await api('/api/ma'); let nhom = nho('bd_nhom') || 'ngan_hang', khung = nho('bd_khung') || '1D';
  let bat = new Set(JSON.parse(nho('bd_cb') || '["ma20","ma50"]')), fileCB = nho('bd_cbf') || 'chi_bao_mau.py';
  let duoiTab = nho('bd_duoi') || '', cong = 'tro', hinh = [], chonH = null, keo = null, namCham = nho('bd_nc') === '1', khoa = nho('bd_khoa') === '1', anVe = nho('bd_anve') === '1', hienSK = nho('bd_sk') !== '0';
  const tatCa = Object.values(d).flat(); maChon = maChon || nho('bd_ma') || (d.ngan_hang || [])[0]?.ma || 'VCB';
  const gonT = nho('bd_gon') === '1', gonP = nho('bd_gonp') === '1';
  M.innerHTML = `<div class="bd3" id="bd" style="display:grid;grid-template-columns:${gonT ? '46px' : '250px'} minmax(0,1fr) ${gonP ? '0px' : '250px'};height:100%;min-height:0">
   <aside class="wl ${gonT ? 'gon' : ''}" id="wlT"><div style="display:flex;padding:8px 8px 0;gap:4px"><button class="pill" id="gon" title="Thu gọn danh sách">☰</button></div>
   <div class="loai">${Object.keys(d).map(k => `<button class="pill ${k === nhom ? 'on' : ''}" data-nhom="${k}">${NHOM[k] || k}</button>`).join('')}</div>
   <input id="tim" placeholder="Gõ mã… (Enter để mở)"><div style="display:flex;gap:4px;padding:0 8px 6px"><input id="themma" class="pill" placeholder="Thêm mã vào danh sách" style="flex:1;min-width:0"><button class="pill" id="themnut" title="Thêm mã (cách nhau dấu phẩy)">+</button></div><div class="ds"><table id="wl"></table></div></aside>
   <section class="chartwrap"><div class="tvhdr">
   <span class="sym"><b id="tvten">…</b><span class="meta" id="tvmeta"></span></span>
   <span class="ohlc" id="tvohlc"></span>
   <span class="rt">
     <select class="tvbtn" id="khung">${KHUNG.map(([k, t]) => `<option value="${k}" ${k === khung ? 'selected' : ''}>${t}</option>`).join('')}</select>
     <button class="tvbtn" id="tvloai" title="Kiểu biểu đồ">${ic('nen')}</button>
     <span class="tvsep"></span>
     ${CB.map(([k, t, c]) => `<button class="tvbtn ${bat.has(k) ? 'on' : ''}" data-cb="${k}">${c ? `<b style="color:${c}">━</b> ` : ''}${t}</button>`).join('')}
     <span class="tvsep"></span>
     <button class="tvbtn" id="gon2" title="Thu/mở cả 2 cột">⇔ Gọn 2 cột</button>
     <a class="tvbtn" id="tv" target="_blank" style="text-decoration:none">TradingView ↗</a></span></div>
   <div style="display:flex;flex:1;min-height:0">
     <div class="vebar">${CONGCU.map(([k, t]) => `<button data-cc="${k}" class="${k === cong ? 'on' : ''}" title="${t}">${ic(k)}</button>`).join('')}
       <div class="sep"></div>
       <button data-ve="hoantac" title="Hoàn tác (Ctrl+Z)">${ic('hoantac')}</button><button data-ve="lamlai" title="Làm lại (Ctrl+Y)">${ic('lamlai')}</button>
       <div class="sep"></div><button data-ve="nc" class="${namCham ? 'on' : ''}" title="Nam châm: bám giá O/H/L/C">${ic('nc')}</button>
       <button data-ve="khoa" class="${khoa ? 'on' : ''}" title="Khóa hình vẽ">${ic('khoa')}</button><button data-ve="an" class="${anVe ? 'on' : ''}" title="Ẩn/hiện hình vẽ">${ic('an')}</button>
       <button data-ve="xoa1" title="Xóa hình đang chọn (Delete)">${ic('xoa1')}</button><button data-ve="xoaht" title="Xóa tất cả hình của mã này">${ic('xoaht')}</button>
       <div class="sep"></div><button data-ve="sk" class="${hienSK ? 'on' : ''}" title="Hiện/ẩn sự kiện quyền (cổ tức, phát hành, ĐHCĐ)">${ic('sk')}</button></div>
     <div style="flex:1;min-width:0;display:flex;flex-direction:column">
       <div class="chartbox"><div id="chart" style="position:absolute;inset:0"></div><svg id="veSvg"></svg></div>
       <div id="chart2" style="height:150px;display:none;border-top:1px solid var(--bd)"></div>
       <div class="tvfoot">${DAI.map(([k]) => `<button data-dai="${k}">${k}</button>`).join('')}
         <span class="dh" id="tvdh"></span></div></div></div>
   <div class="duoi" id="duoi" style="${duoiTab ? 'height:260px' : ''}"><div class="dtab">
     ${[['tin_hieu', 'Tín hiệu'], ['lich_su', 'Lịch sử giá'], ['khoi_ngoai', 'Khối ngoại'], ['ghi_chu', 'Ghi chú'], ['canh_bao', 'Cảnh báo'], ['code', '{ } Code chỉ báo']].map(([k, t]) => `<button class="pill ${k === duoiTab ? 'on' : ''}" data-du="${k}">${t}</button>`).join('')}
     <span class="mut" style="margin-left:auto;font-size:12px" id="dmsg"></span></div><div class="dnd" id="dnd" style="${duoiTab ? '' : 'display:none'}"></div></div>
   </section>
   <aside id="cn" style="border-left:1px solid var(--bd);overflow:auto;padding:8px;${gonP ? 'display:none' : ''}"><div style="display:flex;align-items:center;gap:6px"><b>Cùng ngành</b><button class="pill" id="gonp" style="margin-left:auto;padding:2px 8px" title="Thu gọn">›</button></div><div id="cnt" class="mut" style="font-size:12px;margin:2px 0 6px"></div><table id="cnb" style="font-size:13px"></table></aside></div>`;
  const veWL = () => { $('#wl').innerHTML = (d[nhom] || []).map(x => `<tr class="hov" data-ma="${x.ma}" style="${x.ma === maChon ? 'background:var(--acbg)' : ''}"><td><b>${ten(x.ma)}</b></td><td class=r>${so(x.gia)}</td><td class=r>${pct(x.pct)}</td><td style="width:18px"><span class="mut xma" data-xma="${x.ma}" title="Bỏ khỏi danh sách" style="cursor:pointer;opacity:.45">✕</span></td></tr>`).join(''); };
  veWL();
  const themMa = async () => { const v = $('#themma').value.trim(); if (!v) return;
    const r = await post('/api/nhom', {nhom, them: v});
    $('#themma').value = ''; toast(r.da_them.length ? `Đã thêm ${r.da_them.join(', ')} – đang tải dữ liệu…` : (r.bo_qua.join('; ') || 'Không thêm được'));
    setTimeout(async () => { const d2 = await api('/api/ma'); Object.assign(d, d2); veWL(); }, r.da_them.length ? 6000 : 300); };
  $('#themnut').onclick = themMa; $('#themma').onkeydown = e => { if (e.key === 'Enter') themMa(); };
  $('#bd').onclick = e => {
    const n = e.target.closest('[data-nhom]'); if (n) { nhom = n.dataset.nhom; nho('bd_nhom', nhom); document.querySelectorAll('[data-nhom]').forEach(b => b.classList.toggle('on', b === n)); veWL(); return; }
    const x = e.target.closest('[data-xma]');
    if (x) { e.stopPropagation(); if (!confirm(`Bỏ ${x.dataset.xma} khỏi danh sách ${NHOM[nhom] || nhom}?`)) return;
      post('/api/nhom', {nhom, bo: x.dataset.xma}).then(async r2 => { if (r2.bo_qua.length) toast(r2.bo_qua.join('; ')); const d2 = await api('/api/ma'); Object.assign(d, d2); veWL(); }); return; }
    const r = e.target.closest('tr[data-ma]'); if (r) { maChon = r.dataset.ma; veWL(); tai(); }
  };
  const datCot = (t, p) => { nho('bd_gon', t ? '1' : '0'); nho('bd_gonp', p ? '1' : '0'); $('#bd').style.gridTemplateColumns = `${t ? '46px' : '250px'} minmax(0,1fr) ${p ? '0px' : '250px'}`; $('#wlT').classList.toggle('gon', t); $('#cn').style.display = p ? 'none' : ''; setTimeout(veLai, 60); };
  $('#gon').onclick = () => datCot(nho('bd_gon') !== '1', nho('bd_gonp') === '1');
  $('#gonp').onclick = () => datCot(nho('bd_gon') === '1', true);
  $('#gon2').onclick = () => { const g = !(nho('bd_gon') === '1' && nho('bd_gonp') === '1'); datCot(g, g); };
  $('#tim').onkeydown = e => { if (e.key === 'Enter') { maChon = e.target.value.trim().toUpperCase(); tai(); } };
  $('#khung').onchange = e => { khung = e.target.value; nho('bd_khung', khung); tai(); };
  const c = moChart($('#chart'));
  let loaiBD = nho('bd_loai') || 'nen';
  const haFull = (r) => { const o = []; let po = null, pc = null;
    r.forEach(x => { const hc = (x.open + x.high + x.low + x.close) / 4;
      const ho = po == null ? (x.open + x.close) / 2 : (po + pc) / 2;
      o.push({time: x.time, open: ho, high: Math.max(x.high, ho, hc), low: Math.min(x.low, ho, hc), close: hc});
      po = ho; pc = hc; });
    return o; };
  const duLieuChinh = () => loaiBD === 'ha' ? haFull(a) : (loaiBD === 'duong' || loaiBD === 'vung') ? a.map(r => ({time: r.time, value: r.close})) : a;
  const taoChinh = () => { const U = css('--up'), D = css('--dn');
    if (loaiBD === 'thanh') return c.addBarSeries({upColor: U, downColor: D, thinBars: false});
    if (loaiBD === 'duong') return c.addLineSeries({color: css('--ac'), lineWidth: 2});
    if (loaiBD === 'vung') return c.addAreaSeries({lineColor: css('--ac'), topColor: css('--ac') + '55', bottomColor: css('--ac') + '08', lineWidth: 2});
    const rong = loaiBD === 'nen_rong';
    return c.addCandlestickSeries({upColor: rong ? 'rgba(0,0,0,0)' : U, downColor: rong ? 'rgba(0,0,0,0)' : D,
      borderVisible: true, borderUpColor: U, borderDownColor: D, wickUpColor: U, wickDownColor: D}); };
  let nen = taoChinh();
  const kl = c.addHistogramSeries({priceFormat: {type: 'volume'}, priceScaleId: 'kl'}); c.priceScale('kl').applyOptions({scaleMargins: {top: .82, bottom: 0}});
  const chuanHoaNen = () => nen.priceScale().applyOptions({scaleMargins: {top: .06, bottom: .22}});
  chuanHoaNen();
  const L = o => c.addLineSeries({lineWidth: 1.5, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, ...o});
  const sMa = {ma20: L({color: '#8c6bb1'}), ma50: L({color: '#e0962a'}), ma200: L({color: '#c0392b'})}, sBB = [L({color: '#17a2b8', lineStyle: 2}), L({color: '#17a2b8'}), L({color: '#17a2b8', lineStyle: 2})];
  let c2 = null, sCode = [], a = [], codeLines = [], mkSK = [], mkKhac = [];
  const datMK = (extra) => { if (extra !== undefined) mkKhac = extra || [];
    nen.setMarkers([...(hienSK ? mkSK : []), ...mkKhac].sort((p, q) => p.time - q.time)); };
  const MAU2 = ['#0e8a6a', '#d6336c', '#e0962a', '#8c6bb1', '#17a2b8'];
  /* ----- toạ độ ----- */
  const logicalOf = t => { if (!a.length) return 0; const n = a.length;
    if (t <= a[0].time) { const d0 = (a[1] ? a[1].time - a[0].time : 86400); return (t - a[0].time) / d0; }
    if (t >= a[n - 1].time) { const d0 = (a[n - 1].time - a[n - 2]?.time) || 86400; return n - 1 + (t - a[n - 1].time) / d0; }
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; a[m].time <= t ? lo = m : hi = m; }
    return lo + (t - a[lo].time) / ((a[hi].time - a[lo].time) || 1); };
  const timeOf = Lg => { if (!a.length) return 0; const n = a.length, i = Math.floor(Lg);
    if (i < 0) return Math.round(a[0].time + Lg * ((a[1] ? a[1].time - a[0].time : 86400)));
    if (i >= n - 1) { const d0 = (a[n - 1].time - a[n - 2]?.time) || 86400; return Math.round(a[n - 1].time + (Lg - (n - 1)) * d0); }
    return Math.round(a[i].time + (Lg - i) * (a[i + 1].time - a[i].time)); };
  const X = t => c.timeScale().logicalToCoordinate(logicalOf(t));
  const Y = p => nen.priceToCoordinate(p);
  const xToT = x => timeOf(c.timeScale().coordinateToLogical(x));
  const yToP = y => nen.coordinateToPrice(y);
  /* ----- hình vẽ ----- */
  const svg = $('#veSvg'); let luuHen = null, veTay = false, lsHinh = [], lsBo = [];
  const ngayVN = t => { const d2 = new Date((t + 7 * 3600) * 1000); return `${String(d2.getUTCDate()).padStart(2, '0')}/${String(d2.getUTCMonth() + 1).padStart(2, '0')}`; };
  const ghiNho = () => { lsHinh.push(JSON.stringify(hinh)); if (lsHinh.length > 60) lsHinh.shift(); lsBo = []; };
  const luuVe = () => { clearTimeout(luuHen); luuHen = setTimeout(() => post('/api/ve', {ma: maChon, hinh}), 500); };
  const nextId = () => Math.random().toString(36).slice(2, 9);
  const snap = (t, p) => { if (!namCham || !a.length) return p; const i = Math.max(0, Math.min(a.length - 1, Math.round(logicalOf(t)))); const r = a[i];
    return [r.open, r.high, r.low, r.close].reduce((b, v) => Math.abs(v - p) < Math.abs(b - p) ? v : b, r.close); };
  const E = (n, at) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in at) e.setAttribute(k, at[k]); return e; };
  function veLai() {
    const bb = $('#chart').getBoundingClientRect(); svg.setAttribute('width', bb.width); svg.setAttribute('height', bb.height); svg.innerHTML = '';
    svg.style.pointerEvents = cong === 'tro' ? 'none' : 'all';
    if (anVe) return;
    hinh.forEach(h => {
      const P = h.diem.map(q => ({x: X(q.t), y: Y(q.p)})); if (P.some(q => q.x == null || q.y == null)) return;
      const m = h.mau || css('--ac'), ch = chonH === h.id, w = ch ? 2.5 : 1.8, g = E('g', {});
      const them = (n, at, hit) => { const e = E(n, at); if (hit && !khoa) e.setAttribute('class', hit); g.appendChild(e); return e; };
      const chu = (x, y, t, col) => them('text', {x, y, fill: col || m, 'font-size': 12, 'font-family': 'Segoe UI,sans-serif'}).textContent = t;
      if (h.loai === 'ngang' || h.loai === 'canh_bao') {
        const dash = h.loai === 'canh_bao' ? '5 4' : '';
        them('line', {x1: 0, x2: bb.width, y1: P[0].y, y2: P[0].y, stroke: m, 'stroke-width': w, 'stroke-dasharray': dash}, 'hit');
        chu(6, P[0].y - 5, (h.loai === 'canh_bao' ? '🔔 ' : '') + so(h.diem[0].p) + (h.ghi_chu ? ' · ' + h.ghi_chu : ''));
      } else if (h.loai === 'doc') {
        them('line', {x1: P[0].x, x2: P[0].x, y1: 0, y2: bb.height, stroke: m, 'stroke-width': w}, 'hit');
        chu(P[0].x + 4, 14, ngayVN(h.diem[0].t));
      } else if (h.loai === 'tia') {
        const dx = P[1].x - P[0].x, dy = P[1].y - P[0].y, k = Math.max(bb.width, bb.height) * 2 / (Math.hypot(dx, dy) || 1);
        them('line', {x1: P[0].x, y1: P[0].y, x2: P[0].x + dx * k, y2: P[0].y + dy * k, stroke: m, 'stroke-width': w}, 'hit');
      } else if (h.loai === 'mui_ten') {
        const ang = Math.atan2(P[1].y - P[0].y, P[1].x - P[0].x), L2 = 11;
        them('line', {x1: P[0].x, y1: P[0].y, x2: P[1].x, y2: P[1].y, stroke: m, 'stroke-width': w}, 'hit');
        them('polygon', {points: [[P[1].x, P[1].y], [P[1].x - L2 * Math.cos(ang - .42), P[1].y - L2 * Math.sin(ang - .42)],
          [P[1].x - L2 * Math.cos(ang + .42), P[1].y - L2 * Math.sin(ang + .42)]].map(q => q.join(',')).join(' '), fill: m});
      } else if (h.loai === 'elip') {
        them('ellipse', {cx: (P[0].x + P[1].x) / 2, cy: (P[0].y + P[1].y) / 2, rx: Math.abs(P[1].x - P[0].x) / 2,
          ry: Math.abs(P[1].y - P[0].y) / 2, fill: m, 'fill-opacity': .12, stroke: m, 'stroke-width': w}, 'hitf');
      } else if (h.loai === 'brush') {
        them('polyline', {points: P.map(q => `${q.x},${q.y}`).join(' '), fill: 'none', stroke: m, 'stroke-width': w,
          'stroke-linejoin': 'round', 'stroke-linecap': 'round'}, 'hit');
      } else if (h.loai === 'xu_huong' || h.loai === 'thuoc') {
        them('line', {x1: P[0].x, y1: P[0].y, x2: P[1].x, y2: P[1].y, stroke: m, 'stroke-width': w, 'stroke-dasharray': h.loai === 'thuoc' ? '4 3' : ''}, 'hit');
        if (h.loai === 'thuoc') { const dp = h.diem[1].p - h.diem[0].p, nb = Math.round(logicalOf(h.diem[1].t) - logicalOf(h.diem[0].t));
          them('rect', {x: Math.min(P[0].x, P[1].x), y: Math.min(P[0].y, P[1].y), width: Math.abs(P[1].x - P[0].x), height: Math.abs(P[1].y - P[0].y), fill: dp >= 0 ? css('--up') : css('--dn'), opacity: .12});
          chu((P[0].x + P[1].x) / 2 - 40, Math.min(P[0].y, P[1].y) - 6, `${dp >= 0 ? '+' : ''}${so(dp)} (${so(dp / h.diem[0].p * 100)}%) · ${nb} nến`, dp >= 0 ? css('--up') : css('--dn')); }
      } else if (h.loai === 'kenh') {
        const dy = P[2] ? P[2].y - (P[0].y + (P[1].y - P[0].y) * ((P[2].x - P[0].x) / ((P[1].x - P[0].x) || 1))) : 0;
        them('polygon', {points: `${P[0].x},${P[0].y} ${P[1].x},${P[1].y} ${P[1].x},${P[1].y + dy} ${P[0].x},${P[0].y + dy}`, fill: m, opacity: .1});
        them('line', {x1: P[0].x, y1: P[0].y, x2: P[1].x, y2: P[1].y, stroke: m, 'stroke-width': w}, 'hit');
        them('line', {x1: P[0].x, y1: P[0].y + dy, x2: P[1].x, y2: P[1].y + dy, stroke: m, 'stroke-width': w}, 'hit');
      } else if (h.loai === 'fibo') {
        const x1 = Math.min(P[0].x, P[1].x), x2 = Math.max(P[0].x, P[1].x) + 60;
        FIB.forEach(f => { const p = h.diem[0].p + (h.diem[1].p - h.diem[0].p) * f, y = Y(p); if (y == null) return;
          them('line', {x1, x2, y1: y, y2: y, stroke: m, 'stroke-width': f === 0 || f === 1 ? w : 1, opacity: f === 0 || f === 1 ? 1 : .75}, 'hit');
          chu(x1 + 2, y - 3, `${(f * 100).toFixed(1)}%  ${so(p)}`); });
      } else if (h.loai === 'hcn') {
        them('rect', {x: Math.min(P[0].x, P[1].x), y: Math.min(P[0].y, P[1].y), width: Math.abs(P[1].x - P[0].x), height: Math.abs(P[1].y - P[0].y), fill: m, opacity: .12, stroke: m, 'stroke-width': w}, 'hitf');
      } else if (h.loai === 'text') {
        them('text', {x: P[0].x, y: P[0].y, fill: m, 'font-size': 13, 'font-weight': 600, 'font-family': 'Segoe UI,sans-serif', class: khoa ? '' : 'hitf'}).textContent = h.ghi_chu || 'Ghi chú';
      } else if (h.loai === 'long' || h.loai === 'short') {
        const vao = h.diem[0].p, sl = h.diem[1].p, R = Math.abs(vao - sl), tp = h.loai === 'long' ? vao + 2 * R : vao - 2 * R;
        const x1 = Math.min(P[0].x, P[1].x), wdt = Math.max(Math.abs(P[1].x - P[0].x), 60), yv = Y(vao), ys = Y(sl), yt = Y(tp);
        them('rect', {x: x1, y: Math.min(yv, yt), width: wdt, height: Math.abs(yt - yv), fill: css('--up'), opacity: .16});
        them('rect', {x: x1, y: Math.min(yv, ys), width: wdt, height: Math.abs(ys - yv), fill: css('--dn'), opacity: .16});
        them('line', {x1, x2: x1 + wdt, y1: yv, y2: yv, stroke: m, 'stroke-width': w}, 'hit');
        chu(x1 + 3, yv - 4, `${h.loai === 'long' ? 'MUA' : 'BÁN'} ${so(vao)} · R:R 2`); chu(x1 + 3, ys + (h.loai === 'long' ? 12 : -4), `Dừng lỗ ${so(sl)} (${so((sl / vao - 1) * 100)}%)`, css('--dn'));
        chu(x1 + 3, yt + (h.loai === 'long' ? -4 : 12), `Chốt lời ${so(tp)} (${so((tp / vao - 1) * 100)}%)`, css('--up'));
      }
      const PH = h.loai === 'brush' ? [] : P;
      if (ch && !khoa) PH.forEach((q, i) => { const e = E('circle', {cx: q.x, cy: q.y, r: 5, fill: '#fff', stroke: m, 'stroke-width': 2, class: 'tay'}); e.dataset.h = h.id; e.dataset.i = i; g.appendChild(e); });
      g.querySelectorAll('.hit,.hitf,text').forEach(e => { if (!e.dataset.h) e.dataset.h = h.id; });
      [...g.children].forEach(e => { if (e.classList.contains('hit') || e.classList.contains('hitf')) e.dataset.h = h.id; });
      svg.appendChild(g);
    });
  }
  c.timeScale().subscribeVisibleLogicalRangeChange(veLai); new ResizeObserver(veLai).observe($('#chart'));
  /* ----- O H L C trên tiêu đề, bám theo con trỏ ----- */
  const veOHLC = r => {
    const el = $('#tvohlc'); if (!el) return;
    const b = r || a.at(-1); if (!b || b.close == null) { el.innerHTML = ''; return; }
    const ch = b.close - b.open, up = ch >= 0, col = up ? css('--up') : css('--dn');
    el.innerHTML = [['O', b.open], ['H', b.high], ['L', b.low], ['C', b.close]]
      .map(([k, v]) => `${k}<b style="color:${col}">${so(v)}</b>`).join(' ') +
      ` <b style="color:${col}">${up ? '+' : ''}${so(ch)} (${up ? '+' : ''}${so(b.open ? ch / b.open * 100 : 0)}%)</b>`;
  };
  c.subscribeCrosshairMove(prm => {
    let b = prm && prm.seriesData ? prm.seriesData.get(nen) : null;
    if (b && b.close == null && prm.time != null) b = a.find(r => r.time === prm.time);
    veOHLC(b && b.close != null ? b : null);
  });
  /* ----- dải thời gian dưới đáy ----- */
  const datDai = k => {
    if (!a.length) return;
    const n = a.length, cuoi = a[n - 1].time;
    let tu;
    if (k === 'Tất cả') tu = a[0].time;
    else if (k === 'YTD') { const d2 = new Date((cuoi + 7 * 3600) * 1000); tu = Date.UTC(d2.getUTCFullYear(), 0, 1) / 1000 - 7 * 3600; }
    else tu = cuoi - (DAI.find(x => x[0] === k)[1]) * 86400;
    let i = a.findIndex(r => r.time >= tu); if (i < 0) i = 0;
    if (n - i < 3) i = Math.max(0, n - 3);
    c.timeScale().setVisibleLogicalRange({from: i - 0.5, to: n + 2});
    document.querySelectorAll('[data-dai]').forEach(b => b.classList.toggle('on', b.dataset.dai === k));
    nho('bd_dai', k);
  };
  document.querySelectorAll('[data-dai]').forEach(b => b.onclick = () => datDai(b.dataset.dai));
  clearInterval(window.__bdDongHo);
  window.__bdDongHo = setInterval(() => { const e = $('#tvdh'); if (!e) return clearInterval(window.__bdDongHo);
    const d2 = new Date(Date.now() + 7 * 3600e3);
    e.textContent = `${String(d2.getUTCHours()).padStart(2, '0')}:${String(d2.getUTCMinutes()).padStart(2, '0')}:${String(d2.getUTCSeconds()).padStart(2, '0')} UTC+7`; }, 1000);
  /* ----- đổi kiểu biểu đồ ----- */
  const doiLoai = k => {
    loaiBD = k; nho('bd_loai', k);
    try { c.removeSeries(nen); } catch (e) {}
    nen = taoChinh(); chuanHoaNen(); nen.setData(duLieuChinh()); datMK();
    $('#tvloai').innerHTML = ic((LOAI_BD.find(x => x[0] === k) || LOAI_BD[0])[2]);
    veLai();
  };
  $('#tvloai').onclick = e => {
    document.querySelectorAll('.vemenu').forEach(x => x.remove());
    const bb = e.currentTarget.getBoundingClientRect(), m = document.createElement('div');
    m.className = 'vemenu'; m.style.left = Math.max(8, bb.left - 60) + 'px'; m.style.top = (bb.bottom + 6) + 'px';
    m.innerHTML = LOAI_BD.map(([k, t, i]) => `<button data-lo="${k}" class="${k === loaiBD ? 'on' : ''}">${ic(i)}<span>${t}</span></button>`).join('');
    document.body.appendChild(m);
    m.querySelectorAll('[data-lo]').forEach(b => b.onclick = () => { doiLoai(b.dataset.lo); m.remove(); });
    setTimeout(() => document.addEventListener('mousedown', function f(ev) {
      if (!m.contains(ev.target)) { m.remove(); document.removeEventListener('mousedown', f); } }), 0);
  };
  $('#tvloai').innerHTML = ic((LOAI_BD.find(x => x[0] === loaiBD) || LOAI_BD[0])[2]);
  let tam = null;
  svg.addEventListener('mousedown', e => {
    const bb = svg.getBoundingClientRect(), x = e.clientX - bb.left, y = e.clientY - bb.top, t = xToT(x), p = yToP(y);
    const tay = e.target.closest('.tay'), than = e.target.dataset?.h;
    if (cong === 'tro') {
      if (tay) { keo = {id: tay.dataset.h, i: +tay.dataset.i}; e.preventDefault(); return; }
      if (than) { chonH = than; keo = {id: than, i: -1, x0: x, y0: y, goc: JSON.parse(JSON.stringify(hinh.find(h => h.id === than).diem))}; veLai(); e.preventDefault(); return; }
      chonH = null; veLai(); return;
    }
    e.preventDefault(); const pp = snap(t, p);
    if (cong === 'brush') { tam = {id: nextId(), loai: 'brush', diem: [{t, p}], mau: css('--ac')}; veTay = true; return; }
    const can = SO_DIEM[cong];
    if (!tam) tam = {id: nextId(), loai: cong, diem: [{t, p: pp}], mau: cong === 'canh_bao' ? '#d97706' : cong === 'long' ? css('--up') : cong === 'short' ? css('--dn') : css('--ac')};
    else tam.diem.push({t, p: pp});
    if (tam.diem.length >= can) {
      if (cong === 'text') tam.ghi_chu = prompt('Nội dung ghi chú:') || 'Ghi chú';
      if (cong === 'canh_bao') { const gc = prompt('Ghi chú cảnh báo (bỏ trống cũng được):') || ''; tam.ghi_chu = gc;
        post('/api/canh_bao', {ma: maChon, gia: tam.diem[0].p, chieu: (a.at(-1)?.close || 0) < tam.diem[0].p ? 'len' : 'xuong', ghi_chu: gc}).then(() => duoiTab === 'canh_bao' && moDuoi('canh_bao')); }
      ghiNho(); hinh.push(tam); tam = null; chonH = hinh.at(-1).id; cong = 'tro';
      document.querySelectorAll('[data-cc]').forEach(b => b.classList.toggle('on', b.dataset.cc === 'tro'));
      luuVe(); veLai();
    }
  });
  window.addEventListener('mousemove', e => {
    if (veTay && tam) { const bb2 = svg.getBoundingClientRect(), x2 = e.clientX - bb2.left, y2 = e.clientY - bb2.top;
      tam.diem.push({t: xToT(x2), p: yToP(y2)});
      const cu = hinh.find(z => z.id === tam.id); if (!cu) hinh.push(tam);
      veLai(); return; }
    if (!keo) return; const bb = svg.getBoundingClientRect(), x = e.clientX - bb.left, y = e.clientY - bb.top;
    const h = hinh.find(z => z.id === keo.id); if (!h) return;
    if (keo.i >= 0) { h.diem[keo.i] = {t: xToT(x), p: snap(xToT(x), yToP(y))}; }
    else { const dt_ = xToT(x) - xToT(keo.x0), dp = yToP(y) - yToP(keo.y0); h.diem = keo.goc.map(q => ({t: q.t + dt_, p: q.p + dp})); }
    veLai(); });
  window.addEventListener('mouseup', () => {
    if (veTay) { veTay = false;
      if (tam && tam.diem.length > 2) { if (!hinh.some(z => z.id === tam.id)) hinh.push(tam); chonH = tam.id; }
      else hinh = hinh.filter(z => z.id !== (tam && tam.id));
      tam = null; cong = 'tro'; document.querySelectorAll('[data-cc]').forEach(b => b.classList.toggle('on', b.dataset.cc === 'tro'));
      luuVe(); veLai(); return; }
    if (keo) { keo = null; luuVe(); } });
  const xoaChon = () => { if (!chonH || khoa) return; ghiNho(); hinh = hinh.filter(h => h.id !== chonH); chonH = null; luuVe(); veLai(); };
  const hoanTac = () => { if (!lsHinh.length) return toast('Không còn gì để hoàn tác'); lsBo.push(JSON.stringify(hinh));
    hinh = JSON.parse(lsHinh.pop()); chonH = null; luuVe(); veLai(); };
  const lamLai = () => { if (!lsBo.length) return toast('Không còn gì để làm lại'); lsHinh.push(JSON.stringify(hinh));
    hinh = JSON.parse(lsBo.pop()); chonH = null; luuVe(); veLai(); };
  const phim = e => { if ((e.key === 'Delete' || e.key === 'Backspace') && chonH && !/input|textarea/i.test(e.target.tagName)) xoaChon();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); hoanTac(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); lamLai(); }
    if (e.key === 'Escape') { tam = null; veTay = false; cong = 'tro'; document.querySelectorAll('[data-cc]').forEach(b => b.classList.toggle('on', b.dataset.cc === 'tro')); veLai(); } };
  document.addEventListener('keydown', phim);
  document.querySelectorAll('[data-cc]').forEach(b => b.onclick = () => { cong = b.dataset.cc; tam = null; document.querySelectorAll('[data-cc]').forEach(x => x.classList.toggle('on', x === b)); veLai(); });
  document.querySelectorAll('[data-ve]').forEach(b => b.onclick = () => { const k = b.dataset.ve;
    if (k === 'nc') { namCham = !namCham; nho('bd_nc', namCham ? '1' : '0'); b.classList.toggle('on', namCham); }
    if (k === 'khoa') { khoa = !khoa; nho('bd_khoa', khoa ? '1' : '0'); b.classList.toggle('on', khoa); veLai(); }
    if (k === 'an') { anVe = !anVe; nho('bd_anve', anVe ? '1' : '0'); b.classList.toggle('on', anVe); veLai(); }
    if (k === 'hoantac') hoanTac();
    if (k === 'lamlai') lamLai();
    if (k === 'xoa1') xoaChon();
    if (k === 'xoaht') { if (confirm(`Xóa tất cả hình vẽ của ${maChon}?`)) { ghiNho(); hinh = []; chonH = null; luuVe(); veLai(); } }
    if (k === 'sk') { hienSK = !hienSK; nho('bd_sk', hienSK ? '1' : '0'); b.classList.toggle('on', hienSK); datMK(); } });
  /* ----- chỉ báo ----- */
  function ve() {
    for (const k of ['ma20', 'ma50', 'ma200']) sMa[k].setData(bat.has(k) ? ma_(a, +k.slice(2)) : []);
    if (bat.has('bb')) { const m = ma_(a, 20); const sd = m.map((x, i) => { const j = i + 19, w = a.slice(j - 19, j + 1).map(r => r.close), mu = x.value; return Math.sqrt(w.reduce((s, v) => s + (v - mu) ** 2, 0) / 20); });
      sBB[0].setData(m.map((x, i) => ({time: x.time, value: x.value + 2 * sd[i]}))); sBB[1].setData(m); sBB[2].setData(m.map((x, i) => ({time: x.time, value: x.value - 2 * sd[i]}))); } else sBB.forEach(s => s.setData([]));
    const osc = ['rsi', 'rsiha', 'macd'].filter(k => bat.has(k)), coPhu = sCode.some(x => x.phu);
    $('#chart2').style.display = osc.length || coPhu ? '' : 'none';
    if (c2) { try { c2.remove(); } catch (e) {} charts = charts.filter(x => x !== c2); c2 = null; }
    if (osc.length || coPhu) {
      c2 = moChart($('#chart2'), {timeScale: {visible: false}}); const v = a.map(r => r.close), tt = a.map(r => r.time);
      const add = (arr, color, o = {}) => { const s = c2.addLineSeries({color, lineWidth: 1.5, priceLineVisible: false, lastValueVisible: true, ...o}); s.setData(arr.map((x, i) => x == null || isNaN(x) ? null : {time: tt[i], value: x}).filter(Boolean)); return s; };
      if (bat.has('rsi')) { const s = add(rsiA(v), '#8c6bb1', {title: 'RSI'}); [30, 70].forEach(p => s.createPriceLine({price: p, color: css('--mu'), lineStyle: 2, lineWidth: 1})); }
      if (bat.has('rsiha')) { const s = add(rsiA(haA(a)), '#e0962a', {title: 'RSI HA'}); s.createPriceLine({price: 50, color: css('--mu'), lineStyle: 2, lineWidth: 1}); }
      if (bat.has('macd')) { const e12 = emaA(v, 12), e26 = emaA(v, 26), m = v.map((_, i) => e12[i] != null && e26[i] != null ? e12[i] - e26[i] : null), sg = emaA(m.map(x => x ?? 0), 9);
        add(m, '#0040c0', {title: 'MACD'}); add(sg.map((x, i) => m[i] == null ? null : x), '#d6336c', {title: 'Signal'});
        const h = c2.addHistogramSeries({priceLineVisible: false}); h.setData(m.map((x, i) => x == null ? null : {time: tt[i], value: x - sg[i], color: x - sg[i] >= 0 ? css('--up') + '99' : css('--dn') + '99'}).filter(Boolean)); }
      sCode.filter(x => x.phu).forEach((x, i) => { const s = x.nen ? c2.addCandlestickSeries({upColor: css('--up'), downColor: css('--dn'), borderVisible: false, wickUpColor: css('--up'), wickDownColor: css('--dn'), title: x.ten, priceLineVisible: false}) : c2.addLineSeries({color: MAU2[i % MAU2.length], lineWidth: 1.5, title: x.ten, priceLineVisible: false}); s.setData(x.data); });
      const dong = r => { if (r && c2) c2.timeScale().setVisibleLogicalRange(r); }; c.timeScale().subscribeVisibleLogicalRangeChange(dong); dong(c.timeScale().getVisibleLogicalRange());
    }
    veLai();
  }
  async function chayCode() {
    codeLines.forEach(s => { try { c.removeSeries(s); } catch (e) {} }); codeLines = []; sCode = [];
    if (duoiTab !== 'code') { ve(); return; }
    if (['4H', '1W', '1M', '1Q', '1Y'].includes(khung)) { $('#cbmsg').innerHTML = '<span class=mut>Chỉ báo code chạy trên khung 30 phút, 1 giờ, 1 ngày</span>'; ve(); return; }
    const r = await api(`/api/chi_bao?file=${fileCB}&ma=${encodeURIComponent(maChon)}&khung=${khung}`);
    if (r.loi) { $('#cbmsg').innerHTML = `<span class=dn>${r.loi}</span>`; ve(); return; }
    sCode = r.ds; r.ds.filter(x => !x.phu).forEach((x, i) => { const s = x.nen ? c.addCandlestickSeries({upColor: css('--up'), downColor: css('--dn'), borderVisible: false, wickUpColor: css('--up'), wickDownColor: css('--dn'), title: x.ten, priceLineVisible: false}) : L({color: MAU2[i % MAU2.length], lineWidth: 2, title: x.ten}); s.setData(x.data); codeLines.push(s); });
    $('#cbmsg').innerHTML = `<span class=up>✓ ${r.ds.length} đường: ${r.ds.map(x => x.ten).join(', ')}</span>`; ve();
  }
  /* ----- khung dưới ----- */
  async function moDuoi(k) {
    duoiTab = k; nho('bd_duoi', k); document.querySelectorAll('[data-du]').forEach(b => b.classList.toggle('on', b.dataset.du === k));
    $('#duoi').style.height = k ? '260px' : ''; $('#dnd').style.display = k ? '' : 'none'; $('#dmsg').textContent = '';
    const N = $('#dnd'); if (!k) { datMK([]); setTimeout(veLai, 60); return; }
    if (k !== 'tin_hieu') datMK([]);
    if (k === 'tin_hieu') {
      const fs = (await api('/api/code')).filter(x => x.chien_luoc); let f = nho('bd_tf') || fs[0]?.file;
      N.innerHTML = `<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><select class="pill" id="tf">${fs.map(x => `<option value="${x.file}" ${x.file === f ? 'selected' : ''}>${x.ten}</option>`).join('')}</select><span class="mut" style="font-size:12px">tín hiệu hiện trên biểu đồ (▲ mua · ▼ bán) · dùng chung code với Backtest, Demo trade</span></div><div id="tsh"></div>`;
      const chay = async () => { const r = await api(`/api/tin_hieu?file=${f}&ma=${encodeURIComponent(maChon)}`);
        if (r.loi) { $('#tsh').innerHTML = `<span class=dn>${r.loi}</span>`; return; }
        datMK(r.ds.map(x => ({time: x.time, position: x.loai === 'mua' ? 'belowBar' : 'aboveBar', color: x.loai === 'mua' ? css('--up') : css('--dn'), shape: x.loai === 'mua' ? 'arrowUp' : 'arrowDown', text: x.loai === 'mua' ? 'M' : 'B'})));
        const ds = r.ds.slice().reverse();
        $('#tsh').innerHTML = `<table><tr><th>Ngày</th><th>Tín hiệu</th><th class=r>Giá</th><th class=r>Sau 5 phiên</th><th class=r>Sau 20 phiên</th></tr>${ds.map(x => { const i = a.findIndex(z => z.time === x.time), s5 = a[i + 5], s20 = a[i + 20];
          return `<tr><td>${x.ngay}</td><td class="${x.loai === 'mua' ? 'up' : 'dn'}">${x.loai === 'mua' ? '▲ Mua' : '▼ Bán'}</td><td class=r>${so(x.gia)}</td><td class=r>${s5 ? pct((s5.close / x.gia - 1) * 100) : '–'}</td><td class=r>${s20 ? pct((s20.close / x.gia - 1) * 100) : '–'}</td></tr>`; }).join('')}</table>`;
        $('#dmsg').textContent = `${r.ds.length} tín hiệu · ${r.ten}`; };
      $('#tf').onchange = e => { f = e.target.value; nho('bd_tf', f); chay(); }; chay();
    } else if (k === 'lich_su') {
      const r = await api(`/api/lich_su_gia?ma=${encodeURIComponent(maChon)}&khung=${khung}`);
      N.innerHTML = `<div style="display:flex;margin:4px 0"><button class="pill" id="xcsv" style="margin-left:auto">⇩ CSV</button></div><table><tr><th>Ngày</th><th class=r>Mở</th><th class=r>Cao</th><th class=r>Thấp</th><th class=r>Đóng</th><th class=r>±%</th><th class=r>Biên độ</th><th class=r>KL</th><th class=r>KN ròng (tỷ)</th></tr>` +
        r.map(x => `<tr><td>${x.ngay}</td><td class=r>${so(x.mo)}</td><td class=r>${so(x.cao)}</td><td class=r>${so(x.thap)}</td><td class=r><b>${so(x.dong)}</b></td><td class=r>${pct(x.pct)}</td><td class=r>${so(x.bien_do)}%</td><td class=r>${so(x.kl, 0)}</td><td class="r ${x.kn_rong > 0 ? 'up' : x.kn_rong < 0 ? 'dn' : ''}">${x.kn_rong == null ? '–' : so(x.kn_rong / 1e9, 1)}</td></tr>`).join('') + '</table>';
      $('#xcsv').onclick = () => { const csv = ['Ngay,Mo,Cao,Thap,Dong,Pct,KL', ...r.map(x => [x.ngay, x.mo, x.cao, x.thap, x.dong, x.pct, x.kl].join(','))].join('\n');
        const el = document.createElement('a'); el.href = URL.createObjectURL(new Blob(['﻿' + csv], {type: 'text/csv'})); el.download = `${maChon}_${khung}.csv`; el.click(); };
    } else if (k === 'khoi_ngoai') {
      const r = await api('/api/khoi_ngoai?ma=' + encodeURIComponent(maChon));
      if (!r.length) { N.innerHTML = '<div class="mut" style="padding:10px">Chưa có dữ liệu khối ngoại. Cần khóa SSI – app tải lúc chốt ngày 16h05.</div>'; return; }
      const t20 = r.slice(0, 20).reduce((s, x) => s + x.rong, 0), r2 = r.slice(0, 60).reverse(), mx = Math.max(...r2.map(x => Math.abs(x.rong)), 1), W = 700;
      N.innerHTML = `<div style="font-size:13px;margin:4px 0">Mua/bán ròng 20 phiên: <b class="${t20 >= 0 ? 'up' : 'dn'}">${so(t20 / 1e9, 1)} tỷ</b> · room còn lại ${so((r[0].room_tong ? r[0].room_con / r[0].room_tong * 100 : 0), 1)}%</div>
        <svg width="100%" viewBox="0 0 ${W} 120">${r2.map((x, i) => { const h = Math.abs(x.rong) / mx * 50, w = W / r2.length; return `<rect x="${i * w}" y="${x.rong >= 0 ? 60 - h : 60}" width="${Math.max(w - 1, 1)}" height="${h}" fill="${x.rong >= 0 ? css('--up') : css('--dn')}"><title>${x.ngay}: ${so(x.rong / 1e9, 2)} tỷ</title></rect>`; }).join('')}<line x1="0" x2="${W}" y1="60" y2="60" stroke="${css('--bd')}"/></svg>
        <table><tr><th>Ngày</th><th class=r>KL mua</th><th class=r>KL bán</th><th class=r>GT ròng (tỷ)</th><th class=r>Room còn</th><th class=r>Thỏa thuận (tỷ)</th></tr>${r.slice(0, 120).map(x => `<tr><td>${x.ngay}</td><td class=r>${so(x.kl_mua, 0)}</td><td class=r>${so(x.kl_ban, 0)}</td><td class="r ${x.rong >= 0 ? 'up' : 'dn'}">${so(x.rong / 1e9, 2)}</td><td class=r>${so(x.room_con, 0)}</td><td class=r>${so((x.gt_thoa_thuan || 0) / 1e9, 2)}</td></tr>`).join('')}</table>`;
    } else if (k === 'ghi_chu') {
      const g = await api('/api/ghi_chu?ma=' + encodeURIComponent(maChon));
      N.innerHTML = `<textarea id="gc" class="code" style="height:150px;font-family:inherit;white-space:pre-wrap" placeholder="Ghi chú riêng cho ${maChon}: lý do theo dõi, vùng giá chờ mua, kế hoạch…">${g.noi_dung || ''}</textarea><div style="display:flex;gap:8px;align-items:center;margin-top:6px"><button class="nut" id="gcl" style="width:auto">💾 Lưu ghi chú</button><span class="mut" style="font-size:12px">${g.sua_luc ? 'Sửa lần cuối ' + g.sua_luc : ''}</span></div>`;
      $('#gcl').onclick = async () => { await post('/api/ghi_chu', {ma: maChon, noi_dung: $('#gc').value}); toast('Đã lưu ghi chú'); };
    } else if (k === 'canh_bao') {
      const r = await api('/api/canh_bao?ma=' + encodeURIComponent(maChon));
      N.innerHTML = `<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><input class="pill" id="cbg" placeholder="Giá" style="width:90px"><select class="pill" id="cbc"><option value="len">Giá tăng chạm ≥</option><option value="xuong">Giá giảm chạm ≤</option></select><input class="pill" id="cbn" placeholder="Ghi chú" style="flex:1"><button class="pill on" id="cbt">+ Thêm cảnh báo</button><span class="mut" style="font-size:12px">app kiểm tra mỗi lần cập nhật 30 phút · báo trong Nhật ký</span></div>
        <table><tr><th>Mã</th><th class=r>Giá</th><th>Điều kiện</th><th>Ghi chú</th><th>Trạng thái</th><th></th></tr>${r.map(x => `<tr><td><b>${x.ma}</b></td><td class=r>${so(x.gia)}</td><td>${x.chieu === 'len' ? '≥' : '≤'}</td><td class=mut>${x.ghi_chu || ''}</td><td class="${x.kich_hoat ? 'up' : 'mut'}">${x.kich_hoat ? '✓ đã chạm ' + x.kich_hoat : 'đang chờ'}</td><td><button class="pill" data-xcb="${x.id}">Xóa</button></td></tr>`).join('') || '<tr><td colspan=6 class=mut>Chưa có cảnh báo</td></tr>'}</table>`;
      $('#cbt').onclick = async () => { if (!$('#cbg').value) return; await post('/api/canh_bao', {ma: maChon, gia: $('#cbg').value, chieu: $('#cbc').value, ghi_chu: $('#cbn').value}); moDuoi('canh_bao'); };
      N.onclick = async e => { const b = e.target.closest('[data-xcb]'); if (b) { await api('/api/canh_bao?id=' + b.dataset.xcb, {method: 'DELETE'}); moDuoi('canh_bao'); } };
    } else if (k === 'code') {
      const ds = (await api('/api/code')).filter(x => x.chi_bao); if (!ds.find(x => x.file === fileCB) && ds[0]) fileCB = ds[0].file;
      N.innerHTML = `<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><select class="pill" id="cbf">${ds.map(x => `<option value="${x.file}" ${x.file === fileCB ? 'selected' : ''}>${x.ten}</option>`).join('')}</select><button class="pill" id="cbmoi">+ Chỉ báo mới</button><span id="cbmsg" style="font-size:13px"></span></div>` + oCode(fileCB);
      $('#ccode').style.height = '110px'; await ganCode(fileCB, chayCode);
      $('#cbf').onchange = async e => { fileCB = e.target.value; nho('bd_cbf', fileCB); $('#cfile').textContent = fileCB; await ganCode(fileCB, chayCode); chayCode(); };
      $('#cbmoi').onclick = async () => { const t = prompt('Tên file chỉ báo mới (không dấu):'); if (!t) return; const f = t.replace(/[^a-z0-9_]/gi, '_').toLowerCase() + '.py';
        const r = await post('/api/code/' + f, {noi_dung: "# CHỈ BÁO MỚI\nTEN = 'Chỉ báo mới'\n\ndef chi_bao(d):\n    return {'EMA 10': ema(d.dong, 10), 'RSI 7@phu': rsi(d.dong, 7)}\n"}); if (r.ok) { fileCB = r.file; nho('bd_cbf', fileCB); moDuoi('code'); } };
      chayCode();
    }
    setTimeout(veLai, 60);
  }
  document.querySelectorAll('[data-du]').forEach(b => b.onclick = () => moDuoi(duoiTab === b.dataset.du ? '' : b.dataset.du));
  document.querySelectorAll('[data-cb]').forEach(b => b.onclick = () => { const k = b.dataset.cb; bat.has(k) ? bat.delete(k) : bat.add(k); b.classList.toggle('on', bat.has(k)); nho('bd_cb', JSON.stringify([...bat])); ve(); });
  async function cungNganh() {
    const n = await api('/api/nganh_cua?ma=' + encodeURIComponent(maChon)); if (!n.ma_nganh) { $('#cnt').textContent = 'Không thuộc ngành ICB (chỉ số, phái sinh, FX…)'; $('#cnb').innerHTML = ''; return; }
    const rows = (await api('/api/bang_gia?sap=gtgd&nhom=' + n.ma_nganh)).slice(0, 40); const tb = rows.filter(x => x.pct != null), avg = tb.reduce((s, x) => s + x.pct, 0) / (tb.length || 1);
    $('#cnt').innerHTML = `${n.nganh} · ${rows.length} mã · TB ${pct(avg)} · tăng ${tb.filter(x => x.pct > 0).length} / giảm ${tb.filter(x => x.pct < 0).length}`;
    $('#cnb').innerHTML = `<tr><th>Mã</th><th class=r>Giá</th><th class=r>%</th><th class=r>1T</th></tr>` + rows.map(x => `<tr class="hov" data-ma="${x.ma}" style="${x.ma === maChon ? 'background:var(--acbg)' : ''}"><td><b>${x.ma}</b></td><td class=r>${so(x.gia)}</td><td class=r>${pct(x.pct)}</td><td class=r>${pct(x.pct1m)}</td></tr>`).join('');
  }
  async function tai() {
    nho('bd_ma', maChon); a = await api(`/api/nen?ma=${encodeURIComponent(maChon)}&khung=${khung}`);
    $('#tvten').textContent = ten(maChon);
    $('#tvmeta').textContent = `· ${(KHUNG.find(k => k[0] === khung) || ['', khung])[1]}`;
    api('/api/ma_info?ma=' + encodeURIComponent(maChon)).then(inf => {
      if (!$('#tvten') || nho('bd_ma') !== maChon) return;
      $('#tvten').textContent = inf.ten && inf.ten !== maChon ? `${maChon} · ${inf.ten}` : maChon;
      $('#tvmeta').textContent = `· ${(KHUNG.find(k => k[0] === khung) || ['', khung])[1]}${inf.san ? ' · ' + inf.san : ''}`;
    }).catch(() => {});
    // xoá đường chỉ báo của mã/khung cũ trước khi nạp nến mới: nếu không, trục thời gian gộp cả mốc cũ và khung nhìn bị lệch
    [...Object.values(sMa), ...sBB].forEach(s => s.setData([])); codeLines.forEach(s => { try { c.removeSeries(s); } catch (e) {} }); codeLines = [];
    nen.setData(duLieuChinh()); kl.setData(a.map(r => ({time: r.time, value: r.value, color: r.close >= r.open ? css('--up') + '66' : css('--dn') + '66'})));
    if (!a.length) $('#tvohlc').innerHTML = '<span class=mut>chưa có dữ liệu – bấm Cập nhật ngay</span>'; else veOHLC(null);
    c.timeScale().setVisibleLogicalRange({from: Math.max(0, a.length - 160), to: a.length + 3});
    const dcu = nho('bd_dai'); if (dcu && DAI.some(x => x[0] === dcu)) datDai(dcu);
    const tv = maChon.includes('=') || maChon.includes('.') ? maChon : (/^VN30F/.test(maChon) ? 'HNX:' + maChon : maChon);
    $('#tv').href = 'https://www.tradingview.com/chart/?symbol=' + encodeURIComponent(tv);
    try {
      const sk = await api('/api/su_kien?ma=' + encodeURIComponent(maChon));
      mkSK = sk.map(x => { const tt = x.t + 7 * 3600, b = a.find(z => z.time >= tt); return b ? {time: b.time,
        position: 'aboveBar', color: '#8c6bb1', shape: 'circle',
        text: '◆ ' + x.ten + (x.co_tuc ? ' ' + so(x.co_tuc, 0) + 'đ' : '')} : null; }).filter(Boolean);
    } catch (e) { mkSK = []; }
    datMK([]);
    const nsk = $('#skn'); if (nsk) nsk.textContent = mkSK.length ? `${mkSK.length} sự kiện` : '';
    hinh = await api('/api/ve?ma=' + encodeURIComponent(maChon)); chonH = null; veWL();
    await moDuoi(duoiTab); if (duoiTab !== 'code') { sCode = []; ve(); }
    cungNganh();
  }
  tai();
}

/* ---------- Trái phiếu ---------- */
async function traiPhieu() {
  const tabTP = nho('tp_tab') || 'my';
  const thanhTab = `<div class="tabs">${[['my', 'Bond Mỹ'], ['vn', 'Bond Việt Nam'], ['dc', 'Bond yield & FX swap'], ['lich', 'Lịch kinh tế Mỹ'], ['lich_vn', 'Lịch kinh tế VN']].map(([k, t]) => `<button class="pill ${k === tabTP ? 'on' : ''}" data-tp="${k}">${t}</button>`).join('')}</div>`;
  const ganTab = () => document.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { nho('tp_tab', b.dataset.tp); xoaCharts(); traiPhieu(); });
  if (tabTP === 'lich') { M.innerHTML = thanhTab + '<div id="lkm"></div>'; ganTab(); return lichKT(); }
  if (tabTP === 'vn') { M.innerHTML = thanhTab + '<div id="tpvn"></div>'; ganTab(); return bondVN(); }
  if (tabTP === 'dc') { M.innerHTML = thanhTab + '<div id="tpdc"></div>'; ganTab(); return bondSwap($('#tpdc')); }
  if (tabTP === 'lich_vn') { M.innerHTML = thanhTab + '<div id="lkv"></div>'; ganTab(); return lichVN(); }
  const [k, dc] = await Promise.all([api('/api/the_so'), api('/api/duong_cong')]);
  const bp = (a, b) => a && b ? (a.v - a.truoc) * 100 : null;
  const o = (ma, nhan, dv = '%') => { const x = k[ma]; return `<div class="card kpi"><div class="l">${nhan}</div><div class="v">${x ? so(x.v) + dv : '–'}</div><div class="s">${x && x.truoc != null ? `<span class="${x.v > x.truoc ? 'dn' : 'up'}">${x.v > x.truoc ? '+' : ''}${so((x.v - x.truoc) * 100, 0)} bp</span> <span class=mut>${x.ngay}</span>` : ''}</div></div>`; };
  const fed = k.DFEDTARL && k.DFEDTARU ? `${so(k.DFEDTARL.v)}–${so(k.DFEDTARU.v)}%` : '–';
  const yoy = ma => k[ma] && k[ma].nam_truoc ? so((k[ma].v / k[ma].nam_truoc - 1) * 100) + '%' : '–';
  const kt = [['CPI (so cùng kỳ)', yoy('CPIAUCSL'), 'CPIAUCSL'], ['CPI lõi (so cùng kỳ)', yoy('CPILFESL'), 'CPILFESL'], ['PCE (so cùng kỳ)', yoy('PCEPI'), 'PCEPI'],
    ['Việc làm phi nông nghiệp (thay đổi, nghìn)', k.PAYEMS ? so(k.PAYEMS.v - k.PAYEMS.truoc, 0) : '–', 'PAYEMS'], ['Tỷ lệ thất nghiệp', k.UNRATE ? so(k.UNRATE.v, 1) + '%' : '–', 'UNRATE'],
    ['Đơn trợ cấp thất nghiệp (tuần)', k.ICSA ? so(k.ICSA.v / 1000, 0) + 'K' : '–', 'ICSA'], ['Doanh số bán lẻ (tháng, %)', k.RSAFS ? so((k.RSAFS.v / k.RSAFS.truoc - 1) * 100) + '%' : '–', 'RSAFS'],
    ['Niềm tin tiêu dùng UMich', k.UMCSENT ? so(k.UMCSENT.v, 1) : '–', 'UMCSENT']];
  M.innerHTML = thanhTab + `
  <div class="grid k8">${o('DGS2', 'US 2 năm')}${o('DGS10', 'US 10 năm')}${o('DGS30', 'US 30 năm')}${o('T10Y2Y', '10N − 2N')}
  <div class="card kpi"><div class="l">Fed funds (mục tiêu)</div><div class="v">${fed}</div><div class="s mut">EFFR ${k.EFFR ? so(k.EFFR.v) + '%' : '–'} · SOFR ${k.SOFR ? so(k.SOFR.v) + '%' : '–'} · IORB ${k.IORB ? so(k.IORB.v) + '%' : '–'}${k.SOFR ? ` <span title="ngày dữ liệu SOFR">(${k.SOFR.ngay.slice(8, 10)}/${k.SOFR.ngay.slice(5, 7)})</span>` : ''}</div></div>${o('DFII10', 'Lợi suất thực 10N')}${o('T10YIE', 'Lạm phát kỳ vọng 10N')}${o('T10Y3M', '10N − 3T')}</div>
  <div class="grid c2"><div class="card"><h3>Đường cong lợi suất Mỹ <span style="font-weight:400;font-size:13px"><span style="color:var(--ac)">━ hôm nay</span> · <span class=mut>┅ 1 tháng · ┅ 1 năm trước</span></span></h3><div id="dc"></div></div>
  <div class="card"><h3>US 10 năm và 2 năm <span style="font-weight:400;font-size:13px"><span style="color:var(--ac)">━ 10N</span> · <span style="color:#d6336c">━ 2N</span></span></h3><div id="c10" style="height:300px"></div></div>
  <div class="card"><h3>Số liệu kinh tế Mỹ mới nhất <span class=mut style="font-weight:400;font-size:13px">nguồn FRED</span></h3><table><tr><th>Chỉ tiêu</th><th class=r>Kỳ gần nhất</th><th>Ngày dữ liệu</th></tr>
  ${kt.map(([a, b, m]) => `<tr><td>${a}</td><td class=r><b>${b}</b></td><td class=mut>${k[m] ? k[m].ngay : '–'}</td></tr>`).join('')}</table></div>
  <div class="card"><h3>Chênh lệch 10N − 2N</h3><div id="cs" style="height:260px"></div><div class="mut" style="font-size:12px">Dưới 0 = đường cong đảo ngược</div></div></div>`;
  ganTab();
  // đường cong (SVG, trục kỳ hạn log)
  const W = $('#dc').clientWidth || 600, H = 300, all = [...dc.hom_nay, ...dc.thang_truoc, ...dc.nam_truoc].map(p => p.y).filter(v => v != null);
  if (all.length) {
    const lo = Math.floor(Math.min(...all) * 5) / 5 - .2, hi = Math.ceil(Math.max(...all) * 5) / 5 + .2;
    const px = x => 46 + Math.log(x * 12 + 1) / Math.log(361) * (W - 66), py = y => H - 28 - (y - lo) / (hi - lo) * (H - 44);
    let g = ''; for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4; g += `<line x1="46" x2="${W - 10}" y1="${py(v)}" y2="${py(v)}" stroke="${css('--grid')}"/><text x="40" y="${py(v) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(v, 1)}%</text>`; }
    dc.hom_nay.forEach(p => g += `<text x="${px(p.x)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="${css('--mu')}">${p.nhan}</text>`);
    [[dc.nam_truoc, css('--mu'), '4 4'], [dc.thang_truoc, '#8fb4ff', '4 4'], [dc.hom_nay, css('--ac'), '']].forEach(([s, col, da]) => {
      const p = s.filter(q => q.y != null); g += `<polyline points="${p.map(q => px(q.x) + ',' + py(q.y)).join(' ')}" fill="none" stroke="${col}" stroke-width="2.2" stroke-dasharray="${da}"/>` + p.map(q => `<circle cx="${px(q.x)}" cy="${py(q.y)}" r="3" fill="${col}"/>`).join('');
    });
    $('#dc').innerHTML = `<svg width="${W}" height="${H}">${g}</svg>`;
  } else $('#dc').innerHTML = '<div class="soon">Chưa có dữ liệu FRED – bấm Cập nhật ngay hoặc chờ lần chạy 16h05</div>';
  const [a10, a2, s] = await Promise.all([api('/api/chuoi?ma=DGS10'), api('/api/chuoi?ma=DGS2'), api('/api/chuoi?ma=T10Y2Y')]);
  const c = moChart($('#c10'), {timeScale: {timeVisible: false}}); c.addLineSeries({color: css('--ac'), lineWidth: 2}).setData(a10); c.addLineSeries({color: '#d6336c', lineWidth: 2}).setData(a2); c.timeScale().fitContent();
  const c2 = moChart($('#cs'), {timeScale: {timeVisible: false}}); c2.addBaselineSeries({baseValue: {type: 'price', price: 0}, topLineColor: css('--up'), bottomLineColor: css('--dn'), topFillColor1: 'transparent', topFillColor2: 'transparent', bottomFillColor1: 'transparent', bottomFillColor2: css('--dn') + '33'}).setData(s); c2.timeScale().fitContent();
}


/* ---------- Bộ lọc (chỉ cổ phiếu cơ sở) ---------- */
function oCode(file) {
  return `<div style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><b>{ } Code</b><span class="mut" id="cfile">${file}</span>
  <span class="mut" style="font-size:12px">· thư mục code\ · dùng chung Biểu đồ, Bộ lọc, Backtest, Demo trade</span>
  <button class="pill" id="cluu" style="margin-left:auto">💾 Lưu</button><button class="pill on" id="cchay">▶ Lưu & chạy</button></div>
  <textarea class="code" id="ccode" spellcheck="false"></textarea><div id="cmsg" style="font-size:13px"></div>`;
}
async function ganCode(file, chay) {
  const t = $('#ccode'); t.value = (await api('/api/code/' + file)).noi_dung;
  t.onkeydown = e => { if (e.key === 'Tab') { e.preventDefault(); const s = t.selectionStart; t.setRangeText('    ', s, t.selectionEnd, 'end'); } };
  const luu = async () => { const r = await post('/api/code/' + file, {noi_dung: t.value});
    $('#cmsg').innerHTML = r.ok ? '<span class=up>✓ Đã lưu</span>' : `<span class=dn>${r.loi}</span>`; return r.ok; };
  $('#cluu').onclick = luu; $('#cchay').onclick = async () => { if (await luu()) chay(); };
}
async function taoMoi(loai) {
  const ten = prompt('Tên file mới (không dấu, vd: chien_luoc_rsi):'); if (!ten) return null;
  const f = (ten.replace(/[^a-z0-9_]/gi, '_').toLowerCase()) + '.py';
  const r = await post('/api/code/' + f, {mau: loai});
  return r.ok ? r.file : (toast(r.loi), null);
}
const DK = [
  ['gia_ma', 'Giá so với MA', ['ss', 'n']], ['ma_cat', 'MA cắt MA', ['huong', 'n', 'n2']], ['rsi', 'RSI', ['ss', 'v', 'n']],
  ['rsi_ha', 'RSI Heikin Ashi', ['ss', 'v', 'n']], ['gtgd', 'GTGD TB (tỷ)', ['ss', 'v', 'n']], ['kl_x', 'Khối lượng so TB (lần)', ['ss', 'v', 'n']],
  ['vuot_dinh', 'Vượt đỉnh N phiên', ['n']], ['thung_day', 'Thủng đáy N phiên', ['n']], ['hieu_suat', 'Hiệu suất N phiên (%)', ['ss', 'v', 'n']],
  ['gia_trong', 'Giá trong khoảng', ['v', 'v2']]];
const MAU_BL = {
  'Vượt đỉnh kèm khối lượng': [{loai: 'vuot_dinh', n: 20}, {loai: 'kl_x', ss: 'tren', v: 1.5, n: 20}, {loai: 'gtgd', ss: 'tren', v: 5, n: 20}],
  'Flow 4 bước (thanh khoản + MA200 + RSI HA)': [{loai: 'gtgd', ss: 'tren', v: 10, n: 20}, {loai: 'gia_ma', ss: 'tren', n: 200}, {loai: 'rsi_ha', ss: 'tren', v: 50, n: 14}],
  'Quá bán hồi phục': [{loai: 'rsi', ss: 'duoi', v: 30, n: 14}, {loai: 'gia_ma', ss: 'tren', n: 200}, {loai: 'gtgd', ss: 'tren', v: 5, n: 20}],
  'Xu hướng tăng mạnh': [{loai: 'gia_ma', ss: 'tren', n: 20}, {loai: 'gia_ma', ss: 'tren', n: 50}, {loai: 'gia_ma', ss: 'tren', n: 200}, {loai: 'hieu_suat', ss: 'tren', v: 10, n: 20}],
  'MA10 cắt lên MA30 + khối lượng': [{loai: 'ma_cat', huong: 'len', n: 10, n2: 30}, {loai: 'kl_x', ss: 'tren', v: 1.5, n: 20}]};
async function hopTaoBoLoc(ds, nhomOpt, xong) {
  let dk = [{loai: 'gia_ma', ss: 'tren', n: 200}], cach = 'dk', batDau = 'trong', ten0 = '', pv0 = 'tat_ca';
  const el = document.createElement('div'); el.className = 'modal'; document.body.appendChild(el);
  const ve = () => {
    el.innerHTML = `<div class="hop"><h3>Tạo bộ lọc mới</h3>
      <div class="f"><label>Tên bộ lọc</label><input id="mten" value="${ten0.replace(/"/g, '&quot;')}" placeholder="VD: Vượt đỉnh 50 phiên mạnh"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div class="f"><label>Bắt đầu từ</label><select id="mbd"><option value="trong" ${batDau === 'trong' ? 'selected' : ''}>Trống</option><option value="chep" ${batDau === 'chep' ? 'selected' : ''}>Chép từ bộ lọc có sẵn</option><option value="mau" ${batDau === 'mau' ? 'selected' : ''}>Mẫu có sẵn</option></select></div>
        <div class="f"><label>Cách tạo</label><select id="mcach" ${batDau === 'chep' ? 'disabled' : ''}><option value="dk" ${cach === 'dk' ? 'selected' : ''}>Chọn điều kiện</option><option value="code" ${cach === 'code' ? 'selected' : ''}>Viết code</option></select></div></div>
      ${batDau === 'chep' ? `<div class="f"><label>Chép từ</label><select id="mchep">${ds.map(x => `<option value="${x.file}">${x.ten} · ${x.file}</option>`).join('')}</select></div>` : ''}
      ${batDau === 'mau' ? `<div class="f"><label>Mẫu</label><select id="mmau">${Object.keys(MAU_BL).map(k => `<option>${k}</option>`).join('')}</select></div>` : ''}
      ${batDau !== 'chep' && cach === 'dk' ? `<div style="margin:6px 0"><b style="font-size:14px">Điều kiện</b> <span class="mut" style="font-size:12px">tất cả điều kiện phải cùng đúng</span>
        <div id="mdk" style="margin-top:6px"></div><button class="pill" id="mthem">+ Thêm điều kiện</button></div>` : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px">
        <div class="f"><label>Phạm vi quét</label><select id="mpv">${nhomOpt.replace(`value="${pv0}"`, `value="${pv0}" selected`)}</select></div>
        <div style="display:flex;flex-direction:column;justify-content:flex-end;gap:4px;padding-bottom:8px">
          <label style="font-size:13px;display:flex;gap:6px;align-items:center"><input type="checkbox" id="mtc" checked> Tự chạy sau khi chốt ngày 16h05</label>
          <label style="font-size:13px;display:flex;gap:6px;align-items:center"><input type="checkbox" id="mcb" checked> Báo mã mới đạt vào Nhật ký</label></div></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button class="pill" id="mhuy">Hủy</button><button class="nut" id="mtao" style="width:auto">Tạo bộ lọc</button></div></div>`;
    if ($('#mdk')) veDK();
    $('#mten').oninput = e => ten0 = e.target.value; $('#mpv').onchange = e => pv0 = e.target.value;
    $('#mbd').onchange = e => { ten0 = $('#mten').value; pv0 = $('#mpv').value; batDau = e.target.value; if (batDau === 'mau') dk = JSON.parse(JSON.stringify(MAU_BL[Object.keys(MAU_BL)[0]])); ve(); };
    if ($('#mcach')) $('#mcach').onchange = e => { ten0 = $('#mten').value; pv0 = $('#mpv').value; cach = e.target.value; ve(); };
    if ($('#mmau')) $('#mmau').onchange = e => { dk = JSON.parse(JSON.stringify(MAU_BL[e.target.value])); veDK(); };
    if ($('#mthem')) $('#mthem').onclick = () => { dk.push({loai: 'rsi', ss: 'duoi', v: 30, n: 14}); veDK(); };
    $('#mhuy').onclick = () => el.remove();
    $('#mtao').onclick = async () => {
      const ten = $('#mten').value.trim(); if (!ten) { toast('Đặt tên bộ lọc'); return; }
      const body = {ten, pham_vi: $('#mpv').value, tu_chay: $('#mtc').checked ? 1 : 0, canh_bao: $('#mcb').checked ? 1 : 0};
      if (batDau === 'chep') body.chep_tu = $('#mchep').value; else if (cach === 'dk') body.dieu_kien = dk;
      const r = await post('/api/bo_loc/tao', body);
      if (!r.ok) { toast(r.loi); return; } el.remove(); xong(r.file);
    };
  };
  const veDK = () => { $('#mdk').innerHTML = dk.map((c, i) => { const def = DK.find(x => x[0] === c.loai), f = def[2];
    return `<div class="dkr"><select data-i="${i}" data-k="loai">${DK.map(x => `<option value="${x[0]}" ${x[0] === c.loai ? 'selected' : ''}>${x[1]}</option>`).join('')}</select>
      ${f.includes('ss') ? `<select data-i="${i}" data-k="ss"><option value="tren" ${c.ss === 'tren' ? 'selected' : ''}>lớn hơn</option><option value="duoi" ${c.ss === 'duoi' ? 'selected' : ''}>nhỏ hơn</option></select>` : ''}
      ${f.includes('huong') ? `<select data-i="${i}" data-k="huong"><option value="len" ${c.huong !== 'xuong' ? 'selected' : ''}>cắt lên</option><option value="xuong" ${c.huong === 'xuong' ? 'selected' : ''}>cắt xuống</option></select>` : ''}
      ${f.includes('v') ? `<input data-i="${i}" data-k="v" value="${c.v ?? ''}" placeholder="giá trị">` : ''}
      ${f.includes('v2') ? `<input data-i="${i}" data-k="v2" value="${c.v2 ?? ''}" placeholder="đến">` : ''}
      ${f.includes('n') ? `<input data-i="${i}" data-k="n" value="${c.n ?? ''}" placeholder="số phiên">` : ''}
      ${f.includes('n2') ? `<input data-i="${i}" data-k="n2" value="${c.n2 ?? ''}" placeholder="số phiên 2">` : ''}
      <button class="pill" data-xoa="${i}">✕</button></div>`; }).join('');
    $('#mdk').querySelectorAll('[data-i]').forEach(e2 => e2.onchange = ev => { const i = +ev.target.dataset.i, k = ev.target.dataset.k;
      dk[i][k] = ['n', 'n2', 'v', 'v2'].includes(k) ? +ev.target.value : ev.target.value; if (k === 'loai') veDK(); });
    $('#mdk').querySelectorAll('[data-xoa]').forEach(e2 => e2.onclick = () => { dk.splice(+e2.dataset.xoa, 1); veDK(); }); };
  ve();
}
async function boLoc() {
  const all = await api('/api/code'), ds = all.filter(x => x.bo_loc), nh = await api('/api/nhom_bang_gia'), cai = await api('/api/bo_loc/cai');
  let chon = nho('bl_file') || ds[0]?.file, kq = null, chiDat = true;
  const nhomOpt = `<option value="tat_ca">Tất cả cổ phiếu cơ sở</option>` + nh.filter(x => !x.icb && x.id !== 'tat_ca').map(x => `<option value="${x.id}">${x.ten} (${x.n})</option>`).join('') +
    `<optgroup label="Ngành ICB">${nh.filter(x => x.icb).map(x => `<option value="${x.id}">${x.ten} (${x.n})</option>`).join('')}</optgroup>`;
  M.innerHTML = `<div class="bl"><aside class="trai"><b>Bộ lọc đã lưu</b><div id="dsbl" style="margin-top:8px"></div>
    <button class="pill on" id="moi" style="width:100%;margin-top:6px">+ Tạo bộ lọc mới</button>
    <div class="mut" style="font-size:12px;margin-top:10px">● xanh = tự chạy sau khi chốt ngày 16h05. Kết quả và mã mới đạt ghi vào Nhật ký.</div></aside>
   <section class="giua"><div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap"><b id="tenbl" style="font-size:16px"></b><span id="tom" class="mut"></span>
    <select class="pill" id="pv">${nhomOpt}</select>
    <label style="font-size:13px;display:flex;gap:4px;align-items:center"><input type="checkbox" id="tc"> tự chạy 16h05</label>
    <label style="font-size:13px;display:flex;gap:4px;align-items:center"><input type="checkbox" id="cb"> báo mã mới</label>
    <button class="pill on" id="chay">▶ Chạy</button><button class="pill" id="chidat">Chỉ mã đạt</button><button class="pill" id="xuat">⇩ CSV</button></div><div id="kq" class="mut">Đang chạy…</div></section>
   <aside class="phai"><b>Xem nhanh</b> <span id="xnma" class="mut"></span><div id="xn" style="height:260px;margin-top:6px"></div><div id="xnct" style="font-size:13px;margin-top:6px"></div></aside>
   <section class="duoi">${oCode(chon)}</section></div>`;
  const veDs = () => $('#dsbl').innerHTML = ds.map(x => `<div class="muc ${x.file === chon ? 'on' : ''}" data-f="${x.file}">${cai[x.file]?.tu_chay ? '<span style="color:var(--up)">●</span> ' : ''}${x.ten}<small>${x.file}</small></div>`).join('');
  veDs();
  const xc = moChart($('#xn'), {timeScale: {timeVisible: false}}); const xs = xc.addCandlestickSeries({upColor: css('--up'), downColor: css('--dn'), borderVisible: false, wickUpColor: css('--up'), wickDownColor: css('--dn')});
  const xm = xc.addLineSeries({color: '#e0962a', lineWidth: 1.5, priceLineVisible: false, lastValueVisible: false});
  async function xem(ma) { const a = await api(`/api/nen?ma=${ma}&khung=1D`); xs.setData(a.slice(-250)); xm.setData(ma_(a, 200).slice(-250)); xc.timeScale().fitContent(); $('#xnma').textContent = ma + ' · MA200';
    const r = kq.ket_qua.find(x => x.ma === ma); $('#xnct').innerHTML = r ? Object.entries(r.cot).map(([k, v]) => `<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--grid);padding:3px 0"><span class=mut>${k}</span><b>${typeof v === 'boolean' ? (v ? '✓' : '✗') : typeof v === 'number' ? so(v) : v}</b></div>`).join('') + `<a class="pill" href="#bieu-do/${ma}" style="display:block;text-align:center;margin-top:8px;text-decoration:none">Mở Biểu đồ ${ma} →</a>` : ''; }
  function ve() {
    if (kq.loi && !kq.ket_qua) { $('#kq').innerHTML = `<span class=dn>${kq.loi}</span>`; return; }
    $('#tenbl').textContent = kq.ten; $('#tom').innerHTML = `${kq.so_dat}/${kq.so_ma} mã đạt` + (kq.moi?.length ? ` · <span class="up">mới hôm nay: ${kq.moi.join(', ')}</span>` : '');
    const rows = kq.ket_qua.filter(x => !chiDat || x.dat), cols = Object.keys(kq.ket_qua.find(x => x.dat)?.cot || kq.ket_qua[0]?.cot || {});
    $('#kq').innerHTML = `<div style="max-height:calc(100vh - 420px);overflow:auto"><table><tr><th>Mã</th><th>Đạt</th><th class=r>Giá</th><th class=r>%</th>${cols.map(c => `<th class=r>${c}</th>`).join('')}</tr>` +
      rows.map(x => `<tr class="hov ${x.dat ? 'dong-dat' : ''}" data-ma="${x.ma}"><td><b>${x.ma}</b>${x.moi ? '<span class="badge">mới</span>' : ''}</td><td>${x.dat ? '<span class=up>✓</span>' : '<span class=mut>–</span>'}</td><td class=r>${so(x.gia)}</td><td class=r>${pct(x.pct)}</td>${cols.map(c => { const v = x.cot[c]; return `<td class=r>${typeof v === 'boolean' ? (v ? '<span class=up>✓</span>' : '<span class=dn>✗</span>') : typeof v === 'number' ? so(v) : (v ?? '–')}</td>`; }).join('')}</tr>`).join('') + '</table></div>' +
      (kq.loi?.length ? `<div class="dn" style="font-size:12px;margin-top:6px">Lỗi: ${kq.loi.join(' · ')}</div>` : '');
    if (rows[0]) xem(rows[0].ma);
  }
  async function chay() {
    $('#kq').innerHTML = '<span class=mut>Đang chạy bộ lọc…</span>';
    const r = await post('/api/bo_loc', {file: chon, pham_vi: $('#pv').value, luu: 1});
    const theo = setInterval(async () => { const v = await api('/api/tien_do?id=' + r.id);
      if (v.loi) { clearInterval(theo); $('#kq').innerHTML = `<span class=dn>${v.loi}</span>`; return; }
      if (v.kq) { clearInterval(theo); kq = v.kq; ve(); }
      else if (v.tong) $('#kq').innerHTML = `<span class=mut>Đang quét ${v.xong}/${v.tong} mã…</span>`; }, 500);
  }
  const luuCai = () => post('/api/bo_loc/cai', {file: chon, pham_vi: $('#pv').value, tu_chay: $('#tc').checked ? 1 : 0, canh_bao: $('#cb').checked ? 1 : 0}).then(r => { Object.assign(cai, r); veDs(); });
  const napCai = () => { const c = cai[chon] || {pham_vi: 'tat_ca', tu_chay: 0, canh_bao: 0};
    const ep = nho('bl_pv'); if (ep) { nho('bl_pv', ''); c.pham_vi = ep; }
    $('#pv').value = c.pham_vi || 'tat_ca'; $('#tc').checked = !!c.tu_chay; $('#cb').checked = !!c.canh_bao; };
  napCai();
  $('#pv').onchange = () => { luuCai(); chay(); }; $('#tc').onchange = luuCai; $('#cb').onchange = luuCai; $('#chay').onclick = chay;
  $('#dsbl').onclick = async e => { const m = e.target.closest('[data-f]'); if (!m) return; chon = m.dataset.f; nho('bl_file', chon); veDs(); napCai(); $('#cfile').textContent = chon; await ganCode(chon, chay); chay(); };
  $('#kq').onclick = e => { const r = e.target.closest('[data-ma]'); if (r) xem(r.dataset.ma); };
  $('#chidat').onclick = e => { chiDat = e.target.classList.toggle('on'); ve(); };
  $('#xuat').onclick = () => { if (!kq) return; const cols = Object.keys(kq.ket_qua[0]?.cot || {}); const csv = ['Ma,Dat,Gia,%,' + cols.join(','), ...kq.ket_qua.map(x => [x.ma, x.dat, x.gia, x.pct, ...cols.map(c => x.cot[c])].join(','))].join('\n');
    const el = document.createElement('a'); el.href = URL.createObjectURL(new Blob(['﻿' + csv], {type: 'text/csv'})); el.download = `bo_loc_${chon.replace('.py', '')}.csv`; el.click(); };
  $('#moi').onclick = () => hopTaoBoLoc(ds, nhomOpt, f => { nho('bl_file', f); route(); });
  $('#chidat').classList.toggle('on', chiDat);
  if (chon) { await ganCode(chon, chay); chay(); } else $('#kq').innerHTML = '<span class=mut>Chưa có bộ lọc – bấm Tạo bộ lọc mới</span>';
}

/* ---------- Backtest ---------- */
const BT_GIO = ['1H', '2H', '4H'];
async function backtestTrang() {
  const ds = (await api('/api/code')).filter(x => x.chien_luoc); let chon = nho('bt_file') || ds[0]?.file, tab = nho('bt_tab') || 'bc', KQ = null;
  const khung0 = nho('bt_khung') || '1D';
  M.innerHTML = `<div class="bt"><aside class="trai"><b>Cài đặt backtest</b><div style="margin-top:8px">
   <div class="f"><label>Chiến lược (code)</label><select id="f">${ds.map(x => `<option value="${x.file}" ${x.file === chon ? 'selected' : ''}>${x.ten} · ${x.file}</option>`).join('')}</select></div>
   <div class="f"><label>Khung thời gian</label><select id="khung">${[['1H', '1 giờ'], ['2H', '2 giờ'], ['4H', '4 giờ'], ['1D', 'Ngày'], ['1W', 'Tuần']].map(([v, t]) => `<option value="${v}" ${v === khung0 ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
   <div id="khghi" class="mut" style="font-size:12px;margin:-4px 0 8px"></div>
   <div class="f"><label>Loại tài sản</label><select id="loai"><option value="co_phieu">Cổ phiếu (T+2,5 · lô 100)</option><option value="phai_sinh">Phái sinh VN30F (T+0)</option></select></div>
   <div class="f"><label>Danh sách mã</label><select id="nhom"><option value="ngan_hang">Ngân hàng</option><option value="vn30">VN30</option><option value="theo_doi">Theo dõi</option><option value="phai_sinh">Phái sinh</option><option value="tu_chon">Tự gõ…</option></select></div>
   <div class="f" id="fds" style="display:none"><label>Mã, cách nhau dấu phẩy</label><input id="ds" placeholder="VCB, MBB, TCB"></div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><div class="f"><label>Từ ngày</label><input id="tu" type="date" value="2021-01-01"></div><div class="f"><label>Đến ngày</label><input id="den" type="date"></div>
   <div class="f"><label>Vốn (đồng)</label><input id="von" value="1000000000"></div><div class="f"><label>% vốn mỗi lệnh</label><input id="tl" value="20"></div>
   <div class="f"><label>Tối đa vị thế</label><input id="td" value="5"></div></div>
   <button class="nut" id="chay">▶ Chạy backtest</button>
   <div class="mut" style="font-size:12px;margin-top:8px">Tín hiệu theo giá đóng cửa nến, khớp giá mở cửa nến sau. Phí 0,15% mỗi chiều + thuế bán 0,1%. Cổ phiếu: mua ngày T bán sớm nhất phiên T+2 (khung giờ: từ 13h T+2). Dừng lỗ/chốt lời lấy trong file code (DUNG_LO, CHOT_LOI).</div>
   <button class="pill" id="moi" style="width:100%;margin-top:10px">+ Tạo chiến lược mới</button></div></aside>
   <section class="giua"><div class="tabs" style="padding:0 0 8px">${[['bc', 'Báo cáo danh mục'], ['bd', 'Trên biểu đồ 1 mã'], ['tu', 'Tối ưu tham số'], ['ss', 'So sánh chiến lược'], ['code', '{ } Code']].map(([k, t]) => `<button class="pill ${k === tab ? 'on' : ''}" data-bt="${k}">${t}</button>`).join('')}</div><div id="btn"></div></section></div>`;
  const ghiKhung = () => { const k = $('#khung').value; nho('bt_khung', k);
    $('#khghi').innerHTML = BT_GIO.includes(k) ? 'Khung giờ: nến 1H có từ 11/2025 (cổ phiếu, VN30F) – FX/hàng hóa từ 11/2024. Nến đang chạy ghép từ nến 30 phút, cập nhật 30 phút/lần trong phiên. Các tham số “số nến” tính theo nến của khung này.' : k === '1W' ? 'Nến tuần gộp từ nến ngày (tuần bắt đầu thứ 2).' : ''; };
  $('#khung').onchange = () => { ghiKhung(); KQ = null; if (tab === 'bc' || tab === 'bd') moTab(tab); }; ghiKhung();
  $('#nhom').onchange = e => { $('#fds').style.display = e.target.value === 'tu_chon' ? '' : 'none'; if (e.target.value === 'phai_sinh') $('#loai').value = 'phai_sinh'; };
  $('#f').onchange = e => { chon = e.target.value; nho('bt_file', chon); moTab(tab); };
  $('#moi').onclick = async () => { const f = await taoMoi('chien_luoc'); if (f) { nho('bt_file', f); route(); } };
  const caiDat = () => ({file: chon, khung: $('#khung').value, loai: $('#loai').value, nhom: $('#nhom').value, ds: $('#ds').value, tu: $('#tu').value, den: $('#den').value,
    von: $('#von').value, ty_le_moi_lenh: (+$('#tl').value || 20) / 100, toi_da_vi_the: $('#td').value});
  const laGio = () => BT_GIO.includes((KQ && KQ.khung) || $('#khung').value);
  const KPI = (K, o) => o.map(([k, dv, mau]) => `<div class="card kpi"><div class="l">${k}</div><div class="v ${mau && K[k] != null ? (K[k] > 0 ? 'up' : K[k] < 0 ? 'dn' : '') : ''}" style="font-size:19px">${K[k] == null ? '–' : so(K[k], dv === 'n' ? 0 : 2) + (dv === '%' ? '%' : '')}</div></div>`).join('');
  const O = [['Lợi nhuận', '%', 1], ['Lợi nhuận/năm', '%', 1], ['VN-Index cùng kỳ', '%', 1], ['Sụt giảm tối đa', '%', 1], ['Số lệnh', 'n'], ['Tỷ lệ thắng', '%'], ['Profit factor', ''], ['Giữ TB (ngày)', '']];
  async function chayBT() {
    $('#btn').innerHTML = '<div class="mut" style="padding:20px">Đang chạy backtest…</div>';
    KQ = await api('/api/backtest', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(caiDat())});
    moTab(tab === 'tu' || tab === 'ss' || tab === 'code' ? 'bc' : tab);
  }
  $('#chay').onclick = chayBT;
  document.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => moTab(b.dataset.bt));
  async function moTab(k) {
    tab = k; nho('bt_tab', k); document.querySelectorAll('[data-bt]').forEach(b => b.classList.toggle('on', b.dataset.bt === k)); xoaCharts();
    const N = $('#btn');
    if (k === 'bc' || k === 'bd') {
      if (!KQ) { N.innerHTML = '<div class="mut" style="padding:20px">Bấm <b>Chạy backtest</b> để xem kết quả</div>'; return; }
      if (KQ.loi) { N.innerHTML = `<div class="dn" style="padding:20px">${KQ.loi}</div>`; return; }
    }
    if (k === 'bc') {
      N.innerHTML = `<div class="grid k8" style="padding:0 0 10px">${KPI(KQ.kpi, O)}</div>
        <div class="grid c2" style="padding:0"><div class="card"><h3>Đường vốn <span style="font-weight:400;font-size:13px"><span style="color:var(--ac)">━ chiến lược</span> · <span class=mut>━ VN-Index</span></span></h3><div id="cv" style="height:280px"></div></div>
        <div class="card"><h3>Sụt giảm (%)</h3><div id="cdd" style="height:280px"></div></div></div>
        <div class="card" style="margin-top:10px;max-height:340px;overflow:auto"><div class=mut style="font-size:13px;margin-bottom:4px">${KQ.ten} · khung ${KQ.khung || '1D'} · ${KQ.so_ma} mã · lãi TB ${so(KQ.kpi['Lãi TB %'])}% · lỗ TB ${so(KQ.kpi['Lỗ TB %'])}%</div>
        <table><tr><th>Mã</th><th>Vào</th><th>Ra</th><th class=r>Giá vào</th><th class=r>Giá ra</th><th class=r>KL</th><th class=r>Lãi/lỗ (đ)</th><th class=r>%</th><th class=r>Giữ (ngày)</th><th>Lý do</th></tr>
        ${KQ.lenh.map(x => `<tr class="hov" data-ma="${x.ma}"><td><b>${x.ma}</b></td><td>${x.vao}</td><td>${x.ra}</td><td class=r>${so(x.gia_vao)}</td><td class=r>${so(x.gia_ra)}</td><td class=r>${so(x.sl, 0)}</td><td class="r ${x.lai > 0 ? 'up' : 'dn'}">${so(x.lai, 0)}</td><td class=r>${pct(x.lai_pct)}</td><td class=r>${x.giu}</td><td class=mut>${x.ly_do}</td></tr>`).join('')}</table></div>`;
      const cv = moChart($('#cv'), {timeScale: {timeVisible: laGio()}, localization: {locale: 'vi-VN', priceFormatter: v => so(v / 1e9, 2) + ' tỷ'}});
      cv.addLineSeries({color: css('--ac'), lineWidth: 2}).setData(KQ.von); cv.addLineSeries({color: '#9ca3af', lineWidth: 1.5}).setData(KQ.vni); cv.timeScale().fitContent();
      const cd = moChart($('#cdd'), {timeScale: {timeVisible: laGio()}});
      cd.addAreaSeries({lineColor: css('--dn'), topColor: css('--dn') + '10', bottomColor: css('--dn') + '55', lineWidth: 1.5, invertFilledArea: true}).setData(KQ.sut_giam); cd.timeScale().fitContent();
      N.onclick = e => { const r = e.target.closest('[data-ma]'); if (r) { nho('bt_ma', r.dataset.ma); moTab('bd'); } };
    } else if (k === 'bd') {
      const mas = [...new Set(KQ.lenh.map(x => x.ma))].sort(); let ma = nho('bt_ma'); if (!mas.includes(ma)) ma = mas[0];
      const kh = KQ.khung || '1D', gio = BT_GIO.includes(kh);
      N.innerHTML = `<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><select class="pill" id="bma">${mas.map(m => `<option ${m === ma ? 'selected' : ''}>${m}</option>`).join('')}</select><span class="pill on" style="cursor:default">${kh}</span><span id="bth" class="mut" style="font-size:13px"></span></div>
        <div class="card" style="padding:6px"><div id="bch" style="height:420px"></div></div><div class="card" style="margin-top:10px;max-height:240px;overflow:auto"><table id="blenh"></table></div>`;
      const c = moChart($('#bch'), {timeScale: {timeVisible: gio}});
      const nen = c.addCandlestickSeries({upColor: css('--up'), downColor: css('--dn'), borderVisible: false, wickUpColor: css('--up'), wickDownColor: css('--dn')});
      async function veMa() {
        const a = kh === '1D' ? await api(`/api/nen?ma=${ma}&khung=1D`) : await api(`/api/backtest/nen?ma=${ma}&khung=${kh}`); nen.setData(a);
        const L = KQ.lenh.filter(x => x.ma === ma), mk = [];
        const ngay1D = z => new Date((z.time - 7 * 3600) * 1000).toISOString().slice(0, 10), ngayW = z => new Date(z.time * 1000).toISOString().slice(0, 10);
        const tim = (x, vao) => gio ? a.find(z => z.time === (vao ? x.t_vao : x.t_ra)) : a.find(z => (kh === '1D' ? ngay1D(z) : ngayW(z)) === (vao ? x.vao : x.ra));
        L.forEach(x => { const tv = tim(x, true), tr = tim(x, false);
          if (tv) mk.push({time: tv.time, position: 'belowBar', color: css('--up'), shape: 'arrowUp', text: 'Mua ' + so(x.gia_vao)});
          if (tr) mk.push({time: tr.time, position: 'aboveBar', color: x.lai > 0 ? css('--up') : css('--dn'), shape: 'arrowDown', text: `Bán ${so(x.gia_ra)} (${x.lai_pct > 0 ? '+' : ''}${so(x.lai_pct)}%)`}); });
        nen.setMarkers(mk.sort((p, q) => p.time - q.time));
        const t = L.reduce((s, x) => s + x.lai, 0);
        $('#bth').innerHTML = `${L.length} lệnh · thắng ${L.filter(x => x.lai > 0).length} · tổng <b class="${t >= 0 ? 'up' : 'dn'}">${so(t / 1e6, 1)} tr</b>`;
        $('#blenh').innerHTML = `<tr><th>Vào</th><th>Ra</th><th class=r>Giá vào</th><th class=r>Giá ra</th><th class=r>Lãi/lỗ</th><th class=r>%</th><th class=r>Giữ (ngày)</th><th>Lý do</th></tr>` +
          L.map(x => `<tr><td>${x.vao}</td><td>${x.ra}</td><td class=r>${so(x.gia_vao)}</td><td class=r>${so(x.gia_ra)}</td><td class="r ${x.lai > 0 ? 'up' : 'dn'}">${so(x.lai, 0)}</td><td class=r>${pct(x.lai_pct)}</td><td class=r>${x.giu}</td><td class=mut>${x.ly_do}</td></tr>`).join('');
        c.timeScale().fitContent(); }
      $('#bma').onchange = e => { ma = e.target.value; nho('bt_ma', ma); veMa(); }; veMa();
    } else if (k === 'tu') {
      await tabToiUu(N);
    } else if (k === 'ss') {
      N.innerHTML = `<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>So sánh chiến lược</b><span class="mut" style="font-size:12px">chạy nhiều file code trên cùng danh sách mã, khung và khoảng thời gian</span><button class="nut" id="schay" style="width:auto;margin-left:auto">▶ So sánh</button></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">${ds.map(x => `<label style="display:flex;gap:4px;align-items:center;font-size:14px"><input type="checkbox" data-s="${x.file}" checked> ${x.ten} <span class=mut style="font-size:12px">${x.file}</span></label>`).join('')}</div></div>
        <div id="skq" style="margin-top:10px"></div>`;
      $('#schay').onclick = async () => {
        const files = [...document.querySelectorAll('[data-s]')].filter(c => c.checked).map(c => c.dataset.s);
        if (!files.length) return; $('#skq').innerHTML = '<div class="mut" style="padding:14px">Đang chạy…</div>';
        const r = await post('/api/backtest/so_sanh', {...caiDat(), files});
        if (r.loi) { $('#skq').innerHTML = `<span class=dn>${r.loi}</span>`; return; }
        const ok = r.filter(x => x.kpi); const mau = ['#0040c0', '#d6336c', '#2e8b57', '#e0962a', '#8c6bb1', '#17a2b8'];
        $('#skq').innerHTML = `<div class="card"><h3>Đường vốn · khung ${$('#khung').value}</h3><div id="scv" style="height:320px"></div><div style="font-size:13px;margin-top:4px">${ok.map((x, i) => `<span style="color:${mau[i % mau.length]};margin-right:12px">━ ${x.ten}</span>`).join('')}<span class=mut>━ VN-Index</span></div></div>
          <div class="card" style="margin-top:10px"><table><tr><th>Chiến lược</th>${O.map(([k2]) => `<th class=r>${k2}</th>`).join('')}</tr>
          ${ok.map(x => `<tr><td><b>${x.ten}</b> <span class=mut style="font-size:12px">${x.file}</span></td>${O.map(([k2, dv]) => `<td class="r ${['Lợi nhuận', 'Lợi nhuận/năm', 'Sụt giảm tối đa'].includes(k2) ? (x.kpi[k2] > 0 ? 'up' : 'dn') : ''}">${x.kpi[k2] == null ? '–' : so(x.kpi[k2], dv === 'n' ? 0 : 2)}</td>`).join('')}</tr>`).join('')}
          ${r.filter(x => x.loi).map(x => `<tr><td>${x.file}</td><td colspan="8" class="dn">${x.loi}</td></tr>`).join('')}</table></div>`;
        const c = moChart($('#scv'), {timeScale: {timeVisible: BT_GIO.includes($('#khung').value)}, localization: {locale: 'vi-VN', priceFormatter: v => so(v / 1e9, 2) + ' tỷ'}});
        ok.forEach((x, i) => c.addLineSeries({color: mau[i % mau.length], lineWidth: 2, priceLineVisible: false, lastValueVisible: false}).setData(x.von));
        if (ok[0]?.vni?.length) c.addLineSeries({color: '#9ca3af', lineWidth: 1.5, priceLineVisible: false, lastValueVisible: false}).setData(ok[0].vni);
        c.timeScale().fitContent();
      };
    } else if (k === 'code') {
      N.innerHTML = `<div class="card">${oCode(chon)}</div>`; $('#ccode').style.height = '320px'; await ganCode(chon, chayBT);
    }
  }

  /* ---------- Tối ưu tham số (dễ đọc) ---------- */
  async function tabToiUu(N) {
    const ts = await api('/api/code/tham_so?file=' + chon);
    if (ts.loi) { N.innerHTML = `<div class="card dn">${ts.loi}</div>`; return; }
    const MT = ts.mo_ta || {}, LC = ts.lua_chon || {};
    const RR = {dung_lo: ['Dừng lỗ (%)', 'Bán khi giá thấp hơn giá vốn x%. 0 = không dùng'], chot_loi: ['Chốt lời (%)', 'Bán khi giá cao hơn giá vốn x%. 0 = không dùng']};
    const ten = p => (MT[p] && MT[p][0]) || (RR[p] && RR[p][0]) || p;
    const giai = p => (MT[p] && MT[p][1]) || (RR[p] && RR[p][1]) || '';
    const laPct = p => p === 'dung_lo' || p === 'chot_loi';
    const nhanGT = (p, v) => { const o = (LC[p] || []).find(([a]) => +a === +v); if (o) return o[1]; if (laPct(p)) return v ? so(v * 100, 1) + '%' : 'không dùng'; return v == null ? '–' : Number.isInteger(+v) ? so(+v, 0) : so(+v, 4).replace(/0+$/, '').replace(/[,.]$/, ''); };
    const ps = [...(ts.thu_tu || Object.keys(ts.tham_so || {})).map(p => [p, ts.tham_so[p]]), ['dung_lo', ts.dung_lo], ['chot_loi', ts.chot_loi]];
    const tron = x => +(+x).toPrecision(4);
    const GH = ts.gioi_han || {};
    const kep = (p, r) => { const g = GH[p]; if (!g) return r; let [a, b, st] = r; a = Math.max(a, g[0]); b = Math.min(b, g[1]); return [tron(a), tron(b), st]; };
    const macDinh = (p, v) => {
      if (laPct(p)) { const x = tron(+v ? +v * 100 : (p === 'dung_lo' ? 7 : 10)); const st = Math.max(Math.round(x / 4), 1); return [tron(Math.max(x - 2 * st, 1)), tron(x + 2 * st), st]; }
      v = +v; if (!v) return kep(p, [0, 4, 1]);
      if (Number.isInteger(v)) { const st = Math.max(Math.round(v * (v >= 20 ? .1 : .25)), 1); return kep(p, [Math.max(v - 2 * st, 1), v + 2 * st, st]); }
      const st = tron(v * .25); return kep(p, [tron(Math.max(v - 2 * st, st)), tron(v + 2 * st), st]); };
    const day = (a, b, st) => { const out = []; if (!(st > 0) || isNaN(a) || isNaN(b)) return out; for (let x = a; x <= b + 1e-9 && out.length < 200; x += st) out.push(tron(x)); return out; };
    const batDau = (ts.thu_tu || Object.keys(ts.tham_so || {})).filter(p => !LC[p]).slice(0, 2);
    const the = ([p, v]) => {
      const on = batDau.includes(p);
      const hien = `<div class="mut" style="font-size:12px;margin:2px 0 6px">${giai(p) ? giai(p) + ' · ' : ''}đang dùng <b style="color:var(--tx,inherit)">${nhanGT(p, v)}</b> <span style="opacity:.6">(${p})</span></div>`;
      if (LC[p]) return `<div class="card tu-the" style="padding:8px"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-on="${p}" ${on ? 'checked' : ''}><b>${ten(p)}</b></label>${hien}
        <div style="display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px">${LC[p].map(([a, b]) => `<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-c="${p}" value="${a}" checked> ${b}</label>`).join('')}</div></div>`;
      const b = macDinh(p, v);
      return `<div class="card tu-the" style="padding:8px"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-on="${p}" ${on ? 'checked' : ''}><b>${ten(p)}</b></label>${hien}
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px"><div class="f" style="margin:0"><label>từ${laPct(p) ? ' (%)' : ''}</label><input data-p="${p}" data-k="a" value="${b[0]}"></div><div class="f" style="margin:0"><label>đến${laPct(p) ? ' (%)' : ''}</label><input data-p="${p}" data-k="b" value="${b[1]}"></div><div class="f" style="margin:0"><label>bước</label><input data-p="${p}" data-k="s" value="${b[2]}"></div></div>
        <div class="mut" style="font-size:12px;margin-top:4px" data-xem="${p}"></div></div>`; };
    N.innerHTML = `<div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>Tối ưu tham số · ${ts.ten || chon}</b><span class="pill on" style="cursor:default">khung ${$('#khung').value}</span><button class="nut" id="tchay" style="width:auto;margin-left:auto">▶ Chạy tối ưu</button></div>
      <div class="mut" style="font-size:13px;margin-top:6px"><b>Cách dùng:</b> ① tích các tham số muốn thử và đặt khoảng quét (các tham số không tích giữ nguyên giá trị đang dùng) → ② bấm <b>Chạy tối ưu</b>: app chạy lại backtest với từng tổ hợp trên danh sách mã, khung và thời gian bên trái → ③ đọc phần <b>Kết luận</b> và bấm <b>Áp dụng</b> để ghi bộ đã chọn vào file code.</div>
      ${ps.length > 2 ? '' : '<div class="mut" style="margin-top:8px">File này chưa khai báo THAM_SO. Thêm vào file code dòng ví dụ: <code>THAM_SO = {\'nhanh\': 10, \'cham\': 30}</code> rồi dùng chúng trong hàm tin_hieu(d, nhanh=10, cham=30). Thêm <code>MO_TA</code> / <code>LUA_CHON</code> để hiện tên dễ đọc.</div>'}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px;margin-top:10px">${ps.map(the).join('')}</div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px">
        <span id="tdem" style="font-size:13px"></span>
        <span class="mut" style="font-size:12px;margin-left:auto">Xếp hạng theo</span><select class="pill" id="tsx">${['Điểm cân bằng', 'Lợi nhuận/năm', 'Lợi nhuận', 'Profit factor', 'Tỷ lệ thắng', 'Sụt giảm tối đa'].map(x => `<option>${x}</option>`).join('')}</select>
        <span class="mut" style="font-size:12px">Bỏ bộ có ít hơn</span><input id="tmin" value="10" style="width:46px"><span class="mut" style="font-size:12px">lệnh</span></div>
      <div id="ttd" class="mut" style="font-size:13px;margin-top:4px"></div></div>
      <div id="tkq" style="margin-top:10px"></div>
      <div class="card mut" style="margin-top:10px;font-size:12px;line-height:1.6"><b>Đọc chỉ số:</b> <b>Lợi nhuận</b> – lãi/lỗ cả giai đoạn · <b>LN/năm</b> – quy ra mỗi năm · <b>Sụt giảm tối đa</b> – mức lỗ sâu nhất tính từ đỉnh vốn (càng gần 0 càng tốt) · <b>Tỷ lệ thắng</b> – % lệnh có lãi · <b>Profit factor</b> – tổng lãi ÷ tổng lỗ (trên 1,5 là tốt) · <b>Điểm cân bằng</b> – LN/năm ÷ sụt giảm tối đa (từ 1 trở lên là đáng chú ý; tránh chọn bộ lãi cao nhưng sụt sâu).</div>`;
    const docLuoi = () => { const luoi = {}, n = {};
      document.querySelectorAll('[data-on]').forEach(ch => { const p = ch.dataset.on; let vals;
        if (LC[p]) vals = [...document.querySelectorAll(`[data-c="${p}"]`)].filter(c => c.checked).map(c => +c.value);
        else { const g = k2 => parseFloat(String(document.querySelector(`[data-p="${p}"][data-k="${k2}"]`).value).replace(',', '.')); vals = day(g('a'), g('b'), g('s'));
          const xem = document.querySelector(`[data-xem="${p}"]`); if (xem) xem.textContent = ch.checked ? (vals.length ? `→ ${vals.length} giá trị: ${vals.slice(0, 8).map(v => laPct(p) ? v + '%' : v).join(', ')}${vals.length > 8 ? ', …' : ''}` : '→ khoảng chưa hợp lệ') : ''; }
        if (!ch.checked || !vals.length) return;
        luoi[p] = {ds: laPct(p) ? vals.map(v => tron(v / 100)) : vals}; n[p] = vals.length; });
      return [luoi, Object.values(n).reduce((a, b) => a * b, 1) * (Object.keys(n).length ? 1 : 0)]; };
    const capNhatDem = () => { const [l, tong] = docLuoi(); const nh = $('#nhom').value, so_ma = nh === 'tu_chon' ? $('#ds').value.split(',').filter(x => x.trim()).length : null;
      $('#tdem').innerHTML = !tong ? '<span class=mut>Chưa chọn tham số nào</span>' : `Sẽ chạy <b>${Math.min(tong, 400)}</b> bộ tham số${so_ma ? ` × ${so_ma} mã` : ''}${tong > 400 ? ` <span class=dn>(có ${tong} tổ hợp – chỉ chạy 400 bộ đầu; tăng “bước” hoặc bỏ bớt tham số)</span>` : ''}`; };
    N.querySelectorAll('input').forEach(x => x.addEventListener('input', capNhatDem)); capNhatDem();
    $('#tchay').onclick = async () => {
      const [luoi, tong] = docLuoi();
      if (!tong) { toast('Tích ít nhất 1 tham số'); return; }
      const r = await post('/api/backtest/toi_uu', {...caiDat(), luoi});
      $('#ttd').textContent = 'Đang chạy…'; $('#tchay').disabled = true;
      const theo = setInterval(async () => { const v = await api('/api/backtest/tien_do?id=' + r.id);
        if (v.loi) { clearInterval(theo); $('#tchay').disabled = false; $('#ttd').innerHTML = `<span class=dn>${v.loi}</span>`; return; }
        $('#ttd').textContent = `Đang chạy ${v.xong}/${v.tong || '…'} bộ tham số…`;
        if (v.kq) { clearInterval(theo); $('#tchay').disabled = false; $('#ttd').textContent = `Xong ${v.kq.so_bo} bộ · khung ${$('#khung').value}`; veTU(v.kq, Object.keys(luoi)); } }, 1200);
    };
    const lai = () => { if (window._tuKQ) veTU(window._tuKQ, window._tuKeys); };
    $('#tsx').onchange = lai; $('#tmin').onchange = lai;

    function veTU(kq, keys) {
      window._tuKQ = kq; window._tuKeys = keys;
      const sx = $('#tsx').value, dao = sx === 'Sụt giảm tối đa' ? 1 : -1, minL = +$('#tmin').value || 0;
      const diem = K => K['Lợi nhuận/năm'] == null || K['Sụt giảm tối đa'] == null ? null : K['Lợi nhuận/năm'] / Math.max(Math.abs(K['Sụt giảm tối đa']), 1);
      const gt = K => sx === 'Điểm cân bằng' ? diem(K) : K[sx];
      const fm = v => v == null ? '–' : so(v, 2);
      const tat = kq.ket_qua.filter(x => x.kpi), loi = kq.ket_qua.filter(x => x.loi);
      const ok = tat.filter(x => (x.kpi['Số lệnh'] || 0) >= minL).sort((a, b) => sx === 'Sụt giảm tối đa' ? (b.kpi[sx] ?? -1e9) - (a.kpi[sx] ?? -1e9) : (gt(b.kpi) ?? -1e9) - (gt(a.kpi) ?? -1e9));
      if (!ok.length) { $('#tkq').innerHTML = `<div class="card">Không có bộ nào đủ ${minL} lệnh (${tat.length} bộ chạy xong${loi.length ? `, ${loi.length} bộ lỗi: ${loi[0].loi}` : ''}). Giảm ô “Bỏ bộ có ít hơn … lệnh”, thêm mã hoặc kéo dài thời gian.</div>`; return; }
      const best = ok[0], goc = kq.goc;
      const giaTri = {}; keys.forEach(k2 => giaTri[k2] = [...new Set(tat.map(x => x.tham_so[k2]))].sort((p, q) => p - q));
      const chip = (p, v) => `<span class="pill" style="cursor:default;margin:2px">${ten(p)} = <b>${nhanGT(p, v)}</b></span>`;
      // cảnh báo / nhận xét
      const nx = [];
      const nL = best.kpi['Số lệnh'] || 0;
      if (nL < 30) nx.push(['⚠️', `Bộ tốt nhất chỉ có <b>${nL} lệnh</b> – mẫu nhỏ, kết quả dễ do may rủi. Nên thêm mã, kéo dài thời gian hoặc dùng khung nhỏ hơn.`]);
      keys.filter(p => !LC[p] && giaTri[p].length > 2).forEach(p => { const v = best.tham_so[p], a = giaTri[p];
        if (v === a[0] || v === a[a.length - 1]) nx.push(['↔️', `<b>${ten(p)}</b> = ${nhanGT(p, v)} nằm ở <b>${v === a[0] ? 'đầu' : 'cuối'} khoảng quét</b> – nên mở rộng khoảng về phía này xem còn tốt hơn không.`]); });
      const lanCan = ok.filter(x => x !== best && keys.filter(p => x.tham_so[p] !== best.tham_so[p]).length === 1 && keys.every(p => { const a = giaTri[p], i1 = a.indexOf(x.tham_so[p]), i0 = a.indexOf(best.tham_so[p]); return Math.abs(i1 - i0) <= 1; }));
      const vb = gt(best.kpi);
      if ((best.kpi['Lợi nhuận'] ?? 0) <= 0) nx.unshift(['⛔', `<b>Cả bộ tốt nhất vẫn lỗ</b> (${fm(best.kpi['Lợi nhuận'])}%) – với danh sách mã, khung và giai đoạn này chiến lược chưa có lợi thế. Thử khung khác, nhóm mã khác hoặc mở rộng tham số; đừng áp dụng chỉ vì “lỗ ít nhất”.`]);
      else if (lanCan.length && vb != null && vb > 0) {
        const tb = lanCan.map(x => gt(x.kpi)).filter(v => v != null).reduce((a, b, _, r) => a + b / r.length, 0);
        if (vb > 0 && tb < vb * 0.5) nx.push(['🎯', `<b>Đỉnh nhọn:</b> các bộ sát bên chỉ đạt TB ${fm(tb)} so với ${fm(vb)} – dễ là trùng hợp với dữ liệu quá khứ (overfit). Nên chọn bộ nằm giữa vùng xanh của bản đồ nhiệt.`]);
        else nx.push(['✅', `<b>Vùng ổn định:</b> ${lanCan.length} bộ sát bên đạt TB ${fm(tb)} (bộ tốt nhất ${fm(vb)}) – kết quả không phụ thuộc một con số may mắn.`]);
      }
      if (goc && goc.kpi) { const vg = gt(goc.kpi);
        if (vg != null && vb != null && vb <= vg) nx.push(['ℹ️', `Tham số đang dùng đã đạt ${fm(vg)} – không có bộ nào tốt hơn theo “${sx}”. Có thể giữ nguyên.`]); }
      nx.push(['🧪', 'Kết quả tối ưu trên dữ liệu quá khứ luôn đẹp hơn thực tế. Trước khi áp dụng, đổi <b>Từ ngày / Đến ngày</b> sang giai đoạn khác (hoặc danh sách mã khác) rồi chạy backtest lại để kiểm tra.']);
      const SS = [['Lợi nhuận', '%'], ['Lợi nhuận/năm', '%'], ['Sụt giảm tối đa', '%'], ['Số lệnh', 'n'], ['Tỷ lệ thắng', '%'], ['Profit factor', ''], ['Giữ TB (ngày)', '']];
      const o1 = (K, k2, dv) => K[k2] == null ? '–' : so(K[k2], dv === 'n' ? 0 : 2) + (dv === '%' ? '%' : '');
      const ketLuan = `<div class="card"><h3>Kết luận</h3>
        <div style="font-size:14px">Bộ tốt nhất theo <b>${sx}</b> (trong ${ok.length} bộ có từ ${minL} lệnh):</div><div style="margin:6px 0">${keys.map(p => chip(p, best.tham_so[p])).join('')}</div>
        <table style="max-width:640px"><tr><th></th>${SS.map(([k2]) => `<th class=r>${k2}</th>`).join('')}<th class=r>Điểm cân bằng</th></tr>
          ${goc && goc.kpi ? `<tr><td class=mut>Đang dùng</td>${SS.map(([k2, dv]) => `<td class=r>${o1(goc.kpi, k2, dv)}</td>`).join('')}<td class=r>${fm(diem(goc.kpi))}</td></tr>` : ''}
          <tr class="dong-dat"><td><b>Bộ tốt nhất</b></td>${SS.map(([k2, dv]) => `<td class="r ${['Lợi nhuận', 'Lợi nhuận/năm', 'Sụt giảm tối đa'].includes(k2) ? (best.kpi[k2] > 0 ? 'up' : 'dn') : ''}">${o1(best.kpi, k2, dv)}</td>`).join('')}<td class=r><b>${fm(diem(best.kpi))}</b></td></tr></table>
        <div style="margin-top:8px;font-size:13px;line-height:1.7">${nx.map(([i, t]) => `<div>${i} ${t}</div>`).join('')}</div>
        <button class="nut" data-ap="0" style="width:auto;margin-top:8px">✔ Áp dụng bộ này vào file ${chon}</button></div>`;
      // độ nhạy từng tham số
      const nhay = keys.map(p => { const nhom = giaTri[p].map(v => { const xs = ok.filter(x => x.tham_so[p] === v).map(x => gt(x.kpi)).filter(z => z != null); return [v, xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null]; });
        const vs = nhom.map(z => z[1]).filter(z => z != null); return {p, nhom, bien: vs.length ? Math.max(...vs) - Math.min(...vs) : 0}; }).sort((a, b) => b.bien - a.bien);
      const maxBien = Math.max(...nhay.map(z => z.bien), 1e-9), allV = nhay.flatMap(z => z.nhom.map(q => q[1])).filter(z => z != null), vLo = Math.min(...allV), vHi = Math.max(...allV);
      const doNhay = `<div class="card" style="margin-top:10px"><h3>Mỗi tham số ảnh hưởng thế nào <span class=mut style="font-weight:400;font-size:12px">– ${sx} trung bình theo từng giá trị (các tham số khác lấy trung bình)</span></h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px">${nhay.map(({p, nhom, bien}) => `<div><div style="font-size:13px;margin-bottom:4px"><b>${ten(p)}</b> <span class="${bien / maxBien > .6 ? 'dn' : 'mut'}" style="font-size:12px">· ảnh hưởng ${bien / maxBien > .6 ? 'mạnh' : bien / maxBien > .25 ? 'vừa' : 'nhẹ'}</span></div>
          ${nhom.map(([v, m]) => `<div style="display:grid;grid-template-columns:120px 1fr 60px;gap:6px;align-items:center;font-size:12px"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${nhanGT(p, v)}">${nhanGT(p, v)}${v === best.tham_so[p] ? ' ★' : ''}</span>
            <div style="height:10px;background:var(--bd,#eee);border-radius:3px;position:relative"><div style="position:absolute;left:0;top:0;bottom:0;width:${m == null ? 0 : 8 + 92 * (dao < 0 ? (m - vLo) : (vHi - m)) / Math.max(vHi - vLo, 1e-9)}%;background:${m == null ? 'transparent' : (sx === 'Sụt giảm tối đa' ? m > -15 : m > 0) ? 'var(--up)' : 'var(--dn)'};border-radius:3px;opacity:.75"></div></div><span class=r>${fm(m)}</span></div>`).join('')}</div>`).join('')}</div>
        <div class="mut" style="font-size:12px;margin-top:6px">Thanh càng dài càng tốt (xanh = có lãi, đỏ = lỗ). Các thanh dài gần bằng nhau = tham số ít quan trọng; chênh nhau nhiều = tham số cần chọn kỹ. ★ là giá trị của bộ tốt nhất.</div></div>`;
      // bản đồ nhiệt (chọn 2 tham số)
      let heat = '';
      if (keys.length >= 2) {
        const h1 = window._tuH1 && keys.includes(window._tuH1) ? window._tuH1 : nhay[0].p, h2 = window._tuH2 && keys.includes(window._tuH2) && window._tuH2 !== h1 ? window._tuH2 : nhay.find(z => z.p !== h1).p;
        const v1 = giaTri[h1], v2 = giaTri[h2], m = {};
        ok.forEach(x => { const k3 = x.tham_so[h1] + '|' + x.tham_so[h2], v = gt(x.kpi); if (v == null) return; (m[k3] = m[k3] || []).push(v); });
        const tb = k3 => m[k3] ? m[k3].reduce((a, b) => a + b, 0) / m[k3].length : null;
        const vals = Object.keys(m).map(tb), lo = Math.min(...vals), hi = Math.max(...vals);
        heat = `<div class="card" style="margin-top:10px"><h3>Bản đồ nhiệt · ${sx} <span class=mut style="font-weight:400;font-size:12px">${keys.length > 2 ? '– ô = trung bình các tham số còn lại' : ''}</span></h3>
          <div style="display:flex;gap:6px;align-items:center;font-size:12px;margin-bottom:6px">Hàng <select class="pill" id="th1">${keys.map(p => `<option value="${p}" ${p === h1 ? 'selected' : ''}>${ten(p)}</option>`).join('')}</select> Cột <select class="pill" id="th2">${keys.map(p => `<option value="${p}" ${p === h2 ? 'selected' : ''}>${ten(p)}</option>`).join('')}</select></div>
          <div style="overflow:auto"><table style="font-size:12px"><tr><th>${ten(h1)} ↓ \\ ${ten(h2)} →</th>${v2.map(v => `<th class=r>${nhanGT(h2, v)}</th>`).join('')}</tr>
          ${v1.map(x => `<tr><td><b>${nhanGT(h1, x)}</b></td>${v2.map(y => { const v = tb(x + '|' + y); if (v == null) return '<td></td>'; const t = hi === lo ? .5 : (v - lo) / (hi - lo), g = dao > 0 ? 1 - t : t;
            return `<td class=r style="background:rgba(${g > .5 ? '0,135,60' : '208,0,0'},${Math.abs(g - .5) * 1.6 + .08});${Math.abs(g - .5) > .35 ? 'color:#fff' : ''}${x === best.tham_so[h1] && y === best.tham_so[h2] ? ';outline:2px solid #111' : ''}">${so(v, 1)}</td>`; }).join('')}</tr>`).join('')}</table></div>
          <div class="mut" style="font-size:12px;margin-top:4px">Xanh đậm = tốt, đỏ = kém. Ưu tiên vùng xanh rộng (nhiều ô xanh liền nhau) hơn một ô xanh lẻ loi. Ô viền đen = bộ tốt nhất.</div></div>`;
      }
      const bang = `<div class="card" style="margin-top:10px;max-height:420px;overflow:auto"><h3>Bảng xếp hạng (${ok.length} bộ${tat.length > ok.length ? ` · ẩn ${tat.length - ok.length} bộ ít lệnh` : ''}${loi.length ? ` · ${loi.length} bộ lỗi` : ''})</h3>
        <table><tr><th>#</th>${keys.map(p => `<th>${ten(p)}</th>`).join('')}${SS.map(([k2]) => `<th class=r>${k2}</th>`).join('')}<th class=r>Điểm cân bằng</th><th></th></tr>
        ${ok.slice(0, 100).map((x, i) => `<tr class="${i === 0 ? 'dong-dat' : ''}"><td class=mut>${i + 1}</td>${keys.map(p => `<td><b>${nhanGT(p, x.tham_so[p])}</b></td>`).join('')}${SS.map(([k2, dv]) => `<td class="r ${['Lợi nhuận', 'Lợi nhuận/năm', 'Sụt giảm tối đa'].includes(k2) ? (x.kpi[k2] > 0 ? 'up' : 'dn') : ''}">${o1(x.kpi, k2, dv)}</td>`).join('')}<td class=r>${fm(diem(x.kpi))}</td><td><button class="pill" data-ap="${i}" style="font-size:12px">Áp dụng</button></td></tr>`).join('')}</table>
        ${ok.length > 100 ? '<div class="mut" style="font-size:12px">Hiện 100 bộ đầu.</div>' : ''}</div>`;
      $('#tkq').innerHTML = ketLuan + doNhay + heat + bang;
      if ($('#th1')) { $('#th1').onchange = e => { window._tuH1 = e.target.value; lai(); }; $('#th2').onchange = e => { window._tuH2 = e.target.value; lai(); }; }
      $('#tkq').querySelectorAll('[data-ap]').forEach(b => b.onclick = async () => {
        const x = ok[+b.dataset.ap]; if (!x) return;
        const moTa = keys.map(p => `${ten(p)} = ${nhanGT(p, x.tham_so[p])}`).join('\n');
        if (!confirm(`Ghi bộ tham số này vào file ${chon}?\n\n${moTa}\n\n(Bản cũ được lưu thành ${chon}.bak)`)) return;
        const r = await post('/api/code/ap_dung', {file: chon, tham_so: x.tham_so});
        toast(r.ok ? 'Đã ghi tham số vào file – bấm Chạy backtest để xem kết quả mới' : 'Lỗi: ' + r.loi);
      });
    }
  }
  moTab(tab);
}

/* ---------- Demo trade ---------- */
const post = (u, b) => api(u, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(b)});
const tr = x => x == null ? '–' : so(x / 1e6, 1) + ' tr';
function donut(items, cols, nhan, gtri) {
  const tot = items.reduce((a, x) => a + Math.max(x[1], 0), 0) || 1; let a0 = -Math.PI / 2, o = ''; const R = 52, cx = 66;
  items.forEach(([n, v], i) => { const a1 = a0 + Math.max(v, 0) / tot * 2 * Math.PI, la = a1 - a0 > Math.PI ? 1 : 0;
    if (v > 0) o += `<path d="M${cx + R * Math.cos(a0)},${cx + R * Math.sin(a0)} A${R},${R} 0 ${la} 1 ${cx + R * Math.cos(a1 - .005)},${cx + R * Math.sin(a1 - .005)}" stroke="${cols[i % cols.length]}" stroke-width="22" fill="none"/>`; a0 = a1; });
  const leg = items.map(([n, v], i) => `<div style="display:grid;grid-template-columns:10px 1fr auto 38px;gap:6px;font-size:13px;padding:2px 0"><span style="width:10px;height:10px;margin-top:4px;border-radius:2px;background:${cols[i % cols.length]}"></span><b style="white-space:nowrap;overflow:hidden">${n}</b><span>${tr(v)}</span><span class=mut style="text-align:right">${so(v / tot * 100, 0)}%</span></div>`).join('');
  return `<div style="display:flex;gap:10px;align-items:center"><svg width="132" height="132">${o}<text x="66" y="62" text-anchor="middle" font-size="11" fill="${css('--mu')}">${nhan}</text><text x="66" y="78" text-anchor="middle" font-size="13" font-weight="700" fill="${css('--tx')}">${gtri}</text></svg><div style="flex:1;min-width:0">${leg}</div></div>`;
}
const MAU = ['#d6336c', '#2e8b57', '#1f77b4', '#e0962a', '#8c6bb1', '#17a2b8', '#c0392b', '#7a8794', '#b197d8', '#cfd6de'];
function hopTaoTK(xong) {
  const LOAI = [['co_phieu', 'Cổ phiếu cơ sở', 'Lô 100 · T+2,5 · phí 0,15% mỗi chiều · thuế bán 0,1%', '1000000000'],
    ['phai_sinh', 'Phái sinh VN30F', 'T+0 · LONG/SHORT · 1 điểm = 100.000 đ · ký quỹ 19% · phí 2.700 đ/HĐ mỗi chiều', '500000000'],
    ['fx', 'FX / Hàng hóa', 'T+0 · LONG/SHORT · lãi lỗ = (giá ra − giá vào) × khối lượng · ký quỹ 5% (đòn bẩy 1:20)', '100000000']];
  let loai = 'co_phieu';
  const el = document.createElement('div'); el.className = 'modal'; document.body.appendChild(el);
  const ve = () => {
    const d = LOAI.find(x => x[0] === loai);
    el.innerHTML = `<div class="hop"><h3>Tài khoản demo mới</h3>
      <div class="f"><label>Tên tài khoản</label><input id="ttn" placeholder="VD: Demo phái sinh"></div>
      <div class="f"><label>Loại tài khoản</label><div style="display:flex;gap:6px;flex-wrap:wrap">
        ${LOAI.map(x => `<button class="pill ${x[0] === loai ? 'on' : ''}" data-tl="${x[0]}">${x[1]}</button>`).join('')}</div>
        <div class="mut" style="font-size:12px;margin-top:5px">${d[2]}</div></div>
      <div class="f"><label>Vốn ban đầu (đồng)</label><input id="ttv" value="${d[3]}"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end"><button class="pill" id="tthuy">Hủy</button><button class="pill on" id="tttao">Tạo tài khoản</button></div></div>`;
    el.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => { const t = $('#ttn').value; loai = b.dataset.tl; ve(); $('#ttn').value = t; });
    $('#tthuy').onclick = () => el.remove();
    $('#tttao').onclick = () => { const ten = $('#ttn').value.trim() || d[1]; el.remove(); xong({ten, loai, von: $('#ttv').value}); };
  };
  ve();
}

async function demoTrade() {
  let tk = +(nho('dm_tk') || 1), che = nho('dm_che') || 'tc', D = await api('/api/demo?tk=' + tk);
  const KQ = () => D.loai && D.loai !== 'co_phieu';
  const TEN_LOAI = {co_phieu: 'Cổ phiếu', phai_sinh: 'Phái sinh', fx: 'FX / Hàng hóa'};
  const veKhung = () => {
    const lai = D.nav - D.von_dau;
    M.innerHTML = `<div style="display:flex;gap:10px;align-items:center;padding:8px 14px;border-bottom:1px solid var(--bd);flex-wrap:wrap;font-size:14px"><b>Tài khoản demo</b>
      <select class="pill" id="dtk">${D.ds_tk.map(x => `<option value="${x.id}" ${x.id === tk ? 'selected' : ''}>${x.ten} · ${TEN_LOAI[x.loai] || 'Cổ phiếu'} · ${tr(x.von_dau)}</option>`).join('')}</select>
      <span class=mut>NAV</span><b>${tr(D.nav)}</b>${KQ() ? `<span class=mut>Ký quỹ</span><b>${tr(D.ky_quy_dung)}</b><span class=mut>Sức mua</span><b>${tr(D.nav - D.ky_quy_dung)}</b>` : `<span class=mut>Tiền mặt</span><b>${tr(D.tien)}</b>`}<span class=mut>Lãi/lỗ</span><b class="${lai >= 0 ? 'up' : 'dn'}">${lai >= 0 ? '+' : ''}${tr(lai)} (${pct(lai / D.von_dau * 100)})</b>
      <button class="pill" id="tkmoi" style="margin-left:auto">+ Tài khoản</button><button class="pill" id="datlai">↺ Đặt lại</button></div>
      <div style="display:flex;gap:6px;align-items:center;padding:8px 14px;border-bottom:1px solid var(--bd);flex-wrap:wrap"><div style="display:flex;gap:2px;border:1px solid var(--bd);border-radius:8px;padding:2px">
      ${[['tc', '✋ Lệnh thủ công'], ['bot', '⚙ Auto trading'], ['dm', '◎ Danh mục phân bổ'], ['tk', '▦ Thống kê lãi lỗ']].map(([k, t]) => `<button class="pill" data-che="${k}" style="border:0;${k === che ? 'background:var(--ac);color:#fff;font-weight:600' : ''}">${t}</button>`).join('')}</div>
      <span class=mut style="margin-left:auto;font-size:13px">${D.bot.filter(b => b.bat).length} bot đang bật</span><button class="pill" id="dungbot" style="border-color:var(--dn);color:var(--dn);font-weight:600">■ Dừng tất cả bot</button></div><div id="dmn"></div>`;
    $('#dtk').onchange = e => { tk = +e.target.value; nho('dm_tk', tk); demoTrade(); };
    $('#tkmoi').onclick = () => hopTaoTK(async j => { const r = await post('/api/demo/tk', j); nho('dm_tk', r.tk); demoTrade(); });
    $('#datlai').onclick = async () => { if (!confirm('Xóa toàn bộ lệnh của tài khoản này và bắt đầu lại?')) return; await post('/api/demo/tk', {tk, dat_lai: 1}); demoTrade(); };
    $('#dungbot').onclick = async () => { for (const b of D.bot.filter(b => b.bat)) await post('/api/demo/bot', {...b, bat: 0}); toast('Đã dừng tất cả bot'); demoTrade(); };
    document.querySelectorAll('[data-che]').forEach(b => b.onclick = () => { che = b.dataset.che; nho('dm_che', che); xoaCharts(); veKhung(); });
    ({tc: dmThuCong, bot: dmBot, dm: dmDanhMuc, tk: dmThongKe})[che]();
  };
  const bangVT = (loc = () => true) => `<table><tr><th>Mã</th>${KQ() ? '<th>Chiều</th>' : ''}<th class=r>KL</th>${KQ() ? '<th class=r>Ký quỹ</th>' : '<th class=r>Khả dụng</th>'}<th class=r>Giá vốn</th><th class=r>Giá</th><th class=r>Giá trị</th><th class=r>Lãi/lỗ</th><th class=r>%</th><th>Dừng lỗ / chốt lời</th><th>Nguồn</th></tr>${D.vi_the.filter(loc).map(v => `<tr class="hov" data-vt="${v.ma}"><td><b>${v.ma}</b></td>${KQ() ? `<td class="${v.chieu === 'LONG' ? 'up' : 'dn'}"><b>${v.chieu}</b></td>` : ''}<td class=r>${so(v.sl, 0)}</td>${KQ() ? `<td class=r>${tr(v.ky_quy)}</td>` : `<td class=r>${so(v.kha_dung, 0)}</td>`}<td class=r>${so(v.gia_von)}</td><td class=r>${so(v.gia)}</td><td class=r>${tr(v.gia_tri)}</td><td class="r ${v.lai >= 0 ? 'up' : 'dn'}">${tr(v.lai)}</td><td class=r>${pct(v.lai_pct)}</td><td class=mut>${v.dung_lo ? so(v.dung_lo) : '–'} / ${v.chot_loi ? so(v.chot_loi) : '–'}</td><td class=mut>${v.nguon === 'thu_cong' ? 'Thủ công' : (D.bot.find(b => 'bot:' + b.id === v.nguon)?.ten || v.nguon)}</td></tr>`).join('') || '<tr><td colspan=11 class=mut>Chưa có vị thế</td></tr>'}</table>`;
  async function dmThuCong() {
    const kq = KQ(), C = D.ky_quy || {};
    let ma = nho('dm_ma') || (D.loai === 'phai_sinh' ? 'VN30F1M' : (D.loai === 'fx' ? 'XAUUSD=X' : 'VCB')), chieu = kq ? 'LONG' : 'MUA', kieu = 'LO';
    if (kq && !nho('dm_ma_' + D.loai)) ma = D.loai === 'phai_sinh' ? 'VN30F1M' : 'GC=F';
    if (kq) ma = nho('dm_ma_' + D.loai) || ma;
    $('#dmn').innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1fr) 320px;min-height:0"><div style="min-width:0"><div class="toolbar"><input class="pill" id="dma" value="${ma}" style="width:90px;font-weight:700"><span id="dgia"></span>
      <select class="pill" id="dkh"><option value="30m">30 phút</option><option value="1D" selected>1 ngày</option></select><span class=mut style="margin-left:auto;font-size:12px">Khớp theo giá thật · cập nhật 30 phút/lần</span></div><div id="dch" style="height:380px"></div>
      <div class="tabs" style="padding:8px 12px 4px"><button class="pill on" data-bt="vt">Vị thế (${D.vi_the.length})</button><button class="pill" data-bt="cho">Lệnh chờ (${D.lenh.filter(l => l.trang_thai === 'cho').length})</button><button class="pill" data-bt="so">Sổ lệnh</button></div><div id="dbang" style="padding:0 12px 12px;overflow:auto"></div></div>
      <aside style="border-left:1px solid var(--bd);padding:12px"><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px"><button class="nut" id="cmua" style="background:var(--up)">${kq ? 'LONG' : 'MUA'}</button><button class="nut" id="cban" style="background:transparent;color:var(--dn);border:1px solid var(--dn)">${kq ? 'SHORT' : 'BÁN'}</button></div>
      <div style="display:flex;gap:4px;margin-bottom:8px">${['LO', 'MP'].map(k => `<button class="pill ${k === 'LO' ? 'on' : ''}" data-kieu="${k}" style="flex:1">${k}</button>`).join('')}</div>
      <div class="f"><label>${kq ? (D.loai === 'phai_sinh' ? 'Giá (điểm)' : 'Giá') : 'Giá (nghìn đồng)'}</label><input id="dg"></div><div class="f"><label>${kq ? (D.loai === 'phai_sinh' ? 'Số hợp đồng' : 'Khối lượng') : 'Khối lượng (lô 100)'}</label><input id="dsl" value="${kq ? (D.loai === 'phai_sinh' ? 1 : 10000) : 100}"></div>
      <div style="display:flex;gap:4px;margin-bottom:8px">${[10, 25, 50, 100].map(p => `<button class="pill" data-pt="${p}" style="flex:1">${p}%</button>`).join('')}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><div class="f"><label>Dừng lỗ</label><input id="ddl"></div><div class="f"><label>Chốt lời</label><input id="dcl"></div></div>
      <div class="f"><label>Ghi chú / lý do vào lệnh</label><input id="dgc"></div><div class="card" id="dtom" style="font-size:13px;line-height:1.7;margin-bottom:8px"></div>
      ${kq ? `<div class="mut" style="font-size:11px;margin-bottom:8px">${C.ghi_chu || ''}</div>` : ''}
      <button class="nut" id="ddat" style="background:var(--up)">Đặt lệnh mua demo</button><div id="dmsg" style="font-size:13px;margin-top:6px"></div></aside></div>`;
    const c = moChart($('#dch')); const ns = c.addCandlestickSeries({upColor: css('--up'), downColor: css('--dn'), borderVisible: false, wickUpColor: css('--up'), wickDownColor: css('--dn')}); let lines = [], p = 0;
    async function taiMa() { ma = $('#dma').value.trim().toUpperCase(); nho('dm_ma', ma); if (kq) nho('dm_ma_' + D.loai, ma); const a = await api(`/api/nen?ma=${ma}&khung=${$('#dkh').value}`); ns.setData(a); lines.forEach(l => ns.removePriceLine(l)); lines = [];
      p = a.at(-1)?.close || 0; $('#dgia').innerHTML = a.length ? `<b>${so(p)}</b>` : '<span class=dn>chưa có dữ liệu</span>'; $('#dg').value = p ? p.toFixed(2) : '';
      const v = D.vi_the.find(x => x.ma === ma);
      if (v) { lines.push(ns.createPriceLine({price: v.gia_von, color: css('--ac'), lineStyle: 2, title: `Giá vốn · ${v.sl}`}));
        if (v.dung_lo) lines.push(ns.createPriceLine({price: v.dung_lo, color: css('--dn'), lineStyle: 2, title: 'Dừng lỗ'})); if (v.chot_loi) lines.push(ns.createPriceLine({price: v.chot_loi, color: css('--up'), lineStyle: 2, title: 'Chốt lời'})); }
      c.timeScale().setVisibleLogicalRange({from: a.length - 120, to: a.length + 3}); tom(); }
    function tom() { const g = +$('#dg').value || p, sl = +$('#dsl').value || 0, dl = +$('#ddl').value;
      if (kq) { const gt = g * sl * (C.he_so || 1), ky = gt * (C.ky_quy || 0), rr = dl ? Math.abs(g - dl) * sl * (C.he_so || 1) : 0;
        $('#dtom').innerHTML = `Giá trị danh nghĩa <b style="float:right">${tr(gt)}</b><br>Ký quỹ cần <b style="float:right">${tr(ky)}</b>` +
          (C.phi_hd ? `<br>Phí <b style="float:right">${so(C.phi_hd * sl, 0)} đ</b>` : '') +
          (rr ? `<br>Rủi ro nếu chạm dừng lỗ <b class=dn style="float:right">−${tr(rr)} (${so(rr / D.nav * 100, 1)}% NAV)</b>` : '') +
          `<br><span class=mut>Sức mua còn ${tr(D.nav - D.ky_quy_dung)} · đòn bẩy ${so(1 / (C.ky_quy || 1), 1)}×</span>`; return; }
      const gt = g * sl * 1000;
      $('#dtom').innerHTML = `Giá trị lệnh <b style="float:right">${tr(gt)}</b><br>Phí 0,15% <b style="float:right">${so(gt * .0015 / 1e6, 2)} tr</b>${chieu === 'BAN' ? `<br>Thuế bán 0,1% <b style="float:right">${so(gt * .001 / 1e6, 2)} tr</b>` : ''}` +
        (dl && chieu === 'MUA' ? `<br>Rủi ro nếu chạm dừng lỗ <b class=dn style="float:right">−${tr((g - dl) * sl * 1000)} (${so((g - dl) * sl * 1000 / D.nav * 100, 1)}% NAV)</b>` : '') + `<br><span class=mut>Sức mua ${tr(D.tien)} · hàng về T+2,5</span>`; }
    const LEN = kq ? ['LONG', 'SHORT'] : ['MUA', 'BAN'];
    const datChieu = c2 => { chieu = c2; const len = c2 === LEN[0];
      $('#cmua').style.cssText = len ? 'background:var(--up)' : 'background:transparent;color:var(--up);border:1px solid var(--up)';
      $('#cban').style.cssText = !len ? 'background:var(--dn)' : 'background:transparent;color:var(--dn);border:1px solid var(--dn)';
      $('#ddat').style.background = len ? 'var(--up)' : 'var(--dn)';
      $('#ddat').textContent = kq ? (len ? 'Mở vị thế LONG' : 'Mở vị thế SHORT') : (len ? 'Đặt lệnh mua demo' : 'Đặt lệnh bán demo'); tom(); };
    $('#cmua').onclick = () => datChieu(LEN[0]); $('#cban').onclick = () => datChieu(LEN[1]); datChieu(chieu);
    document.querySelectorAll('[data-kieu]').forEach(b => b.onclick = () => { kieu = b.dataset.kieu; document.querySelectorAll('[data-kieu]').forEach(x => x.classList.toggle('on', x === b)); $('#dg').disabled = kieu === 'MP'; });
    document.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { const g = +$('#dg').value || p; let sl;
      if (kq) { const con = (D.nav - D.ky_quy_dung) * b.dataset.pt / 100; sl = Math.floor(con / Math.max(g * (C.he_so || 1) * (C.ky_quy || 1), 1)); if (D.loai === 'fx') sl = Math.floor(sl / 1000) * 1000; }
      else if (chieu === 'MUA') sl = Math.floor(D.tien * b.dataset.pt / 100 / (g * 1000 * 1.0015) / 100) * 100;
      else sl = Math.floor((D.vi_the.find(x => x.ma === ma)?.kha_dung || 0) * b.dataset.pt / 100 / 100) * 100;
      $('#dsl').value = Math.max(sl, 0); tom(); });
    ['#dg', '#dsl', '#ddl'].forEach(i => $(i).oninput = tom); $('#dma').onkeydown = e => { if (e.key === 'Enter') taiMa(); }; $('#dkh').onchange = taiMa;
    $('#ddat').onclick = async () => { const r = await post('/api/demo/lenh', {tk, ma, chieu, kieu, gia: kieu === 'MP' ? null : $('#dg').value, sl: $('#dsl').value, dung_lo: $('#ddl').value, chot_loi: $('#dcl').value, ghi_chu: $('#dgc').value});
      $('#dmsg').innerHTML = r.ok ? '<span class=up>✓ Đã đặt lệnh</span>' : `<span class=dn>${r.loi}</span>`; if (r.ok) { D = await api('/api/demo?tk=' + tk); setTimeout(() => { xoaCharts(); veKhung(); }, 600); } };
    const veBang = k => { document.querySelectorAll('[data-bt]').forEach(x => x.classList.toggle('on', x.dataset.bt === k));
      if (k === 'vt') $('#dbang').innerHTML = bangVT();
      else { const ds = D.lenh.filter(l => k === 'cho' ? l.trang_thai === 'cho' : true);
        $('#dbang').innerHTML = `<table><tr><th>Đặt lúc</th><th>Mã</th><th>Lệnh</th><th>Kiểu</th><th class=r>Giá</th><th class=r>KL</th><th>Trạng thái</th><th class=r>Giá khớp</th><th>Ghi chú</th><th></th></tr>${ds.map(l => `<tr><td class=mut>${l.dat_luc}</td><td><b>${l.ma}</b></td><td class="${['MUA', 'LONG'].includes(l.chieu) ? 'up' : 'dn'}">${{MUA: 'Mua', BAN: 'Bán', LONG: 'Long', SHORT: 'Short'}[l.chieu] || l.chieu}</td><td>${l.kieu}</td><td class=r>${so(l.gia)}</td><td class=r>${so(l.sl, 0)}</td><td>${{cho: 'Chờ khớp', khop: 'Đã khớp', huy: 'Đã hủy'}[l.trang_thai]}</td><td class=r>${l.gia_khop ? so(l.gia_khop) : '–'}</td><td class=mut>${l.ghi_chu || ''}</td><td>${l.trang_thai === 'cho' ? `<button class="pill" data-huy="${l.id}">Hủy</button>` : ''}</td></tr>`).join('') || '<tr><td colspan=10 class=mut>Chưa có lệnh</td></tr>'}</table>`; } };
    document.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => veBang(b.dataset.bt)); veBang('vt');
    $('#dbang').onclick = async e => { const h = e.target.closest('[data-huy]'); if (h) { await post('/api/demo/huy', {id: +h.dataset.huy}); D = await api('/api/demo?tk=' + tk); veBang('cho'); return; }
      const v = e.target.closest('[data-vt]'); if (v) { $('#dma').value = v.dataset.vt; taiMa(); } };
    taiMa();
  }
  async function dmBot() {
    const files = (await api('/api/code')).filter(x => x.chien_luoc); let chon = D.bot[0] || null;
    $('#dmn').innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1fr) 340px"><div style="padding:12px;min-width:0"><div class="card"><div style="display:flex;align-items:center;gap:8px"><h3 style="margin:0">Nhật ký bot</h3><button class="pill" id="bchay" style="margin-left:auto">▶ Chạy bot ngay</button></div><pre id="blog" style="font:13px/1.6 Consolas,monospace;white-space:pre-wrap;max-height:220px;overflow:auto;margin:6px 0 0"></pre></div>
      <div class="card" style="margin-top:10px"><h3>Vị thế của bot</h3>${bangVT(v => String(v.nguon).startsWith("bot"))}</div><div class="card" style="margin-top:10px" id="bcode"></div></div>
      <aside style="border-left:1px solid var(--bd);padding:12px"><div style="display:flex;justify-content:space-between;align-items:center"><b>Danh sách bot</b><button class="pill on" id="bmoi">+ Bot mới</button></div><div id="bds" style="margin:8px 0"></div><b>Cài đặt bot</b><div id="bform" style="margin-top:6px"></div></aside></div>`;
    const veDs = () => $('#bds').innerHTML = D.bot.map(b => `<div class="muc ${chon && b.id === chon.id ? 'on' : ''}" data-bot="${b.id}">${b.ten} <span style="float:right" class="${b.bat ? 'up' : 'mut'}">${b.bat ? '● Đang chạy' : '⏸ Tạm dừng'}</span><small>${b.file} · ${b.nhom} · ${b.che_do === 'tu_dong' ? 'Tự động đặt lệnh' : 'Chỉ báo tín hiệu'}</small></div>`).join('') || '<div class=mut style="font-size:13px">Chưa có bot</div>';
    const veForm = () => { const b = chon || {ten: 'Bot ' + (D.bot.length + 1), file: files[0]?.file, nhom: 'ngan_hang', ty_le: .1, toi_da: 5, che_do: 'chi_bao', bat: 0};
      $('#bform').innerHTML = `<div class="f"><label>Tên</label><input id="bten" value="${b.ten}"></div><div class="f"><label>Chiến lược (code)</label><select id="bfile">${files.map(f => `<option value="${f.file}" ${f.file === b.file ? 'selected' : ''}>${f.ten} · ${f.file}</option>`).join('')}</select></div>
        <div class="f"><label>Danh sách mã (ngan_hang, vn30, theo_doi hoặc gõ mã cách dấu phẩy)</label><input id="bnhom" value="${b.nhom}"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><div class="f"><label>% NAV mỗi lệnh</label><input id="bty" value="${b.ty_le * 100}"></div><div class="f"><label>Tối đa vị thế</label><input id="btd" value="${b.toi_da}"></div></div>
        <div class="f"><label>Chế độ</label><select id="bche"><option value="chi_bao" ${b.che_do === 'chi_bao' ? 'selected' : ''}>Chỉ báo tín hiệu</option><option value="tu_dong" ${b.che_do === 'tu_dong' ? 'selected' : ''}>Tự động đặt lệnh</option></select></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button class="pill" id="bdung">${b.bat ? '⏸ Tạm dừng' : '▶ Bật'}</button><button class="nut" id="bluu">Lưu</button></div>${b.id ? '<button class="pill" id="bxoa" style="width:100%;margin-top:6px;color:var(--dn)">Xóa bot</button>' : ''}
        <div class=mut style="font-size:12px;margin-top:8px">Bot quét tín hiệu nến ngày sau mỗi lần cập nhật 30 phút. Dừng lỗ/chốt lời lấy từ DUNG_LO, CHOT_LOI trong file code.</div>`;
      const gom = bat => ({id: b.id, tk, ten: $('#bten').value, file: $('#bfile').value, nhom: $('#bnhom').value, ty_le: (+$('#bty').value || 10) / 100, toi_da: +$('#btd').value || 5, che_do: $('#bche').value, bat});
      $('#bluu').onclick = async () => { await post('/api/demo/bot', gom(b.bat || 0)); D = await api('/api/demo?tk=' + tk); toast('Đã lưu bot'); xoaCharts(); veKhung(); };
      $('#bdung').onclick = async () => { await post('/api/demo/bot', gom(b.bat ? 0 : 1)); D = await api('/api/demo?tk=' + tk); xoaCharts(); veKhung(); };
      if (b.id) $('#bxoa').onclick = async () => { if (confirm('Xóa bot này?')) { await post('/api/demo/bot', {id: b.id, xoa: 1}); D = await api('/api/demo?tk=' + tk); xoaCharts(); veKhung(); } };
      $('#blog').textContent = b.nhat_ky || 'Chưa chạy'; $('#bcode').innerHTML = oCode(b.file || files[0]?.file); ganCode(b.file || files[0]?.file, () => toast('Đã lưu code')); $('#bfile').onchange = e => { $('#bcode').innerHTML = oCode(e.target.value); ganCode(e.target.value, () => toast('Đã lưu code')); }; };
    veDs(); veForm();
    $('#bds').onclick = e => { const m = e.target.closest('[data-bot]'); if (m) { chon = D.bot.find(b => b.id === +m.dataset.bot); veDs(); veForm(); } };
    $('#bmoi').onclick = () => { chon = null; veDs(); veForm(); };
    $('#bchay').onclick = async () => { const r = await post('/api/demo/bot_chay', {}); toast(r.ok ? 'Đã chạy bot' : r.loi); D = await api('/api/demo?tk=' + tk); xoaCharts(); veKhung(); };
  }
  function dmDanhMuc() {
    const vt = D.vi_the, gom = k => { const o = {}; vt.forEach(v => o[k(v)] = (o[k(v)] || 0) + v.gia_tri); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    const theoMa = [...vt.map(v => [v.ma, v.gia_tri]).sort((a, b) => b[1] - a[1]), ['Tiền mặt', D.tien]];
    const theoNg = [...gom(v => v.nganh), ['Tiền mặt', D.tien]], theoNguon = gom(v => v.nguon === 'thu_cong' ? 'Thủ công' : (D.bot.find(b => 'bot:' + b.id === v.nguon)?.ten || 'Bot'));
    const dangNam = vt.reduce((a, v) => a + v.gia_tri, 0), chuaChot = vt.reduce((a, v) => a + v.lai, 0), rr = vt.reduce((a, v) => a + (v.dung_lo ? (v.gia - v.dung_lo) * v.sl * 1000 : 0), 0);
    const k = (l, v, c = '') => `<div class="card kpi"><div class="l">${l}</div><div class="v ${c}">${v}</div></div>`;
    const ngMax = theoNg.filter(x => x[0] !== 'Tiền mặt')[0];
    $('#dmn').innerHTML = `<div class="grid k8">${k('NAV', tr(D.nav))}${k('Giá trị đang nắm', tr(dangNam))}${k('Tiền mặt', tr(D.tien) + ' · ' + so(D.tien / D.nav * 100, 0) + '%')}${k('Lãi chưa chốt', tr(chuaChot), chuaChot >= 0 ? 'up' : 'dn')}${k('Rủi ro nếu chạm hết dừng lỗ', '−' + so(rr / D.nav * 100, 1) + '% NAV', 'dn')}${k('Số vị thế', vt.length)}</div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr));padding-top:0"><div class="card"><h3>Theo mã</h3>${donut(theoMa, [...MAU.slice(0, theoMa.length - 1), '#cfd6de'], 'NAV', so(D.nav / 1e6, 0) + ' tr')}</div>
      <div class="card"><h3>Theo ngành</h3>${donut(theoNg, [...MAU.slice(0, theoNg.length - 1), '#cfd6de'], 'NAV', so(D.nav / 1e6, 0) + ' tr')}</div><div class="card"><h3>Thủ công vs Bot</h3>${theoNguon.length ? donut(theoNguon, ['#1f77b4', '#8c6bb1', '#b197d8', '#d3c4ee'], 'Đang nắm', so(dangNam / 1e6, 0) + ' tr') : '<span class=mut>Chưa có vị thế</span>'}</div></div>
      <div class="grid" style="padding-top:0"><div class="card"><h3>Chi tiết vị thế ${ngMax && ngMax[1] / D.nav > .3 ? `<span class=dn style="font-weight:400;font-size:13px">⚠ ${ngMax[0]} chiếm ${so(ngMax[1] / D.nav * 100, 0)}% NAV</span>` : ''}</h3>${bangVT()}</div></div>`;
  }
  function dmThongKe() {
    const c = D.da_chot, th = c.filter(x => x.lai > 0), thua = c.filter(x => x.lai <= 0), chot = c.reduce((a, x) => a + x.lai, 0), chuaChot = D.vi_the.reduce((a, v) => a + v.lai, 0);
    const pf = thua.length ? th.reduce((a, x) => a + x.lai, 0) / Math.abs(thua.reduce((a, x) => a + x.lai, 0) || 1) : null;
    const k = (l, v, cl = '') => `<div class="card kpi"><div class="l">${l}</div><div class="v ${cl}">${v}</div></div>`;
    const ng = {}; c.forEach(x => { const n = String(x.nguon).startsWith('bot') ? (D.bot.find(b => 'bot:' + b.id === x.nguon)?.ten || 'Bot') : 'Thủ công'; (ng[n] = ng[n] || []).push(x); });
    const mm = {}; c.forEach(x => mm[x.ma] = (mm[x.ma] || 0) + x.lai); const mmx = Object.entries(mm).sort((a, b) => b[1] - a[1]); const mx = Math.max(...mmx.map(x => Math.abs(x[1])), 1);
    $('#dmn').innerHTML = `<div class="grid k8">${k('Tổng lãi/lỗ', tr(D.nav - D.von_dau), D.nav >= D.von_dau ? 'up' : 'dn')}${k('Đã chốt', tr(chot), chot >= 0 ? 'up' : 'dn')}${k('Chưa chốt', tr(chuaChot), chuaChot >= 0 ? 'up' : 'dn')}${k('Số lệnh bán', c.length)}${k('Tỷ lệ thắng', c.length ? so(th.length / c.length * 100, 0) + '%' : '–')}${k('Profit factor', pf ? so(pf) : '–')}</div>
      <div class="grid c2" style="padding-top:0"><div class="card"><h3>Lãi/lỗ đã chốt theo tháng <span style="font-weight:400;font-size:13px"><span style="color:#1f77b4">■ Thủ công</span> · <span style="color:#8c6bb1">■ Bot</span></span></h3><div id="tkc" style="height:260px"></div></div>
      <div class="card"><h3>Theo nguồn lệnh</h3><table><tr><th>Nguồn</th><th class=r>Lệnh</th><th class=r>Thắng</th><th class=r>Lãi/lỗ</th></tr>${Object.entries(ng).map(([n, a]) => `<tr><td><b>${n}</b></td><td class=r>${a.length}</td><td class=r>${so(a.filter(x => x.lai > 0).length / a.length * 100, 0)}%</td><td class="r ${a.reduce((s, x) => s + x.lai, 0) >= 0 ? 'up' : 'dn'}">${tr(a.reduce((s, x) => s + x.lai, 0))}</td></tr>`).join('') || '<tr><td colspan=4 class=mut>Chưa có lệnh đã chốt</td></tr>'}</table>
      <h3 style="margin-top:12px">Theo mã</h3>${mmx.map(([m, v]) => `<div style="display:grid;grid-template-columns:60px 1fr 80px;gap:6px;align-items:center;font-size:13px;padding:2px 0"><b>${m}</b><div style="position:relative;height:11px"><div style="position:absolute;${v >= 0 ? 'left:50%' : 'right:50%'};width:${Math.abs(v) / mx * 50}%;height:11px;background:${v >= 0 ? css('--up') : css('--dn')};border-radius:2px"></div></div><b class="${v >= 0 ? 'up' : 'dn'}" style="text-align:right">${tr(v)}</b></div>`).join('') || '<span class=mut>–</span>'}</div></div>`;
    const ch = moChart($('#tkc'), {timeScale: {timeVisible: false}}); const a = ch.addHistogramSeries({color: '#1f77b4'}), b = ch.addHistogramSeries({color: '#8c6bb1'});
    a.setData(D.lai_thang.map(x => ({time: x.thang + '-01', value: x.thu_cong / 1e6}))); b.setData(D.lai_thang.map(x => ({time: x.thang + '-15', value: x.bot / 1e6}))); ch.timeScale().fitContent();
  }
  veKhung();
}


/* ---------- Thống kê ---------- */
function hm(v, mx = 8) { if (v == null) return ''; const a = Math.min(Math.abs(v) / mx, 1) * .75 + .08; return `background:${v >= 0 ? `rgba(0,135,60,${a})` : `rgba(208,0,0,${a})`};${a > .5 ? 'color:#fff' : ''}`; }
async function thongKe() {
  const d = await api('/api/ma'); let tab = nho('tk_tab') || 'cs';
  const TABS = [['cs', 'Chứng khoán cơ sở', [...new Set([...(d.ngan_hang || []), ...(d.vn30 || []), ...(d.theo_doi || [])].map(x => x.ma))]], ['cs2', 'Chỉ số', (d.chi_so || []).map(x => x.ma)],
    ['ps', 'Phái sinh', (d.phai_sinh || []).map(x => x.ma)], ['cw', 'Chứng quyền', []], ['fx', 'FX', (d.fx || []).map(x => x.ma)], ['hh', 'Hàng hóa', (d.hang_hoa || []).map(x => x.ma)], ['tpm', 'TPCP Mỹ', (d.tp_my || []).map(x => x.ma)],
    ['v30', 'Rổ VN30', []], ['vni', 'VNINDEX', []], ['nganh', 'Ngành & dòng tiền', []], ['stn', 'Sau tín hiệu', []], ['bs', 'Basis & kỳ hạn', []]];
  const cur = () => TABS.find(t => t[0] === tab);
  let ma = nho('tk_ma_' + tab) || cur()[2][0];
  M.innerHTML = `<div class="tabs">${TABS.map(([k, t]) => `<button class="pill ${k === tab ? 'on' : ''}" data-tt="${k}">${t}</button>`).join('')}</div><div id="tkm"></div>`;
  document.querySelectorAll('[data-tt]').forEach(b => b.onclick = () => { tab = b.dataset.tt; nho('tk_tab', tab); xoaCharts(); thongKe(); });
  if (tab === 'v30' || tab === 'vni') { await tkKhopLenh(tab === 'v30' ? 'vn30' : 'vnindex'); return; }
  if (tab === 'nganh') { await tkNganh(); return; }
  if (tab === 'bs') { await tkBasis(); return; }
  if (tab === 'stn') { await tkSauTinHieu(); return; }
  if (tab === 'cw') { const cw = await api('/api/chung_quyen'); if (!cw.length) { $('#tkm').innerHTML = '<div class="soon">Chưa có chứng quyền – app lấy lúc chốt ngày 16h05</div>'; return; }
    const dem = (k) => { const o = {}; cw.forEach(x => { const v = k(x); if (v) o[v] = (o[v] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    const bar = (ds, mau) => { const mx = Math.max(...ds.map(x => x[1]), 1); return ds.map(([k, v]) => `<div style="display:grid;grid-template-columns:110px 1fr 40px;gap:6px;align-items:center;font-size:13px;padding:2px 0"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${k}</span><div style="height:12px;background:var(--grid);border-radius:3px"><div style="width:${v / mx * 100}%;height:12px;background:${mau};border-radius:3px"></div></div><b style="text-align:right">${v}</b></div>`).join(''); };
    const itm = cw.filter(x => x.trang_thai?.startsWith('Có')).length;
    $('#tkm').innerHTML = `<div class="grid k8"><div class="card kpi"><div class="l">Số chứng quyền còn hạn</div><div class="v">${cw.length}</div></div><div class="card kpi"><div class="l">Có lãi (ITM)</div><div class="v up">${itm}</div></div><div class="card kpi"><div class="l">Chưa lãi (OTM)</div><div class="v">${cw.length - itm}</div></div><div class="card kpi"><div class="l">Đáo hạn trong 30 ngày</div><div class="v dn">${cw.filter(x => x.con_ngay != null && x.con_ngay <= 30).length}</div></div></div>
      <div class="grid c2" style="padding-top:0"><div class="card"><h3>Theo mã cơ sở</h3>${bar(dem(x => x.ma_co_so), css('--ac'))}</div><div class="card"><h3>Theo tháng đáo hạn</h3>${bar(dem(x => (x.dao_han || '').replace('/', '-').slice(0, 7)).sort((a, b) => a[0] < b[0] ? -1 : 1), '#e0962a')}</div>
      <div class="card"><h3>Đòn bẩy cao nhất (top 15)</h3><table><tr><th>Mã</th><th>Cơ sở</th><th class=r>Đòn bẩy</th><th class=r>Cần tăng</th><th class=r>Còn</th></tr>${cw.filter(x => x.don_bay).sort((a, b) => b.don_bay - a.don_bay).slice(0, 15).map(x => `<tr><td><b>${x.ma}</b></td><td>${x.ma_co_so}</td><td class=r>${so(x.don_bay, 1)}×</td><td class=r>${pct(x.can_tang)}</td><td class=r>${x.con_ngay}</td></tr>`).join('')}</table></div>
      <div class="card"><h3>Gần hòa vốn nhất (cần tăng ít nhất)</h3><table><tr><th>Mã</th><th>Cơ sở</th><th class=r>Cần tăng</th><th class=r>Đòn bẩy</th><th class=r>Còn</th></tr>${cw.filter(x => x.can_tang != null).sort((a, b) => a.can_tang - b.can_tang).slice(0, 15).map(x => `<tr><td><b>${x.ma}</b></td><td>${x.ma_co_so}</td><td class=r>${pct(x.can_tang)}</td><td class=r>${so(x.don_bay, 1)}×</td><td class=r>${x.con_ngay}</td></tr>`).join('')}</table></div></div><div id="cwpt"></div>`; await tkCwPhanTich(); return; }
  if (tab === 'cs') { const tc = await api('/api/ds_co_phieu'), uu = cur()[2], co = new Set(uu);
    cur()[2] = [...uu, ...tc.map(x => x.ma).filter(m => !co.has(m))]; window._tkSan = Object.fromEntries(tc.map(x => [x.ma, x.san])); if (!nho('tk_ma_cs')) ma = cur()[2][0]; }
  const ds = cur()[2];
  $('#tkm').innerHTML = `<div id="fxtq"></div><div class="grid" style="grid-template-columns:170px minmax(0,1fr)"><div class="card" style="max-height:900px;overflow:auto;padding:6px">${tab === 'cs' ? `<input id="tkloc" placeholder="Tìm mã… (${ds.length} mã)" style="width:100%;box-sizing:border-box;margin:0 0 6px;padding:5px 7px;border:1px solid var(--bd);border-radius:6px;background:var(--panel);color:inherit">` : ''}${ds.map(m => `<div class="muc ${m === ma ? 'on' : ''}" data-m="${m}">${ten(m)}${tab === 'cs' && window._tkSan?.[m] ? ` <span class=mut style="font-size:10.5px">${window._tkSan[m]}</span>` : ''}</div>`).join('')}</div><div id="tkn" style="min-width:0;display:flex;flex-direction:column;gap:10px"></div></div>`;
  if ($('#tkloc')) { const ip = $('#tkloc'); ip.onclick = e => e.stopPropagation(); ip.oninput = () => { const k = ip.value.trim().toUpperCase(); ip.parentElement.querySelectorAll('[data-m]').forEach(x => x.style.display = !k || x.dataset.m.includes(k) ? '' : 'none'); }; }
  { const on = $('#tkm .muc.on'); if (on) on.scrollIntoView({block: 'nearest'}); }
  $('#tkm').querySelector('.card').onclick = e => { const x = e.target.closest('[data-m]'); if (!x) return; ma = x.dataset.m; nho('tk_ma_' + tab, ma); xoaCharts(); thongKe(); };
  if (tab === 'fx' || tab === 'hh') await tkFxTongQuan(tab);
  const r = await api('/api/thong_ke?ma=' + encodeURIComponent(ma)); const N = $('#tkn');
  if (r.loi) { N.innerHTML = `<div class="soon">${r.loi}</div>`; return; }
  const TH = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'], nam = Object.keys(r.mua_vu).sort().reverse();
  const mx = Math.max(...r.hist.n, 1), W = 520;
  const coAH = tab === 'cs2' && ['VNINDEX', 'HNXINDEX', 'UPCOMINDEX', 'VN30'].includes(ma);
  const muaVu = `<div class="card"><h3>Mùa vụ theo tháng · ${ten(ma)} (% thay đổi)</h3><div style="overflow:auto"><table style="font-size:13px"><tr><th>Năm</th>${TH.map(t => `<th class=r>${t}</th>`).join('')}<th class=r>Cả năm</th></tr>
   ${nam.map(y => `<tr><td><b>${y}</b></td>${r.mua_vu[y].map(v => `<td class=r style="${hm(v)}">${v == null ? '' : so(v, 1)}</td>`).join('')}<td class=r style="${hm(r.nam[y], 30)}"><b>${r.nam[y] == null ? '' : so(r.nam[y], 1)}</b></td></tr>`).join('')}
   <tr><td><b>TB</b></td>${r.tb_thang.map(v => `<td class=r style="${hm(v)}"><b>${v == null ? '' : so(v, 1)}</b></td>`).join('')}<td></td></tr><tr><td class=mut>% tháng tăng</td>${r.ty_le_tang.map(v => `<td class="r mut">${v == null ? '' : so(v, 0)}</td>`).join('')}<td></td></tr></table></div></div>`;
  if (tab === 'ps') { N.innerHTML = `<div id="psthem"></div><div id="psbs"><div class="soon">Đang tính basis…</div></div>${muaVu}`; const oiEl = document.createElement('div'); oiEl.id = 'psoi'; window._oiEl = oiEl; await tkPsThem($('#psthem'), ma); await tkBasis($('#psbs'), ma); if (!document.body.contains(oiEl)) $('#psbs').after(oiEl); try { await tkOI(oiEl); } catch (e) { oiEl.innerHTML = `<div class="soon">Không hiện được OI: ${e.message}</div>`; } return; }
  N.innerHTML = (coAH ? `<div class="card"><div style="display:flex;gap:8px;align-items:center"><h3 style="margin:0">Mã ảnh hưởng đến điểm ${ma}</h3><span id="ahk"></span><span class="mut" style="font-size:12px;margin-left:auto" id="ahtt"></span></div><div id="ah" style="margin-top:6px"></div></div>` : '') +
   (tab === 'cs' ? `<div class="card"><h3>Độ rộng thị trường <span class=mut style="font-weight:400;font-size:13px" id="drn"></span> <span style="font-weight:400;font-size:13px"><span style="color:var(--ac)">━ % mã trên MA50</span> · <span style="color:#e0962a">━ % trên MA200</span></span></h3><div id="dr" style="height:220px"></div></div>` : '') +
   `<div class="grid k8" style="padding:0">${Object.entries(r.tk).map(([k, v]) => `<div class="card kpi"><div class="l">${k}</div><div class="v" style="font-size:18px">${so(v, k === 'Số phiên' ? 0 : 2)}</div></div>`).join('')}</div>
   ${muaVu}
   <div class="grid c2" style="padding:0"><div class="card"><h3>Phân phối lợi nhuận ngày (số phiên)</h3><svg width="100%" viewBox="0 0 ${W} 180">${r.hist.n.map((n, i) => `<rect x="${i * W / 14 + 3}" y="${150 - n / mx * 135}" width="${W / 14 - 6}" height="${n / mx * 135}" fill="${r.hist.bins[i] >= 0 ? css('--up') : css('--dn')}" opacity=".85"/><text x="${i * W / 14 + W / 28}" y="168" text-anchor="middle" font-size="11" fill="${css('--mu')}">${r.hist.bins[i]}%</text><text x="${i * W / 14 + W / 28}" y="${146 - n / mx * 135}" text-anchor="middle" font-size="10" fill="${css('--mu')}">${n || ''}</text>`).join('')}</svg></div>
   <div class="card"><h3>Lợi nhuận TB theo thứ trong tuần (%)</h3>${['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6'].map((t, i) => { const v = r.thu[i], m2 = Math.max(...r.thu.map(Math.abs), .01); return `<div style="display:grid;grid-template-columns:60px 1fr 60px;gap:6px;align-items:center;font-size:13px;padding:4px 0"><span>${t}</span><div style="position:relative;height:12px"><div style="position:absolute;left:50%;top:-2px;bottom:-2px;width:1px;background:var(--bd)"></div><div style="position:absolute;${v >= 0 ? 'left:50%' : 'right:50%'};width:${Math.abs(v) / m2 * 50}%;height:12px;background:${v >= 0 ? css('--up') : css('--dn')};border-radius:2px"></div></div><b class="${v >= 0 ? 'up' : 'dn'}" style="text-align:right">${so(v, 3)}</b></div>`; }).join('')}</div></div>`;
  if (coAH) {
    let phien = +(nho('tk_ahp') || 1);
    const veAH = async () => { nho('tk_ahp', phien); document.querySelectorAll('[data-ahp]').forEach(b => b.classList.toggle('on', +b.dataset.ahp === phien));
      const h = await api(`/api/anh_huong?cs=${ma}&phien=${phien}`);
      if (h.loi) { $('#ah').innerHTML = `<div class="mut" style="font-size:13px">${h.loi}</div>`; return; }
      $('#ahtt').innerHTML = `${h.so_ma} mã · chỉ số ${h.diem_cs >= 0 ? '+' : ''}${so(h.diem_cs)} điểm (${pct(h.pct_cs)})`;
      const mx = Math.max(...[...h.keo_len, ...h.keo_xuong].map(x => Math.abs(x.diem)), .01);
      const cot = (ds, mau) => ds.map(x => `<div class="hov" data-ma="${x.ma}" style="display:grid;grid-template-columns:52px 1fr 54px;gap:6px;align-items:center;font-size:13px;padding:2px 0;cursor:pointer"><b>${x.ma}</b><div style="height:12px;background:var(--grid);border-radius:3px"><div style="width:${Math.abs(x.diem) / mx * 100}%;height:12px;background:${mau};border-radius:3px"></div></div><b class="${x.diem >= 0 ? 'up' : 'dn'}" style="text-align:right">${x.diem >= 0 ? '+' : ''}${so(x.diem)}</b></div>`).join('');
      $('#ah').innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px">
        <div><div class="mut" style="font-size:12px;margin-bottom:2px">Kéo chỉ số lên</div>${cot(h.keo_len, css('--up'))}</div>
        <div><div class="mut" style="font-size:12px;margin-bottom:2px">Kéo chỉ số xuống</div>${cot(h.keo_xuong, css('--dn'))}</div>
        <div><div class="mut" style="font-size:12px;margin-bottom:2px">Theo ngành (điểm)</div>${h.nganh.slice(0, 12).map(x => `<div style="display:grid;grid-template-columns:1fr 54px;gap:6px;font-size:13px;padding:2px 0"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.ten}</span><b class="${x.diem >= 0 ? 'up' : 'dn'}" style="text-align:right">${x.diem >= 0 ? '+' : ''}${so(x.diem)}</b></div>`).join('')}</div></div>
        ${h.ty_trong ? `<div style="margin-top:10px"><div class="mut" style="font-size:12px;margin-bottom:3px">Tỷ trọng ước tính trong rổ VN30 (%)</div><div style="display:flex;flex-wrap:wrap;gap:3px 12px;font-size:12.5px">${h.ty_trong.map(x => `<span><b>${x.ma}</b> ${so(x.w, 1)}</span>`).join('')}</div></div>
        <div class="mut" style="font-size:11px;margin-top:6px">VN30 tính theo vốn hóa tự do chuyển nhượng và có trần tỷ trọng; app không có hệ số free-float chính thức của HOSE nên <b>ước tính ngược tỷ trọng</b> từ ${h.so_phien_uoc_tinh} phiên gần nhất (biến động thực của VN30 so với 30 mã). Tổng điểm các mã theo ước tính ${h.tong_uoc_tinh >= 0 ? '+' : ''}${so(h.tong_uoc_tinh)} so với thực tế ${h.diem_cs >= 0 ? '+' : ''}${so(h.diem_cs)} (chênh ${so(h.chenh)} điểm). Kiểm tra trên 60 phiên: sai lệch bình quân ≈ 1 điểm/phiên.</div>` : `<div class="mut" style="font-size:11px;margin-top:6px">Tính theo vốn hóa toàn bộ (giá × số cp niêm yết). Số liệu cổ phiếu niêm yết từ SSI – có thể lệch nhẹ so với số chính thức của sở.</div>`}`;
      $('#ah').onclick = e => { const t = e.target.closest('[data-ma]'); if (t) location.hash = '#bieu-do/' + t.dataset.ma; };
    };
    $('#ahk').innerHTML = [1, 5, 20].map(n => `<button class="pill ${n === phien ? 'on' : ''}" data-ahp="${n}" style="padding:3px 8px;font-size:12px">${n === 1 ? '1 phiên' : n + ' phiên'}</button>`).join(' ');
    $('#ahk').onclick = e => { const b = e.target.closest('[data-ahp]'); if (b) { phien = +b.dataset.ahp; veAH(); } }; veAH();
  }
  if (tab === 'cs') { const dr = await api('/api/do_rong'); if (dr.tren50) { $('#drn').textContent = `· ${dr.so_ma} mã`; const c = moChart($('#dr'), {timeScale: {timeVisible: false}}); c.addLineSeries({color: css('--ac'), lineWidth: 2}).setData(dr.tren50); c.addLineSeries({color: '#e0962a', lineWidth: 2}).setData(dr.tren200); c.timeScale().fitContent(); } }
}



/* ---------- Khớp lệnh rổ VN30 / VNINDEX: biểu đồ khối lượng, giá trị và tỷ trọng từng mã ---------- */
async function tkKhopLenh(ro) {
  const TEN = ro === 'vn30' ? 'VN30' : 'VNINDEX', moTa = ro === 'vn30' ? 'rổ VN30 (30 mã)' : 'VNINDEX (toàn bộ cổ phiếu sàn HOSE)';
  let ky = nho('tk_klky') || '1Y', phien = +(nho('tk_klp_' + ro) || 1), hetMa = false;
  const pill = (k, cur, attr) => `<button class="pill ${k == cur ? 'on' : ''}" ${attr}="${k}" style="padding:3px 8px;font-size:12px">`;
  $('#tkm').innerHTML = `
   <div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Khớp lệnh ${TEN}: khối lượng và giá trị</h3>
     <span style="margin-left:auto" id="klky">${['6M', '1Y', '2Y', 'Tất cả'].map(k => pill(k, ky, 'data-klky') + k + '</button>').join(' ')}</span></div>
     <div class="mut" style="font-size:12.5px;margin:4px 0 6px" id="klmt1"></div><div id="klc1" style="height:260px"></div></div>
   <div class="card"><h3 style="margin:0 0 2px">Giá trị khớp lệnh ${TEN} (tỷ đồng) <span class="mut" style="font-weight:400;font-size:12.5px" id="klmt2"></span></h3><div id="klc2" style="height:260px"></div></div>
   <div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Cổ phiếu ${ro === 'vn30' ? 'rổ VN30' : 'trong VNINDEX'} · tỷ trọng khớp lệnh</h3>
     <span id="klp">${[1, 5, 20].map(n => pill(n, phien, 'data-klp') + (n === 1 ? '1 phiên' : n + ' phiên') + '</button>').join(' ')}</span>
     ${ro === 'vnindex' ? '<input id="kltim" placeholder="Tìm mã…" style="width:110px;padding:4px 7px;border:1px solid var(--bd);border-radius:6px;background:var(--panel);color:inherit">' : ''}
     <span class="mut" style="font-size:12px;margin-left:auto" id="kltt"></span></div><div id="klbang" style="margin-top:6px;overflow:auto"></div></div>`;
  // --- biểu đồ
  const ls = await api('/api/khop_lenh_ls?ro=' + ro);
  if (ls.loi) { $('#klc1').innerHTML = `<div class="soon">${ls.loi}</div>`; }
  else {
    const opt = {timeScale: {timeVisible: false}}, cot = '#26a69a', duong = '#8c9eff';
    const c1 = moChart($('#klc1'), opt), c2 = moChart($('#klc2'), opt);
    const h1 = c1.addHistogramSeries({color: cot + 'cc', priceLineVisible: false, priceFormat: {type: 'volume'}}), m1 = c1.addLineSeries({color: duong, lineWidth: 2, priceLineVisible: false, lastValueVisible: false});
    const h2 = c2.addHistogramSeries({color: cot + 'cc', priceLineVisible: false, priceFormat: {type: 'volume'}}), m2 = c2.addLineSeries({color: duong, lineWidth: 2, priceLineVisible: false, lastValueVisible: false});
    let dong = false; const dongBo = (a, b) => a.timeScale().subscribeVisibleLogicalRangeChange(r => { if (dong || !r) return; dong = true; b.timeScale().setVisibleLogicalRange(r); dong = false; });
    dongBo(c1, c2); dongBo(c2, c1);
    const ngayVN = s => s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(2, 4);
    const ve = () => { nho('tk_klky', ky); document.querySelectorAll('[data-klky]').forEach(b => b.classList.toggle('on', b.dataset.klky === ky));
      const n = {'6M': 126, '1Y': 250, '2Y': 500}[ky], d = n ? ls.ds.slice(-n) : ls.ds, cuoi = d.at(-1);
      h1.setData(d.map(x => ({time: x.time, value: x.kl}))); m1.setData(d.filter(x => x.kl_ma20 != null).map(x => ({time: x.time, value: x.kl_ma20})));
      h2.setData(d.map(x => ({time: x.time, value: x.gt}))); m2.setData(d.filter(x => x.gt_ma20 != null).map(x => ({time: x.time, value: x.gt_ma20})));
      c1.timeScale().fitContent(); c2.timeScale().fitContent();
      $('#klmt1').innerHTML = `Khối lượng khớp lệnh ${moTa}, triệu cổ phiếu; cột là từng phiên, <span style="color:${duong}">đường liền là trung bình 20 phiên</span>. Phiên cuối ${ngayVN(cuoi.time)}: <b>${so(cuoi.kl, 1)} tr cp</b> (TB20 ${so(cuoi.kl_ma20, 1)}).`;
      $('#klmt2').innerHTML = `· tổng ${ro === 'vn30' ? '30 mã trong rổ' : 'các mã sàn HOSE'} theo từng phiên, từ ${ngayVN(d[0].time)} · phiên cuối <b>${so(cuoi.gt, 0)} tỷ</b> (TB20 ${so(cuoi.gt_ma20, 0)} tỷ)`; };
    $('#klky').onclick = e => { const b = e.target.closest('[data-klky]'); if (b) { ky = b.dataset.klky; ve(); } }; ve();
  }
  // --- bảng tỷ trọng
  let bang = null;
  const veBang = () => { if (!bang) return; const h = bang, k = ($('#kltim')?.value || '').trim().toUpperCase();
    const cl = v => v == null ? '' : v >= 0 ? 'up' : 'dn', bp = v => v == null ? '<span class=mut>–</span>' : (v >= 0 ? '+' : '') + so(v, 2) + '%';
    let ds = h.ds.map((x, i) => ({...x, hang: i + 1})); if (k) ds = ds.filter(x => x.ma.includes(k));
    const toi = ro === 'vnindex' && !hetMa && !k ? 50 : ds.length, mx = Math.max(...h.ds.map(x => x.tl_gt || 0), .01);
    $('#klbang').innerHTML = `<table style="font-size:13px"><tr><th>#</th><th>Mã</th>${ro === 'vnindex' ? '<th>Ngành</th>' : ''}<th class=r>Giá</th><th class=r>±1 phiên</th>${h.phien > 1 ? `<th class=r>±${h.phien} phiên</th>` : ''}<th class=r>KL khớp</th><th class=r>KL / ${TEN}</th><th class=r>GT khớp (tỷ)</th><th class=r>GT / ${TEN}</th><th style="min-width:120px"></th><th class=r title="Tỷ trọng giá trị khớp bình quân 20 phiên">TB 20 phiên</th><th class=r title="GT / ${TEN} so với bình quân 20 phiên">Chênh</th></tr>
      ${ds.slice(0, toi).map(x => x.thieu ? `<tr><td class=mut>${x.hang}</td><td><b>${x.ma}</b></td><td colspan=10 class=mut>Chưa có dữ liệu</td></tr>` : `<tr class="hov" data-ma="${x.ma}" style="cursor:pointer"><td class=mut>${x.hang}</td><td><b>${x.ma}</b></td>${ro === 'vnindex' ? `<td class=mut style="max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.nganh || ''}</td>` : ''}<td class=r>${so(x.gia)}</td><td class="r ${cl(x.pct)}">${bp(x.pct)}</td>${h.phien > 1 ? `<td class="r ${cl(x.pct_n)}">${bp(x.pct_n)}</td>` : ''}
        <td class=r>${so(x.kl, 0)}</td><td class=r><b>${so(x.tl_kl, 2)}%</b></td><td class=r>${so(x.gt, 1)}</td><td class=r><b>${so(x.tl_gt, 2)}%</b></td>
        <td><div style="height:10px;background:var(--grid);border-radius:3px"><div style="width:${(x.tl_gt || 0) / mx * 100}%;height:10px;background:${css('--ac')};border-radius:3px"></div></div></td>
        <td class="r mut">${x.tl_gt20 == null ? '–' : so(x.tl_gt20, 2) + '%'}</td><td class="r ${x.tl_gt20 == null ? '' : cl(x.tl_gt - x.tl_gt20)}">${x.tl_gt20 == null ? '–' : (x.tl_gt - x.tl_gt20 >= 0 ? '+' : '') + so(x.tl_gt - x.tl_gt20, 2)}</td></tr>`).join('')}</table>
      ${toi < ds.length ? `<div style="margin-top:6px"><button class="pill" id="klhet">Hiện tất cả ${ds.length} mã</button></div>` : ''}
      <div class="mut" style="font-size:11px;margin-top:6px">KL / ${TEN} = khối lượng khớp của mã ÷ tổng khối lượng khớp ${ro === 'vn30' ? '30 mã' : 'các mã sàn HOSE'} · GT / ${TEN} tương tự theo giá trị. Giá trị khớp ước tính = khối lượng × giá bình quân phiên (cao + thấp + đóng)/3, chưa gồm thỏa thuận. ${ro === 'vn30' ? 'Danh sách rổ lấy từ cai_dat.yaml (mục vn30) – cập nhật khi HOSE đổi rổ.' : 'VNINDEX tính trên các cổ phiếu sàn HOSE, không gồm ETF/chứng chỉ quỹ.'}</div>`;
    if ($('#klhet')) $('#klhet').onclick = e => { e.stopPropagation(); hetMa = true; veBang(); }; };
  const taiBang = async () => { nho('tk_klp_' + ro, phien); document.querySelectorAll('[data-klp]').forEach(b => b.classList.toggle('on', +b.dataset.klp === phien));
    const h = await api(`/api/ty_trong_khop?ro=${ro}&phien=${phien}`);
    if (h.loi) { $('#klbang').innerHTML = `<div class="mut" style="font-size:13px">${h.loi}</div>`; return; }
    bang = h; $('#kltt').innerHTML = `${h.phien === 1 ? 'Phiên ' + h.den : h.tu + ' – ' + h.den} · tổng ${TEN}: KL ${so(h.tong_kl / 1e6, 1)} triệu cp · GT ≈ ${so(h.tong_gt, 0)} tỷ`; veBang(); };
  $('#klp').onclick = e => { const b = e.target.closest('[data-klp]'); if (b) { phien = +b.dataset.klp; taiBang(); } };
  if ($('#kltim')) $('#kltim').oninput = veBang;
  $('#klbang').onclick = e => { const t = e.target.closest('[data-ma]'); if (t) location.hash = '#bieu-do/' + t.dataset.ma; };
  taiBang();
}


/* ---------- Phái sinh: hợp đồng mở (OI) – HNX, đọc du_lieu/oi_phai_sinh_hnx.csv ---------- */
async function tkOI(box) {
  const r = await api('/api/oi_ps?sp=VN30');
  const tt = r.trang_thai || {}, nVN = s => s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4);
  const dau = (x, d = 0) => x == null ? '–' : `<span class="${x > 0 ? 'up' : x < 0 ? 'dn' : ''}">${x > 0 ? '+' : ''}${so(x, d)}</span>`;
  const head = `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Hợp đồng mở (OI) VN30F – HNX</h3>
    <span class="mut" style="font-size:12px">${r.ngay ? 'phiên ' + nVN(r.ngay) + (r.truoc ? ' · so với ' + nVN(r.truoc) : '') : ''}</span>
    <span class="mut" style="font-size:12px;margin-left:auto" id="oitt">${tt.thong_bao ? tt.thong_bao + (tt.luc ? ' · ' + tt.luc : '') : ''}</span>
    <button class="nut" id="oitai" style="width:auto;padding:4px 10px">⟳ Tải từ HNX</button></div>`;
  if (r.loi) { box.innerHTML = `<div class="card">${head}<div class="soon">${r.loi}</div></div>`; }
  else {
    const L = r.lich_su, cuoi = L[L.length - 1];
    let ky = nho('oi_ky') || '6M';
    const pill = (k, l) => `<button class="pill ${k === ky ? 'on' : ''}" data-oiky="${k}" style="padding:3px 9px;font-size:12px">${l}</button>`;
    box.innerHTML = `<div class="card">${head}
      <div class="grid k8" style="padding:8px 0 0"><div class="card kpi"><div class="l">Tổng OI VN30F</div><div class="v">${so(cuoi.oi, 0)}</div></div>
        <div class="card kpi"><div class="l">± OI so phiên trước</div><div class="v">${dau(cuoi.d_oi)}</div><div class="mut" style="font-size:12px">${cuoi.d_oi_pct == null ? '' : (cuoi.d_oi_pct > 0 ? '+' : '') + so(cuoi.d_oi_pct, 2) + '%'}</div></div>
        <div class="card kpi"><div class="l">Giá đóng F1M (${cuoi.hd})</div><div class="v">${so(cuoi.dong, 1)}</div><div class="mut" style="font-size:12px">${cuoi.pct == null ? '' : (cuoi.pct > 0 ? '+' : '') + so(cuoi.pct, 2) + '%'}</div></div>
        <div class="card kpi"><div class="l">KL toàn thị trường</div><div class="v">${so(cuoi.kl, 0)}</div></div>
        <div class="card kpi"><div class="l">Diễn giải giá – OI</div><div class="v" style="font-size:16px">${cuoi.dien_giai || '–'}</div></div></div>
      <table style="font-size:13px;margin-top:8px"><tr><th></th><th>Hợp đồng</th><th class=r>Đóng cửa</th><th class=r>±</th><th class=r>Giá TT</th><th class=r>KL</th><th class=r>GT (tỷ)</th><th class=r>OI</th><th class=r>± OI</th><th class=r>KL/OI</th></tr>
       ${r.bang.map(x => `<tr><td class=mut>${x.nhan}</td><td><b>${x.ma}</b></td><td class=r>${so(x.dong, 1)}</td><td class=r>${dau(x.thay_doi, 1)}</td><td class=r>${so(x.gia_tt, 1)}</td><td class=r>${so(x.kl, 0)}</td><td class=r>${so((x.gt || 0) / 1e9, 1)}</td><td class=r><b>${so(x.oi, 0)}</b></td><td class=r>${dau(x.d_oi)}</td><td class=r>${x.kl_oi == null ? '–' : so(x.kl_oi, 2)}</td></tr>`).join('')}</table></div>
     <div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">Tổng OI và giá hợp đồng gần nhất</h3>
       <span class="mut" style="font-size:12px"><span style="color:${css('--ac')}">▮ tổng OI (trục phải)</span> · <span style="color:#e0962a">━ giá đóng F1M (trục trái)</span></span>
       <span style="margin-left:auto" id="oiky">${[['3M', '3 tháng'], ['6M', '6 tháng'], ['1Y', '1 năm'], ['ALL', 'Tất cả']].map(([k, l]) => pill(k, l)).join(' ')}</span></div>
       <div id="oicg" style="height:300px;margin-top:6px"></div></div>
     <div class="card"><h3>OI theo phiên <span class="mut" style="font-weight:400;font-size:12px">(20 phiên gần nhất · nền xám = đáo hạn / chuyển kỳ)</span></h3><div style="overflow:auto">
       <table style="font-size:13px"><tr><th>Ngày</th><th>HĐ gần</th><th class=r>Đóng</th><th class=r>%</th><th class=r>KL</th><th class=r>GT (tỷ)</th><th class=r>Tổng OI</th><th class=r>± OI</th><th class=r>± OI %</th><th class=r>OI HĐ gần</th><th>Diễn giải</th></tr>
       ${L.slice(-20).reverse().map(x => `<tr style="${x.dao_han || x.dien_giai === 'Đáo hạn / chuyển kỳ' ? 'background:var(--grid)' : ''}"><td>${nVN(x.ngay)}</td><td>${x.hd}</td><td class=r>${so(x.dong, 1)}</td><td class=r>${x.pct == null ? '–' : dau(x.pct, 2)}</td><td class=r>${so(x.kl, 0)}</td><td class=r>${so(x.gt, 0)}</td><td class=r><b>${so(x.oi, 0)}</b></td><td class=r>${dau(x.d_oi)}</td><td class=r>${x.d_oi_pct == null ? '–' : dau(x.d_oi_pct, 2)}</td><td class=r>${so(x.oi_gan, 0)}</td><td>${x.dien_giai || ''}</td></tr>`).join('')}</table></div></div>`;
    const c = moChart($('#oicg'), {leftPriceScale: {visible: true, borderColor: css('--bd')}, timeScale: {timeVisible: false}});
    const sO = c.addHistogramSeries({color: css('--ac'), priceLineVisible: false, priceFormat: {type: 'volume'}});
    const sG = c.addLineSeries({color: '#e0962a', lineWidth: 2, priceScaleId: 'left', priceLineVisible: false});
    const ve = () => { nho('oi_ky', ky); box.querySelectorAll('[data-oiky]').forEach(b => b.classList.toggle('on', b.dataset.oiky === ky));
      const n = {'3M': 63, '6M': 126, '1Y': 250}[ky], d = n ? L.slice(-n) : L;
      sO.setData(d.map(x => ({time: x.ngay, value: x.oi, color: x.dao_han ? css('--mu') : css('--ac')})));
      sG.setData(d.filter(x => x.dong != null).map(x => ({time: x.ngay, value: x.dong}))); c.timeScale().fitContent(); };
    $('#oiky').onclick = e => { const b = e.target.closest('[data-oiky]'); if (b) { ky = b.dataset.oiky; ve(); } };
    ve();
  }
  $('#oitai').onclick = async () => { const t = await post('/api/oi_ps/tai', {}); toast(t.tin);
    const cho = setInterval(async () => { const x = await api('/api/oi_ps?sp=VN30'), s = x.trang_thai || {}; if ($('#oitt')) $('#oitt').textContent = s.thong_bao || '';
      if (!s.chay) { clearInterval(cho); toast(s.thong_bao || 'Xong'); if (document.body.contains(box)) tkOI(box); } }, 2000); };
}

/* ---------- Phái sinh: giá hợp đồng so với VN30, tín hiệu kỹ thuật, khớp lệnh ---------- */
async function tkPsThem(box, hd) {
  const [F, I] = await Promise.all([api(`/api/nen?ma=${hd}&khung=1D`), api('/api/nen?ma=VN30&khung=1D')]);
  const ngay = t => new Date(t * 1000).toISOString().slice(0, 10), nVN = s => s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(2, 4);
  const mi = new Map(I.map(x => [ngay(x.time), x])), chung = F.filter(x => mi.has(ngay(x.time)));
  let ky = nho('ps_ky') || '1Y', nguon = nho('ps_kl') || 'vn30';
  const pill = (k, l) => `<button class="pill ${k === ky ? 'on' : ''}" data-psky="${k}" style="padding:3px 9px;font-size:12px">${l}</button>`;
  box.innerHTML = `
   <div class="card"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">${hd} so với chỉ số VN30</h3>
     <span style="margin-left:auto" id="psky">${[['3M', '3 tháng'], ['6M', '6 tháng'], ['1Y', '1 năm'], ['3Y', '3 năm'], ['ALL', 'Tất cả']].map(([k, l]) => pill(k, l)).join(' ')}</span></div>
     <div class="mut" style="font-size:12.5px;margin:4px 0 6px">Giá đóng cửa theo ngày: <span style="color:#e0962a">━ ${hd}</span> · <span style="color:${css('--ac')}">━ VN30</span>; cột bên dưới là basis (điểm) = ${hd} − VN30. ${hd} là chuỗi nối liên tục hợp đồng ${hd.endsWith('Q') ? 'quý' : 'tháng'}, nên có bước nhảy vào ngày đáo hạn.</div>
     <div id="pscg" style="height:300px"></div><div id="pscb" style="height:130px"></div></div>
   <div class="grid c2" style="padding:0">
     <div class="card"><h3 style="margin:0 0 2px">Tín hiệu kỹ thuật ${hd} (khung ngày)</h3><div class="mut" style="font-size:12px;margin-bottom:6px">Tự tính từ nến ngày trong app. Chỉ dùng cho nghiên cứu.</div><div id="pstin"></div></div>
     <div class="card"><div style="display:flex;gap:8px;align-items:center"><h3 style="margin:0" id="pskl_t">Khớp lệnh</h3>
       <select id="pskl" style="margin-left:auto;padding:4px 8px;border:1px solid var(--bd);border-radius:6px;background:var(--panel);color:inherit">
         <option value="vn30">VN30 (KL + giá trị)</option><option value="vnindex">VNINDEX (KL + giá trị)</option><option value="hd">${hd} (KL + giá trị hợp đồng)</option></select></div>
       <div class="mut" style="font-size:12px;margin:4px 0 4px" id="pskl_m1"></div><div id="psk1" style="height:190px"></div>
       <div style="font-size:13px;margin:8px 0 2px"><b id="pskl_t2"></b> <span class="mut" style="font-size:12px" id="pskl_m2"></span></div><div id="psk2" style="height:190px"></div></div></div>`;
  // --- 1) giá hợp đồng vs VN30 + basis
  const cg = moChart($('#pscg'), {timeScale: {timeVisible: false, visible: false}}), cb = moChart($('#pscb'), {timeScale: {timeVisible: false}});
  const sI = cg.addLineSeries({color: css('--ac'), lineWidth: 2, priceLineVisible: false}), sF = cg.addLineSeries({color: '#e0962a', lineWidth: 1.6, priceLineVisible: false});
  const sB = cb.addHistogramSeries({priceLineVisible: false, lastValueVisible: true});
  let khoa = false; const dong = (a, b) => a.timeScale().subscribeVisibleLogicalRangeChange(r => { if (khoa || !r) return; khoa = true; b.timeScale().setVisibleLogicalRange(r); khoa = false; });
  dong(cg, cb); dong(cb, cg);
  const ve = () => { nho('ps_ky', ky); box.querySelectorAll('[data-psky]').forEach(b => b.classList.toggle('on', b.dataset.psky === ky));
    const n = {'3M': 63, '6M': 126, '1Y': 250, '3Y': 750}[ky], d = n ? chung.slice(-n) : chung;
    sF.setData(d.map(x => ({time: x.time, value: x.close}))); sI.setData(d.map(x => ({time: x.time, value: mi.get(ngay(x.time)).close})));
    sB.setData(d.map(x => { const b = +(x.close - mi.get(ngay(x.time)).close).toFixed(2); return {time: x.time, value: b, color: b >= 0 ? css('--up') : css('--dn')}; }));
    cg.timeScale().fitContent(); cb.timeScale().fitContent(); };
  $('#psky').onclick = e => { const b = e.target.closest('[data-psky]'); if (b) { ky = b.dataset.psky; ve(); } };
  if (chung.length) ve(); else $('#pscg').innerHTML = '<div class="soon">Chưa có dữ liệu</div>';
  // --- 2) tín hiệu kỹ thuật
  if (F.length > 21) {
    const c0 = F.at(-1).close, dong2 = (v, p) => `<b class="${v >= 0 ? 'up' : 'dn'}">${v >= 0 ? '+' : ''}${so(v, 1)} điểm (${v >= 0 ? '+' : ''}${so(p, 2)}%)</b>`;
    const dongTin = n => { const goc = F.at(-1 - n), w = F.slice(-n), cao = Math.max(...w.map(x => x.high)), thap = Math.min(...w.map(x => x.low));
      let tang = 0; for (let i = F.length - n; i < F.length; i++) if (F[i].close > F[i - 1].close) tang++;
      const v = c0 - goc.close, p = v / goc.close * 100;
      return `<div style="display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--bd)"><span style="font-size:16px" class="${v >= 0 ? 'up' : 'dn'}">${v >= 0 ? '▲' : '▼'}</span><div>
        <div>Biến động ${n} phiên: ${dong2(v, p)}</div><div class="mut" style="font-size:12px">Từ ${so(goc.close, 1)} (${nVN(ngay(goc.time))}) · cao ${so(cao, 1)} / thấp ${so(thap, 1)} (biên độ ${so(cao - thap, 1)} điểm) · ${tang}/${n} phiên tăng</div></div></div>`; };
    let atr = null; { const tr = F.map((x, i) => i ? Math.max(x.high - x.low, Math.abs(x.high - F[i - 1].close), Math.abs(x.low - F[i - 1].close)) : x.high - x.low);
      atr = tr.slice(1, 15).reduce((s, v) => s + v, 0) / 14; for (let i = 15; i < tr.length; i++) atr = (atr * 13 + tr[i]) / 14; }
    $('#pstin').innerHTML = [5, 10, 20].map(dongTin).join('') + `<div style="display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--bd)"><span style="font-size:16px" class=mut>±</span><div>ATR(14) = <b>${so(atr, 1)} điểm</b> (${so(atr / c0 * 100, 2)}% giá) · <span class=mut>biên độ dao động bình quân mỗi phiên</span></div></div>
      <div class="mut" style="font-size:11.5px;margin-top:4px">Phiên cuối ${nVN(ngay(F.at(-1).time))}: đóng cửa ${so(c0, 1)}.</div>`;
  } else $('#pstin').innerHTML = '<div class="mut" style="font-size:13px">Chưa đủ dữ liệu.</div>';
  // --- 3) khớp lệnh
  const k1 = moChart($('#psk1'), {timeScale: {timeVisible: false}}), k2 = moChart($('#psk2'), {timeScale: {timeVisible: false}});
  const h1 = k1.addHistogramSeries({color: '#26a69acc', priceLineVisible: false, priceFormat: {type: 'volume'}}), m1 = k1.addLineSeries({color: '#8c9eff', lineWidth: 2, priceLineVisible: false, lastValueVisible: false});
  const h2 = k2.addHistogramSeries({color: '#26a69acc', priceLineVisible: false, priceFormat: {type: 'volume'}}), m2 = k2.addLineSeries({color: '#8c9eff', lineWidth: 2, priceLineVisible: false, lastValueVisible: false});
  let khoa2 = false; const dong3 = (a, b) => a.timeScale().subscribeVisibleLogicalRangeChange(r => { if (khoa2 || !r) return; khoa2 = true; b.timeScale().setVisibleLogicalRange(r); khoa2 = false; });
  dong3(k1, k2); dong3(k2, k1);
  const ma20 = (d, k) => d.map((x, i) => { if (i < 4) return null; const w = d.slice(Math.max(0, i - 19), i + 1); return {time: x.time, value: w.reduce((s, y) => s + y[k], 0) / w.length}; }).filter(Boolean);
  const veKL = async () => { nho('ps_kl', nguon); $('#pskl').value = nguon; let d, tieu, mt1, tieu2, mt2;
    if (nguon === 'hd') {
      d = F.filter(x => x.value > 0).map(x => ({time: ngay(x.time), kl: x.value / 1e3, gt: x.value * x.close * 100000 / 1e9}));
      const z = d.at(-1); tieu = `Khớp lệnh ${hd}: khối lượng và giá trị`;
      mt1 = `Khối lượng hợp đồng ${hd} (nghìn hợp đồng); đường liền là trung bình 20 phiên. Phiên cuối ${nVN(z.time)}: <b>${so(z.kl, 1)} nghìn HĐ</b>.`;
      tieu2 = `Giá trị giao dịch ${hd} (tỷ đồng)`; mt2 = `· = khối lượng × giá × 100.000 đ/điểm · phiên cuối <b>${so(z.gt, 0)} tỷ</b>`;
    } else {
      const r = await api('/api/khop_lenh_ls?ro=' + nguon); if (r.loi) { $('#pskl_m1').textContent = r.loi; return; }
      const T = nguon === 'vn30' ? 'VN30' : 'VNINDEX'; d = r.ds; const z = d.at(-1);
      tieu = `Khớp lệnh ${T}: khối lượng và giá trị`;
      mt1 = `Khối lượng khớp lệnh ${nguon === 'vn30' ? 'rổ VN30' : 'các cổ phiếu sàn HOSE'} (triệu cổ phiếu); đường liền là trung bình 20 phiên. Phiên cuối ${nVN(z.time)}: <b>${so(z.kl, 1)} tr cp</b>.`;
      tieu2 = `Giá trị khớp lệnh ${T} (tỷ đồng)`; mt2 = `· tổng ${nguon === 'vn30' ? '30 mã trong rổ' : 'các mã sàn HOSE'} theo từng phiên, ước tính · phiên cuối <b>${so(z.gt, 0)} tỷ</b>`;
    }
    $('#pskl_t').textContent = tieu; $('#pskl_m1').innerHTML = mt1; $('#pskl_t2').textContent = tieu2; $('#pskl_m2').innerHTML = mt2;
    h1.setData(d.map(x => ({time: x.time, value: x.kl}))); m1.setData(ma20(d, 'kl'));
    h2.setData(d.map(x => ({time: x.time, value: x.gt}))); m2.setData(ma20(d, 'gt'));
    const n = d.length; k1.timeScale().setVisibleLogicalRange({from: Math.max(0, n - 230), to: n + 2}); };
  $('#pskl').onchange = e => { nguon = e.target.value; veKL(); }; $('#pskl').onclick = e => e.stopPropagation();
  box.onclick = e => e.stopPropagation();
  await veKL();
}


async function tkFxTongQuan(tab) {
  const r = await api('/api/fx_hang_hoa'); const box = $('#fxtq'); if (!box) return;
  const cot = x => `<td class="r ${x >= 0 ? 'up' : 'dn'}">${x == null ? '' : (x >= 0 ? '+' : '') + so(x, 2) + '%'}</td>`;
  const bang = (ds, tieu) => `<div class="card"><h3>${tieu}</h3><table style="font-size:13px"><tr><th>Mã</th><th class=r>Giá</th><th class=r>1 phiên</th><th class=r>1 tuần</th><th class=r>1 tháng</th><th class=r>3 tháng</th><th class=r>Từ đầu năm</th></tr>
    ${ds.map(x => `<tr class="hov" data-m2="${x.ma}" style="cursor:pointer"><td><b>${ten(x.ma)}</b></td><td class=r>${so(x.gia, x.gia > 1000 ? 0 : 4)}</td>${cot(x.p1)}${cot(x.p5)}${cot(x.p20)}${cot(x.p60)}${cot(x.ytd)}</tr>`).join('')}</table></div>`;
  if (tab === 'fx') {
    const u = r.usd;
    box.innerHTML = (u ? `<div class="grid k8" style="padding:0">
      <div class="card kpi"><div class="l">VCB mua tiền mặt</div><div class="v">${so(u.vcb_mua, 0)}</div></div>
      <div class="card kpi"><div class="l">VCB chuyển khoản</div><div class="v">${so(u.vcb_ck, 0)}</div></div>
      <div class="card kpi"><div class="l">VCB bán</div><div class="v">${so(u.vcb_ban, 0)}</div></div>
      <div class="card kpi"><div class="l">Quốc tế (USD/VND)</div><div class="v">${so(u.quoc_te, 0)}</div></div></div>
     <div class="card"><h3>VCB so với thị trường quốc tế <span class="mut" style="font-weight:400;font-size:12px">· tỷ giá VCB ngày ${r.ngay_ty_gia || '—'}</span></h3>
      <div style="display:flex;gap:26px;flex-wrap:wrap;font-size:14px">
        <div><div class="mut" style="font-size:12px">Chênh lệch VCB bán − quốc tế</div><b class="${u.chenh >= 0 ? 'up' : 'dn'}" style="font-size:19px">${u.chenh >= 0 ? '+' : ''}${so(u.chenh, 0)} đ (${u.chenh_pct >= 0 ? '+' : ''}${so(u.chenh_pct, 2)}%)</b></div>
        <div><div class="mut" style="font-size:12px">Biên mua – bán của VCB</div><b style="font-size:19px">${so(u.bien_vcb, 0)} đ</b></div></div></div>` : '')
     + `<div class="card"><h3>Bảng tỷ giá Vietcombank</h3><div style="overflow:auto"><table style="font-size:13px"><tr><th>Ngoại tệ</th><th class=r>Mua tiền mặt</th><th class=r>Mua CK</th><th class=r>Bán</th><th class=r>Biên</th></tr>
      ${r.ty_gia.map(x => `<tr><td><b>${x.ma}</b></td><td class=r>${x.mua ? so(x.mua, 0) : '—'}</td><td class=r>${x.chuyen_khoan ? so(x.chuyen_khoan, 0) : '—'}</td><td class=r>${x.ban ? so(x.ban, 0) : '—'}</td><td class="r mut">${x.ban && x.mua ? so(x.ban - x.mua, 0) : '—'}</td></tr>`).join('')}</table></div></div>`
     + bang(r.fx, 'Biến động các cặp tiền');
  } else {
    const v = r.vang;
    box.innerHTML = (v ? `<div class="grid k8" style="padding:0">
      <div class="card kpi"><div class="l">SJC bán (triệu/lượng)</div><div class="v">${so(v.sjc_ban, 2)}</div></div>
      <div class="card kpi"><div class="l">Thế giới quy đổi</div><div class="v">${so(v.the_gioi_quy_doi, 2)}</div></div>
      <div class="card kpi"><div class="l">Chênh lệch</div><div class="v ${v.chenh >= 0 ? 'dn' : 'up'}">${v.chenh >= 0 ? '+' : ''}${so(v.chenh, 2)}</div></div>
      <div class="card kpi"><div class="l">Chênh lệch %</div><div class="v ${v.chenh >= 0 ? 'dn' : 'up'}">${v.chenh_pct >= 0 ? '+' : ''}${so(v.chenh_pct, 1)}%</div></div></div>
     <div class="card"><div style="display:flex;align-items:center;gap:8px"><h3 style="margin:0">Vàng SJC so với thế giới</h3>
       <span class="mut" style="font-size:12px">SJC ${v.ngay} · vàng thế giới ${so(v.the_gioi_usd, 1)} USD/oz · quy đổi theo USD/VND ${so(v.usdvnd, 0)} · 1 lượng = 1,205565 oz, chưa tính thuế &amp; phí gia công</span></div>
      <div style="display:flex;gap:16px;align-items:flex-start;margin-top:8px"><div id="cvg" style="height:240px;flex:1;min-width:0"></div>
      <div style="width:150px;font-size:13px"><div class="mut" style="font-size:12px">SJC mua</div><b>${so(v.sjc_mua, 2)}</b>
        <div class="mut" style="font-size:12px;margin-top:8px">Biên mua – bán</div><b>${so(v.sjc_ban - v.sjc_mua, 2)}</b>
        <div class="mut" style="font-size:12px;margin-top:8px">━ SJC bán</div><div class="mut" style="font-size:12px">━ Thế giới quy đổi</div><div class="mut" style="font-size:12px">▨ Chênh lệch</div></div></div></div>`
      : '<div class="card"><h3>Vàng SJC so với thế giới</h3><div class="mut" style="font-size:13px">Chưa có giá vàng SJC – app lấy mỗi 30 phút trong giờ FX. Nếu mãi không có, chạy kiem_tra_nguon.bat để xem nguồn nào lỗi.</div></div>')
     + bang(r.hang_hoa, 'Biến động hàng hóa');
    if (v && $('#cvg')) {
      const ch = await api('/api/chenh_vang');
      if (ch.length) { const c = moChart($('#cvg'), {timeScale: {timeVisible: false}});
        c.addAreaSeries({lineColor: '#e0962a', topColor: 'rgba(224,150,42,.25)', bottomColor: 'rgba(224,150,42,0)', lineWidth: 2, priceScaleId: 'left'}).setData(ch.map(x => ({time: x.time, value: x.chenh})));
        c.addLineSeries({color: css('--ac'), lineWidth: 2}).setData(ch.map(x => ({time: x.time, value: x.sjc})));
        c.addLineSeries({color: css('--mu'), lineWidth: 1, lineStyle: 2}).setData(ch.map(x => ({time: x.time, value: x.the_gioi})));
        c.priceScale('left').applyOptions({visible: true}); c.timeScale().fitContent(); }
    }
  }
  box.querySelectorAll('[data-m2]').forEach(b => b.onclick = () => { nho('tk_ma_' + tab, b.dataset.m2); xoaCharts(); thongKe(); });
}


async function tkBasis(box = $('#tkm'), hdCo = null) {
  let hd = hdCo || nho('bs_hd') || 'VN30F1M', ky = +(nho('bs_ky') || 250), np = +(nho('bs_np') || 20);
  const HD = ['VN30F1M', 'VN30F2M', 'VN30F1Q', 'VN30F2Q'], KY = [[63, '3 tháng'], [126, '6 tháng'], [250, '1 năm'], [500, '2 năm'], [9999, 'Tất cả']];
  if (!hdCo) box.innerHTML = '<div class="soon">Đang tính…</div>';
  const r = await api('/api/basis?hd=' + hd);
  if (r.loi) { box.innerHTML = `<div class="soon">${r.loi}</div>`; return; }
  const t = r.tk, d = r.ds.slice(-ky), mxH = Math.max(...r.hist.n, 1), W = 560;
  const lo = r.hist.nhan[0], hi = r.hist.nhan[r.hist.nhan.length - 1], buoc = (hi - lo) / 15 || 1;
  const xHt = (r.hist.hien_tai - lo + buoc / 2) / (hi - lo + buoc) * W;
  const kh = r.ky_han, sx = kh.map(x => Math.abs(x.value)).sort((a, b) => a - b);
  const mxK = Math.max(sx[Math.floor(sx.length * .97)] || 1, 1), Wk = 560;
  box.innerHTML = `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
     ${hdCo ? `<b style="font-size:15px">Basis ${hd}</b>` : HD.map(x => `<button class="pill ${x === hd ? 'on' : ''}" data-hd="${x}">${x}</button>`).join('')}
     <span class="mut" style="font-size:12px;margin-left:auto">Basis = giá hợp đồng − VN30 · nguồn hợp đồng DNSE, VN30 từ nguồn chỉ số</span></div>
   <div class="grid k8" style="padding:0">
     <div class="card kpi"><div class="l">Basis hiện tại</div><div class="v ${t.hien_tai >= 0 ? 'up' : 'dn'}">${so(t.hien_tai, 1)}</div></div>
     <div class="card kpi"><div class="l">Basis trung bình 250 phiên</div><div class="v">${so(t.tb, 1)}</div></div>
     <div class="card kpi"><div class="l">Z-score hiện tại</div><div class="v ${Math.abs(t.z) > 1.5 ? (t.z > 0 ? 'up' : 'dn') : ''}">${so(t.z, 2)}</div></div>
     <div class="card kpi"><div class="l">Thấp nhất / cao nhất</div><div class="v" style="font-size:18px">${so(t.thap, 1)} / ${so(t.cao, 1)}</div></div></div>
   <div class="card"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">Basis ${hd} − VN30 theo ngày</h3>
     <span style="font-size:13px"><span style="color:var(--ac)">━ Basis</span> · <span style="color:#e0962a">━ TB 20 phiên</span> · <span style="color:rgba(0,64,192,.55)">┄ ±1 độ lệch chuẩn</span></span>
     <span style="margin-left:auto">${KY.map(([n, l]) => `<button class="pill ${n === ky ? 'on' : ''}" data-ky="${n}" style="padding:3px 8px;font-size:12px">${l}</button>`).join(' ')}</span></div>
     <div id="bsc" style="height:260px;margin-top:6px"></div></div>
   <div class="oi-cho"></div>
   <div class="grid c2" style="padding:0">
     <div class="card"><h3>Phân phối basis <span class=mut style="font-weight:400;font-size:12px">250 phiên · vạch xanh = hiện tại</span></h3>
       <svg width="100%" viewBox="0 0 ${W} 170">${r.hist.n.map((n, i) => `<rect x="${i * W / 16 + 2}" y="${140 - n / mxH * 120}" width="${W / 16 - 4}" height="${n / mxH * 120}" fill="${css('--mu')}" opacity=".55"/>`).join('')}
         <line x1="${xHt}" y1="12" x2="${xHt}" y2="140" stroke="${css('--ac')}" stroke-width="2.5"/>
         <text x="2" y="158" font-size="11" fill="${css('--mu')}">${so(lo, 0)}</text><text x="${W - 2}" y="158" font-size="11" text-anchor="end" fill="${css('--mu')}">${so(hi, 0)}</text>
         <text x="${Math.min(W - 40, Math.max(20, xHt))}" y="9" font-size="11" text-anchor="middle" fill="${css('--ac')}">${so(r.hist.hien_tai, 1)}</text></svg></div>
     <div class="card"><h3>Chênh lệch kỳ hạn F2M − F1M <span class=mut style="font-weight:400;font-size:12px">hiện tại ${kh.length ? so(kh[kh.length - 1].value, 1) : '—'} · TB ${so(r.kh_tb, 1)}</span></h3>
       <svg width="100%" viewBox="0 0 ${Wk} 170">${kh.map((x, i) => { const w = Wk / kh.length, h = Math.abs(x.value) / mxK * 62; const h2 = Math.min(h, 62); return `<rect x="${i * w}" y="${x.value >= 0 ? 76 - h2 : 76}" width="${Math.max(w - .6, .6)}" height="${h2}" fill="${x.value >= 0 ? css('--up') : css('--dn')}"/>`; }).join('')}
         <line x1="0" y1="76" x2="${Wk}" y2="76" stroke="${css('--bd')}"/></svg></div>
     <div class="card"><h3>Basis theo giờ <span class=mut style="font-weight:400;font-size:12px">${r.gio.length} nến 1 giờ</span></h3><div id="bsg" style="height:200px"></div></div>
     <div class="card"><h3>Basis quanh ngày đáo hạn <span class=mut style="font-weight:400;font-size:12px">${r.dao_han.length} kỳ · thứ Năm thứ 3 trong tháng</span></h3>
       <table style="font-size:13px"><tr><th>Hợp đồng</th><th>Đáo hạn</th><th class=r>Basis T−5</th><th class=r>Basis ngày ĐH</th><th class=r>VN30</th></tr>
       ${r.dao_han.map(x => `<tr><td><b>${x.hd}</b></td><td>${x.ngay.slice(8)}/${x.ngay.slice(5, 7)}/${x.ngay.slice(0, 4)}</td>
         <td class="r ${x.basis_t5 >= 0 ? 'up' : 'dn'}">${x.basis_t5 == null ? '—' : so(x.basis_t5, 1)}</td>
         <td class="r ${x.basis_dh >= 0 ? 'up' : 'dn'}">${so(x.basis_dh, 1)}</td><td class=r>${so(x.vn30, 1)}</td></tr>`).join('')}</table></div></div>
   <div class="card"><div style="display:flex;align-items:center"><h3 style="margin:0">Bảng basis theo phiên</h3>
     <span style="margin-left:auto">${[10, 20, 60, 250].map(n => `<button class="pill ${n === np ? 'on' : ''}" data-np="${n}" style="padding:3px 8px;font-size:12px">${n} phiên</button>`).join(' ')}</span></div>
     <div style="max-height:420px;overflow:auto;margin-top:6px"><table style="font-size:13px"><tr><th>Phiên</th><th class=r>${hd}</th><th class=r>VN30</th><th class=r>Basis</th><th class=r>So với TB 20</th></tr>
     ${r.ds.slice(-np).reverse().map(x => `<tr><td>${x.time.slice(8)}/${x.time.slice(5, 7)}/${x.time.slice(0, 4)}</td><td class=r>${so(x.f, 1)}</td><td class=r>${so(x.cs, 1)}</td>
       <td class="r ${x.basis >= 0 ? 'up' : 'dn'}"><b>${so(x.basis, 1)}</b></td><td class="r ${x.basis - x.tb20 >= 0 ? 'up' : 'dn'}">${x.basis - x.tb20 >= 0 ? '+' : ''}${so(x.basis - x.tb20, 1)}</td></tr>`).join('')}</table></div></div>`;
  const lai = () => { if (hdCo) { (box._ch || []).forEach(c => { try { c.remove(); } catch (e) {} }); charts = charts.filter(c => !(box._ch || []).includes(c)); } else xoaCharts(); tkBasis(box, hdCo); };
  box.querySelectorAll('[data-hd]').forEach(b => b.onclick = e => { e.stopPropagation(); nho('bs_hd', b.dataset.hd); lai(); });
  box.querySelectorAll('[data-ky]').forEach(b => b.onclick = e => { e.stopPropagation(); nho('bs_ky', b.dataset.ky); lai(); });
  box.querySelectorAll('[data-np]').forEach(b => b.onclick = e => { e.stopPropagation(); nho('bs_np', b.dataset.np); lai(); });
  const _truoc = charts.length;
  { const oc = box.querySelector('.oi-cho'); if (oc && box.id === 'psbs' && window._oiEl) oc.appendChild(window._oiEl); }   // khối OI nằm ngay dưới biểu đồ basis theo ngày
  const c = moChart($('#bsc'), {timeScale: {timeVisible: false}});
  for (const k of [1, -1]) c.addLineSeries({color: 'rgba(0,64,192,.35)', lineWidth: 1, lineStyle: 2, lastValueVisible: false, priceLineVisible: false, crosshairMarkerVisible: false})
    .setData(d.map(x => ({time: x.time, value: x.tb20 + k * x.sd20})));
  c.addLineSeries({color: css('--ac'), lineWidth: 2}).setData(d.map(x => ({time: x.time, value: x.basis})));
  c.addLineSeries({color: '#e0962a', lineWidth: 2, priceLineVisible: false}).setData(d.map(x => ({time: x.time, value: x.tb20})));
  c.timeScale().fitContent();
  if (r.gio.length) { const g = moChart($('#bsg'), {timeScale: {timeVisible: true}});
    g.addLineSeries({color: css('--ac'), lineWidth: 1.6}).setData(r.gio); g.timeScale().fitContent(); }
  box._ch = charts.slice(_truoc);
}

async function tkNganh() {
  $('#tkm').innerHTML = '<div class="soon">Đang tính…</div>';
  const r = await api('/api/dong_tien_nganh');
  if (!r.length) { $('#tkm').innerHTML = '<div class="soon">Chưa có dữ liệu ngành</div>'; return; }
  let sx = nho('tk_ng_sx') || 'dong_tien';
  const COT = [['dong_tien', 'Dòng tiền'], ['p1D', '1 phiên'], ['p1W', '1 tuần'], ['p1M', '1 tháng'], ['p3M', '3 tháng'], ['gtgd5', 'GTGD 5p'], ['tren_ma50', '% trên MA50'], ['kn_rong', 'KN ròng 5p']];
  const coKN = r.some(x => Math.abs(x.kn_rong) > 0.001);
  const ve = () => {
    const d = [...r].sort((a, b) => (b[sx] ?? -9e9) - (a[sx] ?? -9e9));
    const mxDt = Math.max(...d.map(x => Math.abs(x.dong_tien)), 1), mxG = Math.max(...d.map(x => x.gtgd5), 1);
    const vao = d.filter(x => x.dong_tien > 0).length;
    $('#tkm').innerHTML = `<div class="grid k8"><div class="card kpi"><div class="l">Ngành có dòng tiền vào</div><div class="v up">${vao}/${d.length}</div></div>
      <div class="card kpi"><div class="l">Hút tiền mạnh nhất</div><div class="v" style="font-size:16px">${d.slice().sort((a,b)=>b.dong_tien-a.dong_tien)[0].ten}</div></div>
      <div class="card kpi"><div class="l">Rút tiền mạnh nhất</div><div class="v" style="font-size:16px">${d.slice().sort((a,b)=>a.dong_tien-b.dong_tien)[0].ten}</div></div>
      <div class="card kpi"><div class="l">GTGD toàn thị trường 5p</div><div class="v">${so(d.reduce((a, x) => a + x.gtgd5, 0), 0)} tỷ</div></div></div>
     <div class="card"><div style="display:flex;align-items:center;gap:8px"><h3 style="margin:0">Ngành &amp; dòng tiền</h3>
       <span class="mut" style="font-size:12px">dòng tiền = GTGD bình quân 5 phiên so với 20 phiên · bấm tên cột để sắp xếp · bấm ngành để mở Bộ lọc theo ngành</span></div>
      <div style="overflow:auto;margin-top:6px"><table style="font-size:13px"><tr><th>Ngành</th><th class=r>Mã</th>
        ${COT.filter(c => coKN || c[0] !== 'kn_rong').map(c => `<th class="r sx" data-sx="${c[0]}" style="cursor:pointer;${sx === c[0] ? 'color:var(--ac)' : ''}">${c[1]}${sx === c[0] ? ' ▾' : ''}</th>`).join('')}
        <th>Dẫn dắt (GTGD lớn nhất)</th></tr>
      ${d.map(x => `<tr class="hov" data-ng="${x.id}" style="cursor:pointer"><td><b>${x.ten}</b></td><td class=r>${x.so_ma}</td>
        <td class=r><div style="display:flex;align-items:center;gap:5px;justify-content:flex-end"><div style="position:relative;width:60px;height:10px"><div style="position:absolute;left:50%;top:-1px;bottom:-1px;width:1px;background:var(--bd)"></div><div style="position:absolute;${x.dong_tien >= 0 ? 'left:50%' : 'right:50%'};width:${Math.abs(x.dong_tien) / mxDt * 50}%;height:10px;background:${x.dong_tien >= 0 ? css('--up') : css('--dn')};border-radius:2px"></div></div><b class="${x.dong_tien >= 0 ? 'up' : 'dn'}" style="width:52px">${x.dong_tien >= 0 ? '+' : ''}${so(x.dong_tien, 1)}%</b></div></td>
        ${['p1D', 'p1W', 'p1M', 'p3M'].map(k => `<td class="r ${x[k] >= 0 ? 'up' : 'dn'}">${pct(x[k])}</td>`).join('')}
        <td class=r><div style="display:flex;align-items:center;gap:5px;justify-content:flex-end"><div style="width:56px;height:10px;background:var(--grid);border-radius:2px"><div style="width:${x.gtgd5 / mxG * 100}%;height:10px;background:var(--ac);border-radius:2px"></div></div><span style="width:54px">${so(x.gtgd5, 0)}</span></div></td>
        <td class=r style="${hm(x.tren_ma50 - 50, 50)}">${so(x.tren_ma50, 0)}%</td>
        ${coKN ? `<td class="r ${x.kn_rong >= 0 ? 'up' : 'dn'}">${x.kn_rong >= 0 ? '+' : ''}${so(x.kn_rong, 0)}</td>` : ''}
        <td class=mut style="font-size:12px">${x.dan_dat.join(' · ')}</td></tr>`).join('')}</table></div>
      ${coKN ? '' : '<div class="mut" style="font-size:11px;margin-top:6px">Cột khối ngoại hiện ẩn – app lấy số khối ngoại lúc chốt ngày 16h05.</div>'}</div>`;
    $('#tkm').querySelectorAll('[data-sx]').forEach(b => b.onclick = () => { sx = b.dataset.sx; nho('tk_ng_sx', sx); ve(); });
    $('#tkm').querySelectorAll('[data-ng]').forEach(b => b.onclick = e => { if (e.target.closest('[data-sx]')) return; nho('bl_pv', b.dataset.ng); location.hash = '#bo-loc'; });
  };
  ve();
}
async function tkSauTinHieu() {
  const all = await api('/api/code'), ds = all.filter(x => x.chien_luoc), nh = await api('/api/nhom_bang_gia');
  if (!ds.length) { $('#tkm').innerHTML = '<div class="soon">Chưa có file chiến lược nào trong thư mục code</div>'; return; }
  let file = nho('stn_file') || ds[0].file, pv = nho('stn_pv') || 'tat_ca';
  const nhomOpt = `<option value="tat_ca">Tất cả cổ phiếu cơ sở</option>` + nh.filter(x => !x.icb && x.id !== 'tat_ca').map(x => `<option value="${x.id}">${x.ten} (${x.n})</option>`).join('') +
    `<optgroup label="Ngành ICB">${nh.filter(x => x.icb).map(x => `<option value="${x.id}">${x.ten} (${x.n})</option>`).join('')}</optgroup>`;
  $('#tkm').innerHTML = `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
     <select class="pill" id="sf">${ds.map(x => `<option value="${x.file}" ${x.file === file ? 'selected' : ''}>${x.ten || x.file}</option>`).join('')}</select>
     <select class="pill" id="spv">${nhomOpt}</select><button class="pill on" id="schay">▶ Thống kê</button>
     <span class="mut" style="font-size:12px">tính hiệu suất sau mỗi tín hiệu mua, trên ~400 phiên gần nhất</span></div><div id="stnkq"></div>`;
  $('#spv').value = pv;
  const chay = async () => {
    file = $('#sf').value; pv = $('#spv').value; nho('stn_file', file); nho('stn_pv', pv);
    $('#stnkq').innerHTML = '<div class="soon">Đang quét…</div>';
    const j = await api(`/api/sau_tin_hieu?file=${encodeURIComponent(file)}&pham_vi=${encodeURIComponent(pv)}`);
    const r = await new Promise(res => { const t = setInterval(async () => {
      const v = await api('/api/tien_do?id=' + j.id);
      if (v.loi) { clearInterval(t); res({loi: v.loi}); }
      else if (v.kq) { clearInterval(t); res(v.kq); }
      else if (v.tong) $('#stnkq').innerHTML = `<div class="soon">Đang quét ${v.xong}/${v.tong} mã…</div>`; }, 500); });
    if (r.loi) { $('#stnkq').innerHTML = `<div class="soon dn">${r.loi}</div>`; return; }
    const t20 = r.tk['20'];
    if (!t20) { $('#stnkq').innerHTML = '<div class="soon">Chiến lược không ra tín hiệu mua nào trong phạm vi này</div>'; return; }
    const mx = Math.max(...r.hist.n, 1), W = 620;
    $('#stnkq').innerHTML = `<div class="grid k8" style="padding:0">
      <div class="card kpi"><div class="l">Số tín hiệu mua</div><div class="v">${t20.n}</div></div>
      <div class="card kpi"><div class="l">Số mã quét</div><div class="v">${r.so_ma}</div></div>
      <div class="card kpi"><div class="l">Tỷ lệ thắng sau 20 phiên</div><div class="v ${t20.thang >= 50 ? 'up' : 'dn'}">${so(t20.thang, 1)}%</div></div>
      <div class="card kpi"><div class="l">Lợi nhuận TB 20 phiên</div><div class="v ${t20.tb >= 0 ? 'up' : 'dn'}">${t20.tb >= 0 ? '+' : ''}${so(t20.tb, 2)}%</div></div></div>
     <div class="grid c2" style="padding:0">
      <div class="card"><h3>Hiệu suất sau tín hiệu</h3><table style="font-size:13px"><tr><th>Sau</th><th class=r>Số lệnh</th><th class=r>Thắng</th><th class=r>TB</th><th class=r>Trung vị</th><th class=r>Lãi TB</th><th class=r>Lỗ TB</th><th class=r>Tốt nhất</th><th class=r>Xấu nhất</th></tr>
       ${r.phien.map(n => { const v = r.tk[n]; return v ? `<tr><td><b>${n} phiên</b></td><td class=r>${v.n}</td><td class="r ${v.thang >= 50 ? 'up' : 'dn'}">${so(v.thang, 1)}%</td>
        <td class="r ${v.tb >= 0 ? 'up' : 'dn'}"><b>${v.tb >= 0 ? '+' : ''}${so(v.tb, 2)}%</b></td><td class="r ${v.trung_vi >= 0 ? 'up' : 'dn'}">${so(v.trung_vi, 2)}%</td>
        <td class="r up">+${so(v.lai_tb, 2)}%</td><td class="r dn">${so(v.lo_tb, 2)}%</td><td class="r up">+${so(v.tot_nhat, 1)}%</td><td class="r dn">${so(v.xau_nhat, 1)}%</td></tr>` : ''; }).join('')}</table>
       <div class="mut" style="font-size:11px;margin-top:6px">Chưa trừ phí và thuế. Tín hiệu quá gần hiện tại chưa đủ số phiên thì không tính vào cột đó.</div></div>
      <div class="card"><h3>Phân phối lợi nhuận sau 20 phiên</h3><svg width="100%" viewBox="0 0 ${W} 190">
       ${r.hist.n.map((n, i) => { const w = W / r.hist.n.length; return `<rect x="${i * w + 3}" y="${150 - n / mx * 132}" width="${w - 6}" height="${n / mx * 132}" fill="${r.hist.nhan[i].startsWith('>') || (!r.hist.nhan[i].startsWith('<') && parseFloat(r.hist.nhan[i]) >= 0) ? css('--up') : css('--dn')}" opacity=".85"/>
        <text x="${i * w + w / 2}" y="168" text-anchor="middle" font-size="10" fill="${css('--mu')}">${r.hist.nhan[i]}</text>
        <text x="${i * w + w / 2}" y="${146 - n / mx * 132}" text-anchor="middle" font-size="10" fill="${css('--mu')}">${n || ''}</text>`; }).join('')}</svg></div></div>
     <div class="card"><h3>Tín hiệu gần đây</h3><div style="max-height:380px;overflow:auto"><table style="font-size:13px"><tr><th>Ngày</th><th>Mã</th><th class=r>Giá vào</th><th class=r>Sau 5 phiên</th><th class=r>Sau 20 phiên</th></tr>
      ${r.gan_day.map(x => `<tr class="hov" data-ma="${x.ma}" style="cursor:pointer"><td>${x.ngay}</td><td><b>${x.ma}</b></td><td class=r>${so(x.gia)}</td>
       <td class="r ${x.r5 >= 0 ? 'up' : 'dn'}">${x.r5 >= 0 ? '+' : ''}${so(x.r5, 2)}%</td><td class="r ${x.r20 >= 0 ? 'up' : 'dn'}"><b>${x.r20 >= 0 ? '+' : ''}${so(x.r20, 2)}%</b></td></tr>`).join('')}</table></div></div>`;
    $('#stnkq').querySelectorAll('[data-ma]').forEach(b => b.onclick = () => { nho('bd_ma', b.dataset.ma); location.hash = '#bieu-do/' + b.dataset.ma; });
  };
  $('#schay').onclick = chay; $('#sf').onchange = chay; $('#spv').onchange = chay; chay();
}

/* ---------- Ngân hàng ---------- */
const BC = {VCB: '#2e8b57', CTG: '#1f77b4', BID: '#8c6bb1', MBB: '#d6336c', VPB: '#e0962a', TCB: '#c0392b', HDB: '#17a2b8', ACB: '#7a8794', SHB: '#5b6ee8'};
const fmtNH = (v, f) => v == null ? '–' : (f === 'p' || Math.abs(v) < 1.5 && f !== 'n') ? so(v * 100, 2) + '%' : so(v, 0);
function cotDoc(banks, cats, v, f) {   // biểu đồ cột dọc nhóm theo kỳ, màu theo ngân hàng
  const W = 620, H = 230, pl = 66, pb = 24, vals = v.flat().filter(x => x != null), lo = Math.min(0, ...vals), hi = Math.max(...vals) || 1;
  const gw = (W - pl) / cats.length, bw = Math.max(3, (gw - 10) / banks.length), y = x => H - pb - (x - lo) / (hi - lo) * (H - pb - 10);
  let g = ''; for (let i = 0; i <= 4; i++) { const t = lo + (hi - lo) * i / 4; g += `<line x1="${pl}" x2="${W}" y1="${y(t)}" y2="${y(t)}" stroke="${css('--grid')}"/><text x="${pl - 4}" y="${y(t) + 4}" text-anchor="end" font-size="10" fill="${css('--mu')}">${fmtNH(t, f)}</text>`; }
  cats.forEach((c, j) => { g += `<text x="${pl + j * gw + gw / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${css('--mu')}">${c}</text>`;
    banks.forEach((b, i) => { const x = v[i]?.[j]; if (x == null) return; g += `<rect x="${pl + j * gw + 5 + i * bw}" y="${Math.min(y(x), y(0))}" width="${bw - 1}" height="${Math.abs(y(x) - y(0))}" fill="${BC[b] || '#999'}"><title>${b} ${c}: ${fmtNH(x, f)}</title></rect>`; }); });
  return `<svg width="100%" viewBox="0 0 ${W} ${H}">${g}</svg><div style="font-size:12px">${banks.map(b => `<span style="margin-right:10px"><i style="display:inline-block;width:9px;height:9px;background:${BC[b]};border-radius:2px"></i> ${b}</span>`).join('')}</div>`;
}
const THAP_TOT = ['COF', 'COD', 'CIR', 'PIR', 'NPL', 'Dư nợ quá hạn', 'Credit cost', 'Chi phí hoạt động', 'Chi phí dự phòng', 'Chi nhân viên', 'Tổng nợ phải trả'];
const huongNH = nhan => THAP_TOT.some(k => nhan.includes(k)) ? -1 : 1;
const FLOW = [
  ['B1', 'Mô hình kinh doanh', 'II. Quy mô', ['Tổng tài sản', 'Tín dụng (gồm mua nợ)', 'Huy động vốn (TGKH + CCTG)'], 'Ngân hàng này to cỡ nào, tiền đến từ đâu và cho vay vào đâu?'],
  ['B2', 'Bảng cân đối', 'II. Quy mô', ['Tổng tài sản', 'Tổng nợ phải trả', 'Vốn chủ sở hữu'], 'Tài sản được tài trợ bằng nợ hay vốn chủ? Đòn bẩy bao nhiêu lần?'],
  ['B3', 'Tăng trưởng', 'II. Quy mô', ['Tín dụng (gồm mua nợ)', 'Tỷ lệ Tín dụng TDH (gồm trái phiếu)', 'Cho vay khách hàng (kbg dự phòng)', 'Trái phiếu TCKT'], 'Tài sản nào tăng nhanh nhất? Tín dụng tăng nhờ cho vay lõi hay trái phiếu, mua nợ?'],
  ['B4', 'Nguồn vốn', 'II. Quy mô', ['Huy động vốn (TGKH + CCTG)', 'Tiền gửi của khách hàng', 'Tiền gửi KKH', '% Huy động KKH (% CASA / TGKH)', 'Phát hành GTCG'], 'Tiền gửi có tăng kịp tín dụng? CASA tăng hay giảm, vì sao?'],
  ['B5', 'Lợi suất & biên lãi', 'III. Lãi suất', ['NIM - QTD', 'YEA - QTD', 'COF - QTD', 'YOL - QTD', 'COD - QTD', 'NIM - LTM'], 'NIM đổi do phía tài sản hay phía vốn? So QTD với LTM.'],
  ['B6', 'Chất lượng tài sản', 'V. Chỉ tiêu an toàn', ['LDR thời điểm (Tín dụng / TGKH + PH GTCG)', '% Dư nợ quá hạn', '% NPL (Nợ xấu)', '% LLR - Quỹ DP CV KH / Nợ xấu', 'Credit cost - Chi phí DP / DNBQ (Cho vay KH) - YTD'], 'Nợ quá hạn tăng có báo trước NPL tăng? LLR theo kịp không?'],
  ['B7', 'Thu nhập ngoài lãi', 'I. Kết quả kinh doanh', ['Tổng thu nhập hoạt động (TOI)', 'Thu nhập lãi thuần', 'Thu ngoài lãi', 'Lãi thuần từ hoạt động dịch vụ'], 'TOI tăng nhờ lãi hay ngoài lãi? Có khoản đột biến không?'],
  ['B8', 'Chi phí & dự phòng', 'I. Kết quả kinh doanh', ['Chi phí hoạt động', 'Chi phí dự phòng rủi ro tín dụng', 'Doanh thu sau rủi ro', 'Lợi nhuận trước thuế'], 'Chi phí và dự phòng ăn mất bao nhiêu phần doanh thu?'],
  ['B9', 'ROA / ROE', 'IV. Chỉ tiêu hiệu quả', ['% CIR - YTD', '% PIR - YTD', 'ROA - YTD', 'ROE - YTD', 'ROA - LTM', 'ROE - LTM'], 'ROE tăng nhờ NIM, phí, CIR hay credit cost thấp?'],
  ['B10', 'So sánh peer & năng suất', 'VII. Chỉ tiêu năng suất lao động', ['DTTRR / SLNS', 'LNTT / SLNS', '(CV KH + TP TCKT + MN) / SLNS', 'Chi nhân viên / SLNS'], 'Năng suất có theo kịp tăng nhân sự?'],
  ['B11', 'Luận điểm đầu tư', 'tổng hợp', ['NIM - QTD', 'ROE - YTD', '% NPL (Nợ xấu)', '% CIR - YTD'], 'Điểm mạnh thật sự là gì, và điều gì có thể làm hỏng luận điểm?'],
  ['B12', 'Định giá', 'định giá', [], 'Thị trường đang trả bao nhiêu cho mỗi đồng vốn chủ và mỗi đồng lợi nhuận?'],
  ['B13', 'Kết luận', 'tổng hợp', [], 'Xếp hạng ngân hàng này đứng đâu trong nhóm 8?']];

const BCT = {RL: 'Riêng lẻ', HN: 'Hợp nhất'};
async function nhSoLieu() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang nạp kho số liệu…</div>';
  const K = await api('/api/ngan_hang/kho');
  if (K.loi) { H.innerHTML = `<div class="soon">${K.loi}</div>`; return; }
  let che = nho('nh_sl_che') || 'chuoi', bc = nho('nh_sl_bc') || 'RL',
      ma = nho('nh_sl_ma') || 'PL01', ky = nho('nh_sl_ky') || K.ky[K.ky.length - 1],
      tim = '', dvi = nho('nh_sl_dv') || 'ty',
      banks = (nho('nh_sl_bank') || K.bank.join(',')).split(',').filter(x => K.bank.includes(x));
  const DV = {trieu: ['triệu đồng', 1], ty: ['tỷ đồng', 1000], nghin: ['nghìn tỷ', 1e6]};
  const fm = (v, f) => { if (v == null) return '<span class=mut>–</span>';
    if (f === 'p') return so(v * 100, 2) + '%';
    const x = v / DV[dvi][1], a = Math.abs(x);
    return so(x, a >= 100 ? 0 : a >= 1 ? 1 : 3); };
  const khung = () => `<div class="card ovhd"><div class="ch"><div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">
      <div><h3>Số liệu BCTC gốc</h3><p>${K.chi_tieu.length} chỉ tiêu · ${K.bank.length} ngân hàng · ${K.ky.length} kỳ (${K.ky[0]} → ${K.ky[K.ky.length - 1]}) · riêng lẻ và hợp nhất</p></div>
      <div style="margin-left:auto;text-align:right"><span class="bd">SHEET DATA_INPUT</span><div class="dt">${K.nguon ? K.nguon.file : ''}</div></div></div></div>
     <div class="chips">${[['chuoi', 'Chuỗi thời gian 1 chỉ tiêu'], ['ky', 'Toàn bộ chỉ tiêu 1 kỳ']].map(([k, t]) => `<button class="c ${k === che ? 'on' : ''}" data-che2="${k}">${t}</button>`).join('')}
      <span style="width:12px"></span>${Object.entries(BCT).map(([k, t]) => `<button class="c ${k === bc ? 'on' : ''}" data-bc="${k}">${t}</button>`).join('')}
      <span style="width:12px"></span>${Object.entries(DV).map(([k, t]) => `<button class="c ${k === dvi ? 'on' : ''}" data-dv="${k}">${t[0]}</button>`).join('')}</div>
     <div id="slm"></div>`;
  const ve = async () => {
    H.innerHTML = khung();
    H.querySelectorAll('[data-che2]').forEach(b => b.onclick = () => { che = b.dataset.che2; nho('nh_sl_che', che); ve(); });
    H.querySelectorAll('[data-bc]').forEach(b => b.onclick = () => { bc = b.dataset.bc; nho('nh_sl_bc', bc); ve(); });
    H.querySelectorAll('[data-dv]').forEach(b => b.onclick = () => { dvi = b.dataset.dv; nho('nh_sl_dv', dvi); ve(); });
    const M2 = $('#slm');
    if (che === 'ky') {
      M2.innerHTML = `<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap">
        <span class=mut style="font-size:13px">Kỳ</span><select class="pill" id="slky">${K.ky.slice().reverse().map(k => `<option ${k === ky ? 'selected' : ''}>${k}</option>`).join('')}</select>
        <input class="pill" id="sltim2" placeholder="lọc chỉ tiêu…" style="width:240px"></div><div id="slb" class="soon">Đang tải…</div>`;
      $('#slky').onchange = e => { ky = e.target.value; nho('nh_sl_ky', ky); ve(); };
      const r = await api(`/api/ngan_hang/bang_ky?ky=${encodeURIComponent(ky)}&bc=${bc}`);
      const veB = () => { const t2 = ($('#sltim2').value || '').toLowerCase();
        const rows = r.rows.filter(x => !t2 || x.ten.toLowerCase().includes(t2) || x.ma.toLowerCase().includes(t2));
        $('#slb').className = 'card'; $('#slb').innerHTML = `<div class="sc"><table class="ovt" style="min-width:900px"><tr><th>Mã</th><th>Chỉ tiêu</th><th>Nhóm</th>${r.banks.map(b => `<th class=r style="color:${BC[b] || 'inherit'}">${b}</th>`).join('')}</tr>
          ${rows.map(x => `<tr class="hov" data-ct="${x.ma}" style="cursor:pointer"><td class=mut style="font-size:11px">${x.ma}</td><td>${x.ten}</td><td class=mut style="font-size:11px">${x.nhom}</td>${x.v.map(v => `<td class=r>${fm(v, x.f)}</td>`).join('')}</tr>`).join('')}</table></div>
          <div class="wa">${rows.length} chỉ tiêu · đơn vị ${DV[dvi][0]} (chỉ tiêu tỷ lệ hiển thị %) · bấm một dòng để xem chuỗi thời gian</div>`;
        $('#slb').querySelectorAll('[data-ct]').forEach(b => b.onclick = () => { ma = b.dataset.ct; nho('nh_sl_ma', ma); che = 'chuoi'; nho('nh_sl_che', che); ve(); }); };
      $('#sltim2').oninput = veB; veB(); return;
    }
    const nhoms = [...new Set(K.chi_tieu.map(x => x.nhom))];
    M2.innerHTML = `<div style="display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap;margin-bottom:8px">
       <input class="pill" id="sltim" placeholder="tìm chỉ tiêu… (vd: NIM, nợ xấu, CASA)" style="width:280px">
       <select class="pill" id="slct" size="1" style="max-width:420px"></select>
       <span class=mut style="font-size:12px;align-self:center">Ngân hàng:</span>
       <span id="slbk" style="display:flex;gap:4px;flex-wrap:wrap"></span></div>
      <div class="card" id="slkq"></div>`;
    const veCT = () => { const t2 = ($('#sltim').value || '').toLowerCase();
      const ds = K.chi_tieu.filter(x => !t2 || x.ten.toLowerCase().includes(t2) || x.ma.toLowerCase().includes(t2));
      $('#slct').innerHTML = nhoms.map(n => { const g = ds.filter(x => x.nhom === n); return g.length ? `<optgroup label="${n}">${g.map(x => `<option value="${x.ma}" ${x.ma === ma ? 'selected' : ''}>${x.ten}</option>`).join('')}</optgroup>` : ''; }).join('');
      if (!ds.some(x => x.ma === ma) && ds.length) { ma = ds[0].ma; $('#slct').value = ma; } };
    $('#slbk').innerHTML = K.bank.map(b => `<button class="c ${banks.includes(b) ? 'on' : ''}" data-bk="${b}" style="padding:2px 10px;font-size:12px">${b}</button>`).join('');
    $('#slbk').querySelectorAll('[data-bk]').forEach(b => b.onclick = () => { const x = b.dataset.bk;
      banks = banks.includes(x) ? banks.filter(y => y !== x) : [...banks, x];
      if (!banks.length) banks = [x]; nho('nh_sl_bank', banks.join(',')); b.classList.toggle('on', banks.includes(x)); veKQ(); });
    $('#sltim').oninput = veCT; $('#slct').onchange = e => { ma = e.target.value; nho('nh_sl_ma', ma); veKQ(); };
    veCT();
    async function veKQ() {
      $('#slkq').innerHTML = '<div class="soon">Đang tải…</div>';
      const r = await api(`/api/ngan_hang/chuoi?ma=${encodeURIComponent(ma)}&bc=${bc}&bank=${banks.join(',')}`);
      if (r.loi) { $('#slkq').innerHTML = `<div class="soon dn">${r.loi}</div>`; return; }
      const la = r.ds.some(x => x.v.some(v => v != null)) ;
      if (!la) { $('#slkq').innerHTML = '<div class="soon">Chỉ tiêu này chưa có số ở phạm vi đang chọn</div>'; return; }
      const W = 1000, Hh = 300, pad = {l: 64, r: 46, t: 14, b: 26};
      const tatca = r.ds.flatMap(x => x.v).filter(v => v != null).map(v => r.ds[0] && false ? v : v);
      const ct = K.chi_tieu.find(x => x.ma === ma) || {};
      const chia = ct.f === 'p' ? .01 : DV[dvi][1];
      const vs = tatca.map(v => v / chia);
      const mx = Math.max(...vs, 0), mn = Math.min(...vs, 0), rg = (mx - mn) || 1;
      const X = i => pad.l + i * (W - pad.l - pad.r) / Math.max(r.ky.length - 1, 1);
      const Y = v => pad.t + (mx - v) * (Hh - pad.t - pad.b) / rg;
      const MAU = b => BC[b] || css('--ac');
      $('#slkq').innerHTML = `<h3 style="margin:0 0 2px">${r.ten} <span class=mut style="font-weight:400;font-size:12px">${r.ma} · ${BCT[bc]} · ${ct.f === 'p' ? '%' : DV[dvi][0]}${r.tm ? ' · thuyết minh ' + r.tm : ''}</span></h3>
        <svg width="100%" viewBox="0 0 ${W} ${Hh}" style="margin-top:4px">
          ${[0, .25, .5, .75, 1].map(p => { const v = mn + (mx - mn) * p; return `<line x1="${pad.l}" y1="${Y(v)}" x2="${W - pad.r}" y2="${Y(v)}" stroke="${css('--grid')}"/><text x="${pad.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(v, Math.abs(v) >= 100 ? 0 : 2)}</text>`; }).join('')}
          ${r.ky.map((k, i) => i % Math.ceil(r.ky.length / 12) ? '' : `<text x="${X(i)}" y="${Hh - 6}" text-anchor="middle" font-size="11" fill="${css('--mu')}">${k}</text>`).join('')}
          ${r.ds.map(d2 => { const pts = d2.v.map((v, i) => v == null ? null : [X(i), Y(v / chia)]).filter(Boolean);
            return pts.length ? `<polyline fill="none" stroke="${MAU(d2.bank)}" stroke-width="2" points="${pts.map(p => p.join(',')).join(' ')}"/>` +
              `<text x="${pts[pts.length - 1][0] + 3}" y="${pts[pts.length - 1][1] + 4}" font-size="11" font-weight="700" fill="${MAU(d2.bank)}">${d2.bank}</text>` : ''; }).join('')}
        </svg>
        <div class="mut" style="font-size:11.5px;margin-top:2px">Số lũy kế từ đầu năm (YTD) nên mỗi năm bắt đầu lại từ quý 1 – đường gãy ở mốc 3T là bình thường. Chỉ tiêu có đuôi "LTM" là lũy kế 12 tháng gần nhất.</div>
        <div class="sc" style="margin-top:8px"><table class="ovt" style="min-width:1100px"><tr><th>NH</th>${r.ky.map(k => `<th class=r>${k}</th>`).join('')}</tr>
        ${r.ds.map(d2 => `<tr><td><b style="color:${MAU(d2.bank)}">${d2.bank}</b></td>${d2.v.map(v => `<td class=r>${fm(v, ct.f)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    }
    veKQ();
  };
  ve();
}

async function nhSheet() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang nạp…</div>';
  const ds = await api('/api/ngan_hang/sheet');
  if (!ds.length) { H.innerHTML = '<div class="soon">Chưa có dữ liệu sheet – chạy nhap_bctc_ngan_hang.bat</div>'; return; }
  let k = nho('nh_sh_k') || ds[0].k;
  const ve = async () => {
    H.innerHTML = `<div class="card ovhd"><div class="ch"><h3>Bảng nguyên gốc từ workbook</h3>
       <p>Giữ nguyên bố cục các sheet trong file BC ĐTCT – dùng để đối chiếu nhanh</p></div></div>
      <div class="chips">${ds.map(x => `<button class="c ${x.k === k ? 'on' : ''}" data-sh="${x.k}">${x.ten} <span style="opacity:.6">${x.dong}</span></button>`).join('')}</div>
      <div class="card" id="shb"><div class="soon">Đang tải…</div></div>`;
    H.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { k = b.dataset.sh; nho('nh_sh_k', k); ve(); });
    const r = await api('/api/ngan_hang/sheet?k=' + k);
    const b = r.bang || [];
    const nc = Math.max(...b.map(x => x.length), 0);
    const oc = x => { if (x == null) return '';
      if (typeof x !== 'number') return String(x);
      if (Number.isInteger(x)) { const t = String(Math.abs(x));
        return (t.length === 6 && Math.abs(x) >= 190000) ? String(x) : so(x, 0); }
      const a = Math.abs(x);
      return so(x, a >= 1000 ? 0 : a >= 10 ? 1 : 3); };
    $('#shb').innerHTML = `<div class="sc" style="max-height:72vh;overflow:auto"><table class="shtb">
      ${b.map((row, i) => `<tr>${Array.from({length: nc}, (_, j) => { const v = row[j];
        const num = typeof v === 'number', dau = j === 0 || (j < 3 && typeof v === 'string');
        return `<td class="${num ? 'r' : ''} ${dau ? 'c0' : ''}">${oc(v)}</td>`; }).join('')}</tr>`).join('')}</table></div>
      <div class="wa">${r.ten} · ${b.length} dòng × ${nc} cột · số liệu giữ nguyên như trong Excel</div>`;
  };
  ve();
}

async function nhTongQuan() {
  const H = $('#nhm'); H.innerHTML = '<div class="soon">Đang tải…</div>';
  const d = await api('/api/ngan_hang/tong_quan');
  if (!d.ds || !d.ds.length) { H.innerHTML = '<div class="soon">Chưa có dữ liệu tổng quan ngành</div>'; return; }
  let nhom = nho('nh_ov_nhom') || 'all', sx = nho('nh_ov_sx') || 'mc', nguoc = nho('nh_ov_ng') === '1';
  const NHOM = [['all', 'Tất cả', d.ds.length], ['BIG4', 'BIG4', d.ds.filter(x => x.nhom === 'BIG4').length],
    ['TMCP', 'TMCP tư nhân', d.ds.filter(x => x.nhom === 'TMCP').length]];
  const COT = [['ma', 'Mã', 'l'], ['gia', 'Giá', 'g'], ['ch', '+/−', 'c'], ['v52', '52 tuần', 'r52'],
    ['mc', 'Vốn hóa', 'n0'], ['pe', 'P/E', 'n2'], ['pb', 'P/B', 'n2'], ['roe', 'ROE', 'p1'], ['nim', 'NIM', 'p1'],
    ['npl', 'Nợ xấu', 'p1'], ['cd', 'CV/TG', 'n2'], ['np', 'LN ròng', 'n0'], ['ta', 'Tổng TS', 'n0'],
    ['dep', 'Tiền gửi KH', 'n0'], ['eq', 'Vốn CSH', 'n0'], ['san', 'Sàn', 'l']];
  const ve = () => {
    const ds0 = d.ds.filter(x => nhom === 'all' || x.nhom === nhom);
    const ds = [...ds0].sort((a, b) => { const va = a[sx], vb = b[sx];
      if (typeof va === 'string' || typeof vb === 'string') return String(va || '').localeCompare(String(vb || '')) * (nguoc ? -1 : 1);
      return ((vb ?? -9e18) - (va ?? -9e18)) * (nguoc ? -1 : 1); });
    const co = k => ds.map(x => x[k]).filter(x => x != null);
    const tb = k => co(k).length ? co(k).reduce((a, b) => a + b, 0) / co(k).length : null;
    const tong = k => co(k).reduce((a, b) => a + b, 0);
    const o = (x, f) => { if (x == null) return '<span class=mut>–</span>';
      if (f === 'n0') return so(x, 0); if (f === 'n2') return so(x, 2); if (f === 'p1') return so(x, 1) + '%';
      if (f === 'g') return `<b>${so(x, 2)}</b>`; return x; };
    H.innerHTML = `<div class="card ovhd"><div class="ch"><div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">
       <div><h3>Tổng quan ngành ngân hàng</h3><p>Giá, định giá và chỉ tiêu tài chính của ${d.ds.length} ngân hàng niêm yết · theo nhóm</p></div>
       <div style="margin-left:auto;text-align:right"><span class="bd">DỮ LIỆU SSI</span>
         <div class="dt">Giá phiên ${d.ngay_gia || '—'} · tự cập nhật 30 phút/lần</div></div></div></div>
      <div class="info">ⓘ Giá, +/− và vùng 52 tuần lấy từ dữ liệu nến trong app nên tự cập nhật. Vốn hóa, P/E, P/B co giãn theo giá; ROE, NIM, nợ xấu, cho vay/tiền gửi, lợi nhuận ròng, tổng tài sản, tiền gửi KH, vốn CSH là số kỳ gần nhất từ dashboard VNBank.</div>
      <div class="chips">${NHOM.map(([k, t, n]) => `<button class="c ${k === nhom ? 'on' : ''}" data-nh="${k}">${t} <span style="opacity:.65">${n}</span></button>`).join('')}</div>
      <div class="kps">
        <div class="kp"><small>Số ngân hàng</small><b>${ds.length}</b></div>
        <div class="kp"><small>Tổng vốn hóa</small><b>${so(tong('mc') / 1000, 0)} <span style="font-size:13px;font-weight:400">nghìn tỷ</span></b></div>
        <div class="kp"><small>P/B bình quân</small><b>${so(tb('pb'), 2)}</b></div>
        <div class="kp"><small>ROE bình quân</small><b>${so(tb('roe'), 1)}%</b></div>
        <div class="kp"><small>NIM bình quân</small><b>${so(tb('nim'), 2)}%</b></div>
        <div class="kp"><small>Nợ xấu bình quân</small><b>${so(tb('npl'), 2)}%</b></div></div>
      <div class="card"><div class="sc"><table class="ovt"><tr>${COT.map(([k, t, f]) => `<th class="${f === 'l' ? '' : 'r'} sx" data-sx="${k}" style="cursor:pointer;${sx === k ? 'color:var(--ac)' : ''}">${t}${sx === k ? (nguoc ? ' ▴' : ' ▾') : ''}</th>`).join('')}</tr>
        ${ds.map(x => { const vt = x.hi && x.lo && x.gia ? (x.gia - x.lo) / (x.hi - x.lo) * 100 : null;
          return `<tr class="hov" data-ma="${x.ma}" style="cursor:pointer"><td><b>${x.ma}</b> <span class="mut" style="font-size:12px">${x.ten}</span>${x.nhom === 'BIG4' ? ' <span class="lv">BIG4</span>' : ''}</td>
          <td class=r>${o(x.gia, 'g')}</td>
          <td class="r ${x.ch && x.ch[1] > 0 ? 'up' : (x.ch && x.ch[1] < 0 ? 'dn' : 'mut')}">${x.ch ? `${x.ch[1] > 0 ? '+' : ''}${so(x.ch[0], 2)}<div style="font-size:11px">${x.ch[1] > 0 ? '+' : ''}${so(x.ch[1], 2)}%</div>` : '–'}</td>
          <td class=r><div class="rg"><span>${so(x.lo, 1)}</span><i><b style="left:${vt == null ? 50 : vt}%"></b></i><span>${so(x.hi, 1)}</span></div></td>
          ${['mc', 'pe', 'pb'].map((k, i) => `<td class=r>${o(x[k], i ? 'n2' : 'n0')}</td>`).join('')}
          <td class=r>${o(x.roe, 'p1')}</td><td class=r>${o(x.nim, 'p1')}</td>
          <td class="r ${x.npl != null && x.npl >= 2 ? 'dn' : ''}">${o(x.npl, 'p1')}</td>
          <td class=r>${o(x.cd, 'n2')}</td><td class=r>${o(x.np, 'n0')}</td><td class=r>${o(x.ta, 'n0')}</td>
          <td class=r>${o(x.dep, 'n0')}</td><td class=r>${o(x.eq, 'n0')}</td><td class=mut>${x.san || '–'}</td></tr>`; }).join('')}
        <tr class="g"><td>Tổng / bình quân nhóm</td><td class=r></td><td class=r></td><td class=r></td>
          <td class=r><b>${so(tong('mc'), 0)}</b></td><td class=r>${so(tb('pe'), 2)}</td><td class=r>${so(tb('pb'), 2)}</td>
          <td class=r>${so(tb('roe'), 1)}%</td><td class=r>${so(tb('nim'), 1)}%</td><td class=r>${so(tb('npl'), 1)}%</td>
          <td class=r>${so(tb('cd'), 2)}</td><td class=r><b>${so(tong('np'), 0)}</b></td><td class=r><b>${so(tong('ta'), 0)}</b></td>
          <td class=r><b>${so(tong('dep'), 0)}</b></td><td class=r><b>${so(tong('eq'), 0)}</b></td><td></td></tr></table></div>
       <div class="wa">Vốn hóa, lợi nhuận ròng, tổng tài sản, tiền gửi KH, vốn CSH: tỷ đồng. CV/TG = cho vay / tiền gửi khách hàng. Bấm tên cột để sắp xếp, bấm một dòng để mở Biểu đồ mã đó.</div></div>
      <div class="mut" style="font-size:12px;margin-top:8px">${d.nguon || ''}</div>`;
    H.querySelectorAll('[data-nh]').forEach(b => b.onclick = () => { nhom = b.dataset.nh; nho('nh_ov_nhom', nhom); ve(); });
    H.querySelectorAll('[data-sx]').forEach(b => b.onclick = () => { const k = b.dataset.sx;
      nguoc = (k === sx) ? !nguoc : false; sx = k; nho('nh_ov_sx', sx); nho('nh_ov_ng', nguoc ? '1' : '0'); ve(); });
    H.querySelectorAll('[data-ma]').forEach(b => b.onclick = e => { if (e.target.closest('[data-sx]')) return; location.hash = '#bieu-do/' + b.dataset.ma; });
  };
  ve();
}

async function nhFlow(N) {
  const S = N.S, banks = S.meta.banks;
  let nh = nho('nh_fl_nh') || banks[0], b = nho('nh_fl_b') || 'B5';
  const tim = nhan => { for (const sec of (S.secs || [])) for (const r of (sec.rows || [])) if ((r.l || '').trim() === nhan.trim()) return {r, sec: sec.t}; return null; };
  const dg = await api('/api/ngan_hang/dinh_gia');
  const ve = () => {
    const st = FLOW.find(x => x[0] === b), i = banks.indexOf(nh);
    const ds = st[3].map(nhan => { const h = tim(nhan); if (!h) return null;
      const hg = huongNH(nhan);
      const v = (h.r.v || [])[i], tat = (h.r.v || []).map((x, k) => [banks[k], x]).filter(x => x[1] != null);
      const sx = [...tat].sort((a, c) => (c[1] - a[1]) * hg); const hang = sx.findIndex(x => x[0] === nh) + 1;
      const med = tat.length ? [...tat].sort((a, c) => a[1] - c[1])[Math.floor(tat.length / 2)][1] : null;
      return {nhan, f: h.r.f, sec: h.sec, v, hang, n: tat.length, med, tat: sx, hg};
    }).filter(Boolean);
    $('#nhm').innerHTML = `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
       <span class=mut style="font-size:13px">Ngân hàng</span><select class="pill" id="flnh">${banks.map(x => `<option ${x === nh ? 'selected' : ''}>${x}</option>`).join('')}</select>
       <span class=mut style="font-size:13px">Kỳ ${S.meta.per} · so với ${S.meta.prev} và cùng kỳ ${S.meta.yoy}</span></div>
     <div class="card"><h3>Mạch phân tích <span class=mut style="font-weight:400;font-size:12px">đọc theo thứ tự · bấm một bước để xem số liệu bên dưới</span></h3>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">${FLOW.map(x => `<button class="pill ${x[0] === b ? 'on' : ''}" data-b="${x[0]}" style="text-align:left;padding:6px 10px"><b>${x[0]}</b><br><span style="font-size:12px">${x[1]}</span></button>`).join('')}</div>
      <div class="mut" style="font-size:12px;margin-top:8px">Bảng cân đối cho biết ngân hàng nắm tài sản gì và dùng nguồn vốn nào; kết quả kinh doanh cho biết tài sản và nguồn vốn đó tạo ra thu nhập, chi phí, lợi nhuận ra sao.</div></div>
     <div class="card"><h3>Tóm tắt mạch phân tích</h3><div style="overflow:auto"><table class="flowtb" style="font-size:13px;table-layout:fixed"><tr><th style="width:16%">Bước</th><th style="width:36%">Chỉ tiêu</th><th style="width:14%">Xem tại</th><th>Câu hỏi cần trả lời</th></tr>
      ${FLOW.map(x => `<tr class="hov" data-b2="${x[0]}" style="cursor:pointer;${x[0] === b ? 'background:var(--acbg)' : ''}"><td><b>${x[0]}. ${x[1]}</b></td>
        <td style="font-size:12px">${x[3].length ? x[3].join('; ') : '—'}</td><td style="color:var(--ac);font-size:12px">${x[2]}</td><td style="font-size:12px">${x[4]}</td></tr>`).join('')}</table></div></div>
     <div class="card"><div style="display:flex;align-items:center;gap:8px"><h3 style="margin:0">Bước đang xem: ${st[0]} · ${st[1]}</h3>
        <span class="mut" style="font-size:12px">${nh} · ${S.meta.per}</span></div>
      ${b === 'B12' ? veDinhGia(dg, nh) : (b === 'B13' ? veKetLuan(S, banks, nh, tim) : `
      <div class="grid k8" style="padding:8px 0 0">${ds.map(x => `<div class="card kpi"><div class="l">${x.nhan}</div>
        <div class="v" style="font-size:19px">${fmtNH(x.v, x.f)}</div>
        <div class="mut" style="font-size:12px">hạng ${x.hang}/${x.n}${x.hg < 0 ? ' (thấp là tốt)' : ''} · trung vị ${fmtNH(x.med, x.f)}</div></div>`).join('')}</div>
      ${ds.map(x => `<div style="margin-top:12px"><div style="font-size:13px;margin-bottom:3px"><b>${x.nhan}</b> <span class=mut>${x.sec} · ${x.hg > 0 ? 'cao là tốt' : 'thấp là tốt'}</span></div>
        ${thanhNH(x.tat, nh, x.f)}</div>`).join('')}`)}
      <div class="mut" style="font-size:12px;margin-top:10px">Câu hỏi cần trả lời: ${st[4]}</div></div>`;
    $('#nhm').querySelectorAll('[data-b],[data-b2]').forEach(x => x.onclick = () => { b = x.dataset.b || x.dataset.b2; nho('nh_fl_b', b); ve(); });
    $('#flnh').onchange = e => { nh = e.target.value; nho('nh_fl_nh', nh); ve(); };
  };
  ve();
}
function thanhNH(tat, nh, f) {
  const mx = Math.max(...tat.map(x => Math.abs(x[1])), .0001);
  return tat.map(([k, v]) => `<div style="display:grid;grid-template-columns:50px 1fr 86px;gap:6px;align-items:center;font-size:13px;padding:1px 0">
    <span style="color:${BC[k] || 'inherit'};font-weight:${k === nh ? 700 : 400}">${k}</span>
    <div style="height:11px;background:var(--grid);border-radius:3px"><div style="width:${Math.abs(v) / mx * 100}%;height:11px;background:${k === nh ? css('--ac') : (BC[k] || css('--mu'))};opacity:${k === nh ? 1 : .45};border-radius:3px"></div></div>
    <b style="text-align:right">${fmtNH(v, f)}</b></div>`).join('');
}
function veDinhGia(dg, nh) {
  if (!dg || !dg.ds) return '<div class="mut">Chưa có dữ liệu định giá</div>';
  const ds = dg.ds.filter(x => x.pb);
  const me = ds.find(x => x.ma === nh);
  return `<div class="grid k8" style="padding:8px 0 0">
    <div class="card kpi"><div class="l">P/B ${nh}</div><div class="v">${so(me?.pb, 2)}</div></div>
    <div class="card kpi"><div class="l">P/E ước tính</div><div class="v">${so(me?.pe, 2)}</div></div>
    <div class="card kpi"><div class="l">Vốn hóa (tỷ)</div><div class="v" style="font-size:18px">${so(me?.von_hoa, 0)}</div></div>
    <div class="card kpi"><div class="l">Vốn chủ (tỷ)</div><div class="v" style="font-size:18px">${so(me?.von_chu, 0)}</div></div></div>
   <table style="font-size:13px;margin-top:10px"><tr><th>NH</th><th class=r>Giá</th><th class=r>Số cp lưu hành</th><th class=r>Vốn hóa (tỷ)</th><th class=r>Vốn chủ (tỷ)</th><th class=r>P/B</th><th class=r>P/E ước tính</th></tr>
   ${ds.sort((a, b2) => a.pb - b2.pb).map(x => `<tr style="${x.ma === nh ? 'background:var(--acbg)' : ''}"><td><b style="color:${BC[x.ma] || 'inherit'}">${x.ma}</b></td>
     <td class=r>${so(x.gia / 1000, 2)}</td><td class=r>${so(x.so_cp / 1e6, 0)} tr</td><td class=r>${so(x.von_hoa, 0)}</td><td class=r>${so(x.von_chu, 0)}</td>
     <td class=r><b>${so(x.pb, 2)}</b></td><td class=r>${x.pe ? so(x.pe, 2) : '—'}</td></tr>`).join('')}</table>
   <div class="mut" style="font-size:12px;margin-top:6px">P/B = vốn hóa / vốn chủ sở hữu kỳ ${dg.ky}. P/E là <b>ước tính</b>: lợi nhuận trước thuế lũy kế ${dg.thang} tháng × 0,8 (thuế 20%) quy về cả năm – không phải EPS pha loãng chính thức.
   Số cổ phiếu lưu hành lấy từ VNDirect lúc chốt ngày; nếu ngân hàng vừa chia cổ tức cổ phiếu thì số có thể lệch vài ngày.</div>`;
}
function veKetLuan(S, banks, nh, tim) {
  const CT = [['ROE - YTD', 1], ['NIM - QTD', 1], ['% CIR - YTD', -1], ['% NPL (Nợ xấu)', -1], ['% LLR - Quỹ DP CV KH / Nợ xấu', 1], ['% Huy động KKH (% CASA / TGKH)', 1]];
  // huướng đã ghi rõ trong CT
  const i = banks.indexOf(nh);
  const rows = CT.map(([nhan, huong]) => { const h = tim(nhan); if (!h) return null;
    const tat = (h.r.v || []).map((x, k) => [banks[k], x]).filter(x => x[1] != null).sort((a, c) => (c[1] - a[1]) * huong);
    return {nhan, f: h.r.f, v: (h.r.v || [])[i], hang: tat.findIndex(x => x[0] === nh) + 1, n: tat.length, tot: tat[0], huong};
  }).filter(Boolean);
  const tb = rows.reduce((a, x) => a + x.hang, 0) / (rows.length || 1);
  return `<div class="grid k8" style="padding:8px 0 0"><div class="card kpi"><div class="l">Hạng trung bình 6 chỉ tiêu</div><div class="v">${so(tb, 1)}/${banks.length}</div></div>
    <div class="card kpi"><div class="l">Số chỉ tiêu trong top 3</div><div class="v up">${rows.filter(x => x.hang <= 3).length}/${rows.length}</div></div>
    <div class="card kpi"><div class="l">Số chỉ tiêu cuối bảng</div><div class="v dn">${rows.filter(x => x.hang > banks.length - 3).length}/${rows.length}</div></div></div>
   <table style="font-size:13px;margin-top:10px"><tr><th>Chỉ tiêu</th><th class=r>${nh}</th><th class=r>Hạng</th><th>Tốt nhất nhóm</th></tr>
   ${rows.map(x => `<tr><td>${x.nhan} <span class=mut style="font-size:11px">${x.huong > 0 ? 'cao là tốt' : 'thấp là tốt'}</span></td><td class=r><b>${fmtNH(x.v, x.f)}</b></td>
     <td class="r ${x.hang <= 3 ? 'up' : (x.hang > banks.length - 3 ? 'dn' : '')}">${x.hang}/${x.n}</td>
     <td><b style="color:${BC[x.tot[0]] || 'inherit'}">${x.tot[0]}</b> <span class=mut>${fmtNH(x.tot[1], x.f)}</span></td></tr>`).join('')}</table>`;
}

/* nganHang() và các trang con nằm trong nh.js */

async function lichKT() {
  const hn = new Date(), iso = d => d.toISOString().slice(0, 10), cong = n => { const d = new Date(hn); d.setDate(d.getDate() + n); return iso(d); };
  const dauTuan = (() => { const d = new Date(hn); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
  const KY = {'Tuần này': [iso(dauTuan), (() => { const d = new Date(dauTuan); d.setDate(d.getDate() + 6); return iso(d); })()], 'Tuần sau': [(() => { const d = new Date(dauTuan); d.setDate(d.getDate() + 7); return iso(d); })(), (() => { const d = new Date(dauTuan); d.setDate(d.getDate() + 13); return iso(d); })()],
    '30 ngày tới': [iso(hn), cong(30)], '30 ngày qua': [cong(-30), iso(hn)]};
  let ky = nho('lk_ky') || 'Tuần này', muc = +(nho('lk_muc') || 2), chon = null;
  const L = $('#lkm');
  L.innerHTML = `<div style="display:flex;gap:6px;align-items:center;padding:10px 14px 0;flex-wrap:wrap">${Object.keys(KY).map(k => `<button class="pill ${k === ky ? 'on' : ''}" data-lky="${k}">${k}</button>`).join('')}
    <select class="pill" id="lmuc"><option value="1">Mọi mức ★</option><option value="2">★★ trở lên</option><option value="3">★★★</option></select><span class="mut" style="margin-left:auto;font-size:12px">Giờ Việt Nam (đã tính giờ mùa hè Mỹ) · nguồn FRED · cột dự báo cần API có số dự báo</span></div>
    <div class="grid" style="grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)"><div class="card" id="lbang" style="overflow:auto"></div><div class="card" id="lct"><span class=mut>Bấm một sự kiện để xem lịch sử và phản ứng thị trường</span></div></div>`;
  $('#lmuc').value = muc;
  const fm = (v, dv) => v == null ? '–' : (dv === 'K' ? so(v, 0) + 'K' : dv === '%' ? so(v, 2) + '%' : so(v, 1));
  async function ve() {
    const [tu, den] = KY[ky]; const r = await api(`/api/lich_kt?tu=${tu}&den=${den}&muc=${muc}`);
    if (!r.length) { $('#lbang').innerHTML = '<div class="mut" style="padding:20px">Chưa có sự kiện. Nếu đây là lần đầu: chạy chot_ngay.bat (cần khóa FRED) để tải lịch.</div>'; return; }
    $('#lbang').innerHTML = `<table><tr><th>Ngày</th><th>Giờ VN</th><th>Sự kiện</th><th>Mức</th><th class=r>Thực tế</th><th class=r>Kỳ trước</th></tr>${r.map((x, i) => `<tr class="hov" data-i="${i}" style="${x.ngay === iso(hn) ? 'background:var(--acbg)' : ''}"><td class=mut>${x.thu} ${x.ngay.slice(8)}/${x.ngay.slice(5, 7)}</td><td>${x.gio_vn.slice(6)}</td><td><b>${x.ten}</b></td><td style="color:#d97706">${'★'.repeat(x.muc)}</td>
      <td class=r><b>${x.da_cong_bo ? fm(x.thuc_te, x.dv) : '<span class=mut>chưa công bố</span>'}</b></td><td class="r mut">${fm(x.truoc, x.dv)}</td></tr>`).join('')}</table>`;
    $('#lbang').onclick = e => { const t = e.target.closest('[data-i]'); if (t) chiTiet(r[+t.dataset.i]); };
  }
  async function chiTiet(x) {
    const p = await api('/api/lich_kt/phan_ung?goc=' + encodeURIComponent(x.goc)); const ls = p.lich_su.filter(z => z.thuc_te != null);
    const mx = Math.max(...ls.map(z => Math.abs(z.thuc_te)), 1e-9), W = 460;
    const bars = ls.map((z, i) => { const h = Math.abs(z.thuc_te) / mx * 110, w = W / Math.max(ls.length, 1); return `<rect x="${i * w + 3}" y="${z.thuc_te >= 0 ? 125 - h : 125}" width="${w - 6}" height="${h}" fill="${css('--ac')}" opacity=".8"><title>${z.ngay}: ${fm(z.thuc_te, z.dv)}</title></rect><text x="${i * w + w / 2}" y="${z.thuc_te >= 0 ? 120 - h : 140 + h}" text-anchor="middle" font-size="10" fill="${css('--mu')}">${fm(z.thuc_te, z.dv)}</text><text x="${i * w + w / 2}" y="250" text-anchor="middle" font-size="10" fill="${css('--mu')}">${z.ngay.slice(5, 7)}/${z.ngay.slice(2, 4)}</text>`; }).join('');
    const T = p.tb_tuyet_doi, c4 = (v, bp) => v == null ? '–' : `<span class="${v >= 0 ? 'up' : 'dn'}">${v >= 0 ? '+' : ''}${so(v, bp ? 1 : 2)}${bp ? ' bp' : '%'}</span>`;
    $('#lct').innerHTML = `<h3>${x.ten} · ${x.thu} ${x.gio_vn}</h3><div class=mut style="font-size:12px">${x.goc} · mã FRED ${x.ma}</div>
      <h3 style="margin-top:10px">12 lần công bố gần nhất</h3><svg width="100%" viewBox="0 0 ${W} 260"><line x1="0" x2="${W}" y1="125" y2="125" stroke="${css('--bd')}"/>${bars}</svg>
      <h3>Thị trường thường phản ứng thế nào</h3><div class=mut style="font-size:12px;margin-bottom:4px">Biến động trung bình (bỏ dấu) ${p.ky.length} lần gần nhất: US10N ${so(T.us10, 1)} bp · DXY ${so(T.dxy)}% · VN-Index phiên sau ${so(T.vni)}% · USD/VND ${so(T.usd)}%</div>
      <div style="max-height:260px;overflow:auto"><table><tr><th>Ngày</th><th class=r>US 10N</th><th class=r>DXY</th><th class=r>VN-Index (phiên sau)</th><th class=r>USD/VND</th></tr>${p.ky.map(k => `<tr><td class=mut>${k.ngay}</td><td class=r>${c4(k.us10, 1)}</td><td class=r>${c4(k.dxy)}</td><td class=r>${c4(k.vni)}</td><td class=r>${c4(k.usd)}</td></tr>`).join('')}</table></div>`;
  }
  L.querySelectorAll('[data-lky]').forEach(b => b.onclick = () => { ky = b.dataset.lky; nho('lk_ky', ky); L.querySelectorAll('[data-lky]').forEach(x => x.classList.toggle('on', x === b)); ve(); });
  $('#lmuc').onchange = e => { muc = +e.target.value; nho('lk_muc', muc); ve(); };
  ve();
}

/* ---------- Nhật ký ---------- */
async function nhatKy() {
  M.innerHTML = '<div class="soon">Đang tải…</div>';
  const [r, tc] = await Promise.all([api('/api/nhat_ky'), api('/api/tu_chua?gio=48')]);
  let loc = nho('nk_loc') || 'all';
  const gioVN = t => { const d = new Date(t * 1000);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const truoc = t => { const p = Math.max(0, Math.floor(Date.now() / 1000) - t);
    return p < 60 ? 'vừa xong' : p < 3600 ? `${Math.floor(p / 60)} phút trước` : p < 86400 ? `${Math.floor(p / 3600)} giờ trước` : `${Math.floor(p / 86400)} ngày trước`; };
  const da = tc.nhat_ky.filter(x => x.trang_thai === 'đã sửa');
  const nhom = {};
  da.forEach(x => { const k = x.muc.replace(/\s+[A-Z0-9=.]{2,10}\s*(1D|1H|30m)?$/, '').trim(); nhom[k] = (nhom[k] || 0) + 1; });
  const bg = Math.floor(Date.now() / 1000);
  let ke = tc.cap_nhat_cuoi ? tc.cap_nhat_cuoi + 1800 : null;
  const treNai = ke && ke < bg - 120;
  if (treNai) { const d = new Date(); d.setSeconds(0, 0); d.setMinutes(d.getMinutes() + (30 - d.getMinutes() % 30)); ke = Math.floor(d.getTime() / 1000); }
  const lc = tc.lan_cuoi;
  const veBang = () => {
    const ds = r.filter(x => loc === 'all' || (loc === 'loi' ? (x.trang_thai === 'lỗi' || x.trang_thai === 'cảnh báo') : x.che_do === loc));
    $('#nkb').innerHTML = `<table><tr><th>Lúc</th><th>Chế độ</th><th>Mục</th><th>Trạng thái</th><th>Chi tiết</th></tr>
      ${ds.map(x => `<tr><td class=mut>${x.gio}</td><td>${x.che_do}</td><td>${x.muc}</td>
        <td class="${x.trang_thai === 'lỗi' ? 'dn' : (x.trang_thai === 'cảnh báo' ? 'ref' : 'up')}">${x.trang_thai}</td>
        <td style="white-space:normal">${x.chi_tiet || ''}</td></tr>`).join('') || '<tr><td colspan=5 class=mut>Không có dòng nào</td></tr>'}</table>`;
  };
  M.innerHTML = `<div class="grid k8">
      <div class="card kpi"><div class="l">Cập nhật gần nhất</div><div class="v" style="font-size:18px">${tc.cap_nhat_cuoi ? truoc(tc.cap_nhat_cuoi) : '–'}</div>
        <div class="s mut">${tc.cap_nhat_cuoi ? gioVN(tc.cap_nhat_cuoi) : 'chưa chạy lần nào'}</div></div>
      <div class="card kpi"><div class="l">Lượt kế tiếp</div><div class="v" style="font-size:18px">${ke ? gioVN(ke) : '–'}</div>
        <div class="s mut">${treNai ? 'lượt trước trễ – máy có thể đã tắt' : 'tự chạy 30 phút/lần'}</div></div>
      <div class="card kpi"><div class="l">Tự chữa gần nhất</div><div class="v ${lc && lc.trang_thai === 'lỗi' ? 'dn' : 'up'}" style="font-size:18px">${lc ? (lc.trang_thai === 'sạch' ? 'Không có lỗi' : lc.trang_thai === 'lỗi' ? 'Lỗi' : 'Đã sửa') : '–'}</div>
        <div class="s mut">${lc ? truoc(lc.t) : 'chưa chạy'}</div></div>
      <div class="card kpi"><div class="l">Đã sửa trong 48 giờ</div><div class="v">${da.length}</div>
        <div class="s mut">${Object.keys(nhom).length} loại lỗi</div></div>
    </div>
    <div class="grid c2">
      <div class="card"><div style="display:flex;align-items:center;gap:8px"><h3 style="margin:0">Tự động sửa lỗi</h3>
        <button class="pill" id="nkchay" style="margin-left:auto">Dò &amp; sửa ngay</button></div>
        <p class="mut" style="font-size:12.5px;margin:6px 0 8px">Chạy kèm mỗi lượt cập nhật: sửa nến sai đơn vị giá, xóa nến rỗng, gộp nến trùng, nắn nến có cao/thấp sai, và tải lại mã lâu không có dữ liệu. Giá âm của hàng hóa (dầu WTI 4/2020) được giữ nguyên.</p>
        ${lc ? `<div class="wa" style="margin-bottom:8px">Lượt gần nhất (${gioVN(lc.t)}): ${lc.chi_tiet || ''}</div>` : ''}
        ${Object.keys(nhom).length ? `<table><tr><th>Loại lỗi</th><th class=r>Số lần sửa (48h)</th></tr>
          ${Object.entries(nhom).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<tr><td>${k}</td><td class=r>${v}</td></tr>`).join('')}</table>`
          : '<div class="soon" style="padding:14px">48 giờ qua không phải sửa gì</div>'}
      </div>
      <div class="card"><h3>Mã đang tạm ngừng thử lại</h3>
        <p class="mut" style="font-size:12.5px;margin:4px 0 8px">Thử 3 lượt liên tiếp mà nguồn vẫn không trả dữ liệu thì tạm nghỉ 7 ngày, tránh chạy vô ích mỗi 30 phút.</p>
        ${tc.bo_qua.length ? `<table><tr><th>Mã</th><th class=r>Số lần hỏng</th><th>Lần cuối</th><th>Lý do</th></tr>
          ${tc.bo_qua.map(x => `<tr><td><b>${x.ma}</b></td><td class="r ${x.lan >= 3 ? 'dn' : ''}">${x.lan}</td><td class=mut>${gioVN(x.lan_cuoi)}</td><td style="white-space:normal">${x.ly_do || ''}</td></tr>`).join('')}</table>`
          : '<div class="soon" style="padding:14px">Không có mã nào đang bị bỏ qua</div>'}
      </div>
    </div>
    <div class="grid"><div class="card"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px">
        <h3 style="margin:0">Nhật ký (200 dòng gần nhất)</h3>
        <span style="margin-left:auto;display:flex;gap:4px;flex-wrap:wrap">
        ${[['all', 'Tất cả'], ['loi', 'Chỉ lỗi'], ['30p', '30 phút'], ['ngay', 'Chốt ngày'], ['tu-chua', 'Tự chữa'], ['tu-dong', 'Tự động']]
          .map(([k, t]) => `<button class="pill ${k === loc ? 'on' : ''}" data-nkl="${k}">${t}</button>`).join('')}</span></div>
      <div id="nkb"></div></div></div>`;
  veBang();
  M.querySelectorAll('[data-nkl]').forEach(b => b.onclick = () => { loc = b.dataset.nkl; nho('nk_loc', loc);
    M.querySelectorAll('[data-nkl]').forEach(x => x.classList.toggle('on', x === b)); veBang(); });
  $('#nkchay').onclick = async () => {
    $('#nkchay').disabled = true; $('#nkchay').textContent = 'Đang dò…';
    const v = await api('/api/tu_chua', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({sua: true, tai: true})});
    const xem = async () => { const t = await api('/api/tien_do?id=' + v.id);
      if (t.loi) { toast('Lỗi: ' + t.loi); $('#nkchay').disabled = false; $('#nkchay').textContent = 'Dò & sửa ngay'; return; }
      if (t.xong) { const k = t.kq || {};
        toast(`Xong: ${(k.don_vi_nen || 0) + (k.nen_hong || 0)} nến đã sửa, tải lại ${k.tai_lai || 0} mã`);
        nhatKy(); return; }
      setTimeout(xem, 1200); };
    setTimeout(xem, 1200);
  };
}
const SAP = {'bo-loc': 'Bước 4 lộ trình: bộ lọc + chuyển công thức AFL', 'backtest': 'Bước 4 lộ trình', 'thong-ke': 'Bước 5 lộ trình', 'ngan-hang': 'Bước 5 lộ trình', 'demo': 'Bước 5 lộ trình'};

/* ---------- Khung app ---------- */
async function route() {
  xoaCharts(); M.onclick = null; window.onbeforeunload = null; const [p, x] = (location.hash.slice(1) || 'tong-quan').split('/');
  $('#nav').innerHTML = TRANG.map(([k, t]) => `<a href="#${k}" class="${k === p ? 'on' : ''}">${t}</a>`).join('');
  try {
    if (p === 'tong-quan') await tongQuan(); else if (p === 'bieu-do') await bieuDo(x && decodeURIComponent(x));
    else if (p === 'trai-phieu') await traiPhieu(); else if (p === 'bo-loc') await boLoc(); else if (p === 'demo') await demoTrade(); else if (p === 'thong-ke') await thongKe(); else if (p === 'ngan-hang') await nganHang(); else if (p === 'backtest') await backtestTrang(); else if (p === 'nhat-ky') await nhatKy(); else if (p === 'tien-te') await tienTe(); else if (p === 'bao-cao') await baoCao(); else if (p === 'bc-phan-tich') await bcPhanTich(); else if (p === 'nhap-lieu') await nhapLieu();
    else M.innerHTML = `<div class="soon"><h2>${TRANG.find(t => t[0] === p)?.[1] || ''}</h2>Giao diện đã chốt · đang dựng (${SAP[p] || ''})</div>`;
  } catch (e) { M.innerHTML = `<div class="soon">Lỗi tải trang: ${e}</div>`; }
}
async function trangThai() { try { const s = await api('/api/trang_thai'); $('#trangthai').textContent = s.cap_nhat_luc ? 'Dữ liệu đến ' + s.cap_nhat_luc : 'Chưa có dữ liệu'; } catch (e) {} }
function datTheme(t) { document.documentElement.dataset.theme = t; $('#btnTheme').textContent = t === 'toi' ? '☀ Sáng' : '☾ Tối'; nho('theme', t); }
$('#btnTheme').onclick = () => { datTheme(document.documentElement.dataset.theme === 'toi' ? 'sang' : 'toi'); route(); };
$('#btnNhatKy').onclick = () => location.hash = '#nhat-ky';
$('#btnCapNhat').onclick = async () => { const r = await api('/api/cap_nhat', {method: 'POST'}); toast(r.tin); setTimeout(() => { trangThai(); route(); }, 60000); };
datTheme(nho('theme') || 'sang'); window.onhashchange = route; route(); trangThai(); setInterval(trangThai, 60000);


/* ---------- Trái phiếu Việt Nam (HNX) ---------- */
const KH_TP = ['1M', '2M', '3M', '6M', '9M', '1Y', '2Y', '3Y', '4Y', '5Y', '7Y', '10Y', '15Y', '20Y', '25Y', '30Y'];
const khThang = k => { const m = /^(\d+)([MY])$/.exec(k || ''); return m ? +m[1] * (m[2] === 'Y' ? 12 : 1) : 0; };
const khTen = k => khThang(k) < 12 ? `${khThang(k)} tháng` : `${khThang(k) / 12} năm`;

function veDuongCong(kh, a, b, nhanA, nhanB) {
  const W = 1000, H = 300, pad = {l: 56, r: 24, t: 20, b: 40};
  const v = [...a, ...b].filter(x => x != null);
  if (!v.length) return '<div class="soon">Chưa có số liệu cho ngày này</div>';
  let mx = Math.max(...v), mn = Math.min(...v); const d = (mx - mn) * .18 || .3; mx += d; mn -= d;
  const xs = kh.map(k => Math.log(khThang(k)));
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const X = i => pad.l + (xs[i] - x0) / ((x1 - x0) || 1) * (W - pad.l - pad.r);
  const Y = y => pad.t + (mx - y) / (mx - mn) * (H - pad.t - pad.b);
  const luoi = [0, .25, .5, .75, 1].map(p => { const y = mn + (mx - mn) * p;
    return `<line x1="${pad.l}" y1="${Y(y)}" x2="${W - pad.r}" y2="${Y(y)}" stroke="${css('--grid')}"/><text x="${pad.l - 7}" y="${Y(y) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(y, 2)}%</text>`; }).join('');
  const duong = (arr, mau, dash, r) => { const pts = arr.map((y, i) => y == null ? null : [X(i), Y(y)]).filter(Boolean);
    if (!pts.length) return '';
    return `<polyline fill="none" stroke="${mau}" stroke-width="2.4" ${dash ? 'stroke-dasharray="5 4"' : ''} points="${pts.map(p => p.join(',')).join(' ')}"/>` +
      arr.map((y, i) => y == null ? '' : `<circle cx="${X(i)}" cy="${Y(y)}" r="${r}" fill="${mau}"/>`).join(''); };
  const nhan = kh.map((k, i) => `<text x="${X(i)}" y="${H - 16}" text-anchor="middle" font-size="11" fill="${css('--mu')}">${k}</text>`).join('');
  const gt = a.map((y, i) => y == null ? '' : `<text x="${X(i)}" y="${Y(y) - 10}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${css('--ac')}">${so(y, 2)}</text>`).join('');
  const _X = kh.map((_, i) => X(i));
  const _cols = [{ ten: nhanA, mau: css('--ac'), v: a, suf: '%', dp: 2 }];
  if (b && b.some(x => x != null)) _cols.push({ ten: nhanB || 'So sánh', mau: css('--mu'), v: b, suf: '%', dp: 2 });
  const _tip = JSON.stringify({ W, X: _X, lab: kh, cols: _cols }).replace(/'/g, '&#39;');
  return `<svg width="100%" viewBox="0 0 ${W} ${H}" data-tip='${_tip}'>${luoi}
    <line class="xh" x1="0" x2="0" y1="${pad.t}" y2="${H - pad.b}" stroke="${css('--mu')}" stroke-dasharray="3 3" opacity="0"/>
    ${duong(b, css('--mu'), 1, 3)}${duong(a, css('--ac'), 0, 4)}${gt}${nhan}
    <text x="${W - pad.r}" y="${pad.t - 6}" text-anchor="end" font-size="11.5" fill="${css('--mu')}">
      <tspan fill="${css('--ac')}" font-weight="700">● ${nhanA}</tspan>   <tspan>── ${nhanB || ''}</tspan></text></svg>`;
}

async function bondVN() {
  const H = $('#tpvn'); H.innerHTML = '<div class="soon">Đang tải…</div>';
  let loai = nho('tp_loai') || 'par', ngay = nho('tp_ngay') || '', ss = '';
  if (!['par', 'spot_lt', 'ytm'].includes(loai)) loai = 'par';
  let khLS = (nho('tp_khls') || '1Y,5Y,10Y').split(',');
  let tpkhung = nho('tp_khung') || '1Y';
  const nap = async () => {
    let d = await api(`/api/tp_vn?loai=${loai}${ngay ? '&ngay=' + ngay : ''}${ss ? '&so_sanh=' + ss : ''}`);
    if (!(d.ngays && d.ngays.length) && loai !== 'par') {   // mục đang chọn chưa có số → tự chuyển về Par yield
      const d2 = await api('/api/tp_vn?loai=par');
      if (d2.ngays && d2.ngays.length) { loai = 'par'; nho('tp_loai', 'par'); d = d2; }
    }
    const [ls, dt_] = await Promise.all([
      api(`/api/tp_vn/lich_su?loai=${loai}&ky_han=${khLS.join(',')}`), api('/api/tp_vn/dau_thau')]);
    ve(d, ls, dt_);
  };
  const ve = (d, ls, dt_) => {
    const gt = Object.fromEntries(d.ky_han.map((k, i) => [k, d.duong_cong[i]]));
    const gs = Object.fromEntries(d.ky_han.map((k, i) => [k, d.so_sanh_gt[i]]));
    const sp = (a, b) => (gt[a] != null && gt[b] != null) ? gt[a] - gt[b] : null;
    const myCuoi = (ls.my || []).filter(x => x != null).at(-1);
    const dbp = v => v == null ? '–' : `${v >= 0 ? '+' : ''}${so(v * 100, 0)}`;
    if (!d.ngays.length) {
      H.innerHTML = `<div class="grid"><div class="card"><h3>Chưa có số liệu trái phiếu Việt Nam</h3>
        <p style="font-size:13.5px;line-height:1.9;margin:6px 0 10px">HNX chặn tải tự động nên app không tự vào trang lấy số. Hai cách nạp:</p>
        <ol style="font-size:13.5px;line-height:1.95;margin:0 0 10px;padding-left:20px">
          <li>Mở <a href="https://hnx.vn/vi-vn/m-trai-phieu/duong-cong-loi-suat.html" target="_blank">trang Đường cong lợi suất của HNX</a>, chọn ngày rồi xuất Excel. Bỏ file vào thư mục <b>nhap_hnx</b> trong vnbank-local, bấm <b>Nạp file HNX</b> bên dưới.</li>
          <li>Hoặc gõ tay một đường cong (mất chừng một phút) bằng nút <b>Nhập tay</b>.</li></ol>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="pill on" id="tpnap">Nạp file HNX</button><button class="pill" id="tptay">Nhập tay</button></div>
        <div id="tpform"></div></div></div>`;
      gan(); return;
    }
    H.innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:10px 14px 0">
        <span class=mut style="font-size:12px">Ngày</span>
        <select class="pill" id="tpng">${d.ngays.map(x => `<option ${x === d.ngay ? 'selected' : ''}>${x}</option>`).join('')}</select>
        <span class=mut style="font-size:12px">So với</span>
        <select class="pill" id="tpss">${d.ngays.map(x => `<option ${x === d.so_sanh ? 'selected' : ''}>${x}</option>`).join('')}</select>
        ${[['par', 'Par yield'], ['spot_lt', 'Spot liên tục'], ['ytm', 'Lợi suất giao dịch']].map(([k, t]) => `<button class="pill ${k === loai ? 'on' : ''}" data-tpl="${k}">${t}</button>`).join('')}
        <span style="margin-left:auto;display:flex;gap:6px"><button class="pill" id="tpnap">Nạp file HNX</button><button class="pill" id="tptay">Nhập tay</button></span></div>
      <div id="tpform"></div>
      <div class="grid k8">
        <div class="card kpi"><div class="l">Lợi suất 10 năm</div><div class="v">${so(gt['10Y'], 2)}%</div>
          <div class="s ${(sp0 => sp0 == null ? '' : sp0 >= 0 ? 'dn' : 'up')(gt['10Y'] != null && gs['10Y'] != null ? gt['10Y'] - gs['10Y'] : null)}">${gs['10Y'] != null ? dbp(gt['10Y'] - gs['10Y']) + ' điểm cơ bản so với ' + d.so_sanh : ''}</div></div>
        <div class="card kpi"><div class="l">Độ dốc 10 năm − 2 năm</div><div class="v">${sp('10Y', '2Y') == null ? '–' : so(sp('10Y', '2Y') * 100, 0)}</div><div class="s mut">điểm cơ bản</div></div>
        <div class="card kpi"><div class="l">Chênh với Mỹ (10 năm)</div><div class="v">${(gt['10Y'] != null && myCuoi != null) ? so((gt['10Y'] - myCuoi) * 100, 0) : '–'}</div>
          <div class="s mut">${myCuoi != null ? 'US 10Y ' + so(myCuoi, 2) + '%' : 'chưa có số Mỹ'}</div></div>
        <div class="card kpi"><div class="l">Số ngày có dữ liệu</div><div class="v">${d.ngays.length}</div><div class="s mut">${d.nguon || ''}</div></div>
      </div>
      <div class="grid c2">
        <div class="card"><h3>Đường cong lợi suất ${d.ngay}</h3>
          ${veDuongCong(d.ky_han, d.duong_cong, d.so_sanh_gt, d.ngay, d.so_sanh || '')}
          <div class="wa">Trục ngang theo thang log của kỳ hạn, giống cách HNX vẽ. Đường xám đứt là ngày so sánh.</div></div>
        <div class="card"><h3>Chi tiết theo kỳ hạn</h3>
          <table><tr><th>Kỳ hạn</th><th class=r>${d.ngay}</th><th class=r>${d.so_sanh || '–'}</th><th class=r>Thay đổi</th></tr>
          ${d.ky_han.map(k => { const a = gt[k], b = gs[k], c = (a != null && b != null) ? a - b : null;
            return `<tr><td>${k} <span class=mut style="font-size:11px">${khTen(k)}</span></td>
              <td class=r><b>${so(a, 2)}%</b></td><td class=r>${so(b, 2)}%</td>
              <td class="r ${c == null ? '' : c > 0 ? 'dn' : c < 0 ? 'up' : ''}">${dbp(c)}</td></tr>`; }).join('')}</table>
          <div class="wa">Thay đổi tính bằng điểm cơ bản. Lợi suất tăng là giá trái phiếu giảm nên để màu đỏ.</div></div>
      </div>
      <div class="grid"><div class="card"><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <h3 style="margin:0">Diễn biến theo thời gian</h3>
          <span style="display:flex;gap:4px;flex-wrap:wrap">${[['1M', '1 tháng'], ['3M', '3 tháng'], ['6M', '6 tháng'], ['1Y', '1 năm']].map(([k, t]) => `<button class="pill ${k === tpkhung ? 'on' : ''}" data-tprange="${k}" style="padding:3px 9px;font-size:12px">${t}</button>`).join('')}</span>
          <span style="margin-left:auto;display:flex;gap:4px;flex-wrap:wrap">${['1Y', '2Y', '5Y', '10Y', '15Y', '30Y'].map(k => `<button class="pill ${khLS.includes(k) ? 'on' : ''}" data-tpk="${k}" style="padding:3px 9px;font-size:12px">${k}</button>`).join('')}</span></div>
        ${veLichSuTP(locKhungTP(ls, tpkhung))}
        <div class="wa">Đường đứt là lợi suất trái phiếu chính phủ Mỹ kỳ hạn 10 năm (FRED – DGS10) để so chênh lệch.</div></div></div>
      <div class="grid"><div class="card"><h3>Kết quả đấu thầu gần đây</h3>
        ${dt_.length ? (() => {
          const grp = {}, order = [];
          dt_.forEach(x => { if (!grp[x.ngay]) { grp[x.ngay] = []; order.push(x.ngay); } grp[x.ngay].push(x); });
          const S = (arr, k) => arr.reduce((a, x) => a + (x[k] || 0), 0);
          const rowHtml = x => `<tr><td>${x.ngay}</td><td><b>${x.ky_han}</b></td><td class=r>${so(x.goi_thau, 0)}</td><td class=r>${so(x.dang_ky, 0)}</td><td class=r>${so(x.trung_thau, 0)}</td><td class=r>${(x.dang_ky && x.goi_thau) ? so(x.dang_ky / x.goi_thau, 2) + ' lần' : '–'}</td><td class=r><b>${so(x.ls_trung, 2)}%</b></td><td class=r>${x.ls_tran ? so(x.ls_tran, 1) : '–'}</td></tr>`;
          const subHtml = (n, arr) => `<tr style="background:var(--grid);font-weight:600"><td colspan=2>Σ ${n}</td><td class=r>${so(S(arr, 'goi_thau'), 0)}</td><td class=r>${so(S(arr, 'dang_ky'), 0)}</td><td class=r>${so(S(arr, 'trung_thau'), 0)}</td><td class=r>–</td><td class=r>–</td><td class=r>${so(S(arr, 'ls_tran'), 1)}</td></tr>`;
          const body = order.map(n => grp[n].map(rowHtml).join('') + subHtml(n, grp[n])).join('');
          return `<div style="font-size:13px;margin:4px 0 8px">YTD <b>${order.length}</b> phiên · gọi thầu <b>${so(S(dt_, 'goi_thau'), 0)}</b> · trúng thầu <b>${so(S(dt_, 'trung_thau'), 0)}</b> · số tiền trúng <b>${so(S(dt_, 'ls_tran'), 0)}</b> tỷ</div>
          <div style="max-height:440px;overflow:auto"><table><tr><th>Ngày</th><th>Kỳ hạn</th><th class=r>Gọi thầu</th><th class=r>Đăng ký</th><th class=r>Trúng thầu</th><th class=r>Tỷ lệ ĐK</th><th class=r>LS trúng</th><th class=r>Số tiền trúng</th></tr>${body}</table></div>
          <div class="wa">Đơn vị tỷ đồng. Mỗi phiên có dòng Σ tổng phiên; dòng trên cùng là tổng YTD. "Số tiền trúng thầu" gồm phần giá trên/dưới mệnh giá.</div>`;
        })() : '<div class="soon">Chưa nạp file kết quả đấu thầu</div>'}</div></div>`;
    gan();
    const g1 = $('#tpng'), g2 = $('#tpss');
    if (g1) g1.onchange = e => { ngay = e.target.value; nho('tp_ngay', ngay); nap(); };
    if (g2) g2.onchange = e => { ss = e.target.value; nap(); };
    H.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => { loai = b.dataset.tpl; nho('tp_loai', loai); nap(); });
    H.querySelectorAll('[data-tpk]').forEach(b => b.onclick = () => { const k = b.dataset.tpk;
      khLS = khLS.includes(k) ? khLS.filter(x => x !== k) : [...khLS, k];
      if (!khLS.length) khLS = [k]; nho('tp_khls', khLS.join(',')); nap(); });
    H.querySelectorAll('[data-tprange]').forEach(b => b.onclick = () => { tpkhung = b.dataset.tprange; nho('tp_khung', tpkhung); nap(); });
    H.querySelectorAll('svg[data-tip]').forEach(ganTooltipSVG);
  };
  function gan() {
    const n = $('#tpnap'); if (n) n.onclick = async () => {
      n.disabled = true; n.textContent = 'Đang nạp…';
      const r = await api('/api/tp_vn/nap_hnx', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({loai})});
      if (!r.ok) { toast('Lỗi: ' + r.loi); n.disabled = false; n.textContent = 'Nạp file HNX'; return; }
      const t = r.kq.reduce((s2, x) => s2 + x.duong_cong, 0), u = r.kq.reduce((s2, x) => s2 + x.dau_thau, 0);
      toast(r.kq.length ? `Đã nạp ${t} điểm đường cong, ${u} dòng đấu thầu` : `Chưa có file nào trong ${r.thu_muc}`);
      nap();
    };
    const t2 = $('#tptay'); if (t2) t2.onclick = () => formTay();
  }
  function formTay() {
    const F = $('#tpform');
    if (F.dataset.mo === '1') { F.innerHTML = ''; F.dataset.mo = '0'; return; }
    F.dataset.mo = '1';
    F.innerHTML = `<div class="grid"><div class="card"><h3>Nhập tay đường cong</h3>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px">
        <span class=mut style="font-size:12px">Ngày</span><input class="pill" id="tfng" value="${new Date().toISOString().slice(0, 10)}" style="width:140px">
        <span class=mut style="font-size:12px">Dán nhanh:</span>
        <input class="pill" id="tfdan" placeholder="2.31 2.55 2.78 … (theo thứ tự kỳ hạn)" style="flex:1;min-width:220px"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:6px">
        ${KH_TP.map(k => `<label style="font-size:12px;color:var(--mu)">${k}<input class="pill" data-tf="${k}" style="width:100%;margin-top:2px" placeholder="%"></label>`).join('')}</div>
      <div style="display:flex;gap:6px;margin-top:10px"><button class="pill on" id="tflu">Lưu đường cong</button><button class="pill" id="tfhuy">Đóng</button></div>
      <div class="wa">Chỉ cần điền những kỳ hạn anh có, bỏ trống phần còn lại cũng được.</div></div></div>`;
    $('#tfdan').oninput = e => { const v = e.target.value.trim().split(/[\s,;]+/).filter(Boolean);
      F.querySelectorAll('[data-tf]').forEach((inp, i) => { if (v[i]) inp.value = v[i]; }); };
    $('#tfhuy').onclick = () => { F.innerHTML = ''; F.dataset.mo = '0'; };
    $('#tflu').onclick = async () => {
      const gt = {}; F.querySelectorAll('[data-tf]').forEach(inp => { if (inp.value.trim()) gt[inp.dataset.tf] = inp.value.trim().replace(',', '.'); });
      if (!Object.keys(gt).length) return toast('Chưa nhập kỳ hạn nào');
      const r = await api('/api/tp_vn', {method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ngay: $('#tfng').value, loai, gia_tri: gt})});
      if (!r.ok) return toast(r.loi);
      toast(`Đã lưu ${r.so_ky_han} kỳ hạn cho ngày ${r.ngay}`);
      ngay = r.ngay; nho('tp_ngay', ngay); F.innerHTML = ''; F.dataset.mo = '0'; nap();
    };
  }
  nap();
}

function ganTooltipSVG(sv) {
  let m; try { m = JSON.parse(sv.dataset.tip); } catch (e) { return; }
  if (!m || !m.X || !m.X.length) return;
  let tip = document.getElementById('svgtip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'svgtip';
    tip.style.cssText = 'position:fixed;pointer-events:none;background:rgba(24,26,32,.94);color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:5px 8px;font-size:12px;line-height:1.55;box-shadow:0 3px 12px rgba(0,0,0,.3);display:none;z-index:9999;white-space:nowrap';
    document.body.appendChild(tip); }
  const xh = sv.querySelector('.xh');
  sv.addEventListener('mousemove', ev => {
    const r = sv.getBoundingClientRect(); if (!r.width) return;
    const sx = (ev.clientX - r.left) / r.width * m.W;
    let bi = 0, bd = 1e9; m.X.forEach((x, i) => { const dd = Math.abs(x - sx); if (dd < bd) { bd = dd; bi = i; } });
    if (xh) { xh.setAttribute('x1', m.X[bi]); xh.setAttribute('x2', m.X[bi]); xh.setAttribute('opacity', '.55'); }
    tip.innerHTML = '<b>' + m.lab[bi] + '</b>' + m.cols.map(c => c.v[bi] == null ? '' : '<br><span style="color:' + c.mau + '">\u25CF</span> ' + c.ten + ': ' + (+c.v[bi]).toFixed(c.dp == null ? 2 : c.dp) + (c.suf || '')).join('');
    tip.style.display = 'block';
    let lx = ev.clientX + 14; if (lx + tip.offsetWidth > window.innerWidth) lx = ev.clientX - tip.offsetWidth - 14;
    tip.style.left = lx + 'px'; tip.style.top = (ev.clientY - 10) + 'px';
  });
  sv.addEventListener('mouseleave', () => { tip.style.display = 'none'; if (xh) xh.setAttribute('opacity', '0'); });
}
function locKhungTP(ls, khung) {
  if (!ls.ngay || ls.ngay.length < 2) return ls;
  const thang = { '1M': 1, '3M': 3, '6M': 6, '1Y': 12 }[khung] || 12;
  const cuoi = new Date(ls.ngay[ls.ngay.length - 1]);
  const moc = new Date(cuoi); moc.setMonth(moc.getMonth() - thang);
  let i0 = ls.ngay.findIndex(n => new Date(n) >= moc);
  if (i0 <= 0) return ls;
  return { ...ls, ngay: ls.ngay.slice(i0), ds: ls.ds.map(d => ({ ...d, v: d.v.slice(i0) })), my: (ls.my || []).slice(i0) };
}
function veLichSuTP(ls) {
  if (!ls.ngay || !ls.ngay.length) return '<div class="soon">Chưa đủ dữ liệu để vẽ chuỗi thời gian</div>';
  const W = 1200, H = 300, pad = {l: 56, r: 56, t: 18, b: 28};
  const tatca = [...ls.ds.flatMap(d => d.v), ...(ls.my || [])].filter(x => x != null);
  if (!tatca.length) return '<div class="soon">Chưa đủ dữ liệu</div>';
  let mx = Math.max(...tatca), mn = Math.min(...tatca); const d2 = (mx - mn) * .15 || .3; mx += d2; mn -= d2;
  const X = i => pad.l + i * (W - pad.l - pad.r) / Math.max(ls.ngay.length - 1, 1);
  const Y = v => pad.t + (mx - v) / (mx - mn) * (H - pad.t - pad.b);
  const MAU3 = ['#0040c0', '#0e8a6a', '#d6336c', '#e0962a', '#8c6bb1', '#17a2b8'];
  const luoi = [0, .25, .5, .75, 1].map(p => { const v = mn + (mx - mn) * p;
    return `<line x1="${pad.l}" y1="${Y(v)}" x2="${W - pad.r}" y2="${Y(v)}" stroke="${css('--grid')}"/><text x="${pad.l - 7}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(v, 2)}%</text>`; }).join('');
  const line = (v, mau, dash, ten) => { const pts = v.map((y, i) => y == null ? null : [X(i), Y(y)]).filter(Boolean);
    if (!pts.length) return '';
    return `<polyline fill="none" stroke="${mau}" stroke-width="2" ${dash ? 'stroke-dasharray="5 4"' : ''} points="${pts.map(p => p.join(',')).join(' ')}"/>
      <text x="${pts.at(-1)[0] + 5}" y="${pts.at(-1)[1] + 4}" font-size="11" font-weight="700" fill="${mau}">${ten}</text>`; };
  const nhan = ls.ngay.map((k, i) => (i % Math.ceil(ls.ngay.length / 9)) ? '' :
    `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="${css('--mu')}">${k.slice(5).replace('-', '/')}</text>`).join('');
  const _X = ls.ngay.map((_, i) => X(i));
  const _cols = ls.ds.map((d3, i) => ({ ten: d3.ky_han, mau: MAU3[i % MAU3.length], v: d3.v, suf: '%', dp: 2 }));
  if ((ls.my || []).some(x => x != null)) _cols.push({ ten: 'US 10Y', mau: css('--mu'), v: ls.my, suf: '%', dp: 2 });
  const _tip = JSON.stringify({ W, X: _X, lab: ls.ngay, cols: _cols }).replace(/'/g, '&#39;');
  return `<svg width="100%" viewBox="0 0 ${W} ${H}" data-tip='${_tip}'>${luoi}
    <line class="xh" x1="0" x2="0" y1="${pad.t}" y2="${H - pad.b}" stroke="${css('--mu')}" stroke-dasharray="3 3" opacity="0"/>
    ${ls.ds.map((d3, i) => line(d3.v, MAU3[i % MAU3.length], 0, d3.ky_han)).join('')}
    ${line(ls.my || [], css('--mu'), 1, 'US 10Y')}${nhan}</svg>`;
}

/* ---------- Lịch kinh tế Việt Nam ---------- */
const MAU_LICH_VN = [
  ['Chỉ số giá tiêu dùng (CPI)', 'Giá cả', 'hằng tháng', 'Tổng cục Thống kê công bố quanh ngày 29 hằng tháng'],
  ['Tăng trưởng GDP', 'Tăng trưởng', 'hằng quý', 'Công bố cuối tháng 3, 6, 9, 12'],
  ['Chỉ số sản xuất công nghiệp (IIP)', 'Tăng trưởng', 'hằng tháng', 'Cùng đợt với CPI'],
  ['Xuất nhập khẩu', 'Thương mại', 'hằng tháng', 'Tổng cục Hải quan công bố sơ bộ giữa tháng'],
  ['Vốn FDI đăng ký và giải ngân', 'Đầu tư', 'hằng tháng', 'Bộ Kế hoạch & Đầu tư'],
  ['Tăng trưởng tín dụng toàn hệ thống', 'Tiền tệ', 'hằng tháng', 'Ngân hàng Nhà nước'],
  ['Đấu thầu trái phiếu chính phủ', 'Trái phiếu', 'hằng tuần', 'HNX, thường thứ Tư'],
  ['Họp Chính phủ thường kỳ', 'Chính sách', 'hằng tháng', 'Đầu tháng']
];

async function lichVN() {
  const H = $('#lkv'); H.innerHTML = '<div class="soon">Đang tải…</div>';
  const ds = await api('/api/lich_vn');
  const hn = new Date().toISOString().slice(0, 10);
  const sapToi = ds.filter(x => x.ngay >= hn), daQua = ds.filter(x => x.ngay < hn).reverse();
  H.innerHTML = `<div class="grid c2">
      <div class="card"><div style="display:flex;align-items:center;gap:8px"><h3 style="margin:0">Sự kiện sắp tới</h3>
        <button class="pill" id="lvthem" style="margin-left:auto">+ Thêm sự kiện</button></div>
        <div id="lvform"></div>
        ${sapToi.length ? `<table style="margin-top:8px"><tr><th>Ngày</th><th>Sự kiện</th><th>Nhóm</th><th>Kỳ</th><th></th></tr>
          ${sapToi.map(x => `<tr><td>${x.ngay}</td><td><b>${x.ten}</b>${x.ghi_chu ? `<div class=mut style="font-size:11.5px;white-space:normal">${x.ghi_chu}</div>` : ''}</td>
            <td>${x.nhom || ''}</td><td class=mut>${x.ky || ''}</td>
            <td><span class="mut" data-lvx="${x.ngay}|${x.ten}" style="cursor:pointer">✕</span></td></tr>`).join('')}</table>`
          : '<div class="soon" style="padding:16px">Chưa có sự kiện nào sắp tới</div>'}</div>
      <div class="card"><h3>Lịch công bố định kỳ ở Việt Nam</h3>
        <p class="mut" style="font-size:12.5px;margin:4px 0 8px">Không có nguồn API công khai cho lịch kinh tế Việt Nam, nên mục này nhập tay. Bấm một dòng để thêm nhanh vào lịch với ngày anh chọn.</p>
        <table><tr><th>Số liệu</th><th>Nhóm</th><th>Tần suất</th><th>Nơi công bố</th></tr>
        ${MAU_LICH_VN.map(([t, n, f, g]) => `<tr class="hov" data-lvm="${t}|${n}|${f}"><td><b>${t}</b></td><td>${n}</td><td class=mut>${f}</td><td class=mut style="white-space:normal">${g}</td></tr>`).join('')}</table></div>
    </div>
    ${daQua.length ? `<div class="grid"><div class="card"><h3>Đã công bố</h3>
      <table><tr><th>Ngày</th><th>Sự kiện</th><th>Nhóm</th><th>Ghi chú</th><th></th></tr>
      ${daQua.slice(0, 40).map(x => `<tr><td>${x.ngay}</td><td>${x.ten}</td><td>${x.nhom || ''}</td><td style="white-space:normal">${x.ghi_chu || ''}</td>
        <td><span class="mut" data-lvx="${x.ngay}|${x.ten}" style="cursor:pointer">✕</span></td></tr>`).join('')}</table></div></div>` : ''}`;
  const them = async (o) => { const r = await api('/api/lich_vn', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(o)});
    if (!r.ok) return toast(r.loi || 'Không lưu được'); lichVN(); };
  H.querySelectorAll('[data-lvx]').forEach(b => b.onclick = () => { const [ngay, ten] = b.dataset.lvx.split('|');
    if (confirm(`Xóa "${ten}" ngày ${ngay}?`)) them({xoa: 1, ngay, ten}); });
  H.querySelectorAll('[data-lvm]').forEach(r => r.onclick = () => { const [ten, nhom, ky] = r.dataset.lvm.split('|');
    const ngay = prompt(`Ngày công bố "${ten}" (dd/mm/yyyy hoặc yyyy-mm-dd):`, '');
    if (ngay) them({ngay, ten, nhom, ky, ghi_chu: ''}); });
  $('#lvthem').onclick = () => {
    const F = $('#lvform');
    if (F.dataset.mo === '1') { F.innerHTML = ''; F.dataset.mo = '0'; return; }
    F.dataset.mo = '1';
    F.innerHTML = `<div style="display:grid;grid-template-columns:130px 1fr;gap:6px;margin-top:8px">
      <input class="pill" id="lvn" value="${hn}"><input class="pill" id="lvt" placeholder="Tên sự kiện">
      <input class="pill" id="lvg" placeholder="Nhóm (CPI, Tiền tệ…)"><input class="pill" id="lvc" placeholder="Ghi chú">
      </div><div style="display:flex;gap:6px;margin-top:6px"><button class="pill on" id="lvluu">Lưu</button><button class="pill" id="lvdong">Đóng</button></div>`;
    $('#lvdong').onclick = () => { F.innerHTML = ''; F.dataset.mo = '0'; };
    $('#lvluu').onclick = () => { if (!$('#lvt').value.trim()) return toast('Chưa nhập tên sự kiện');
      them({ngay: $('#lvn').value, ten: $('#lvt').value.trim(), nhom: $('#lvg').value.trim() || 'Khác', ky: '', ghi_chu: $('#lvc').value.trim()}); };
  };
}


/* ---------- Chính sách tiền tệ (M2, tín dụng, tiền gửi – NHNN) ---------- */
async function tienTeTinDung() {
  const d = await api('/api/tien_te');
  if (d.loi) {
    M.innerHTML = `<div class="card"><h3>Chính sách tiền tệ</h3>${d.loi === 'chua_co_file'
      ? `Chưa có file số liệu. Bỏ file Excel M2 (vd <b>deposit_to_send.xlsx</b>) vào thư mục <b>${d.thu_muc}</b> rồi bấm Tải lại.`
      : `<span class=dn>Lỗi đọc file: ${d.loi}</span>`}
      <div style="margin-top:10px"><button class="pill" id="ttmo">📂 Mở thư mục nạp file</button> <button class="pill" id="ttlai">⟳ Tải lại</button></div></div>`;
    $('#ttmo').onclick = () => api('/api/tien_te/mo_thu_muc', {method: 'POST'}); $('#ttlai').onclick = tienTe; return;
  }
  const K = d.kpi, ds = d.dong, tr = x => x == null ? '–' : so(x / 1e6, 2), p1 = x => x == null ? '–' : so(x * 100, 1) + '%';
  const thg = t => t ? t.slice(5) + '/' + t.slice(0, 4) : '';
  const ut = x => x && x.uoc_tinh ? ' <span class="dn" title="Số ước tính bằng công thức trong file gốc, chưa phải số NHNN công bố">ước tính</span>' : '';
  const the = (nhan, x, v, phu) => `<div class="card kpi"><div class="l">${nhan}</div><div class="v">${v}</div><div class="s">${phu || ''}<br><span class=mut>${x ? 'T' + thg(x.thang) : ''}</span>${ut(x)}</div></div>`;
  const tg = x => x ? `YTD ${pct(x.ytd == null ? null : x.ytd * 100)} · YoY ${pct(x.yoy == null ? null : x.yoy * 100)}` : '';
  const gay = ds.some(x => x.thang === '2025-10');
  M.innerHTML = `
  <div class="mut" style="margin:2px 0 10px;font-size:13px">Nguồn: <b>${d.tep}</b> (sheet ${d.sheet}, sửa lúc ${d.sua_luc}) · số liệu NHNN, đơn vị gốc tỷ đồng
    <button class="pill" id="ttmo" style="margin-left:8px">📂 Mở thư mục nạp file</button> <button class="pill" id="ttlai">⟳ Tải lại</button></div>
  <div class="grid k8">
    ${the('Tín dụng nền kinh tế (triệu tỷ)', K.tin_dung, tr(K.tin_dung?.v), tg(K.tin_dung))}
    ${the('Tổng tiền gửi (triệu tỷ)', K.tong_tg, tr(K.tong_tg?.v), tg(K.tong_tg))}
    ${the('M2 (triệu tỷ)', K.m2, tr(K.m2?.v), tg(K.m2))}
    ${the('Chênh lệch tín dụng − tiền gửi (triệu tỷ)', K.chenh, tr(K.chenh?.v))}
    ${the('LDR hệ thống (TD / TG)', K.ldr, p1(K.ldr?.v))}
    ${the('Tiền mặt / M2', K.tien_mat_pct, K.tien_mat_pct ? so(K.tien_mat_pct.v, 2) + '%' : '–')}
    ${the('Tiền gửi Chính phủ ước tính (triệu tỷ)', K.tg_cp, tr(K.tg_cp?.v))}
    ${the('Tiền gửi CP / Tổng tiền gửi', K.cp_tg, p1(K.cp_tg?.v))}
  </div>
  <div class="mut" style="font-size:12px;margin:6px 0 10px">
    ${ds.some(x => x.uoc_tinh) ? `<span class=dn>●</span> Tháng ${ds.filter(x => x.uoc_tinh).map(x => thg(x.thang)).join(', ')}: tín dụng và tiền gửi là số <b>ước tính</b> bằng công thức trong file, chưa phải số NHNN công bố. ` : ''}
    ${gay ? '<span class=dn>●</span> Số liệu gãy từ 10/2025 (M2 giảm ~1,25 triệu tỷ, tiền gửi TCKT chuyển sang tiết kiệm; 11/2025 GTCG giảm ~1 triệu tỷ) – nhiều khả năng NHNN đổi cách phân loại, so sánh M2 và cơ cấu tiền gửi trước/sau mốc này cần thận trọng. ' : ''}
    LDR ở đây = tín dụng nền kinh tế / tổng tiền gửi (TCKT + dân cư), là tỷ lệ toàn hệ thống.</div>
  <div class="grid c2">
    <div class="card"><h3>Tăng trưởng so cùng kỳ (%) <span style="font-weight:400;font-size:13px"><span style="color:${css('--ac')}">━ Tín dụng</span> · <span style="color:#d6336c">━ Tiền gửi</span> · <span style="color:#e0962a">━ M2</span></span></h3><div id="tt1" style="height:290px"></div></div>
    <div class="card"><h3>Tăng trưởng từ đầu năm (%) <span style="font-weight:400;font-size:13px"><span style="color:${css('--ac')}">━ Tín dụng</span> · <span style="color:#d6336c">━ Tiền gửi</span> · <span style="color:#e0962a">━ M2</span></span></h3><div id="tt2" style="height:290px"></div></div>
    <div class="card"><h3>Chênh lệch tín dụng − tiền gửi <span style="font-weight:400;font-size:13px"><span class=mut>▮ nghìn tỷ (trục phải)</span> · <span style="color:${css('--ac')}">━ LDR % (trục trái)</span></span></h3><div id="tt3" style="height:290px"></div></div>
    <div class="card"><h3>Cơ cấu M2 (nghìn tỷ) <span style="font-weight:400;font-size:13px"><span style="color:${css('--ac')}">━ TG tiết kiệm</span> · <span style="color:#d6336c">━ TG TCKT</span> · <span style="color:#e0962a">━ Tiền mặt</span> · <span style="color:#8c6bb1">━ GTCG</span></span></h3><div id="tt4" style="height:290px"></div></div>
    <div class="card"><h3>Tiền gửi Chính phủ ước tính <span style="font-weight:400;font-size:13px"><span class=mut>▮ nghìn tỷ (trục phải)</span> · <span style="color:#d6336c">━ % tổng tiền gửi (trục trái)</span></span></h3><div id="tt5" style="height:290px"></div></div>
    <div class="card"><h3>Tăng trưởng cả năm (tháng 12 so với tháng 12 năm trước)</h3><table><tr><th>Năm</th><th class=r>Tín dụng</th><th class=r>Tiền gửi</th><th class=r>M2</th><th class=r>TD − TG (nghìn tỷ)</th><th class=r>LDR</th></tr>
      ${d.nam.slice().reverse().map(n => `<tr><td>${n.nam}</td><td class=r>${p1(n.td)}</td><td class=r>${p1(n.tg)}</td><td class=r>${p1(n.m2)}${n.nam === 2025 && gay ? ' <span class=dn title="Số liệu gãy 10/2025">*</span>' : ''}</td><td class=r>${so(n.chenh / 1e3, 0)}</td><td class=r>${p1(n.ldr)}</td></tr>`).join('')}</table></div>
  </div>
  <div class="card"><h3>Số liệu 24 tháng gần nhất <span class=mut style="font-weight:400;font-size:13px">nghìn tỷ đồng</span></h3><div style="overflow:auto"><table>
    <tr><th>Tháng</th><th class=r>M2</th><th class=r>TG TCKT</th><th class=r>TG tiết kiệm</th><th class=r>Tiền mặt</th><th class=r>GTCG</th><th class=r>Tín dụng</th><th class=r>Tổng TG</th><th class=r>TD − TG</th><th class=r>LDR</th><th class=r>TD YTD</th><th class=r>TG YTD</th><th class=r>TD YoY</th><th class=r>TG YoY</th><th class=r>M2 YoY</th><th class=r>TG CP ước tính</th></tr>
    ${ds.slice(-24).reverse().map(x => { const n = v => v == null ? '<span class=mut>–</span>' : so(v / 1e3, 0), pp = v => v == null ? '<span class=mut>–</span>' : pct(v * 100);
      return `<tr${x.uoc_tinh ? ' title="Tín dụng / tiền gửi là số ước tính"' : ''}><td>${thg(x.thang)}${x.uoc_tinh ? ' <span class=dn>ƯT</span>' : ''}</td><td class=r>${n(x.m2)}</td><td class=r>${n(x.tg_tckt)}</td><td class=r>${n(x.tg_tk)}</td><td class=r>${n(x.tien_mat)}</td><td class=r>${n(x.gtcg)}</td><td class=r>${n(x.tin_dung)}</td><td class=r>${n(x.tong_tg)}</td><td class=r>${n(x.chenh)}</td><td class=r>${x.ldr == null ? '–' : p1(x.ldr)}</td><td class=r>${pp(x.td_ytd)}</td><td class=r>${pp(x.tg_ytd)}</td><td class=r>${pp(x.td_yoy)}</td><td class=r>${pp(x.tg_yoy)}</td><td class=r>${pp(x.m2_yoy)}</td><td class=r>${n(x.tg_cp)}</td></tr>`; }).join('')}
  </table></div></div>`;
  $('#ttmo').onclick = () => api('/api/tien_te/mo_thu_muc', {method: 'POST'}); $('#ttlai').onclick = () => { xoaCharts(); tienTe(); };
  const t = x => x.thang + '-01', chuoi = (k, nhan = 1) => ds.filter(x => x[k] != null).map(x => ({time: t(x), value: x[k] * nhan}));
  const L = (c, color, data, o = {}) => { const s = c.addLineSeries({color, lineWidth: 2, priceLineVisible: false, lastValueVisible: true, ...o}); s.setData(data); return s; };
  const opt = {timeScale: {timeVisible: false}};
  const c1 = moChart($('#tt1'), opt); L(c1, css('--ac'), chuoi('td_yoy', 100)); L(c1, '#d6336c', chuoi('tg_yoy', 100)); L(c1, '#e0962a', chuoi('m2_yoy', 100), {lineWidth: 1.5}); c1.timeScale().fitContent();
  const c2 = moChart($('#tt2'), opt); L(c2, css('--ac'), chuoi('td_ytd', 100)); L(c2, '#d6336c', chuoi('tg_ytd', 100)); L(c2, '#e0962a', chuoi('m2_ytd', 100), {lineWidth: 1.5}); c2.timeScale().fitContent();
  const c3 = moChart($('#tt3'), {...opt, leftPriceScale: {visible: true, borderColor: css('--bd')}});
  c3.addHistogramSeries({priceLineVisible: false}).setData(ds.filter(x => x.chenh != null).map(x => ({time: t(x), value: x.chenh / 1e3, color: (x.chenh >= 0 ? css('--dn') : css('--up')) + (x.uoc_tinh ? '55' : '99')})));
  L(c3, css('--ac'), chuoi('ldr', 100), {priceScaleId: 'left'}); c3.timeScale().fitContent();
  const c4 = moChart($('#tt4'), opt); L(c4, css('--ac'), chuoi('tg_tk', 1e-3)); L(c4, '#d6336c', chuoi('tg_tckt', 1e-3)); L(c4, '#e0962a', chuoi('tien_mat', 1e-3)); L(c4, '#8c6bb1', chuoi('gtcg', 1e-3), {lineWidth: 1.5}); c4.timeScale().fitContent();
  const c5 = moChart($('#tt5'), {...opt, leftPriceScale: {visible: true, borderColor: css('--bd')}});
  c5.addHistogramSeries({priceLineVisible: false, color: css('--ac') + '88'}).setData(chuoi('tg_cp', 1e-3));
  L(c5, '#d6336c', chuoi('cp_tg', 100), {priceScaleId: 'left'}); c5.timeScale().fitContent();
}
/* Tiền tệ gồm 2 mục: Lãi suất LNH & OMO · Tăng trưởng tín dụng (M2, tiền gửi) */
async function tienTe() {
  const TT_TAB = [['lnh', 'Lãi suất LNH & OMO'], ['td', 'Tăng trưởng tín dụng'], ['my', 'Lãi suất Mỹ']];
  const tab = ['td', 'my'].includes(nho('tt_tab')) ? nho('tt_tab') : 'lnh';
  api('/api/tien_te/phien_ban').then(r => { _ttPB = r.v; }).catch(() => {});
  const thanh = `<div class="tabs tt-tabs">${TT_TAB.map(([k, t]) => `<button class="pill ${k === tab ? 'on' : ''}" data-tt="${k}">${t}</button>`).join('')}</div>`;
  if (tab === 'lnh') { M.innerHTML = thanh + '<div id="lnhKhoi"></div>'; await veLnh($('#lnhKhoi')); }
  else if (tab === 'my') { M.innerHTML = thanh + '<div id="lsmKhoi"></div>'; await veLaiSuatMy($('#lsmKhoi')); }
  else { await tienTeTinDung(); M.insertAdjacentHTML('afterbegin', thanh); }
  M.querySelectorAll('[data-tt]').forEach(b => b.onclick = () => { if (b.dataset.tt === tab) return; nho('tt_tab', b.dataset.tt); xoaCharts(); tienTe(); });
}
/* Tự tải lại trang Tiền tệ khi file trong nhap_tien_te (Excel M2, CSV OMO) hoặc số NHNN đổi */
var _ttPB = null;   // var: tránh lỗi khởi tạo khi route() chạy trước dòng này
setInterval(async () => {
  if (!location.hash.startsWith('#tien-te') || document.hidden) { _ttPB = null; return; }
  try {
    const v = (await api('/api/tien_te/phien_ban')).v;
    if (_ttPB && v !== _ttPB && !document.activeElement?.matches('textarea,input')) { toast('Có số liệu tiền tệ mới – đã cập nhật'); xoaCharts(); await tienTe(); }
    _ttPB = v;
  } catch (e) {}
}, 60000);


/* ---------- Thống kê → Chứng quyền: phân tích BSM / IV / Greeks + nhận định ---------- */
const CW_CT = [
  ['ma', 'Mã CW', 'Mã chứng quyền', 't'], ['tcph', 'TCPH', 'Tổ chức phát hành', 't'],
  ['S', 'Giá CS', 'Giá cổ phiếu cơ sở (đồng)', 0], ['K', 'Giá TH', 'Giá thực hiện đã điều chỉnh (đồng)', 0], ['n', 'n', 'Tỷ lệ chuyển đổi đã điều chỉnh: số CW đổi 1 cổ phiếu', 4],
  ['C', 'Giá CW', 'Giá đóng cửa CW gần nhất (đồng)', 0], ['ngay_con_lai', 'Còn (ngày)', 'Số ngày lịch còn lại đến đáo hạn', 0],
  ['hoa_von', 'Hòa vốn', 'Giá cổ phiếu cần đạt lúc đáo hạn để hòa vốn = K + C × n', 0], ['can_tang', 'Cần tăng', 'Cổ phiếu cần tăng thêm bao nhiêu % để hòa vốn', 'p'],
  ['s_k', 'S/K', 'Mức độ trong/ngoài tiền (moneyness): >1 là có lãi nội tại', 2], ['trang_thai', 'Trạng thái', 'ITM: có lãi nội tại · ATM: ngang giá · OTM: chưa có lãi nội tại', 't'],
  ['hv20', 'HV20', 'Biến động lịch sử 20 phiên của cổ phiếu (%/năm)', 1], ['hv60', 'HV60', 'Biến động lịch sử 60 phiên của cổ phiếu (%/năm)', 1],
  ['iv', 'IV', 'Biến động hàm ý (implied volatility) trong giá CW (%/năm)', 1], ['iv_hv', 'IV−HV60', 'Chênh IV so với HV60 (điểm %): dương lớn = CW đắt', 1],
  ['bsm', 'Giá BSM', 'Giá lý thuyết Black-Scholes theo HV60, đã chia n (đồng)', 0], ['c_bsm', 'C/BSM', 'Giá CW ÷ giá lý thuyết: <1 rẻ, >1 đắt so với biến động thực tế', 2],
  ['delta', 'Delta', 'CW thay đổi bao nhiêu đồng khi cổ phiếu tăng 1 đồng', 3], ['gamma1k', 'Gamma', 'Delta tăng thêm bao nhiêu khi cổ phiếu tăng 1.000 đồng', 3],
  ['theta', 'Theta', 'Giá CW mất bao nhiêu đồng mỗi ngày do thời gian trôi', 1], ['theta_pct', 'Theta %', 'Theta tính theo % giá CW mỗi ngày', 2],
  ['vega', 'Vega', 'Đồng/CW khi biến động tăng 1 điểm %', 1], ['rho', 'Rho', 'Đồng/CW khi lãi suất tăng 1 điểm %', 1],
  ['gearing', 'Gearing', 'Effective gearing = Delta × S / C: cổ phiếu +1% thì CW ≈ +x% (ước tính, không đảm bảo)', 1],
  ['kl20', 'KL 20p', 'Khối lượng CW bình quân 20 phiên', 0], ['gt20_trieu', 'GT 20p (tr)', 'Giá trị giao dịch bình quân 20 phiên (triệu đồng)', 0], ['phien_khop', 'Phiên khớp', 'Số phiên có khớp lệnh trong 20 phiên', 0]];
function cwO(x, k, d) { const v = x[k]; if (d === 't') return v ?? '–'; if (d === 'p') return pct(v); return v == null ? '<span class=mut>–</span>' : so(v, d); }
async function tkCwPhanTich() {
  const box = $('#cwpt'); if (!box) return;
  box.innerHTML = '<div class="soon">Đang tính BSM / IV / Greeks…</div>';
  const [d, nd] = await Promise.all([api('/api/cw_phan_tich'), api('/api/cw_nhan_dinh')]);
  const ds = d.ds || [], cs = [...new Set(ds.map(x => x.ma_co_so))].sort();
  let loc = nho('cwpt_cs') || 'all', dai = (nho('cwpt_dai') ?? '1') === '1', sx = nho('cwpt_sx') || 'can_tang', tang = (nho('cwpt_tang') ?? '1') === '1', chon = nho('cwpt_ma') || '';
  const ndHtml = nd && nd.nhom ? `<div class="card"><h3>Nhận định & top CW (dữ liệu ${nd.ngay})</h3><div class=mut style="font-size:12px;margin-bottom:6px">${nd.pham_vi}. ${nd.nguon}</div>
    <div class="grid c2" style="padding:0">${nd.nhom.map(g => `<div><b>${g.ten}</b><table><tr><th>#</th><th>Mã</th><th>Lý do</th></tr>${g.top.map((t, i) => `<tr><td>${i + 1}</td><td><b class="cwlink" data-cw="${t.ma}" style="cursor:pointer;color:var(--ac)">${t.ma}</b></td><td style="white-space:normal">${t.ly_do}</td></tr>`).join('')}</table>${g.ghi_chu ? `<div class=mut style="font-size:12px;margin-top:4px">${g.ghi_chu}</div>` : ''}</div>`).join('')}</div>
    <div class=mut style="font-size:12px;margin-top:8px">⚠ ${nd.canh_bao}</div></div>` : '';
  const ve = () => {
    let r = ds.filter(x => (loc === 'all' || x.ma_co_so === loc) && (!dai || (x.ngay_con_lai ?? 0) > 91));
    r.sort((a, b) => { const A = a[sx], B = b[sx]; if (A == null) return 1; if (B == null) return -1; return (A < B ? -1 : A > B ? 1 : 0) * (tang ? 1 : -1); });
    const ct = ds.find(x => x.ma === chon);
    box.innerHTML = ndHtml + `<div class="card"><h3>Phân tích định giá CW – BSM / IV / Greeks</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px">
        <select class="pill" id="cwcs"><option value="all">Tất cả mã cơ sở (${ds.length})</option>${cs.map(m => `<option value="${m}" ${m === loc ? 'selected' : ''}>${m} (${ds.filter(x => x.ma_co_so === m).length})</option>`).join('')}</select>
        <label style="font-size:13px"><input type="checkbox" id="cwdai" ${dai ? 'checked' : ''}> Chỉ CW còn > 3 tháng</label>
        <span class=mut style="font-size:12px">${r.length} mã · r = ${so(d.r * 100, 1)}% (giả định) · q = ${so(d.q * 100, 1)}% · ngày ${d.ngay} · bấm tiêu đề để sắp xếp, bấm mã để xem chi tiết</span></div>
      ${ds.length && ds.every(x => x.C == null) ? '<div class="soon">Chưa có giá CW trong dữ liệu – chạy tai_chung_quyen.bat để tải nến ngày cho CW.</div>' : ''}
      <div style="overflow:auto;max-height:620px"><table class="ovt"><tr>${CW_CT.map(([k, t, y]) => `<th class="${k === 'ma' || k === 'tcph' || k === 'trang_thai' ? '' : 'r'}" title="${y}" data-sx="${k}" style="cursor:pointer">${t}${k === sx ? (tang ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr>
      ${r.map(x => `<tr data-cw="${x.ma}" style="cursor:pointer${x.ma === chon ? ';background:var(--acbg)' : ''}">${CW_CT.map(([k, , , dd]) => `<td class="${dd === 't' ? '' : 'r'}">${k === 'ma' ? `<b>${x.ma}</b>` : cwO(x, k, dd)}</td>`).join('')}</tr>`).join('')}</table></div></div>
      ${ct ? `<div class="card"><h3>Chi tiết ${ct.ma} · ${ct.ma_co_so} · ${ct.tcph || ''} · đáo hạn ${ct.dao_han}</h3><table><tr><th>Chỉ tiêu</th><th class=r>Giá trị</th><th>Ý nghĩa chỉ số</th></tr>
        ${CW_CT.slice(2).map(([k, t, y, dd]) => `<tr><td>${t}</td><td class=r>${cwO(ct, k, dd)}</td><td class=mut style="white-space:normal">${y}</td></tr>`).join('')}
        <tr><td>σ dùng cho Greeks</td><td class=r>${ct.sigma_greeks || '–'}</td><td class=mut>Greeks tính theo IV nếu giải được, nếu không theo HV60</td></tr></table>
        <div class=mut style="font-size:12px;margin-top:6px">Số liệu nguồn: S, K, n, giá CW, khối lượng. Số tính toán: hòa vốn, HV, thanh khoản. Ước tính mô hình: IV, giá BSM, Greeks, gearing (giả định BSM, CW châu Âu, r & q cố định). Không coi giá lý thuyết là giá chắc chắn giao dịch được.</div></div>` : ''}`;
    $('#cwcs').onchange = e => { loc = e.target.value; nho('cwpt_cs', loc); ve(); };
    $('#cwdai').onchange = e => { dai = e.target.checked; nho('cwpt_dai', dai ? '1' : '0'); ve(); };
    box.querySelectorAll('[data-sx]').forEach(h => h.onclick = () => { const k = h.dataset.sx; if (k === sx) tang = !tang; else { sx = k; tang = true; } nho('cwpt_sx', sx); nho('cwpt_tang', tang ? '1' : '0'); ve(); });
    box.querySelectorAll('[data-cw]').forEach(el => el.onclick = () => { chon = el.dataset.cw; nho('cwpt_ma', chon); const t = ds.find(x => x.ma === chon); if (t && loc !== 'all' && t.ma_co_so !== loc) { loc = 'all'; nho('cwpt_cs', loc); } ve(); });
  };
  ve();
}
