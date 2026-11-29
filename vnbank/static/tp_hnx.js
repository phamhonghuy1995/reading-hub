/* ---------- Trái phiếu → Bond yield & FX swap (file trong nhap_hnx) ---------- */
async function bondSwap(el) {
  el.innerHTML = '<div id="bsBond"></div><div id="bsSwap" style="margin-top:12px"></div>';
  const [b, s] = await Promise.all([api('/api/duong_cong_hnx?loai=bond'), api('/api/duong_cong_hnx?loai=swap')]);
  veDuongCongHnx($('#bsBond'), b, 'bond', ['3M', '1Y', '2Y', '3Y']);
  veFxSwap($('#bsSwap'), s, ['ON', '1M', '3M', '1Y']);
}

function veDuongCongHnx(el, d, id, macDinh) {
  if (d.loi) { el.innerHTML = `<div class="card"><h3>${id === 'bond' ? 'Đường cong lợi suất trái phiếu' : 'Đường cong FX swap'}</h3><span class=dn>Lỗi đọc file: ${d.loi}</span></div>`; return; }
  if (d.chua_co) { el.innerHTML = `<div class="card"><h3>${d.ten}</h3><span class=mut>Chưa có file trong thư mục <b>nhap_hnx</b> (tên file chứa “${id === 'bond' ? 'bond_yield' : 'swap'}”).</span></div>`; return; }
  const MAU = ['#0040c0', '#d6336c', '#e0962a', '#2e8b57', '#8c6bb1', '#17a2b8', '#b5651d', '#7a8794', '#c0392b', '#2c3e50', '#1abc9c', '#9b59b6'];
  const mau = Object.fromEntries(d.ky_han.map((k, i) => [k, MAU[i % MAU.length]]));
  const ngVN = s => s ? s.split('-').reverse().join('/') : '–';
  const N = d.ngay.length, cuoi = N - 1;
  const gt = (k, i) => i >= 0 && i < N ? d.gia_tri[k][i] : null;
  const viTri = soNgay => { const m = new Date(new Date(d.ngay[cuoi]) - soNgay * 864e5).toISOString().slice(0, 10); let i = d.ngay.findIndex(x => x >= m); return i < 0 ? 0 : i; };
  const i1t = viTri(30), i1n = viTri(365), i1w = Math.max(0, cuoi - 5);
  const cu = Math.round((Date.now() - new Date(d.ngay[cuoi])) / 864e5);
  const bp = (a, b) => a == null || b == null ? '' : (() => { const x = Math.round((a - b) * 100); return `<span class="${x > 0 ? 'dn' : x < 0 ? 'up' : 'mut'}">${x > 0 ? '+' : ''}${x} bp</span>`; })();
  const kpi = macDinh.filter(k => d.ky_han.includes(k)).map(k => `<div class="card kpi"><div class="l">${d.nhan[k]}</div><div class="v">${so(gt(k, cuoi), 3)}%</div>
    <div class="s">1 tuần ${bp(gt(k, cuoi), gt(k, i1w))} · 1 tháng ${bp(gt(k, cuoi), gt(k, i1t))}</div></div>`).join('');
  const k1 = d.ky_han[0], kn = d.ky_han.at(-1);
  const doc = gt(kn, cuoi) != null && gt(k1, cuoi) != null ? gt(kn, cuoi) - gt(k1, cuoi) : null;
  el.innerHTML = `<div class="card"><div class="lnh-cc"><h3 style="margin:0">${d.ten}</h3>
      <span class=mut style="font-size:13px">${d.tep.join(', ')} · ${N} phiên ${ngVN(d.ngay[0])} → ${ngVN(d.ngay[cuoi])} · sửa ${d.sua_luc}</span>
      ${cu > 7 ? `<span class=dn style="font-size:13px">Số liệu cũ ${cu} ngày – tải file mới bỏ vào nhap_hnx</span>` : ''}</div>
    <div class="grid k8" style="padding:8px 0 0">${kpi}<div class="card kpi"><div class="l">Độ dốc ${d.nhan[kn]} − ${d.nhan[k1]}</div><div class="v">${doc == null ? '–' : (doc >= 0 ? '+' : '') + so(doc * 100, 0) + ' bp'}</div><div class="s mut">${ngVN(d.ngay[cuoi])}</div></div></div>
    <div class="grid c2" style="padding:8px 0 0">
      <div class="card"><h3>Hình dạng đường cong <span style="font-weight:400;font-size:13px"><span style="color:var(--ac)">━ ${ngVN(d.ngay[cuoi])}</span> · <span style="color:#8fb4ff">┅ ${ngVN(d.ngay[i1t])}</span> · <span class=mut>┅ ${ngVN(d.ngay[i1n])}</span></span></h3><div id="${id}Dc" style="height:280px"></div></div>
      <div class="card"><div class="lnh-cc"><h3 style="margin:0">Diễn biến theo kỳ hạn</h3><span id="${id}Ky" class="lnh-chon" style="margin-left:auto"></span></div>
        <div id="${id}Chon" class="lnh-chon" style="margin:6px 0"></div><div id="${id}Ts" style="height:240px"></div></div>
    </div>
    <details style="margin-top:8px"><summary class=mut style="cursor:pointer;font-size:13px">Bảng 20 phiên gần nhất</summary><div id="${id}Bang" style="overflow:auto"></div></details></div>`;
  // --- hình dạng đường cong (SVG, trục kỳ hạn log)
  const box = $(`#${id}Dc`), W = box.clientWidth || 600, H = 280;
  const dsCong = [[i1n, css('--mu'), '4 4'], [i1t, '#8fb4ff', '4 4'], [cuoi, css('--ac'), '']];
  const all = dsCong.flatMap(([i]) => d.ky_han.map(k => gt(k, i))).filter(v => v != null);
  const lo = Math.floor(Math.min(...all) * 4) / 4 - .25, hi = Math.ceil(Math.max(...all) * 4) / 4 + .25;
  const tmin = Math.min(...d.ky_han.map(k => d.thang[k])), tmax = Math.max(...d.ky_han.map(k => d.thang[k]));
  const px = k => 50 + (Math.log(d.thang[k] / tmin + 1) / Math.log(tmax / tmin + 1)) * (W - 70), py = y => H - 30 - (y - lo) / (hi - lo) * (H - 46);
  let g = '';
  for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4; g += `<line x1="50" x2="${W - 10}" y1="${py(v)}" y2="${py(v)}" stroke="${css('--grid')}"/><text x="44" y="${py(v) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(v, 2)}</text>`; }
  let xTruoc = -99;
  d.ky_han.forEach(k => { const x = px(k); if (x - xTruoc > 26) { g += `<text x="${x}" y="${H - 10}" text-anchor="middle" font-size="11" fill="${css('--mu')}">${k}</text>`; xTruoc = x; } });
  dsCong.forEach(([i, col, da]) => { const p = d.ky_han.filter(k => gt(k, i) != null);
    g += `<polyline points="${p.map(k => px(k) + ',' + py(gt(k, i))).join(' ')}" fill="none" stroke="${col}" stroke-width="2.2" stroke-dasharray="${da}"/>`
      + (da ? '' : p.map(k => `<circle cx="${px(k)}" cy="${py(gt(k, i))}" r="3.2" fill="${col}"><title>${d.nhan[k]}: ${so(gt(k, i), 3)}%</title></circle>`).join('')); });
  box.innerHTML = `<svg width="${W}" height="${H}">${g}</svg>`;
  // --- diễn biến: bật/tắt từng kỳ hạn, chọn khoảng thời gian, nhớ lựa chọn
  let chon; try { chon = JSON.parse(nho(`dc_${id}_chon`) || 'null'); } catch (e) {}
  if (!Array.isArray(chon) || !chon.some(k => d.ky_han.includes(k))) chon = macDinh.filter(k => d.ky_han.includes(k));
  let ky = nho(`dc_${id}_ky`) || '1Y';
  const c = moChart($(`#${id}Ts`), {timeScale: {timeVisible: false}}); let ss = [];
  const ve = () => {
    ss.forEach(x => c.removeSeries(x)); ss = [];
    const tu = ky === 'ALL' ? '' : new Date(new Date(d.ngay[cuoi]) - {'3M': 92, '6M': 183, '1Y': 366, '3Y': 1096}[ky] * 864e5).toISOString().slice(0, 10);
    for (const k of d.ky_han) {
      if (!chon.includes(k)) continue;
      const v = d.ngay.map((n, i) => ({time: n, value: d.gia_tri[k][i]})).filter(x => x.value != null && x.time >= tu);
      const s = c.addLineSeries({color: mau[k], lineWidth: 1.8, priceLineVisible: false, lastValueVisible: true}); s.setData(v); ss.push(s);
    }
    c.timeScale().fitContent();
    $(`#${id}Chon`).innerHTML = d.ky_han.map(k => `<button class="pill lnh-k ${chon.includes(k) ? 'on' : ''}" data-k="${k}"><i style="background:${mau[k]}"></i>${k}</button>`).join('')
      + `<button class="pill lnh-k" data-k="*">${chon.length >= d.ky_han.length ? 'Bỏ hết' : 'Tất cả'}</button>`;
    $(`#${id}Ky`).innerHTML = [['3M', '3T'], ['6M', '6T'], ['1Y', '1N'], ['3Y', '3N'], ['ALL', 'Tất cả']].map(([k, t]) => `<button class="pill lnh-k ${k === ky ? 'on' : ''}" data-ky="${k}">${t}</button>`).join('');
  };
  $(`#${id}Chon`).onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
    chon = k === '*' ? (chon.length >= d.ky_han.length ? [] : [...d.ky_han]) : chon.includes(k) ? chon.filter(x => x !== k) : [...chon, k];
    nho(`dc_${id}_chon`, JSON.stringify(chon)); ve(); veBang(); };
  $(`#${id}Ky`).onclick = e => { const b = e.target.closest('[data-ky]'); if (!b) return; ky = b.dataset.ky; nho(`dc_${id}_ky`, ky); ve(); };
  ve();
  // --- bảng: theo kỳ hạn đang chọn
  function veBang() {
    const kh = d.ky_han.filter(k => chon.includes(k)); const ds = kh.length ? kh : d.ky_han;
    $(`#${id}Bang`).innerHTML = `<table><tr><th>Ngày</th>${ds.map(k => `<th class=r style="color:${mau[k]}">${k}</th>`).join('')}</tr>` +
      d.ngay.map((n, i) => i).slice(-20).reverse().map(i => `<tr><td>${ngVN(d.ngay[i])}</td>${ds.map(k => { const v = gt(k, i), t = gt(k, i - 1);
        const x = v != null && t != null ? Math.round((v - t) * 100) : 0;
        return `<td class=r>${v == null ? '<span class=mut>–</span>' : so(v, 3)}${x ? ` <small class="${x > 0 ? 'dn' : 'up'}">${x > 0 ? '+' : ''}${x}</small>` : ''}</td>`; }).join('')}</tr>`).join('') + '</table>';
  }
  veBang();
}


/* ---------- FX swap: 2 đường cong Bid/Ask + 2 bảng (ngày có đủ Bid/Ask) ---------- */
function veFxSwap(el, d, macDinh) {
  if (d.loi) { el.innerHTML = `<div class="card"><h3>Đường cong FX swap</h3><span class=dn>Lỗi đọc file: ${d.loi}</span></div>`; return; }
  if (d.chua_co) { el.innerHTML = `<div class="card"><h3>${d.ten}</h3><span class=mut>Chưa có ngày nào có đủ Bid/Ask trong thư mục <b>nhap_hnx</b> (file bố cục Ngay,Phia,…).</span></div>`; return; }
  const ngVN = s => s ? s.split('-').reverse().join('/') : '–';
  const N = d.ngay.length, cuoi = N - 1;
  const gb = (k, i = cuoi) => d.bid[k] ? d.bid[k][i] : null, ga = (k, i = cuoi) => d.ask[k] ? d.ask[k][i] : null;
  const cu = Math.round((Date.now() - new Date(d.ngay[cuoi])) / 864e5);
  const C_BID = css('--ac') || '#0040c0', C_ASK = '#d6336c';
  // KPI: Bid / Ask + chênh lệch (Ask − Bid)
  const kpi = macDinh.filter(k => d.ky_han.includes(k)).map(k => {
    const b = gb(k), a = ga(k), sp = b != null && a != null ? Math.round((a - b) * 100) : null;
    return `<div class="card kpi"><div class="l">${d.nhan[k]}</div>
      <div class="v" style="font-size:16px"><span style="color:${C_BID}">${so(b, 3)}</span> / <span style="color:${C_ASK}">${so(a, 3)}</span></div>
      <div class="s">Bid / Ask · chênh <span class="${sp > 0 ? 'mut' : 'dn'}">${sp == null ? '–' : sp + ' bp'}</span></div></div>`;
  }).join('');
  el.innerHTML = `<div class="card"><div class="lnh-cc"><h3 style="margin:0">${d.ten}</h3>
      <span class=mut style="font-size:13px">${d.tep.join(', ')} · ${N} phiên ${ngVN(d.ngay[0])} → ${ngVN(d.ngay[cuoi])} · sửa ${d.sua_luc}</span>
      ${cu > 7 ? `<span class=dn style="font-size:13px">Số liệu cũ ${cu} ngày</span>` : ''}</div>
    <div class="grid k8" style="padding:8px 0 0">${kpi}</div>
    <div class="card" style="margin-top:8px"><h3 style="margin:0 0 4px">Hình dạng đường cong ${ngVN(d.ngay[cuoi])}
      <span style="font-weight:400;font-size:13px">· <span style="color:${C_BID}">━ Bid</span> · <span style="color:${C_ASK}">┅ Ask</span></span></h3>
      <div id="fxDc"></div></div>
    <div class="grid c2" style="padding:8px 0 0">
      <div class="card"><h3 style="margin:0 0 6px;color:${C_BID}">Bảng Bid</h3><div id="fxBBid" style="overflow:auto"></div></div>
      <div class="card"><h3 style="margin:0 0 6px;color:${C_ASK}">Bảng Ask</h3><div id="fxBAsk" style="overflow:auto"></div></div>
    </div></div>`;
  // --- đường cong Bid/Ask ngày mới nhất (trục kỳ hạn log)
  const box = $('#fxDc'), W = box.clientWidth || 600, H = 280;
  const vals = d.ky_han.flatMap(k => [gb(k), ga(k)]).filter(v => v != null);
  const lo = Math.floor(Math.min(...vals) * 4) / 4 - .25, hi = Math.ceil(Math.max(...vals) * 4) / 4 + .25;
  const tmin = Math.min(...d.ky_han.map(k => d.thang[k])), tmax = Math.max(...d.ky_han.map(k => d.thang[k]));
  const px = k => 50 + (Math.log(d.thang[k] / tmin + 1) / Math.log(tmax / tmin + 1)) * (W - 70), py = y => H - 30 - (y - lo) / (hi - lo) * (H - 46);
  let g = '';
  for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4; g += `<line x1="50" x2="${W - 10}" y1="${py(v)}" y2="${py(v)}" stroke="${css('--grid')}"/><text x="44" y="${py(v) + 4}" text-anchor="end" font-size="11" fill="${css('--mu')}">${so(v, 2)}</text>`; }
  let xTruoc = -99;
  d.ky_han.forEach(k => { const x = px(k); if (x - xTruoc > 26) { g += `<text x="${x}" y="${H - 10}" text-anchor="middle" font-size="11" fill="${css('--mu')}">${k}</text>`; xTruoc = x; } });
  [['bid', C_BID, '', gb], ['ask', C_ASK, '5 4', ga]].forEach(([nm, col, da, fn]) => {
    const p = d.ky_han.filter(k => fn(k) != null);
    g += `<polyline points="${p.map(k => px(k) + ',' + py(fn(k))).join(' ')}" fill="none" stroke="${col}" stroke-width="2.2" stroke-dasharray="${da}"/>`
      + p.map(k => `<circle cx="${px(k)}" cy="${py(fn(k))}" r="3.2" fill="${col}"><title>${d.nhan[k]} ${nm}: ${so(fn(k), 3)}%</title></circle>`).join('');
  });
  box.innerHTML = `<svg width="${W}" height="${H}">${g}</svg>`;
  // --- 2 bảng Bid / Ask (20 phiên gần nhất, kèm thay đổi so với phiên trước)
  const veBang = (elId, obj, col) => {
    $(elId).innerHTML = `<table><tr><th>Ngày</th>${d.ky_han.map(k => `<th class=r style="color:${col}">${k}</th>`).join('')}</tr>` +
      d.ngay.map((n, i) => i).slice(-20).reverse().map(i => `<tr><td>${ngVN(d.ngay[i])}</td>${d.ky_han.map(k => {
        const v = obj[k] ? obj[k][i] : null, t = i > 0 && obj[k] ? obj[k][i - 1] : null;
        const x = v != null && t != null ? Math.round((v - t) * 100) : 0;
        return `<td class=r>${v == null ? '<span class=mut>–</span>' : so(v, 3)}${x ? ` <small class="${x > 0 ? 'dn' : 'up'}">${x > 0 ? '+' : ''}${x}</small>` : ''}</td>`;
      }).join('')}</tr>`).join('') + '</table>';
  };
  veBang('#fxBBid', d.bid, C_BID);
  veBang('#fxBAsk', d.ask, C_ASK);
}
