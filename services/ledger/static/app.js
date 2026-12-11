/* 项目台账 · 数据大屏前端 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CNY = 7.10;

/* ---------- 鉴权失效统一处理 ---------- */
function toLogin() { location.replace('/login'); }
async function apiGet(url) {
  const r = await fetch(url, { credentials: 'same-origin' });
  if (r.status === 401) { toLogin(); throw new Error('unauthorized'); }
  return r;
}

const COLORS = ['#22d3ee', '#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#60a5fa', '#fb7185'];
let OV = null, CUR = { view: 'overview', slug: null }, ES = null, feedPool = [], feedIdx = 0;

/* ---------- utils ---------- */
const money = v => (v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = v => Math.round(v || 0).toLocaleString('en-US');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function animateNum(el, to, dec = 2) {
  if (!el) return;
  const from = parseFloat(el.dataset.v || '0') || 0;
  el.dataset.v = to;
  const t0 = performance.now(), dur = 800;
  (function f(t) {
    const k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3), v = from + (to - from) * e;
    el.textContent = dec ? money(v) : int(v);
    if (k < 1) requestAnimationFrame(f);
  })(t0);
}
function canvasOf(cv) {
  const r = cv.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  cv.width = Math.max(1, r.width * dpr);
  cv.height = Math.max(1, r.height * dpr);
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, r.width, r.height);
  return { ctx, w: r.width, h: r.height };
}
function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr); ctx.closePath();
}

/* ---------- charts ---------- */
function drawTrend(cv, series) {
  if (!cv || !series.length) return;
  const { ctx, w, h } = canvasOf(cv);
  const P = { l: 44, r: 40, t: 14, b: 22 };
  const iw = w - P.l - P.r, ih = h - P.t - P.b;
  const maxR = Math.max(...series.map(s => s.revenue), 10) * 1.15;
  const maxO = Math.max(...series.map(s => s.orders), 3) * 1.2;
  ctx.strokeStyle = 'rgba(120,160,220,.10)'; ctx.lineWidth = 1;
  ctx.font = '9px monospace'; ctx.fillStyle = '#4d5a70';
  for (let i = 0; i <= 4; i++) {
    const y = P.t + ih * i / 4;
    ctx.beginPath(); ctx.moveTo(P.l, y); ctx.lineTo(w - P.r, y); ctx.stroke();
    ctx.fillText('$' + Math.round(maxR * (1 - i / 4)), 6, y + 3);
    ctx.fillStyle = '#3f4a5e';
    ctx.fillText(Math.round(maxO * (1 - i / 4)), w - P.r + 8, y + 3);
    ctx.fillStyle = '#4d5a70';
  }
  const X = i => P.l + iw * (series.length === 1 ? 0.5 : i / (series.length - 1));
  const Yr = v => P.t + ih - ih * clamp(v / maxR, 0, 1);
  const Yo = v => P.t + ih - ih * clamp(v / maxO, 0, 1);

  // area
  const g = ctx.createLinearGradient(0, P.t, 0, P.t + ih);
  g.addColorStop(0, 'rgba(34,211,238,.34)'); g.addColorStop(1, 'rgba(34,211,238,0)');
  ctx.beginPath(); ctx.moveTo(X(0), P.t + ih);
  series.forEach((s, i) => ctx.lineTo(X(i), Yr(s.revenue)));
  ctx.lineTo(X(series.length - 1), P.t + ih); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();

  // revenue line
  ctx.beginPath(); series.forEach((s, i) => i ? ctx.lineTo(X(i), Yr(s.revenue)) : ctx.moveTo(X(i), Yr(s.revenue)));
  ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(34,211,238,.65)'; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;

  // orders line
  ctx.beginPath(); series.forEach((s, i) => i ? ctx.lineTo(X(i), Yo(s.orders)) : ctx.moveTo(X(i), Yo(s.orders)));
  ctx.strokeStyle = 'rgba(167,139,250,.85)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 4]); ctx.stroke(); ctx.setLineDash([]);

  // last point
  const li = series.length - 1, lx = X(li), ly = Yr(series[li].revenue);
  ctx.beginPath(); ctx.arc(lx, ly, 8, 0, 7); ctx.fillStyle = 'rgba(34,211,238,.18)'; ctx.fill();
  ctx.beginPath(); ctx.arc(lx, ly, 3.2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.fillStyle = '#22d3ee'; ctx.font = '10px monospace';
  ctx.fillText('$' + money(series[li].revenue), Math.min(lx - 14, w - P.r - 52), ly - 11);

  // x labels
  ctx.fillStyle = '#3f4a5e'; ctx.font = '9px monospace';
  series.forEach((s, i) => {
    if (i % 5 === 0 || i === series.length - 1) {
      const t = s.d.slice(5);
      ctx.fillText(t, X(i) - 12, h - 6);
    }
  });
}

function drawDonut(cv, channels) {
  if (!cv || !channels.length) return;
  const { ctx, w, h } = canvasOf(cv);
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36, lw = Math.min(w, h) * 0.13;
  const total = channels.reduce((a, b) => a + b.revenue, 0) || 1;
  let a0 = -Math.PI / 2;
  channels.forEach((c, i) => {
    const a1 = a0 + (c.revenue / total) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(cx, cy, R, a0 + 0.02, a1 - 0.02);
    ctx.strokeStyle = COLORS[i % COLORS.length]; ctx.lineWidth = lw; ctx.lineCap = 'butt';
    ctx.shadowColor = COLORS[i % COLORS.length]; ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0;
    a0 = a1;
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff'; ctx.font = '600 17px monospace';
  ctx.fillText('$' + Math.round(total), cx, cy + 2);
  ctx.fillStyle = '#4d5a70'; ctx.font = '9px monospace';
  ctx.fillText('TOTAL', cx, cy + 16);
  ctx.textAlign = 'left';
}

function drawMiniBar(cv, series) {
  if (!cv || !series.length) return;
  const { ctx, w, h } = canvasOf(cv);
  const P = { l: 8, r: 8, t: 12, b: 18 };
  const iw = w - P.l - P.r, ih = h - P.t - P.b;
  const max = Math.max(...series.map(s => s.revenue), 1);
  const bw = Math.max(3, iw / series.length - 5);
  series.forEach((s, i) => {
    const bh = Math.max(2, ih * s.revenue / max);
    const x = P.l + (iw / series.length) * i + (iw / series.length - bw) / 2;
    const y = P.t + ih - bh;
    const g = ctx.createLinearGradient(0, y, 0, y + bh);
    const hot = i >= series.length - 3;
    g.addColorStop(0, hot ? '#a78bfa' : '#22d3ee');
    g.addColorStop(1, hot ? 'rgba(167,139,250,.10)' : 'rgba(34,211,238,.10)');
    ctx.fillStyle = g;
    roundRect(ctx, x, y, bw, bh, 2); ctx.fill();
  });
  ctx.fillStyle = '#3f4a5e'; ctx.font = '8.5px monospace';
  ctx.fillText(series[0].d.slice(5), P.l, h - 5);
  ctx.fillText(series[series.length - 1].d.slice(5), w - P.r - 24, h - 5);
}

function drawRoi(cv, pct, cny) {
  if (!cv) return;
  const { ctx, w, h } = canvasOf(cv);
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 10;
  ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(120,160,220,.12)'; ctx.stroke();
  const a = -Math.PI / 2 + Math.PI * 2 * clamp(pct, 0, 100) / 100;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#22d3ee'); g.addColorStop(1, '#a78bfa');
  ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, a);
  ctx.strokeStyle = g; ctx.shadowColor = 'rgba(34,211,238,.55)'; ctx.shadowBlur = 14; ctx.stroke();
}

function drawProjectBar(cv, series) {
  if (!cv || !series.length) return;
  const { ctx, w, h } = canvasOf(cv);
  const P = { l: 8, r: 8, t: 14, b: 20 };
  const iw = w - P.l - P.r, ih = h - P.t - P.b;
  const max = Math.max(...series.map(s => s.revenue), 1);
  const bw = Math.max(4, iw / series.length - 6);
  series.forEach((s, i) => {
    const bh = Math.max(2, ih * s.revenue / max);
    const x = P.l + (iw / series.length) * i + (iw / series.length - bw) / 2;
    const g = ctx.createLinearGradient(0, P.t + ih - bh, 0, P.t + ih);
    g.addColorStop(0, '#34d399'); g.addColorStop(1, 'rgba(52,211,153,.08)');
    ctx.fillStyle = g;
    roundRect(ctx, x, P.t + ih - bh, bw, bh, 2); ctx.fill();
    if (s.revenue > 0 && i % 2 === 0) {
      ctx.fillStyle = 'rgba(230,237,247,.55)'; ctx.font = '8px monospace';
      ctx.fillText('$' + Math.round(s.revenue), x - 2, P.t + ih - bh - 4);
    }
  });
  ctx.fillStyle = '#3f4a5e'; ctx.font = '8.5px monospace';
  ctx.fillText(series[0].d.slice(5), P.l, h - 5);
  ctx.fillText(series[series.length - 1].d.slice(5), w - P.r - 24, h - 5);
}

/* ---------- svg map ---------- */
const SVGNS = 'http://www.w3.org/2000/svg';
function el(n, attrs = {}) {
  const e = document.createElementNS(SVGNS, n);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}
function renderMap(map, color) {
  const svg = $('#mapSvg');
  if (!svg) return;
  svg.innerHTML = '';
  const W = 920, H = 480, cx = 460, cy = 240;
  const defs = el('defs');
  const rg = el('radialGradient', { id: 'coreGlow' });
  rg.appendChild(el('stop', { offset: '0%', 'stop-color': color, 'stop-opacity': '.55' }));
  rg.appendChild(el('stop', { offset: '100%', 'stop-color': color, 'stop-opacity': '0' }));
  defs.appendChild(rg);
  svg.appendChild(defs);

  // rings
  [150, 300].forEach(r => {
    svg.appendChild(el('circle', {
      cx, cy, r, fill: 'none', stroke: 'rgba(120,160,220,.09)', 'stroke-width': 1, 'stroke-dasharray': '2 6'
    }));
  });
  svg.appendChild(el('circle', { cx, cy, r: 78, fill: 'url(#coreGlow)' }));

  const plats = map.nodes.filter(n => n.type === 'platform');
  const prods = map.nodes.filter(n => n.type === 'product');
  const pos = { core: { x: cx, y: cy } };
  plats.forEach((p, i) => {
    const a = -Math.PI / 2 + i * (2 * Math.PI / Math.max(plats.length, 1));
    pos[p.id] = { x: cx + 150 * Math.cos(a), y: cy + 150 * Math.sin(a) };
  });
  prods.forEach((p, i) => {
    const a = -Math.PI / 2 + (i + 0.5) * (2 * Math.PI / Math.max(prods.length, 1));
    pos[p.id] = { x: cx + 300 * Math.cos(a), y: cy + 300 * Math.sin(a) };
  });

  const maxV = Math.max(...map.links.map(l => l.value), 1);
  map.links.forEach((l, idx) => {
    const s = pos[l.source], t = pos[l.target];
    if (!s || !t) return;
    const mx = (s.x + t.x) / 2, my = (s.y + t.y) / 2;
    const nx = -(t.y - s.y), ny = (t.x - s.x);
    const nl = Math.hypot(nx, ny) || 1;
    const off = 26;
    const d = `M${s.x},${s.y} Q${mx + nx / nl * off},${my + ny / nl * off} ${t.x},${t.y}`;
    const pid = 'lp' + idx;
    svg.appendChild(el('path', { id: pid, d, fill: 'none', stroke: color, 'stroke-opacity': .28, 'stroke-width': 1 }));
    const wdt = 1 + 5 * Math.sqrt(l.value / maxV);
    const path = el('path', { d, fill: 'none', stroke: color, 'stroke-opacity': .75, 'stroke-width': wdt, class: 'flow' });
    svg.appendChild(path);
    const dot = el('circle', { r: 2.4, fill: '#fff', opacity: .9 });
    const am = el('animateMotion', { dur: (2.4 + (idx % 3) * 0.7) + 's', repeatCount: 'indefinite', rotate: 'auto' });
    am.appendChild(el('mpath', { href: '#' + pid }));
    dot.appendChild(am); svg.appendChild(dot);
  });

  function node(n) {
    const p = pos[n.id]; if (!p) return;
    const g = el('g', { class: 'map-node' });
    if (n.type === 'core') {
      g.appendChild(el('circle', { cx: p.x, cy: p.y, r: 40, fill: 'rgba(8,14,26,.92)', stroke: color, 'stroke-width': 1.6 }));
      g.appendChild(el('circle', { cx: p.x, cy: p.y, r: 46, fill: 'none', stroke: color, 'stroke-opacity': .3, 'stroke-width': 1 }));
      const t1 = el('text', { x: p.x, y: p.y - 4, 'text-anchor': 'middle' });
      t1.textContent = n.label.length > 12 ? n.label.slice(0, 12) + '…' : n.label;
      g.appendChild(t1);
      const t2 = el('text', { x: p.x, y: p.y + 13, 'text-anchor': 'middle', class: 'sub' });
      t2.textContent = '$' + money(n.value);
      g.appendChild(t2);
    } else if (n.type === 'platform') {
      const wdt = 76, hgt = 26;
      g.appendChild(el('rect', {
        x: p.x - wdt / 2, y: p.y - hgt / 2, width: wdt, height: hgt, rx: 8,
        fill: 'rgba(10,17,32,.95)', stroke: 'rgba(167,139,250,.55)', 'stroke-width': 1
      }));
      const t = el('text', { x: p.x, y: p.y + 3.5, 'text-anchor': 'middle' });
      t.textContent = n.label;
      g.appendChild(t);
    } else {
      g.appendChild(el('circle', { cx: p.x, cy: p.y, r: 4.5, fill: color, opacity: .9 }));
      g.appendChild(el('circle', { cx: p.x, cy: p.y, r: 9, fill: 'none', stroke: color, 'stroke-opacity': .35 }));
      const t = el('text', {
        x: p.x, y: p.y + (p.y > cy ? 20 : -13), 'text-anchor': 'middle'
      });
      t.textContent = (n.label.length > 9 ? n.label.slice(0, 9) + '…' : n.label) + '  $' + Math.round(n.value);
      g.appendChild(t);
    }
    svg.appendChild(g);
  }
  plats.forEach(node); prods.forEach(node);
  node(map.nodes.find(n => n.type === 'core'));
}

/* ---------- render ---------- */
function renderNav(projects, ov) {
  const wrap = $('#projNav');
  wrap.innerHTML = '';
  projects.forEach(p => {
    const pm = (ov.projects.find(x => x.slug === p.slug) || {}).m_rev || 0;
    const b = document.createElement('button');
    b.className = 'nav-item' + (CUR.slug === p.slug ? ' active' : '');
    b.dataset.project = p.slug;
    b.innerHTML = `<i class="pdot-sm" style="background:${p.color};color:${p.color}"></i>
      <span class="pname-sm">${p.name}</span><span class="pval">$${Math.round(pm)}</span>`;
    wrap.appendChild(b);
  });
}

function renderRank(projects) {
  const wrap = $('#rankList');
  const max = Math.max(...projects.map(p => p.m_rev), 1);
  wrap.innerHTML = '';
  projects.forEach((p, i) => {
    const d = document.createElement('div');
    d.className = 'rank-item';
    d.innerHTML = `<span class="rank-idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="rank-name">${p.name}</span>
      <span class="rank-bar"><i style="width:0%;background:linear-gradient(90deg,${p.color},rgba(167,139,250,.6))"></i></span>
      <span class="rank-val">$${money(p.m_rev)}</span>`;
    wrap.appendChild(d);
    requestAnimationFrame(() => { d.querySelector('i').style.width = (p.m_rev / max * 100) + '%'; });
  });
}

function renderDonutLegend(channels) {
  const total = channels.reduce((a, b) => a + b.revenue, 0) || 1;
  $('#donutLegend').innerHTML = channels.map((c, i) =>
    `<div style="display:flex;align-items:center;gap:6px;font-size:10.5px;margin-top:6px">
      <i style="width:7px;height:7px;border-radius:2px;background:${COLORS[i % COLORS.length]}"></i>
      <span style="flex:1;color:#7d8ba3">${c.name}</span>
      <b style="font-family:monospace;color:#e6edf7">${(c.revenue / total * 100).toFixed(0)}%</b>
      <span style="font-family:monospace;color:#4d5a70;width:46px;text-align:right">$${Math.round(c.revenue)}</span>
    </div>`).join('');
}

function evRow(e, fresh = false) {
  const d = document.createElement('div');
  d.className = 'ev';
  if (fresh) d.style.borderLeftColor = '#34d399';
  const color = e.color || '#22d3ee';
  d.innerHTML = `<span class="ev-time" style="color:${color}">${(e.ts || '').slice(11, 19) || e.ts}</span>
    <span class="ev-msg">${e.msg || ''}</span>
    <span class="ev-amt">+$${money(e.amount)}</span>`;
  return d;
}

function renderFeed(events) {
  const wrap = $('#eventFeed');
  wrap.innerHTML = '';
  events.slice(0, 6).forEach(e => wrap.appendChild(evRow(e)));
  feedPool = events;
  feedIdx = 0;
}

function pushEvent(e) {
  const wrap = $('#eventFeed');
  wrap.insertBefore(evRow(e, true), wrap.firstChild);
  while (wrap.children.length > 6) wrap.removeChild(wrap.lastChild);
  $('#tickerMini').textContent = `● ${e.msg}  +$${money(e.amount)}`;
}

function renderOverview(data) {
  OV = data;
  const k = data.kpi;
  animateNum($('#k-today'), k.today_revenue);
  animateNum($('#k-month'), k.month_revenue);
  animateNum($('#k-total'), k.total_revenue);
  animateNum($('#k-aov'), k.aov);
  $('#k-today-ord').textContent = k.today_orders;
  $('#k-month-ord').textContent = k.month_orders;
  $('#k-total-ord').textContent = int(k.total_orders);
  $('#k-total-cny').textContent = int(k.roi_cny);
  $('#k-roi').textContent = int(k.roi_cny);
  $('#k-roi-target').textContent = int(k.roi_target);
  animateNumInt($('#k-roi-pct'), k.roi_pct, 1);

  // mom
  const s = data.series, n = s.length;
  const last7 = s.slice(-7).reduce((a, b) => a + b.revenue, 0);
  const prev7 = s.slice(-14, -7).reduce((a, b) => a + b.revenue, 0);
  const mom = prev7 > 0 ? ((last7 - prev7) / prev7 * 100) : 0;
  const momEl = $('#k-mom');
  momEl.textContent = (mom >= 0 ? '+' : '') + mom.toFixed(0) + '%';
  momEl.className = mom >= 0 ? 'up' : 'down';

  $$('.k-bar i').forEach((b, i) => {
    const vals = [k.today_revenue / 40, k.month_revenue / 500, k.total_revenue / 2000, k.aov / 40];
    b.style.width = clamp((vals[i] || 0) * 100, 4, 100) + '%';
  });

  drawRoi($('#roiRing'), k.roi_pct, k.roi_cny);
  drawTrend($('#trendChart'), data.series);
  drawDonut($('#donutChart'), data.channels);
  renderDonutLegend(data.channels);
  drawMiniBar($('#miniBar'), data.series.slice(-14));
  renderRank(data.projects);
  renderNav(data.projects.map(p => ({ slug: p.slug, name: p.name, color: p.color })), data);
  renderFeed(data.events);
}
function animateNumInt(el, to, dec = 0) {
  if (!el) return;
  const from = parseFloat(el.dataset.v || '0') || 0;
  el.dataset.v = to;
  const t0 = performance.now(), dur = 900;
  (function f(t) {
    const kk = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - kk, 3);
    el.textContent = dec ? (from + (to - from) * e).toFixed(dec) : Math.round(from + (to - from) * e);
    if (kk < 1) requestAnimationFrame(f);
  })(t0);
}

function renderProject(d) {
  const p = d.project, k = d.kpi;
  $('#crumb').innerHTML = `${p.name} <b>/ PROJECT</b>`;
  $('#pname').textContent = p.name;
  $('#pcat').textContent = p.cat;
  $('#pstatus').textContent = p.status;
  $('#pdot').style.background = p.color;
  $('#pdot').style.color = p.color;
  $('#pnote').textContent = `slug: ${p.slug} · 单价 $${p.price} · 数据地图`;

  $('#pm-rev').textContent = money(k.month_revenue);
  $('#pm-ord').textContent = k.month_orders;
  $('#pt-rev').textContent = money(k.total_revenue);
  $('#pconv').textContent = k.conv;

  renderMap(d.map, p.color);
  drawProjectBar($('#pBar'), d.series14);

  const f = d.funnel;
  const items = [['曝光', f.views], ['点击', f.clicks], ['下单', f.orders], ['交付', f.orders]];
  const mx = Math.max(f.views, 1);
  $('#funnel').innerHTML = items.map(([n, v], i) => {
    const pct = Math.max(v / mx * 100, 6);
    const rate = i === 0 ? 100 : (v / mx * 100);
    return `<div class="fn"><i style="width:0%" data-w="${pct}"></i>
      <span>${n} <em>${int(v)}</em> <small style="color:#4d5a70">${rate.toFixed(1)}%</small></span></div>`;
  }).join('');
  requestAnimationFrame(() => $$('#funnel .fn i').forEach(i => i.style.width = i.dataset.w + '%'));

  const maxS = Math.max(...d.products.map(x => x.revenue), 1);
  $('#skuList').innerHTML = d.products.slice(0, 6).map((s, i) => `
    <div class="rank-item"><span class="rank-idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="rank-name">${s.name}</span>
      <span class="rank-bar"><i style="width:${s.revenue / maxS * 100}%;background:linear-gradient(90deg,${p.color},rgba(34,211,238,.5))"></i></span>
      <span class="rank-val">$${money(s.revenue)}</span></div>`).join('') || '<p style="font-size:11px;color:#4d5a70">暂无数据</p>';

  $('#orderRows').innerHTML = d.orders.map(o => `
    <tr><td>${o.created_at.slice(5, 16)}</td><td>${o.product}</td><td>${o.platform}</td>
      <td>${o.country}</td><td>${o.buyer}</td><td class="ta-r">$${money(o.amount)}</td></tr>`).join('')
    || '<tr><td colspan="6" style="color:#4d5a70">暂无订单</td></tr>';
}

/* ---------- routing ---------- */
function go(view, slug) {
  CUR = { view, slug };
  $('#view-overview').classList.toggle('hidden', view !== 'overview');
  $('#view-project').classList.toggle('hidden', view !== 'project');
  $$('.nav-item').forEach(b => {
    b.classList.toggle('active', view === 'overview' ? b.dataset.view === 'overview' : b.dataset.project === slug);
  });
  if (view === 'overview') {
    $('#crumb').innerHTML = '总览 <b>/ OVERVIEW</b> <span style="font-size:9px;color:#fbbf24;border:1px solid rgba(251,191,36,.4);padding:1px 5px;border-radius:4px;margin-left:6px">示例数据</span>';
    if (OV) renderOverview(OV); else loadOverview();
  } else {
    loadProject(slug);
  }
  $('.main').scrollTop = 0;
  if (window.innerWidth <= 820) $('.side').classList.remove('open');
}

async function loadOverview() {
  try {
    const r = await apiGet('/api/overview');
    const d = await r.json();
    if (CUR.view === 'overview') renderOverview(d);
    else OV = d;
  } catch (e) { console.warn(e); }
}
async function loadProject(slug) {
  try {
    const r = await apiGet('/api/project/' + encodeURIComponent(slug));
    if (!r.ok) return;
    const d = await r.json();
    if (CUR.view === 'project' && CUR.slug === slug) renderProject(d);
  } catch (e) { console.warn(e); }
}

/* ---------- events / loop ---------- */
function connectSSE() {
  if (ES) ES.close();
  ES = new EventSource('/api/stream');
  ES.onopen = () => {
    $('#connDot').style.background = '#34d399';
    $('#connState').textContent = '实时连接';
  };
  ES.onerror = () => {
    $('#connDot').style.background = '#f472b6';
    $('#connState').textContent = '重连中';
    // 会话失效（401）时 EventSource 只会报错，这里主动探活一次
    fetch('/api/overview', { credentials: 'same-origin' }).then(r => {
      if (r.status === 401) { if (ES) ES.close(); toLogin(); }
    }).catch(() => { });
  };
  ES.onmessage = ev => {
    try {
      const d = JSON.parse(ev.data);
      if (d.type === 'order') {
        pushEvent({ ts: d.ts, msg: d.msg, amount: d.amount, color: '#34d399' });
        setTimeout(loadOverview, 600);
        if (CUR.view === 'project') setTimeout(() => loadProject(CUR.slug), 800);
      }
    } catch (e) { }
  };
}

function startDemoFeed() {
  setInterval(() => {
    if (CUR.view !== 'overview' || !feedPool.length) return;
    const e = feedPool[feedIdx % feedPool.length];
    feedIdx++;
    if (feedIdx % 3 === 0) pushEvent({ ts: new Date().toTimeString().slice(0, 8), msg: e.msg, amount: e.amount });
  }, 4000);
}

function clock() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  $('#clock').textContent = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}  ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/* ---------- boot ---------- */
function boot() {
  document.addEventListener('click', e => {
    const n = e.target.closest('.nav-item');
    if (!n) return;
    if (n.dataset.view) go('overview');
    else if (n.dataset.project) go('project', n.dataset.project);
  });
  clock(); setInterval(clock, 1000);

  const quit = $('#quitBtn');
  if (quit) quit.onclick = async () => {
    quit.disabled = true;
    try { await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' }); } catch (e) { }
    location.replace('/login');
  };

  go('overview');
  connectSSE();
  startDemoFeed();
  setInterval(() => { if (CUR.view === 'overview') loadOverview(); }, 20000);
  setInterval(() => { if (CUR.view === 'project') loadProject(CUR.slug); }, 25000);

  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { if (CUR.view === 'overview' && OV) renderOverview(OV); else if (CUR.slug) loadProject(CUR.slug); }, 260);
  });

  if (window.innerWidth <= 820) {
    const fab = document.createElement('button');
    fab.textContent = '☰';
    fab.style.cssText = 'position:fixed;left:14px;bottom:16px;z-index:30;width:40px;height:40px;border-radius:10px;border:1px solid rgba(34,211,238,.35);background:rgba(10,17,32,.9);color:#22d3ee;font-size:16px';
    fab.onclick = () => $('.side').classList.toggle('open');
    document.body.appendChild(fab);
  }
}
window.addEventListener('DOMContentLoaded', boot);
