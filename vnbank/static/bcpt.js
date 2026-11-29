/* ---------- BC phân tích: danh mục báo cáo CTCK từ Vietstock + TCBS ----------
   Dữ liệu: du_lieu\bao_cao_phan_tich.json (tự lấy lúc chốt ngày 16h05, hoặc bấm "Lấy báo cáo mới"). */
const bcptEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bcptNgay = s => s ? s.split('-').reverse().join('/') : '–';
const BCPT_MAU_KN = {MUA: 'up', 'MUA MẠNH': 'up', 'KHẢ QUAN': 'up', BUY: 'up', OUTPERFORM: 'up', 'TÍCH LŨY': 'up', ADD: 'up', 'TĂNG TỶ TRỌNG': 'up', 'GIẢM TỶ TRỌNG': 'dn',
  BÁN: 'dn', SELL: 'dn', 'KÉM KHẢ QUAN': 'dn', UNDERPERFORM: 'dn', REDUCE: 'dn'};

async function bcPhanTich() {
  let D = await api('/api/bcpt'), hen = null;
  const loc = {q: nho('bcpt_q') || '', web: nho('bcpt_web') || '', ctck: nho('bcpt_ctck') || '', loai: nho('bcpt_loai') || '',
    nh: nho('bcpt_nh') === '1', ky: nho('bcpt_ky') || '30'};
  M.innerHTML = `<div class="grid" style="grid-template-columns:1fr">
   <div class="card bcn-bar">
    <input class="pill" id="bpQ" placeholder="Tìm mã / tiêu đề / tag…" style="width:220px" value="${bcptEsc(loc.q)}">
    <select class="pill" id="bpWeb"><option value="">Vietstock + TCBS</option><option>Vietstock</option><option>TCBS</option></select>
    <select class="pill" id="bpCtck"></select>
    <select class="pill" id="bpLoai"></select>
    <select class="pill" id="bpKy"><option value="7">7 ngày</option><option value="30">30 ngày</option><option value="90">90 ngày</option><option value="0">Tất cả</option></select>
    <button class="pill ${loc.nh ? 'on' : ''}" id="bpNh">Chỉ ngân hàng</button>
    <span style="flex:1"></span>
    <span class="mut" id="bpTT"></span>
    <button class="pill" id="bpCN" title="Lấy báo cáo mới từ Vietstock và TCBS">⟳ Lấy báo cáo mới</button>
   </div>
   <div class="card" style="overflow:auto"><table id="bpBang"></table></div></div>`;
  $('#bpWeb').value = loc.web; $('#bpKy').value = loc.ky;

  const veLoc = () => {
    const u = (k, ds) => [...new Set(ds.map(x => x[k]).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'));
    $('#bpCtck').innerHTML = '<option value="">Mọi CTCK</option>' + u('ctck', D.bao_cao).map(x => `<option>${bcptEsc(x)}</option>`).join('');
    $('#bpLoai').innerHTML = '<option value="">Mọi loại</option>' + u('loai', D.bao_cao).map(x => `<option>${bcptEsc(x)}</option>`).join('');
    $('#bpCtck').value = loc.ctck; $('#bpLoai').value = loc.loai;
  };
  const veTT = () => {
    $('#bpTT').innerHTML = D.dang_chay ? 'Đang lấy báo cáo… (lần đầu mất vài phút)'
      : `${D.bao_cao.length} báo cáo · cập nhật ${D.cap_nhat_luc || 'chưa'}${D.tin ? ' · ' + bcptEsc(D.tin) : ''}${(D.loi || []).length ? ' · <span class=dn title="' + bcptEsc(D.loi.join('\n')) + '">có lỗi nguồn</span>' : ''}`;
    $('#bpCN').disabled = !!D.dang_chay;
  };
  const ve = () => {
    const q = loc.q.trim().toLowerCase(), tu = +loc.ky ? new Date(Date.now() - loc.ky * 864e5).toISOString().slice(0, 10) : '';
    const ds = D.bao_cao.filter(x => (!loc.web || x.web === loc.web) && (!loc.ctck || x.ctck === loc.ctck) && (!loc.loai || x.loai === loc.loai)
      && (!loc.nh || x.ngan_hang) && (!tu || (x.ngay || '') >= tu)
      && (!q || [x.ma, x.tieu_de, x.ctck, ...(x.ma_lq || []), ...(x.tag || [])].join(' ').toLowerCase().includes(q)));
    $('#bpBang').innerHTML = `<tr><th>Ngày</th><th>Mã</th><th>Báo cáo</th><th>CTCK</th><th>Loại</th><th>Khuyến nghị</th><th class=r>Giá mục tiêu</th><th>Nguồn</th></tr>` +
      (ds.length ? ds.map((x, i) => `<tr class="hov" data-i="${i}" style="cursor:${x.tom_tat ? 'pointer' : 'default'}">
        <td style="white-space:nowrap">${bcptNgay(x.ngay)}</td>
        <td><b>${bcptEsc(x.ma || '')}</b>${x.ngan_hang ? ' <span class=mut title="Ngân hàng">🏦</span>' : ''}${(x.ma_lq || []).length ? `<br><span class=mut style="font-size:12px">${bcptEsc(x.ma_lq.join(' '))}</span>` : ''}</td>
        <td><a href="${bcptEsc(x.link)}" target="_blank" rel="noopener">${bcptEsc(x.tieu_de)}</a>${x.tom_tat ? ' <span class=mut>▾</span>' : ''}
          ${(x.tag || []).length ? `<br><span class=mut style="font-size:12px">${x.tag.map(t => '#' + bcptEsc(t)).join(' ')}</span>` : ''}
          <div class="bp-tt mut" style="display:none;white-space:normal;margin-top:4px;max-width:760px">${bcptEsc(x.tom_tat)}</div></td>
        <td>${bcptEsc(x.ctck || '')}</td><td style="font-size:13px">${bcptEsc(x.loai || '')}</td>
        <td class="${BCPT_MAU_KN[x.khuyen_nghi] || ''}"><b>${bcptEsc(x.khuyen_nghi || '')}</b></td>
        <td class=r>${x.gia_mt ? so(x.gia_mt, 0) : ''}</td>
        <td><a href="${bcptEsc(x.trang)}" target="_blank" rel="noopener" class=mut>${x.web}</a></td></tr>`).join('')
        : `<tr><td colspan=8 class=mut>${D.dang_chay ? 'Đang lấy báo cáo lần đầu…' : 'Không có báo cáo khớp bộ lọc'}</td></tr>`);
    $('#bpBang').onclick = e => {
      if (e.target.closest('a')) return;
      const tr = e.target.closest('tr[data-i]'); if (!tr) return;
      const t = tr.querySelector('.bp-tt'); if (t.textContent) t.style.display = t.style.display === 'none' ? 'block' : 'none';
    };
  };
  const theoDoi = () => {
    clearTimeout(hen); if (!D.dang_chay) return;
    hen = setTimeout(async () => { if (!$('#bpBang')) return; D = await api('/api/bcpt'); veLoc(); veTT(); ve(); theoDoi(); }, 4000);
  };
  const doi = (k, v) => { loc[k] = v; nho('bcpt_' + k, typeof v === 'boolean' ? (v ? '1' : '0') : v); ve(); };
  $('#bpQ').oninput = e => doi('q', e.target.value);
  $('#bpWeb').onchange = e => doi('web', e.target.value);
  $('#bpCtck').onchange = e => doi('ctck', e.target.value);
  $('#bpLoai').onchange = e => doi('loai', e.target.value);
  $('#bpKy').onchange = e => doi('ky', e.target.value);
  $('#bpNh').onclick = e => { e.target.classList.toggle('on'); doi('nh', e.target.classList.contains('on')); };
  $('#bpCN').onclick = async () => { const r = await post('/api/bcpt/cap_nhat', {}); toast(r.tin); D = await api('/api/bcpt'); veTT(); theoDoi(); };
  veLoc(); veTT(); ve(); theoDoi();
}
