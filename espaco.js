// Quadros das áreas do mapa: mural, ideias, pedidos de criativos e métricas.
// Quem lê e quem escreve em cada área é decidido no banco; aqui é só a tela.
window.fazEspaco = ({ itens, grava, toast, eu, visita, podeTudo, equipe = () => [], pronto = () => true }) => {
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NOME = { visitas: 'Área dos visitantes', mktext: 'Marketing externo', teclasom: 'Teclasom', onyx: 'Onyx', marketing: 'Marketing', organistas: 'Casa das Organistas', vini: 'Mural do Vini' };
  const ABAS = { visitas: ['mural', 'ideias'], mktext: ['metricas', 'criativos', 'ideias', 'mural', 'resp'], teclasom: ['mural', 'resp', 'ideias'], onyx: ['mural', 'resp', 'ideias'], marketing: ['mural', 'resp', 'ideias'], organistas: ['mural', 'resp', 'ideias'], vini: ['mural', 'ideias'] }, ABA = { mural: 'Mural', resp: 'Quem faz o quê', ideias: 'Ideias', criativos: 'Pedidos de criativos', metricas: 'Métricas' };
  const QUADRO = [['ideia', 'Ideias'], ['testar', 'Vale testar'], ['fazer', 'Vamos fazer']], ETAPA = [['pedido', 'Pedido'], ['fazendo', 'Fazendo'], ['aprovar', 'Para aprovar'], ['pronto', 'Pronto']], TIPO = ['Vídeo', 'Imagem', 'Carrossel', 'Stories', 'Anúncio', 'Outro'];
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), ymd = d => d.toLocaleDateString('sv-SE'), hoje = () => ymd(new Date()), mais = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }, dm = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '';
  const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), inteiro = v => Math.round(v).toLocaleString('pt-BR'), num = v => Number.isFinite(+v) ? +v : 0;
  const lista = (a, t) => itens().filter(x => x.id.startsWith(a + '.' + t + '.')).sort((x, y) => (y.at || 0) - (x.at || 0)), chave = id => 'esp/' + id;
  const meu = x => x.por === eu().uid, posso = x => meu(x) || !visita && (area !== 'vini' || !!podeTudo && podeTudo()), link = u => { try { const x = new URL(u); return ['http:', 'https:'].includes(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
  const autor = x => h(x.nome || 'Alguém') + (x.at ? ', ' + dm(ymd(new Date(x.at))) : '');
  const op = (l, s) => l.map(([k, n]) => `<option value="${h(k)}" ${k === s ? 'selected' : ''}>${h(n)}</option>`).join('');
  const carimbo = () => ({ por: eu().uid, nome: eu().nome, at: Date.now() });
  let periodo = 7, diaF = '', cx = null, area = '', aba = '';

  // ---------- formulários ----------
  const FORM = {
    mural: () => `<form data-f="mural" class="e-form"><label class="c">Recado<textarea name="t" rows="2" required maxlength="400" placeholder="Um aviso, uma agenda, uma frase"></textarea></label><div class="lin"><label class="c">Link, se tiver<input name="link" type="url" maxlength="400" placeholder="https://"></label><label class="c">Cor<select name="cor">${op([['0', 'Amarelo'], ['1', 'Rosa'], ['2', 'Azul'], ['3', 'Verde']], '0')}</select></label><button class="b p">Colocar no mural</button></div></form>`,
    ideias: () => `<form data-f="ideia" class="e-form"><label class="c">Sua ideia<textarea name="t" rows="2" required maxlength="400" placeholder="Escreva uma ideia por papel"></textarea></label><div class="lin"><button class="b p">Colocar a ideia</button></div></form>`,
    resp: () => `<form data-f="resp" class="e-form"><label class="c">O que precisa ser cuidado<input name="t" required maxlength="160" placeholder="Organizar a mesa do café"></label><div class="lin"><label class="c">Quem cuida<select name="quem"><option value="">Toda a equipe</option>${op(equipe(area).map(n => [n, n]), '')}</select></label><button class="b p">Colocar</button></div></form>`,
    criativos: () => `<details class="e-novo"><summary class="b p">Pedir um criativo</summary><form data-f="criativo" class="e-form"><label class="c">O que você precisa<input name="titulo" required maxlength="120" placeholder="Vídeo do sax novo para anúncio"></label><div class="tres"><label class="c">Empresa<select name="empresa">${op([['', 'Todas'], ...empresas().map(x => [x.n, x.n])], '')}</select></label><label class="c">Formato<select name="tipo">${op(TIPO.map(x => [x, x]), 'Vídeo')}</select></label><label class="c">Prazo<input name="prazo" type="date" min="${hoje()}"></label></div><label class="c">Detalhes<textarea name="detalhe" rows="3" maxlength="1500" placeholder="Objetivo, público, frase principal"></textarea></label><label class="c">Link de referência<input name="link" type="url" maxlength="400" placeholder="https://"></label><div class="lin"><button class="b p">Enviar pedido</button></div></form></details>`,
    metricas: () => {
      const d = diaF || hoje(), emp = empresas(); return `<form data-f="metricas" class="e-form sec"><div class="cab"><div><h2>Preencher o dia</h2><p>Escreva quantos contatos chegaram e quanto custou cada um. Se errar, é só salvar de novo.</p></div><label class="c">Dia<input type="date" name="dia" required max="${hoje()}" value="${d}"></label></div>
      <div class="e-linhas">${emp.map(x => { const r = registro(d, x.k) || {}; return `<div class="e-linha"><b>${h(x.n)}</b><label class="c">Contatos<input name="c-${h(x.k)}" inputmode="numeric" maxlength="7" value="${r.contatos ?? ''}" placeholder="0"></label><label class="c">Custo por contato<input name="v-${h(x.k)}" inputmode="decimal" maxlength="10" value="${r.custo !== undefined ? String(r.custo).replace('.', ',') : ''}" placeholder="R$ 0,00"></label></div>`; }).join('') || '<p class="vazio">Cadastre a primeira empresa abaixo.</p>'}</div>
      <div class="lin"><button class="b p">Salvar o dia</button></div></form>`;
    }
  };
  const empresas = () => lista('mktext', 'emp').filter(x => !x.fora).map(x => ({ ...x, k: x.id.split('.')[2] })).sort((a, b) => (a.ordem || 99) - (b.ordem || 99) || a.n.localeCompare(b.n));
  const registro = (d, k) => itens().find(x => x.id === `mktext.dia.${d}_${k}`);

  // ---------- listas ----------
  const tirar = (x, t = 'Tirar') => posso(x) && (meu(x) || !visita) ? `<button type="button" class="b s" data-e="tira" data-id="${h(x.id)}">${t}</button>` : '';
  const ver = (x, t = 'Abrir link') => link(x.link) ? `<a class="b s" href="${h(link(x.link))}" target="_blank" rel="noopener noreferrer">${t}</a>` : '';
  const LISTA = {
    mural: () => { const l = lista(area, 'mural'); return l.length ? `<div class="e-mural">${l.map(x => `<article class="e-papel e-c${num(x.cor) % 4}"><p>${h(x.t)}</p><small>${autor(x)}</small><div class="lin">${ver(x)}${tirar(x)}</div></article>`).join('')}</div>` : '<p class="vazio">O mural está vazio. Coloque o primeiro recado.</p>'; },
    ideias: () => `<div class="e-quadros">${QUADRO.map(([k, n]) => { const l = lista(area, 'ideia').filter(x => (x.q || 'ideia') === k).sort((a, b) => votos(b) - votos(a)); return `<section class="col"><h2>${n}<span>${l.length}</span></h2>${l.map(x => `<article class="e-papel e-c${QUADRO.findIndex(q => q[0] === k) + 1}"><p>${h(x.t)}</p><small>${autor(x)}</small><div class="lin"><button type="button" class="b s" data-e="voto" data-id="${h(x.id)}" aria-pressed="${!!(x.votos || {})[eu().uid]}">Gostei${votos(x) ? ' ' + votos(x) : ''}</button>${posso(x) ? `<select class="inp" data-e="quadro" data-id="${h(x.id)}" aria-label="Mudar de quadro">${op(QUADRO, k)}</select>` : ''}${tirar(x)}</div></article>`).join('') || `<p class="dicaq">${k === 'ideia' ? 'As ideias novas entram aqui.' : k === 'testar' ? 'Passe para cá o que vale um teste.' : 'O que foi decidido fica aqui.'}</p>`}</section>`; }).join('')}</div>`,
    resp: () => { const l = lista(area, 'resp').sort((a, b) => !!a.ok - !!b.ok); return l.length ? `<ul class="lista e-resp">${l.map(x => `<li class="${x.ok ? 'ok' : ''}"><input type="checkbox" data-e="feito" data-id="${h(x.id)}" ${x.ok ? 'checked' : ''} aria-label="Feito: ${h(x.t)}"><div><b>${h(x.t)}</b><span class="mut">${h(x.quem || 'Toda a equipe')}. Colocado por ${autor(x)}</span></div>${tirar(x)}</li>`).join('')}</ul>` : '<p class="vazio">Escreva aqui quem cuida de cada coisa no setor.</p>'; },
    criativos: () => `<div class="e-quadros q4">${ETAPA.map(([k, n]) => { const l = lista('mktext', 'criativo').filter(x => x.st === k).sort((a, b) => (a.prazo || '9').localeCompare(b.prazo || '9')); return `<section class="col"><h2>${n}<span>${l.length}</span></h2>${l.slice(0, 40).map(x => { const tarde = x.prazo && x.prazo < hoje() && k !== 'pronto'; return `<article class="e-papel e-c${k === 'pronto' ? 3 : k === 'aprovar' ? 2 : 0}"><b>${h(x.titulo)}</b><small>${[x.tipo, x.empresa || 'Todas as empresas'].filter(Boolean).map(h).join(', ')}</small>${x.prazo ? `<small class="${tarde ? 'e-tarde' : ''}">${tarde ? 'Atrasado, era ' : 'Até '}${dm(x.prazo)}</small>` : ''}${x.detalhe ? `<p>${h(x.detalhe)}</p>` : ''}<small>Pedido por ${autor(x)}</small><div class="lin"><select class="inp" data-e="etapa" data-id="${h(x.id)}" aria-label="Etapa do criativo">${op(ETAPA, k)}</select>${ver(x, 'Referência')}${link(x.entrega) ? `<a class="b s g" href="${h(link(x.entrega))}" target="_blank" rel="noopener noreferrer">Ver criativo</a>` : ''}<button type="button" class="b s" data-e="entrega" data-id="${h(x.id)}">${x.entrega ? 'Trocar link' : 'Pôr link do criativo'}</button>${tirar(x)}</div></article>`; }).join('') || `<p class="dicaq">Nada aqui.</p>`}</section>`; }).join('')}</div>`,
    metricas
  };
  const votos = x => Object.values(x.votos || {}).filter(Boolean).length;
  const soma = l => { const c = l.reduce((a, x) => a + num(x.contatos), 0), g = l.reduce((a, x) => a + num(x.contatos) * num(x.custo), 0); return { c, g, m: c ? g / c : 0 }; };
  function metricas() {
    const emp = empresas(), fim = hoje(), dias = Array.from({ length: periodo }, (_, i) => mais(fim, i - periodo + 1)), todos = lista('mktext', 'dia').filter(x => x.dia >= dias[0] && x.dia <= fim && emp.some(e => e.k === x.emp)), t = soma(todos);
    const falta = emp.filter(e => !registro(hoje(), e.k)), mxC = Math.max(1, ...todos.map(x => num(x.contatos))), mxV = Math.max(.01, ...todos.map(x => num(x.custo)));
    const barras = (l, f, mx, fmt, n) => `<div class="e-graf" role="img" aria-label="${h(n)}">${dias.map(d => { const x = l.find(q => q.dia === d), v = x ? num(x[f]) : 0; return `<i title="${dm(d)}: ${x ? fmt(v) : 'não preenchido'}" class="${x ? '' : 'vz'}"><b style="height:${x ? Math.max(v ? 3 : 0, v / mx * 100) : 0}%"></b></i>`; }).join('')}</div>`;
    const tile = (n, v, s) => `<div class="e-num"><span>${n}</span><strong>${v}</strong><small>${s}</small></div>`;
    return `<section class="sec"><div class="lin">${[7, 15, 30].map(n => `<button type="button" class="b s ${periodo === n ? 'on' : ''}" aria-pressed="${periodo === n}" data-e="periodo" data-n="${n}">Últimos ${n} dias</button>`).join('')}</div>
    ${emp.length && falta.length ? `<p class="e-falta"><b>Falta preencher hoje:</b> ${falta.map(x => h(x.n)).join(', ')}.</p>` : emp.length ? '<p class="e-certo">Tudo preenchido hoje.</p>' : ''}
    <div class="e-nums">${tile('Contatos', inteiro(t.c), `média de ${inteiro(t.c / periodo)} por dia`)}${tile('Custo por contato', t.c ? reais(t.m) : 'sem dados', 'média do período')}${tile('Investido', reais(t.g), 'contatos vezes custo')}</div></section>
    ${todos.length ? `<div class="e-emps">${emp.map(e => { const l = todos.filter(x => x.emp === e.k), s = soma(l); return `<section class="sec"><h2>${h(e.n)}</h2>${l.length ? `<div class="e-par"><div><p><b>${inteiro(s.c)}</b> contatos</p>${barras(l, 'contatos', mxC, v => inteiro(v) + ' contatos', 'Contatos por dia de ' + e.n)}</div><div><p><b>${reais(s.m)}</b> por contato</p>${barras(l, 'custo', mxV, reais, 'Custo por contato em cada dia de ' + e.n)}</div></div><p class="e-eixo"><span>${dm(dias[0])}</span><span>hoje</span></p>` : '<p class="vazio">Nada preenchido neste período.</p>'}</section>`; }).join('')}</div><p class="mut">As barras de todas as empresas usam a mesma escala. Passe o mouse para ver o dia.</p>
    <section class="sec"><h2>Comparar as empresas</h2><div style="overflow-x:auto"><table class="stack"><thead><tr><th>Empresa</th><th>Contatos</th><th>Custo por contato</th><th>Investido</th><th>Dias preenchidos</th></tr></thead><tbody>${emp.map(e => { const l = todos.filter(x => x.emp === e.k), s = soma(l); return `<tr><td><b>${h(e.n)}</b></td><td>${inteiro(s.c)}</td><td>${s.c ? reais(s.m) : 'sem dados'}</td><td>${reais(s.g)}</td><td>${l.length} de ${periodo}</td></tr>`; }).join('')}</tbody></table></div>
    <details><summary>Ver dia a dia</summary><div style="overflow-x:auto"><table class="stack"><thead><tr><th>Dia</th><th>Empresa</th><th>Contatos</th><th>Custo por contato</th><th>Quem preencheu</th></tr></thead><tbody>${todos.sort((a, b) => b.dia.localeCompare(a.dia) || a.emp.localeCompare(b.emp)).map(x => `<tr><td>${dm(x.dia)}</td><td>${h(emp.find(e => e.k === x.emp).n)}</td><td>${inteiro(num(x.contatos))}</td><td>${reais(num(x.custo))}</td><td>${h(x.nome || '')}</td></tr>`).join('')}</tbody></table></div></details></section>` : '<p class="vazio">Nada preenchido neste período. Preencha o primeiro dia e os gráficos aparecem aqui.</p>'}
    <details class="sec"><summary>Empresas</summary><ul class="lista">${emp.map(x => `<li><div><b>${h(x.n)}</b></div><button type="button" class="b s" data-e="emp-fora" data-id="${h(x.id)}">Esconder</button></li>`).join('')}</ul><form data-f="emp" class="lin"><label class="c">Nova empresa<input name="n" required maxlength="40"></label><button class="b">Adicionar</button></form></details>`;
  }

  // ---------- pintar: o formulário só muda quando troca a aba, para ninguém perder o que está escrevendo ----------
  function monta(el, a, t) { cx = el; area = a; aba = ABAS[a].includes(t) ? t : ABAS[a][0]; cx.className = 'espaco'; cx.innerHTML = `<div class="abas" role="tablist">${ABAS[a].map(k => `<button type="button" role="tab" aria-selected="${k === aba}" data-e="aba" data-t="${k}">${ABA[k]}</button>`).join('')}</div><div class="e-topo"></div><div class="e-lista"></div>`; if (!cx.ligado) { cx.ligado = true; cx.addEventListener('click', clica); cx.addEventListener('change', troca); cx.addEventListener('submit', envia); cx.addEventListener('focusout', () => setTimeout(pinta, 200)); } topo(); pinta(true); }
  const topo = () => { const e = cx.querySelector('.e-topo'); e.innerHTML = FORM[aba](); e.dataset.k = assina(); };
  // o formulário das métricas acompanha a lista de empresas e o que outra pessoa salvou no mesmo dia
  const assina = () => aba === 'metricas' ? JSON.stringify(empresas().map(x => [x.k, x.n, (registro(diaF || hoje(), x.k) || {}).at])) : aba === 'criativos' ? empresas().map(x => x.n).join() : '';
  function pinta(forca) {
    if (!cx || !cx.isConnected) return; const l = cx.querySelector('.e-lista'), t = cx.querySelector('.e-topo'), f = document.activeElement;
    if (t.dataset.k !== assina() && !t.contains(f) && !t.querySelector('details[open]')) topo();
    if (!forca && l.contains(f) && /INPUT|SELECT|TEXTAREA/.test(f.tagName)) return; const n = LISTA[aba](); if (l.k === n) return; const ab = [...l.querySelectorAll('details')].map(d => d.open); l.k = n; l.innerHTML = n; if (!forca) l.querySelectorAll('details').forEach((d, i) => { d.open = !!ab[i]; });
  }
  const acha = id => itens().find(x => x.id === id);
  async function clica(e) {
    const b = e.target.closest('button[data-e]'); if (!b) return; const k = b.dataset.e, x = acha(b.dataset.id);
    if (k === 'aba') { diaF = ''; return monta(cx, area, b.dataset.t); } if (k === 'periodo') { periodo = +b.dataset.n; return pinta(true); }
    if (!x) return; if (k === 'voto') return grava('upd', chave(x.id), { votos: { [eu().uid]: (x.votos || {})[eu().uid] ? null : true } });
    if (k === 'tira') { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Tirar mesmo?'; return; } return grava('del', chave(x.id)); }
    if (k === 'emp-fora') { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Esconder mesmo?'; return; } if (await grava('upd', chave(x.id), { fora: true })) toast('Escondida. Os números antigos continuam guardados.'); return; }
    if (k === 'entrega') { const d = b.closest('.lin'); d.innerHTML = `<form data-f="entrega" data-id="${h(x.id)}" class="lin"><label class="c">Link do criativo<input name="entrega" type="url" required maxlength="400" placeholder="https://" value="${h(x.entrega || '')}"></label><button class="b s p">Salvar</button></form>`; d.querySelector('input').focus(); }
  }
  function troca(e) { const s = e.target, k = s.dataset.e; if (s.name === 'dia') { diaF = s.value > hoje() ? hoje() : s.value; s.blur(); return topo(); } if (k === 'feito') { s.blur(); grava('upd', chave(s.dataset.id), { ok: s.checked }); } if (k === 'quadro') { s.blur(); grava('upd', chave(s.dataset.id), { q: s.value }); } if (k === 'etapa') { s.blur(); grava('upd', chave(s.dataset.id), { st: s.value }); } }
  async function envia(e) {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), k = f.dataset.f, bt = f.querySelector('button:not([type=button])'); if (bt.disabled) return; bt.disabled = true; let ok = false;
    for (const c of ['link', 'entrega']) if (d[c] && !link(d[c])) { bt.disabled = false; return toast('Este link não abre. Copie o endereço inteiro, começando com https://'); }
    if (k === 'mural') ok = await grava('set', chave(`${area}.mural.${novoId()}`), { ...carimbo(), t: d.t.trim(), link: d.link || '', cor: +d.cor });
    if (k === 'ideia') ok = await grava('set', chave(`${area}.ideia.${novoId()}`), { ...carimbo(), t: d.t.trim(), q: 'ideia', votos: {} });
    if (k === 'resp') ok = await grava('set', chave(`${area}.resp.${novoId()}`), { ...carimbo(), t: d.t.trim(), quem: d.quem, ok: false });
    if (k === 'criativo') ok = await grava('set', chave(`mktext.criativo.${novoId()}`), { ...carimbo(), titulo: d.titulo.trim(), empresa: d.empresa, tipo: d.tipo, prazo: d.prazo, detalhe: d.detalhe.trim(), link: d.link || '', st: 'pedido' });
    if (k === 'entrega') { ok = await grava('upd', chave(f.dataset.id), { entrega: d.entrega }); bt.blur(); pinta(true); if (ok) toast('Link salvo.'); return; }
    if (k === 'emp') { const n = d.n.trim(), v = lista('mktext', 'emp').find(x => x.n.toLowerCase() === n.toLowerCase()); ok = v ? await grava('upd', chave(v.id), { fora: false }) : await grava('set', chave('mktext.emp.' + novoId()), { ...carimbo(), n }); }
    if (k === 'metricas') {
      const l = []; for (const x of empresas()) { const c = (d['c-' + x.k] || '').trim(), v = (d['v-' + x.k] || '').replace(/[R$\s]/g, ''); if (!c && !v) continue; const cn = Number(c.replace(/\./g, '')), vn = Number(v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : v || 0); if (!c || !Number.isInteger(cn) || cn < 0 || !Number.isFinite(vn) || vn < 0) { bt.disabled = false; return toast(`Confira os números de ${x.n}. Contatos é um número inteiro e o custo é em reais.`); } if (cn && !v) { bt.disabled = false; return toast(`Falta o custo por contato de ${x.n}.`); } l.push([x, cn, Math.round(vn * 100) / 100]); }
      if (!l.length) { bt.disabled = false; return toast('Preencha pelo menos uma empresa.'); } ok = true; for (const [x, contatos, custo] of l) ok = await grava('set', chave(`mktext.dia.${d.dia}_${x.k}`), { ...carimbo(), dia: d.dia, emp: x.k, contatos, custo }) && ok;
      bt.disabled = false; bt.blur(); if (ok) toast('Dia ' + dm(d.dia) + ' salvo.'); return pinta(true);
    }
    bt.disabled = false; if (!ok) return; if (document.activeElement && f.contains(document.activeElement)) document.activeElement.blur(); if (k === 'criativo') { f.closest('details').open = false; toast('Pedido enviado.'); } f.reset(); pinta(true);
  }

  // ---------- janela aberta em cima do mapa ----------
  let dl = null;
  function abre(a, t) {
    if (!ABAS[a] || !pronto(a)) return toast('Este quadro é só de quem trabalha aqui.');
    if (!dl) { dl = document.createElement('dialog'); dl.id = 'esp'; document.body.append(dl); dl.addEventListener('click', e => { if (e.target === dl || e.target.closest('.e-x')) dl.close(); }); dl.addEventListener('close', () => { if (cx && dl.contains(cx)) cx = null; }); }
    dl.innerHTML = `<div class="e-cab"><h2>${NOME[a]}</h2><button type="button" class="b e-x">Fechar</button></div><div></div>`; monta(dl.lastChild, a, t); if (!dl.open) dl.showModal();
  }
  // botões do mapa: aparecem quando a pessoa está dentro da área
  function atalhos(el, a) { const k = ABAS[a] && pronto(a) ? a : ''; if (el.dataset.k === k) return; el.dataset.k = k; el.hidden = !k; el.innerHTML = k ? ABAS[a].map(t => `<button type="button" class="b s" data-q="${t}">${ABA[t]}</button>`).join('') : ''; el.onclick = e => { const b = e.target.closest('[data-q]'); if (b) abre(a, b.dataset.q); }; }
  return { monta, pinta: () => pinta(), abre, atalhos, aberto: () => !!dl && dl.open, NOME };
};
