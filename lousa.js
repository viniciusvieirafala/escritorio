// Lousa da sala de reunião: todos que estão sentados desenham juntos. Cada traço, texto, imagem ou gráfico é uma linha no banco.
window.Lousa = (() => {
  const LW = 1600, LH = 900, CORES = ['#16213e', '#d62f2f', '#257de0', '#008a17', '#f47230', '#6a4ce2'], FATIA = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17'], INK = '#16213e', MUT = '#5b6787';
  const IC = { mover: '<path d="M5 3l14 8-6 2-2 6z"/>', caneta: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', borracha: '<path d="M8 20l-5-5L14 4l7 7-9 9zM9 9l7 7M8 20h13"/>', texto: '<path d="M5 5h14M12 5v15M9 20h6"/>', linha: '<path d="M4 20L20 4"/>', seta: '<path d="M4 20L20 4M11 4h9v9"/>', ret: '<path d="M4 6h16v12H4z"/>', oval: '<circle cx="12" cy="12" r="8"/>' };
  const NOME = { mover: 'Mover e mudar tamanho', caneta: 'Caneta', borracha: 'Borracha', texto: 'Texto', linha: 'Linha', seta: 'Seta', ret: 'Retângulo', oval: 'Círculo' };
  let cx = null, cv, g, op, para = null, itens = new Map(), fer = 'caneta', cor = CORES[0], esp = 5, agora = null, sel = null, pega = null, meus = [], esc = 1, sujo = false, vez = 0; const fotos = new Map();
  const $ = q => cx.querySelector(q), num = v => Number.isFinite(v) ? v : 0, uid = () => crypto.randomUUID();
  const ordem = () => [...itens.values()].sort((a, b) => a.ordem - b.ordem);

  // ---------- desenhar ----------
  function foto(src) { if (typeof src !== 'string' || !src.startsWith('data:image/')) return null; let f = fotos.get(src); if (!f) { f = new Image(); f.onload = pinta; f.src = src; fotos.set(src, f); } return f.complete && f.naturalWidth ? f : null; }
  const fmt = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  function curto(c, t, w) { t = String(t); if (c.measureText(t).width <= w) return t; while (t.length > 1 && c.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
  function graf(c, it) {
    const { x, y, w, h } = it, d = (Array.isArray(it.d) ? it.d : []).slice(0, 12).map(l => [String(l[0] || ''), num(+l[1])]); c.fillStyle = '#fff'; c.fillRect(x, y, w, h); c.strokeStyle = '#d5dbea'; c.lineWidth = 2; c.strokeRect(x, y, w, h); if (!d.length) return;
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = INK; c.font = '600 28px Rubik, sans-serif'; c.fillText(curto(c, it.tit || '', w - 40), x + 20, y + 42); const px = x + 24, py = y + 92, pw = w - 48, ph = h - 92 - 52, mx = Math.max(0, ...d.map(l => l[1])), mn = Math.min(0, ...d.map(l => l[1])), k = ph / ((mx - mn) || 1), zero = py + mx * k;
    if (it.tipo === 'pizza') {
      let l = d.filter(q => q[1] > 0); if (l.length > 6) l = [...l.slice(0, 5), ['Outros', l.slice(5).reduce((a, q) => a + q[1], 0)]]; const tot = l.reduce((a, q) => a + q[1], 0) || 1, r = Math.min(w * .25, (h - 90) / 2), ox = x + 24 + r, oy = y + 66 + r; let a = -Math.PI / 2;
      l.forEach((q, i) => { const b = a + q[1] / tot * Math.PI * 2; c.beginPath(); c.moveTo(ox, oy); c.arc(ox, oy, r, a, b); c.closePath(); c.fillStyle = FATIA[i]; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); a = b; const ly = y + 92 + i * 40, lx = ox + r + 30; c.fillStyle = FATIA[i]; c.fillRect(lx, ly - 16, 18, 18); c.fillStyle = INK; c.font = '500 21px Rubik, sans-serif'; c.fillText(curto(c, `${q[0]}: ${fmt(q[1])} (${Math.round(q[1] / tot * 100)}%)`, x + w - lx - 40), lx + 28, ly); }); return;
    }
    const passo = pw / d.length; c.strokeStyle = '#b9c2d8'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, zero); c.lineTo(px + pw, zero); c.stroke(); c.textAlign = 'center';
    const ponto = i => [px + passo * (i + .5), zero - d[i][1] * k];
    if (it.tipo === 'linha') { c.strokeStyle = FATIA[0]; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); d.forEach((q, i) => { const [a, b] = ponto(i); i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.stroke(); d.forEach((q, i) => { const [a, b] = ponto(i); c.beginPath(); c.arc(a, b, 7, 0, 7); c.fillStyle = FATIA[0]; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); }); }
    else d.forEach((q, i) => { const bw = Math.min(64, passo * .62), [a, b] = ponto(i), t = Math.min(b, zero), al = Math.abs(zero - b); c.fillStyle = FATIA[0]; c.beginPath(); if (c.roundRect) c.roundRect(a - bw / 2, t, bw, al, q[1] < 0 ? [0, 0, 5, 5] : [5, 5, 0, 0]); else c.rect(a - bw / 2, t, bw, al); c.fill(); });
    d.forEach((q, i) => { const [a, b] = ponto(i); c.font = '600 20px Rubik, sans-serif'; c.fillStyle = INK; c.fillText(curto(c, fmt(q[1]), passo - 4), a, (q[1] < 0 && it.tipo !== 'linha' ? b + 24 : b - 13)); c.font = '500 18px Rubik, sans-serif'; c.fillStyle = MUT; c.fillText(curto(c, q[0], passo - 8), a, y + h - 18); }); c.textAlign = 'left';
  }
  function risca(c, it) {
    c.strokeStyle = c.fillStyle = CORES.includes(it.c) ? it.c : INK; c.lineWidth = num(it.e) || 5; c.lineCap = c.lineJoin = 'round';
    if (it.t === 'risco') { const p = Array.isArray(it.p) ? it.p : []; c.beginPath(); c.moveTo(p[0], p[1]); if (p.length < 4) c.lineTo(p[0] + .1, p[1]); for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); if (p.length >= 4) c.lineTo(p[p.length - 2], p[p.length - 1]); c.stroke(); }
    else if (it.t === 'linha' || it.t === 'seta') { c.beginPath(); c.moveTo(it.x, it.y); c.lineTo(it.x2, it.y2); if (it.t === 'seta') { const a = Math.atan2(it.y2 - it.y, it.x2 - it.x), n = 16 + c.lineWidth * 2; [-.5, .5].forEach(q => { c.moveTo(it.x2, it.y2); c.lineTo(it.x2 - n * Math.cos(a + q), it.y2 - n * Math.sin(a + q)); }); } c.stroke(); }
    else if (it.t === 'ret') c.strokeRect(Math.min(it.x, it.x2), Math.min(it.y, it.y2), Math.abs(it.x2 - it.x), Math.abs(it.y2 - it.y));
    else if (it.t === 'oval') { c.beginPath(); c.ellipse((it.x + it.x2) / 2, (it.y + it.y2) / 2, Math.abs(it.x2 - it.x) / 2, Math.abs(it.y2 - it.y) / 2, 0, 0, 7); c.stroke(); }
    else if (it.t === 'texto') { c.font = `500 ${num(it.k) || 34}px Rubik, sans-serif`; c.textBaseline = 'top'; c.textAlign = 'left'; String(it.s || '').split('\n').forEach((l, i) => c.fillText(l, it.x, it.y + i * (num(it.k) || 34) * 1.25)); }
    else if (it.t === 'img') { const f = foto(it.src); if (f) c.drawImage(f, it.x, it.y, it.w, it.h); else { c.fillStyle = '#eef1fa'; c.fillRect(it.x, it.y, it.w, it.h); } }
    else if (it.t === 'graf') graf(c, it);
  }
  function caixaDe(it) {
    if (it.t === 'risco') { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < it.p.length; i += 2) { a = Math.min(a, it.p[i]); c = Math.max(c, it.p[i]); b = Math.min(b, it.p[i + 1]); d = Math.max(d, it.p[i + 1]); } return [a, b, c - a, d - b]; }
    if (it.t === 'texto') { g.save(); g.font = `500 ${num(it.k) || 34}px Rubik, sans-serif`; const l = String(it.s || '').split('\n'), w = Math.max(...l.map(q => g.measureText(q).width)); g.restore(); return [it.x, it.y, w, l.length * (num(it.k) || 34) * 1.25]; }
    if (it.w !== undefined) return [it.x, it.y, it.w, it.h]; return [Math.min(it.x, it.x2), Math.min(it.y, it.y2), Math.abs(it.x2 - it.x), Math.abs(it.y2 - it.y)];
  }
  function cena(c) { c.fillStyle = '#fff'; c.fillRect(0, 0, LW, LH); ordem().forEach(i => { c.save(); try { risca(c, i.d); } catch (e) { } c.restore(); }); }
  function pinta() { if (!cx || sujo) return; sujo = true; requestAnimationFrame(() => { sujo = false; if (!cx) return; g.setTransform(esc, 0, 0, esc, 0, 0); cena(g); if (agora) risca(g, agora); const s = sel && itens.get(sel); if (s) { const [x, y, w, h] = caixaDe(s.d); g.setLineDash([10, 7]); g.strokeStyle = '#257de0'; g.lineWidth = 3; g.strokeRect(x - 8, y - 8, w + 16, h + 16); g.setLineDash([]); if (s.d.w !== undefined || s.d.t === 'texto') { g.fillStyle = '#257de0'; g.fillRect(x + w - 4, y + h - 4, 24, 24); } } botoes(); }); }
  function botoes() { const s = sel && itens.get(sel); $('[data-l=apaga]').hidden = !s; $('[data-l=edita]').hidden = !s || !['texto', 'graf'].includes(s.d.t); $('.l-vazio').hidden = itens.size > 0 || !!agora; }

  // ---------- achar o que está embaixo do dedo ----------
  function dist(px, py, x, y, x2, y2) { const a = x2 - x, b = y2 - y, t = Math.max(0, Math.min(1, ((px - x) * a + (py - y) * b) / (a * a + b * b || 1))); return Math.hypot(px - x - t * a, py - y - t * b); }
  function acha(x, y) {
    return ordem().reverse().find(({ d }) => {
      const f = 14 + (num(d.e) || 0) / 2; if (d.t === 'risco') { if (d.p.length < 4) return Math.hypot(d.p[0] - x, d.p[1] - y) < f; for (let i = 0; i < d.p.length - 2; i += 2) if (dist(x, y, d.p[i], d.p[i + 1], d.p[i + 2], d.p[i + 3]) < f) return true; return false; }
      if (d.t === 'linha' || d.t === 'seta') return dist(x, y, d.x, d.y, d.x2, d.y2) < f; const [a, b, w, h] = caixaDe(d), dentro = x > a - f && x < a + w + f && y > b - f && y < b + h + f;
      if (d.t === 'ret' || d.t === 'oval') return dentro && !(x > a + f && x < a + w - f && y > b + f && y < b + h - f); return dentro;
    });
  }

  // ---------- gravar ----------
  const erro = e => { op.toast(/cheia/.test((e || {}).message || '') ? 'A lousa encheu. Baixe a imagem e limpe.' : 'A lousa não salvou. Veja a internet e tente de novo.'); le(); };
  function poe(d) { const id = uid(); itens.set(id, { id, ordem: 1e12 + ++vez, d }); meus.push(id); pinta(); op.canal.poe(id, d).catch(erro); return id; }
  function muda(id) { const i = itens.get(id); if (i) op.canal.muda(id, i.d).catch(erro); }
  function tira(id) { itens.delete(id); if (sel === id) sel = null; pinta(); op.canal.tira(id).catch(erro); }
  async function le() { try { const l = await op.canal.le(); const novo = new Map(l.map(r => [r.id, { id: r.id, ordem: r.ordem, d: r.dados }])); if (!cx || pega) return; itens = novo; pinta(); } catch (e) { if (cx) op.toast('Não consegui abrir os desenhos da lousa agora.'); } }
  function veio(m) { if (!cx) return; if (m.tipo === 'rele') return le(); if (!m.id) return; if (m.tipo === 'tira') { itens.delete(m.id); if (sel === m.id) sel = null; } else if (!(pega && sel === m.id)) itens.set(m.id, { id: m.id, ordem: m.ordem, d: m.dados }); pinta(); }

  // ---------- mouse, dedo e caneta ----------
  const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * LW), Math.round((e.clientY - r.top) / r.height * LH)]; };
  function baixo(e) {
    if (e.button > 0 || $('.l-form') || agora) return; const ta = $('.l-texto'); if (ta) return ta.blur(); e.preventDefault(); const [x, y] = pt(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { }
    if (fer === 'caneta') agora = { t: 'risco', p: [x, y], c: cor, e: esp };
    else if (fer === 'borracha') { pega = { borra: true }; const i = acha(x, y); if (i) tira(i.id); }
    else if (fer === 'texto') setTimeout(() => escreve(x, y));
    else if (fer === 'mover') {
      const s = sel && itens.get(sel); if (s && (s.d.w !== undefined || s.d.t === 'texto')) { const [a, b, w, h] = caixaDe(s.d); if (x > a + w - 14 && x < a + w + 30 && y > b + h - 14 && y < b + h + 30) { pega = { x, y, d: structuredClone(s.d), cresce: true, w, h }; return; } }
      const i = acha(x, y); sel = i ? i.id : null; pega = i ? { x, y, d: structuredClone(i.d) } : null;
    } else agora = { t: fer, x, y, x2: x, y2: y, c: cor, e: esp };
    pinta();
  }
  function anda(e) {
    if (!agora && !pega) return; const [x, y] = pt(e);
    if (agora) { if (agora.t === 'risco') { (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(q => { const [a, b] = pt(q), p = agora.p; if (Math.hypot(a - p[p.length - 2], b - p[p.length - 1]) > 3 && p.length < 6000) p.push(a, b); }); } else { agora.x2 = x; agora.y2 = y; } }
    else if (pega.borra) { const i = acha(x, y); if (i) tira(i.id); return; }
    else { const i = itens.get(sel); if (!i) { pega = null; return; } const o = pega.d, dx = x - pega.x, dy = y - pega.y; pega.foi = pega.foi || Math.hypot(dx, dy) > 4; if (!pega.foi) return;
      if (pega.cresce) { const q = Math.max(.15, Math.min(6, (pega.w + dx) / pega.w)); i.d = o.t === 'texto' ? { ...o, k: Math.max(14, Math.min(160, Math.round((num(o.k) || 34) * q))) } : { ...o, w: Math.round(Math.max(o.t === 'graf' ? 300 : 40, o.w * q)), h: Math.round(o.t === 'graf' ? Math.max(220, o.h * q) : Math.max(40, o.w * q) * o.h / o.w) }; }
      else i.d = o.t === 'risco' ? { ...o, p: o.p.map((v, n) => v + (n % 2 ? dy : dx)) } : { ...o, x: o.x + dx, y: o.y + dy, ...(o.x2 !== undefined ? { x2: o.x2 + dx, y2: o.y2 + dy } : {}) }; }
    pinta();
  }
  function cima() {
    if (agora) { const a = agora; agora = null; if (a.t === 'risco' || Math.hypot(a.x2 - a.x, a.y2 - a.y) > 8) poe(a); else pinta(); }
    if (pega) { const f = pega.foi; pega = null; if (f && sel) muda(sel); }
  }
  function escreve(x, y, id) {
    const i = id && itens.get(id), t = document.createElement('textarea'), r = cv.getBoundingClientRect(), b = $('.l-area').getBoundingClientRect(), k = r.width / LW, tam = i ? num(i.d.k) || 34 : esp > 8 ? 60 : 34; t.className = 'l-texto'; t.maxLength = 600; t.setAttribute('aria-label', 'Texto na lousa'); t.placeholder = 'Escreva e toque fora';
    t.style.cssText = `left:${r.left - b.left + x * k}px;top:${r.top - b.top + y * k}px;font-size:${Math.max(16, tam * k)}px;color:${i ? i.d.c : cor};max-width:${Math.max(140, (LW - x) * k)}px`; t.value = i ? i.d.s : ''; $('.l-area').append(t); t.focus();
    t.onblur = () => { const s = t.value.trim(); t.remove(); if (!cx) return; if (i) { if (!s) tira(id); else if (s !== i.d.s) { itens.get(id) && (itens.get(id).d = { ...i.d, s }); muda(id); } } else if (s) sel = poe({ t: 'texto', x, y, s, c: cor, k: tam }); if (s) usa('mover'); pinta(); };
    t.onkeydown = e => { if (e.key === 'Escape') t.blur(); e.stopPropagation(); };
  }

  // ---------- imagem e gráfico ----------
  // procura o canto mais vazio da lousa para a peça nova
  function vaga(w, h) {
    const cs = [...itens.values()].map(i => caixaDe(i.d)); let m = null;
    for (let y = 30; y + h <= LH - 10; y += 60) for (let x = 40; x + w <= LW - 20; x += 80) { const n = cs.reduce((a, [p, q, r, s]) => a + Math.max(0, Math.min(x + w, p + r + 14) - Math.max(x, p - 14)) * Math.max(0, Math.min(y + h, q + s + 14) - Math.max(y, q - 14)), 0); if (!m || n < m[0]) m = [n, x, y]; }
    return m ? { x: m[1], y: m[2] } : { x: 40, y: 30 };
  }
  async function imagem(f) {
    if (!f || !/^image\//.test(f.type)) return op.toast('Escolha uma imagem.'); const u = URL.createObjectURL(f), m = new Image();
    try { await new Promise((s, n) => { m.onload = s; m.onerror = n; m.src = u; }); } catch (e) { return op.toast('Este aparelho não abriu essa imagem. Tente JPG ou PNG.'); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); }
    let lado = 1100, src = ''; do { const q = Math.min(1, lado / Math.max(m.naturalWidth, m.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(m.naturalWidth * q)); c.height = Math.max(1, Math.round(m.naturalHeight * q)); const k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.drawImage(m, 0, 0, c.width, c.height); src = c.toDataURL('image/jpeg', .8); lado *= .75; } while (src.length > 380000 && lado > 200);
    const q = Math.min(720 / m.naturalWidth, 410 / m.naturalHeight, 2), w = Math.round(m.naturalWidth * q), h = Math.round(m.naturalHeight * q); if (!cx) return; sel = poe({ t: 'img', ...vaga(w, h), w, h, src }); usa('mover');
  }
  const valor = t => { t = t.replace(/R\$|%|\s/g, ''); return parseFloat(/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) || t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t); };
  const linhas = t => t.split('\n').map(l => { const m = l.trim().match(/^(.*?)[\s:;=]*((?:R\$\s*)?-?\d[\d.,]*)\s*%?$/); return m && m[1] ? [m[1].trim().slice(0, 40), valor(m[2])] : null; }).filter(l => l && Number.isFinite(l[1])).slice(0, 12);
  function grafico(id) {
    const i = id && itens.get(id), d = i ? i.d : { tipo: 'barras', tit: '', d: [] }, f = document.createElement('form'); f.className = 'l-form';
    f.innerHTML = '<h2>Gráfico</h2><label class="c">Título<input name="tit" maxlength="60" placeholder="Ex.: Vendas por semana"></label><label class="c">Tipo<select name="tipo"><option value="barras">Barras, para comparar</option><option value="linha">Linha, para ver no tempo</option><option value="pizza">Pizza, partes de um total</option></select></label><label class="c">Um por linha: nome e valor<textarea name="d" rows="6" required placeholder="Semana 1 12000&#10;Semana 2 18500&#10;Semana 3 15300"></textarea></label><div class="fim"><button type="button" class="b">Cancelar</button><button class="b p">Pôr na lousa</button></div>';
    f.tit.value = d.tit || ''; f.tipo.value = d.tipo || 'barras'; f.d.value = d.d.map(l => l[0] + ' ' + String(l[1]).replace('.', ',')).join('\n'); f.querySelector('button').onclick = () => f.remove(); f.onkeydown = e => { if (e.key === 'Escape') f.remove(); e.stopPropagation(); };
    f.onsubmit = e => { e.preventDefault(); const l = linhas(f.d.value); if (!l.length) return op.toast('Escreva um nome e um número em cada linha.'); if (f.tipo.value === 'pizza' && l.some(q => q[1] < 0)) return op.toast('Pizza não aceita número negativo. Use barras.'); const n = { tit: f.tit.value.trim(), tipo: f.tipo.value, d: l }; f.remove(); if (i && itens.has(id)) { itens.get(id).d = { ...itens.get(id).d, ...n }; muda(id); } else sel = poe({ t: 'graf', ...vaga(720, 410), w: 720, h: 410, ...n }); usa('mover'); pinta(); };
    $('.l-area').append(f); f.tit.focus();
  }

  // ---------- barra ----------
  function usa(f) { fer = f; if (f !== 'mover') sel = null; cx.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f)); cv.style.cursor = f === 'mover' ? 'default' : f === 'texto' ? 'text' : 'crosshair'; pinta(); }
  const faz = {
    fecha: () => fecha(), desfaz: () => { while (meus.length) { const id = meus.pop(); if (itens.has(id)) return tira(id); } op.toast('Não há mais nada seu para desfazer.'); }, apaga: () => sel && tira(sel), edita: () => { const s = itens.get(sel); if (!s) return; if (s.d.t === 'graf') grafico(sel); else escreve(s.d.x, s.d.y, sel); }, graf: () => { if (!$('.l-form')) grafico(); }, img: () => $('input[type=file]').click(),
    baixa: () => { const c = document.createElement('canvas'); c.width = LW; c.height = LH; cena(c.getContext('2d')); const a = document.createElement('a'); a.download = 'lousa-' + new Date().toLocaleDateString('sv-SE') + '.png'; a.href = c.toDataURL('image/png'); a.click(); },
    limpa: b => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Apagar tudo?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = 'Limpar'; } }, 4000); return; } delete b.dataset.ok; b.textContent = 'Limpar'; itens.clear(); sel = null; meus = []; pinta(); op.canal.limpa().catch(erro); }
  };
  function abre(o) {
    if (cx) return; op = o; itens = new Map(); meus = []; sel = agora = pega = null; cx = document.createElement('section'); cx.id = 'lousa'; cx.setAttribute('aria-label', 'Lousa da reunião'); const b = (k, n, c = '') => `<button type="button" class="b s ${c}" data-l="${k}">${n}</button>`;
    cx.innerHTML = `<div class="l-bar" role="toolbar" aria-label="Ferramentas da lousa"><div>${Object.keys(IC).map(k => `<button type="button" class="b s" data-f="${k}" title="${NOME[k]}" aria-label="${NOME[k]}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${IC[k]}</svg></button>`).join('')}</div><div>${CORES.map((c, i) => `<button type="button" class="l-cor" data-c="${c}" style="background:${c}" aria-label="${['Azul-escuro', 'Vermelho', 'Azul', 'Verde', 'Laranja', 'Roxo'][i]}" aria-pressed="${c === cor}"></button>`).join('')}<button type="button" class="b s" data-l="esp">${esp > 8 ? 'Grosso' : 'Fino'}</button></div><div>${b('img', 'Imagem')}${b('graf', 'Gráfico')}${b('edita', 'Editar', 'g')}${b('apaga', 'Apagar', 'g')}${b('desfaz', 'Desfazer')}${b('baixa', 'Baixar')}${o.visita ? '' : b('limpa', 'Limpar')}${b('fecha', 'Fechar lousa', 'p')}</div></div><div class="l-area"><canvas></canvas><p class="l-vazio">Desenhe aqui. Todos que estão sentados veem na hora.</p></div><input type="file" accept="image/*" hidden>`;
    document.body.append(cx); cv = $('canvas'); g = cv.getContext('2d'); cx.onclick = e => { const q = e.target.closest('button'); if (!q) return; if (q.dataset.f) usa(q.dataset.f); if (q.dataset.c) { cor = q.dataset.c; cx.querySelectorAll('[data-c]').forEach(x => x.setAttribute('aria-pressed', x === q)); const s = sel && itens.get(sel); if (s && s.d.c) { s.d = { ...s.d, c: cor }; muda(sel); pinta(); } else if (fer === 'mover' || fer === 'borracha') usa('caneta'); } if (q.dataset.l === 'esp') { esp = esp > 8 ? 5 : 14; q.textContent = esp > 8 ? 'Grosso' : 'Fino'; } else if (faz[q.dataset.l]) faz[q.dataset.l](q); };
    cv.onpointerdown = baixo; cv.onpointermove = anda; cv.onpointerup = cv.onpointercancel = cima; cv.ondblclick = () => { if (fer === 'mover' && sel) faz.edita(); }; $('input[type=file]').onchange = e => { imagem(e.target.files[0]); e.target.value = ''; };
    cx.ondragover = e => e.preventDefault(); cx.ondrop = e => { e.preventDefault(); if (e.dataTransfer.files[0]) imagem(e.dataTransfer.files[0]); }; addEventListener('paste', cola); addEventListener('keydown', tecla); usa(fer); para = op.canal.ouve(veio); le(); if (document.fonts) document.fonts.load('500 30px Rubik').then(pinta);
  }
  const digita = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]');
  const cola = e => { if (digita(e)) return; const f = [...(e.clipboardData || {}).files || []].find(x => /^image\//.test(x.type)); if (f) imagem(f); };
  const tecla = e => { if (digita(e)) return; if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); tira(sel); } if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); faz.desfaz(); } if (e.key === 'Escape') fecha(); };
  function fecha() { if (!cx) return; if (para) para(); para = null; removeEventListener('paste', cola); removeEventListener('keydown', tecla); const c = cx; cx = null; c.remove(); fotos.clear(); if (op.fechou) op.fechou(); }
  let medida = '';
  function lugar(l, t, r, b) {
    if (!cx) return; Object.assign(cx.style, { left: l + 'px', top: t + 'px', width: r - l + 'px', height: b - t + 'px' }); const a = $('.l-area'), w = a.clientWidth - 16, h = a.clientHeight - 16, q = Math.min(w / LW, h / LH), dpr = Math.min(2, devicePixelRatio || 1), m = [Math.round(LW * q), Math.round(LH * q), dpr].join(); if (q <= 0 || (m === medida && cv.style.width)) return; medida = m;
    cv.style.width = LW * q + 'px'; cv.style.height = LH * q + 'px'; cv.width = Math.round(LW * q * dpr); cv.height = Math.round(LH * q * dpr); esc = q * dpr; pinta();
  }
  return { abre, fecha, lugar, aberta: () => !!cx, _: { itens: () => itens, linhas } };
})();
