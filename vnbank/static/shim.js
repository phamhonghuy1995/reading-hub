/* Bản web tĩnh của VNBank: thay máy chủ Python bằng dữ liệu chụp sẵn (data/*.gz). */
(() => {
  const MSG = 'Bản web chỉ để xem – thao tác này chỉ chạy trên app PC';
  const realFetch = window.fetch.bind(window);
  const gunzip = async buf => {
    const ds = new DecompressionStream('gzip');
    const txt = await new Response(new Blob([buf]).stream().pipeThrough(ds)).text();
    return JSON.parse(txt);
  };
  const loadGz = async p => { const t = (await (await realFetch(p, {cache: 'no-cache'})).text()).trim(); const b = Uint8Array.from(atob(t), c => c.charCodeAt(0)); return gunzip(b); };
  const MAN = loadGz('data/manifest.txt');           // {k: {key: shard}, t: {path: 'a'|'o'}, at: '...'}
  const shards = {};
  const shard = id => shards[id] || (shards[id] = loadGz('data/' + id + '.txt'));
  const keyOf = (path, sp) => {
    const ps = [...sp.entries()].sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
    return path + (ps.length ? '?' + ps.map(([k, v]) => k + '=' + v).join('&') : '');
  };
  // Chuỗi nến/chỉ báo được nén dạng cột {_p:1, dt:[Δtime], cột:[…] | {k: hằng}} → mảng {time, …}
  const unpS = o => { if (!o || o._p !== 1) return o; const n = o.dt.length, out = new Array(n); let t = 0;
    const cols = Object.keys(o).filter(k => k !== '_p' && k !== 'dt');
    for (let i = 0; i < n; i++) { t += o.dt[i]; const r = {time: t}; for (const c of cols) r[c] = Array.isArray(o[c]) ? o[c][i] : o[c].k; out[i] = r; }
    return out; };
  const unp = o => { if (!o || typeof o !== 'object') return o; if (o._p === 1) return unpS(o);
    if (Array.isArray(o.ds) && o.ds.some(x => x && x.data && x.data._p === 1)) return {...o, ds: o.ds.map(x => ({...x, data: unpS(x.data)}))};
    return o; };
  const lookup = async key => { const m = await MAN; const s = m.k[key]; if (s == null) return undefined; return unp((await shard(s))[key]); };
  const json = (o, st = 200) => new Response(JSON.stringify(o), {status: st, headers: {'Content-Type': 'application/json'}});
  const thieu = async (path, key) => { const m = await MAN; console.debug('VNB-MISS ' + (key || path)); return m.t[path] === 'a' ? [] : {loi: 'Không có dữ liệu này trong bản web (chỉ có trên app PC)', ok: false}; };
  let daBao = 0;
  const bao = () => { if (Date.now() - daBao < 3000) return; daBao = Date.now(); try { toast(MSG); } catch (e) {} };

  window.fetch = async (input, opt = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    const i = url.pathname.indexOf('/api/');
    if (i < 0) return realFetch(input, opt);
    const path = url.pathname.slice(i), method = (opt.method || 'GET').toUpperCase();
    if (method === 'POST' && path === '/api/bo_loc') {   // chạy bộ lọc: dùng kết quả đã chụp sẵn
      let b = {}; try { b = JSON.parse(opt.body || '{}'); } catch (e) {}
      return json({id: `bl|${b.file}|${b.pham_vi}`});
    }
    if (method !== 'GET') { bao(); return json({ok: false, loi: MSG, tin: MSG}); }
    const sp = url.searchParams;
    // Một chỉ tiêu, nhiều ngân hàng: lấy bản đủ ngân hàng rồi lọc
    if (path === '/api/ngan_hang/chuoi') {
      const banks = (sp.get('bank') || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
      const q = new URLSearchParams(sp); q.set('bank', '');
      const r = await lookup(keyOf(path, q));
      if (r === undefined) return json(await thieu(path));
      return json(banks.length && r.ds ? {...r, ds: r.ds.filter(x => banks.includes(x.bank))} : r);
    }
    // Lịch kinh tế: chụp sẵn khoảng rộng, lọc theo ngày
    if (path === '/api/lich_kt') {
      const r = await lookup('/api/lich_kt?muc=' + (sp.get('muc') || '2'));
      if (!Array.isArray(r)) return json([]);
      const tu = sp.get('tu') || '0000', den = sp.get('den') || '9999';
      return json(r.filter(x => !x.ngay || (x.ngay >= tu && x.ngay <= den)));
    }
    // Khung tuần/tháng/quý/năm/4H: gộp từ nến 1D/1H giống máy chủ
    const QD = {'4H': '1H', '1W': '1D', '1M': '1D', '1Q': '1D', '1Y': '1D'};
    if (path === '/api/nen' && QD[sp.get('khung')]) {
      const kh = sp.get('khung'), q = new URLSearchParams(sp); q.set('khung', QD[kh]);
      const goc = await lookup(keyOf(path, q));
      if (!Array.isArray(goc)) return json([]);
      const nhom = t => { const d = new Date(t * 1000);
        if (kh === '4H') return Math.floor(t / 14400);
        const y = d.getUTCFullYear(), m = d.getUTCMonth();
        if (kh === '1Y') return y; if (kh === '1Q') return y * 4 + Math.floor(m / 3); if (kh === '1M') return y * 12 + m;
        return Math.floor((Math.floor(t / 86400) - 4) / 7); };   // tuần bắt đầu thứ Hai
      const out = []; let k0 = null, c = null;
      for (const r of goc) { const k = nhom(r.time);
        if (k !== k0) { if (c) out.push(c); c = {...r}; k0 = k; }
        else { c.high = Math.max(c.high, r.high); c.low = Math.min(c.low, r.low); c.close = r.close; c.value = (c.value || 0) + (r.value || 0); } }
      if (c) out.push(c);
      return json(out);
    }
    // Chỉ báo code: bản web chỉ giữ đoạn gần đây → chèn điểm trống theo thời gian nến để khung phụ thẳng hàng với khung giá
    if (path === '/api/chi_bao') {
      const r = await lookup(keyOf(path, sp));
      if (!r || !Array.isArray(r.ds)) return json(r === undefined ? await thieu(path, keyOf(path, sp)) : r);
      const q = new URLSearchParams(); q.set('ma', sp.get('ma') || ''); q.set('khung', sp.get('khung') || '');
      const nen = await lookup(keyOf('/api/nen', q));
      if (Array.isArray(nen) && nen.length) r.ds = r.ds.map(x => { const d = x.data || []; if (!d.length) return x;
        const t0 = d[0].time, pad = []; for (const b of nen) { if (b.time >= t0) break; pad.push({time: b.time}); }
        return pad.length ? {...x, data: pad.concat(d)} : x; });
      return json(r);
    }
    // Trang Biểu đồ: thêm các nhóm ngành (ICB) vào danh sách mã
    if (path === '/api/ma' && /^#bieu-do/.test(location.hash)) {
      const r = await lookup('/api/ma'), ng = await lookup('/api/ma_nganh');
      if (r && ng) { const o = {...r}; for (const [id, x] of Object.entries(ng)) o['icb_' + id] = x.ds; return json(o); }
      return json(r === undefined ? await thieu(path) : r);
    }
    let r = await lookup(keyOf(path, sp));
    if (r === undefined && sp.has('_')) { const q = new URLSearchParams(sp); q.delete('_'); r = await lookup(keyOf(path, q)); }
    return json(r === undefined ? await thieu(path, keyOf(path, sp)) : r);
  };
  MAN.then(m => { const e = document.getElementById('banweb'); if (e) e.textContent = 'Bản web · chỉ xem · chụp ' + m.at; }).catch(() => {});
})();
