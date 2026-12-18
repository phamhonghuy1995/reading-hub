/* ---------- Tiền tệ → Lãi suất Mỹ: SOFR, EFFR, IORB, biên mục tiêu Fed funds (nguồn FRED) ---------- */
const LSM_MA = [['SOFR', 'SOFR', '#d6336c'], ['EFFR', 'EFFR', '#1f77b4'], ['IORB', 'IORB', '#2b8a3e'], ['DFEDTARU', 'Trần Fed funds', '#868e96'], ['DFEDTARL', 'Sàn Fed funds', '#868e96']];
const lsmBp = v => v == null ? '–' : (v > 0 ? '+' : '') + so(v * 100, 0) + ' bp';
const lsmNg = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '–';

async function veLaiSuatMy(el) {
  const ds = await Promise.all(LSM_MA.map(([m]) => api('/api/chuoi?ma=' + m)));
  const D = {}; LSM_MA.forEach(([m], i) => D[m] = ds[i] || []);
  if (!D.SOFR.length && !D.EFFR.length && !D.IORB.length) {
    el.innerHTML = '<div class="soon">Chưa có số SOFR / EFFR / IORB. App lấy từ FRED mỗi giờ (tác vụ FX) và lúc 21h thứ 2–6 – hoặc chạy cai_dat_fred_21h.bat để lấy ngay.</div>'; return;
  }
  const theo = {}; LSM_MA.forEach(([m]) => D[m].forEach(x => (theo[x.time] = theo[x.time] || {})[m] = x.value));
  const ngay = Object.keys(theo).sort();
  // giữ giá trị gần nhất cho IORB / biên Fed (chỉ đổi khi FOMC) để tính chênh lệch theo ngày
  let g = {}; const hang = ngay.map(n => { for (const [m] of LSM_MA) if (theo[n][m] != null) g[m] = theo[n][m];
    return {ngay: n, SOFR: theo[n].SOFR, EFFR: theo[n].EFFR, IORB: g.IORB, U: g.DFEDTARU, L: g.DFEDTARL,
      s_i: theo[n].SOFR != null && g.IORB != null ? theo[n].SOFR - g.IORB : null, e_i: theo[n].EFFR != null && g.IORB != null ? theo[n].EFFR - g.IORB : null}; });
  const cuoi = m => D[m].at(-1), truoc = m => D[m].at(-2);
  const the = (m, ten) => { const c = cuoi(m), t = truoc(m);
    return `<div class="card kpi"><div class="l">${ten}</div><div class="v">${c ? so(c.value) + '%' : '–'}</div><div class="s mut">${c ? lsmNg(c.time) : ''}${c && t ? ' · ' + lsmBp(c.value - t.value) : ''}</div></div>`; };
  const hs = hang.filter(x => x.SOFR != null).at(-1) || {}, he = hang.filter(x => x.EFFR != null).at(-1) || {};
  const u = cuoi('DFEDTARU'), l = cuoi('DFEDTARL');
  let ky = nho('lsm_ky') || '6M';
  el.innerHTML = `<div class="grid k8">${the('SOFR', 'SOFR')}${the('EFFR', 'EFFR')}${the('IORB', 'IORB')}
      <div class="card kpi"><div class="l">Biên mục tiêu Fed funds</div><div class="v">${l && u ? so(l.value) + '–' + so(u.value) + '%' : '–'}</div><div class="s mut">${u ? lsmNg(u.time) : ''}</div></div>
      <div class="card kpi"><div class="l">SOFR − IORB</div><div class="v ${hs.s_i > 0 ? 'dn' : ''}">${lsmBp(hs.s_i)}</div><div class="s mut">${lsmNg(hs.ngay)} · dương = thanh khoản repo căng</div></div>
      <div class="card kpi"><div class="l">EFFR − IORB</div><div class="v">${lsmBp(he.e_i)}</div><div class="s mut">${lsmNg(he.ngay)}</div></div>
      <div class="card kpi"><div class="l">EFFR trong biên</div><div class="v">${he.EFFR != null && he.L != null ? so((he.EFFR - he.L) * 100, 0) + ' bp' : '–'}</div><div class="s mut">trên sàn biên</div></div>
      <div class="card kpi"><div class="l">Số ngày dữ liệu</div><div class="v">${D.SOFR.length}</div><div class="s mut">SOFR · nguồn FRED</div></div></div>
    <div class="grid" style="padding-top:0"><div class="card">
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><h3 style="margin:0">SOFR · EFFR · IORB và biên Fed funds</h3><span style="flex:1"></span>
        ${['1M', '3M', '6M', '1Y', 'ALL'].map(k => `<button class="pill ${k === ky ? 'on' : ''}" data-lsmky="${k}">${k === 'ALL' ? 'Tất cả' : k}</button>`).join('')}</div>
      <div id="lsmLeg" style="font-size:13px;margin:4px 0"></div><div id="lsmC1" style="height:340px"></div></div></div>
    <div class="grid c2" style="padding-top:0">
      <div class="card"><h3>Chênh lệch so với IORB (bp)</h3><div class="mut" style="font-size:12px">SOFR − IORB (cột) và EFFR − IORB (đường). SOFR vượt IORB thường báo hiệu dự trữ ngân hàng thu hẹp / repo căng.</div><div id="lsmC2" style="height:240px"></div></div>
      <div class="card"><h3>20 phiên gần nhất</h3><div style="max-height:270px;overflow:auto"><table style="font-size:13px"><tr><th>Ngày</th><th class=r>SOFR</th><th class=r>EFFR</th><th class=r>IORB</th><th class=r>Biên Fed</th><th class=r>SOFR−IORB</th><th class=r>EFFR−IORB</th></tr>
        ${hang.filter(x => x.SOFR != null || x.EFFR != null).slice(-20).reverse().map(x => `<tr><td>${lsmNg(x.ngay)}</td><td class=r>${x.SOFR == null ? '–' : so(x.SOFR)}</td><td class=r>${x.EFFR == null ? '–' : so(x.EFFR)}</td><td class=r>${x.IORB == null ? '–' : so(x.IORB)}</td>
          <td class=r>${x.L == null ? '–' : so(x.L) + '–' + so(x.U)}</td><td class="r ${x.s_i > 0 ? 'dn' : ''}">${x.s_i == null ? '–' : so(x.s_i * 100, 0)}</td><td class=r>${x.e_i == null ? '–' : so(x.e_i * 100, 0)}</td></tr>`).join('')}</table></div></div></div>
    <div class="mut" style="font-size:12px;padding:0 12px 12px">Nguồn: FRED (Fed New York công bố SOFR ~20h, EFFR ~21h giờ VN cho ngày làm việc trước; IORB do Fed ấn định, chỉ đổi sau FOMC). App kiểm tra FRED mỗi giờ và lúc 21h thứ 2–6.</div>`;
  const c1 = moChart($('#lsmC1'), {timeScale: {timeVisible: false}}); let ss = [];
  const ve = () => {
    ss.forEach(s => c1.removeSeries(s)); ss = [];
    const tu = ky === 'ALL' ? '' : new Date(Date.now() - {'1M': 31, '3M': 92, '6M': 183, '1Y': 366}[ky] * 864e5).toISOString().slice(0, 10);
    const leg = [];
    for (const [m, ten, mau] of LSM_MA) {
      const v = D[m].filter(x => x.time >= tu); if (!v.length) continue;
      const bien = m.startsWith('DFEDTAR');
      const s = c1.addLineSeries({color: mau, lineWidth: bien ? 1 : (m === 'SOFR' ? 2 : 1.5), lineStyle: bien ? 2 : 0, lineType: m === 'SOFR' || m === 'EFFR' ? 0 : 1,
        priceLineVisible: false, lastValueVisible: !bien});
      s.setData(v); ss.push(s);
      if (m !== 'DFEDTARL') leg.push(`<span style="color:${mau}">${bien ? '┅ Biên Fed funds' : '━ ' + ten + ' ' + so(v.at(-1).value) + '%'}</span>`);
    }
    c1.timeScale().fitContent(); $('#lsmLeg').innerHTML = leg.join(' · ');
  };
  ve();
  el.querySelectorAll('[data-lsmky]').forEach(b => b.onclick = () => { ky = b.dataset.lsmky; nho('lsm_ky', ky); el.querySelectorAll('[data-lsmky]').forEach(x => x.classList.toggle('on', x === b)); ve(); });
  const c2 = moChart($('#lsmC2'), {timeScale: {timeVisible: false}});
  const h2 = hang.filter(x => x.ngay >= new Date(Date.now() - 366 * 864e5).toISOString().slice(0, 10));
  c2.addHistogramSeries({priceLineVisible: false}).setData(h2.filter(x => x.s_i != null).map(x => ({time: x.ngay, value: +(x.s_i * 100).toFixed(1), color: x.s_i > 0 ? css('--dn') + 'aa' : '#d6336c66'})));
  c2.addLineSeries({color: '#1f77b4', lineWidth: 1.5, priceLineVisible: false}).setData(h2.filter(x => x.e_i != null).map(x => ({time: x.ngay, value: +(x.e_i * 100).toFixed(1)})));
  c2.timeScale().fitContent();
}
