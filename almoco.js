// Espaço do almoço: pede o horário do ponto, conta o tempo e tem os minijogos.
// O banco confere o horário de novo; aqui é a tela.
window.fazAlmoco = ({ S, h, P, eu, chefe, gestor, abre, dlg, fim, grava, toast, ir, mapa, view, vendoComo, meuSt, hoje, cara, ls, soltaChat }) => {
  const ABRE = '10:30', FECHA = '16:00', MAX = 120, $ = q => document.querySelector(q);
  const min = t => +t.slice(0, 2) * 60 + +t.slice(3), hm = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'), ja = () => new Date().toTimeString().slice(0, 5);
  const doc = i => { const d = S.almoco[i || eu()]; return d && d.dia === hoje() ? d : null; };
  const falta = t => { if (!t) return 0; const f = new Date(); f.setHours(+t.slice(0, 2), +t.slice(3), 0, 0); return Math.max(0, f - Date.now()); };
  // passe: o gestor autoriza a entrada fora do horário, clicando na pessoa
  // vale uma entrada só: quem entrou e saiu perde, e o banco só deixa o gestor criar outra
  const onde = () => mapa() && mapa().pos(eu()) || Vivo.onde(eu()), noPasse = i => { const d = S.passe[i || eu()]; return d && d.dia === hoje() && falta(d.almoco) ? d : null; };
  const saiuDele = d => { const o = d.entrou && onde(); return !!o && !Mapa.naPraca(Math.round(o.x), Math.round(o.y)); };
  const passe = i => { const d = noPasse(i); return d && !((!i || i === eu()) && saiuDele(d)) ? d.almoco : ''; };
  let gastando = 0, forade = 0;
  function gasta() {
    const d = noPasse(); if (!d || gestor() || Date.now() - gastando < 4000) return; const o = onde(); if (!o) return; const dentro = Mapa.naPraca(Math.round(o.x), Math.round(o.y));
    if (!d.entrou) { if (dentro && la() && !falta((doc() || {}).volta)) { gastando = Date.now(); grava('upd', 'passe/' + eu(), { entrou: true }, true); } return; }
    if (dentro) { forade = 0; return; } if (++forade < 2) return; forade = 0; gastando = Date.now(); grava('del', 'passe/' + eu(), undefined, true).then(ok => { if (ok !== false && !falta((doc() || {}).volta)) toast(`Você saiu do almoço. Para entrar de novo, peça ao ${chefe().name}.`); });
  }
  const resta = () => Math.max(falta((doc() || {}).volta), falta(passe()));
  let tinha = null; const dizAte = t => t === '23:59' ? 'o fim do dia' : t;
  const cartao = i => { const a = passe(i), d = doc(i), no = d && falta(d.volta); return `<h3>Entrada no almoço</h3>${a ? `<p><b>Autorizado até ${h(dizAte(a))}.</b> ${noPasse(i).entrou ? 'Já entrou. Se sair, perde o acesso.' : 'Ainda não entrou.'}</p><div class="lin"><button type="button" class="b s" data-a="passe-tira" data-id="${h(i)}">Tirar autorização</button></div>` : `<p class="mut">${no ? `Está no almoço até ${h(d.volta)}. Quer dar mais tempo?` : 'Autorize a entrada fora do horário. Vale para uma entrada: se a pessoa sair, só você libera de novo.'}</p><div class="lin">${[[30, 'Autorizar 30 minutos'], [60, 'Autorizar 1 hora'], [0, 'Autorizar o dia todo']].map(([m, n]) => `<button type="button" class="b s" data-a="passe-da" data-id="${h(i)}" data-m="${m}">${n}</button>`).join('')}</div>`}`; };
  let livre = false, dentroJa = false, avisou = '', forca = 0;
  const pode = () => vendoComo() || livre && gestor() || resta() > 0;
  const la = () => { const o = Vivo.onde(eu()); return !!o && Mapa.naPraca(o.x, o.y); };
  const entra = () => { if (view() !== 'escritorio') ir('escritorio'); setTimeout(() => mapa() && mapa().setor(44, 68), 350); };

  // ---------- entrada: hora do ponto ----------
  const quemFoi = () => { const l = S.people.map(p => [p, doc(p.id)]).filter(x => x[1]).sort((a, b) => a[1].saida.localeCompare(b[1].saida)); return `<h3>Almoço de hoje</h3>${l.length ? `<ul class="lista">${l.map(([p, d]) => `<li>${cara(p)}<div><b>${h(p.name)}</b><span class="mut">${h(d.saida)} até ${h(d.volta)}</span></div><button type="button" class="b s" data-a="alm-solta" data-id="${h(p.id)}">Liberar de novo</button></li>`).join('')}</ul>` : '<p class="mut">Ninguém marcou ainda.</p>'}`; };
  function pede(corrige) {
    if (dlg.open) return; if (pode() && !corrige) return entra(); const d = doc(), n = ja(), g = gestor(), cedo = n < ABRE || n >= FECHA, so = g ? '<button type="button" class="b" data-a="alm-livre">Entrar sem marcar</button>' : '', lista = g ? quemFoi() : '';
    if (d && !corrige && !resta()) return abre(`<div class="cx"><h2>Seu almoço de hoje terminou</h2><p>Você marcou das ${h(d.saida)} às ${h(d.volta)}. O espaço abre de novo amanhã.</p>${g ? '' : `<p class="mut">Precisa entrar de novo? Peça ao ${h(chefe().name)} para autorizar.</p>`}${lista}<div class="fim">${so}<button class="b p" data-a="fecha">Fechar</button></div></div>`);
    if (cedo) return abre(`<div class="cx"><h2>O espaço do almoço está fechado</h2><p>Ele abre das ${ABRE} às ${FECHA}, só para quem está no horário de almoço.</p>${g ? '' : `<p class="mut">Precisa entrar agora? Peça ao ${h(chefe().name)} para autorizar.</p>`}${lista}<div class="fim">${so}<button class="b p" data-a="fecha">Fechar</button></div></div>`);
    abre(`<form><h2>${corrige ? 'Corrigir o horário' : 'Hora do almoço'}</h2><p>Escreva os horários do seu ponto. O tempo aparece no alto da tela e, quando acabar, você volta para a sua mesa.</p><div class="tres" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))"><label class="c">Bati o ponto para sair<input type="time" name="saida" required min="${ABRE}" max="${FECHA}" value="${corrige && d ? d.saida : n}"></label><label class="c">Fim do almoço<input type="time" name="volta" required min="${ABRE}" max="${FECHA}" value="${corrige && d ? d.volta : hm(Math.min(min(n) + 60, min(FECHA)))}"></label></div><p class="mut">Uma vez por dia. Dá para corrigir nos primeiros 10 minutos. O ${h(chefe().name)} vê estes horários.</p>${fim(corrige ? 'Salvar' : 'Entrar', so)}</form>${lista}`, async x => {
      const a = min(x.saida), b = min(x.volta), ag = min(ja()), e = b <= a ? 'O fim precisa ser depois da saída.' : b - a < 15 ? 'O almoço precisa ter pelo menos 15 minutos.' : b - a > MAX ? 'O almoço pode ter no máximo 2 horas.' : x.saida < ABRE || x.volta > FECHA ? `O almoço vai das ${ABRE} às ${FECHA}.` : a > ag + 5 ? 'Você ainda não saiu para o almoço. Volte aqui quando bater o ponto.' : b <= ag ? 'Este horário já passou.' : '';
      if (e) { toast(e); return false; } if (!await grava('set', 'almoco/' + eu(), { dia: hoje(), saida: x.saida, volta: x.volta, at: corrige && d ? d.at : Date.now() }, true)) return false;
      avisou = ''; meuSt({ st: 'pausa', doing: 'No almoço até ' + x.volta }, true); if (!corrige) entra();
    });
  }

  // ---------- cronômetro ----------
  const rel = document.createElement('div'); rel.id = 'relogio'; rel.hidden = true; rel.setAttribute('role', 'timer');
  const texto = () => { const s = Math.ceil(resta() / 1000), m = Math.floor(s / 60); return (m >= 60 ? Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  const poe = () => { const p = $('#topo'); if (p && rel.parentNode !== p) p.append(rel); };
  function sai(diz) {
    if (dlg.open && dlg.querySelector('.jogo,.pratos')) dlg.close(); Vivo.prato(''); const s = Mapa.seats.find(x => x.id === P(eu()).desk) || { x: 29, y: 19 };
    if (mapa()) mapa().goTo(s.x, s.y); else Vivo.anda(s.x, s.y); meuSt({ st: 'livre', doing: '', x: s.x, y: s.y }, true); dentroJa = false; livre = false; if (diz) { toast(diz); [660, 520].forEach((f, i) => Mapa.tone(f, i * .25, .5)); }
  }
  function tique() {
    if (!Vivo.ativo() || vendoComo()) { rel.hidden = true; return; } poe();
    gasta(); const ps = passe(); if (tinha !== ps) { const era = tinha; tinha = ps; avisou = ''; if (ps && !gestor() && !noPasse().entrou && (era !== null || ls.get('passe') !== String(noPasse().at))) { ls.set('passe', noPasse().at); toast(`O ${chefe().name} autorizou sua entrada no almoço até ${dizAte(ps)}. Se sair, perde o acesso.`); Mapa.tone(660, 0, .3); } }
     const dentro = la(), r = resta();
    if (dentro && !pode()) { if (dentroJa) return sai('Seu tempo no almoço terminou. Bom trabalho! Estou levando você para a sua mesa.'); if (++forca > 2) { forca = 0; sai(''); } return; } forca = 0; dentroJa = dentro && pode();
    const ver = dentro && r > 0; rel.hidden = !ver; document.body.classList.toggle('no-almoco', dentro); if (!ver) return;
    const t = texto(), k = r < 3e5; if (rel.dataset.t !== t) { rel.dataset.t = t; rel.innerHTML = `<span>Almoço acaba em</span><b>${t}</b>`; rel.classList.toggle('acaba', k); document.querySelectorAll('.rel-al').forEach(e => { e.textContent = 'Almoço: ' + t; }); }
    const q = r < 6e4 ? '1' : k ? '5' : ''; if (q && avisou !== q) { avisou = q; toast(q === '1' ? 'Falta menos de 1 minuto para o fim do almoço.' : 'Faltam 5 minutos para o fim do almoço.'); Mapa.tone(660, 0, .3); }
  }
  setInterval(tique, 1000);

  // ---------- prato ----------
  const NP = { arroz: 'Arroz e feijão', salada: 'Salada', massa: 'Massa', pizza: 'Pizza', lanche: 'Lanche', marmita: 'Marmita', fruta: 'Fruta', cafe: 'Café' };
  const prato = () => abre(`<div class="cx"><h2>O que tem no seu prato?</h2><p>Aparece ao lado do seu nome para quem está por perto.</p><div class="pratos">${Object.entries(NP).map(([k, n]) => `<button type="button" class="b" data-j="prato" data-k="${k}"><i>${Vivo.pratos[k]}</i>${n}</button>`).join('')}</div><div class="fim"><button type="button" class="b" data-j="prato" data-k="">Tirar o prato</button><button type="button" class="b" data-a="fecha">Fechar</button></div></div>`);

  // ---------- minijogos ----------
  const JG = { velha: { n: 'Jogo da velha', c: 3, l: 3, m: 3, t: 'Três em linha ganham.' }, quatro: { n: 'Quatro em linha', c: 7, l: 6, m: 4, cai: true, t: 'Escolha a coluna. Quatro em linha ganham.' } };
  let g = null, conv = null, cham = null, so = null;
  const manda = (u, d) => Vivo.jogo(u, d).catch(() => { }), cab = n => `<div class="lin"><h2 style="flex:1">${n}</h2><span class="rel-al tag" ${resta() ? '' : 'hidden'}>Almoço: ${texto()}</span></div>`;
  const dir = [[1, 0], [0, 1], [1, 1], [1, -1]];
  function ganhou(b, j) { const { c, l, m } = JG[j]; for (let y = 0; y < l; y++) for (let x = 0; x < c; x++) { const v = b[y * c + x]; if (v) for (const [dx, dy] of dir) { const f = []; for (let i = 0; i < m; i++) { const X = x + dx * i, Y = y + dy * i; if (X < 0 || X >= c || Y < 0 || Y >= l || b[Y * c + X] !== v) break; f.push(Y * c + X); } if (f.length === m) return { v, f }; } } return b.every(Boolean) ? { v: 0, f: [] } : null; }
  const cai = (b, j, i) => { const q = JG[j]; if (!Number.isInteger(i) || i < 0 || i >= q.c * q.l) return -1; if (!q.cai) return b[i] ? -1 : i; for (let y = q.l - 1; y >= 0; y--) if (!b[y * q.c + i % q.c]) return y * q.c + i % q.c; return -1; };
  const nomeJ = v => v === g.meu ? 'Você' : g.u ? Vivo.nome(g.u) : 'Computador';
  function menu(j) {
    solta(); const l = Vivo.naPraca(), jj = JG[j] ? j : '';
    abre(`<div class="cx jogo">${cab(jj ? JG[jj].n : 'Jogos')}<p>${jj ? JG[jj].t : 'Jogue com quem está no almoço ou sozinho.'}</p>${Object.entries(JG).filter(([k]) => !jj || k === jj).map(([k, q]) => `<section><h3>${jj ? 'Com quem?' : q.n}</h3><div class="lin">${l.map(p => `<button type="button" class="b s g" data-j="chama" data-k="${k}" data-u="${h(p.uid)}">${h(p.nome)}</button>`).join('')}<button type="button" class="b s" data-j="pc" data-k="${k}">Contra o computador</button></div></section>`).join('')}${l.length ? '' : '<p class="mut">Quando mais alguém entrar no almoço, o nome aparece aqui.</p>'}${jj ? '' : `<section><h3>Sozinho</h3><div class="lin"><button type="button" class="b s" data-j="memoria">Memória dos instrumentos</button><button type="button" class="b s" data-j="siga">Repita a melodia</button></div></section>`}<div class="fim">${jj ? '<button type="button" class="b" data-j="menu">Outros jogos</button>' : ''}<button type="button" class="b" data-a="fecha">Fechar</button></div></div>`);
  }
  function comeca(j, u, meu, k) { so = null; conv = null; g = { j, u, meu, k, b: Array(JG[j].c * JG[j].l).fill(0), vez: 1, n: 0, r: 0, f: null, quero: false, ele: false, pl: [0, 0] }; tab(true); }
  function tab(novo) {
    const q = JG[g.j], r = g.f, diz = r ? (r.v ? (r.v === g.meu ? 'Você ganhou!' : nomeJ(r.v) + ' ganhou.') : 'Deu empate.') : g.fora ? Vivo.nome(g.u) + ' saiu do jogo.' : g.vez === g.meu ? 'Sua vez.' : 'Vez de ' + nomeJ(g.vez) + '.';
    const t = `<div class="cx jogo">${cab(q.n)}<p role="status"><b>${h(diz)}</b> ${g.ele && !g.quero && !g.fora ? h(Vivo.nome(g.u)) + ' quer jogar de novo.' : ''}${g.quero && !g.ele && g.u && !g.fora ? 'Esperando a resposta.' : ''}</p><div class="tab ${g.j}" style="--c:${q.c}">${g.b.map((v, i) => `<button type="button" data-j="joga" data-i="${i}" class="p${v}${r && r.f.includes(i) ? ' ok' : ''}" aria-label="${q.cai ? 'Coluna ' + (i % q.c + 1) : 'Casa ' + (i + 1)}${v ? ', ' + h(nomeJ(v)) : ''}" ${r || g.fora || g.vez !== g.meu || v && !q.cai ? 'disabled' : ''}>${q.cai ? '' : v === 1 ? '×' : v === 2 ? '○' : ''}</button>`).join('')}</div><p class="mut">Você ${g.pl[0]}, ${h(g.u ? Vivo.nome(g.u) : 'computador')} ${g.pl[1]}</p><div class="fim"><button type="button" class="b" data-j="menu">Outros jogos</button>${r && !g.fora && !g.quero ? '<button type="button" class="b p" data-j="outra">Jogar de novo</button>' : ''}</div></div>`;
    if (novo || !dlg.open) abre(t); else dlg.innerHTML = t;
  }
  function lance(i) { const c = cai(g.b, g.j, i); if (c < 0 || g.f) return false; g.b[c] = g.vez; g.n++; Mapa.tone(g.vez === 1 ? 440 : 554, 0, .18); g.f = ganhou(g.b, g.j); if (g.f) { if (g.f.v) g.pl[g.f.v === g.meu ? 0 : 1]++; if (g.f.v === g.meu) [523, 659, 784].forEach((f, k) => Mapa.tone(f, k * .12, .4)); } else g.vez = 3 - g.vez; tab(); return true; }
  // computador: ganha se der, bloqueia se precisar e prefere o meio
  function pc() {
    if (!g || g.u || g.f || g.vez === g.meu) return; const q = JG[g.j], ops = [...new Set(Array.from({ length: q.cai ? q.c : g.b.length }, (_, i) => cai(g.b, g.j, i)).filter(i => i >= 0))], tenta = v => ops.find(i => { const b = [...g.b]; b[i] = v; const r = ganhou(b, g.j); return r && r.v === v; });
    const meio = (q.c - 1) / 2, nota = i => { if (!q.cai) return (i === 4 ? 3 : i % 2 ? 0 : 1) + Math.random() * 2.4; const b = [...g.b]; b[i] = g.vez; const cima = i - q.c; let x = 3 - Math.abs(i % q.c - meio) + Math.random() * 2; if (cima >= 0) { b[cima] = g.meu; const r = ganhou(b, g.j); if (r && r.v === g.meu) x -= 20; } return x; };
    lance(tenta(g.vez) ?? tenta(g.meu) ?? ops.map(i => [nota(i), i]).sort((a, b) => b[0] - a[0])[0][1]);
  }
  function outra() { g.r++; Object.assign(g, { b: g.b.map(() => 0), n: 0, f: null, quero: false, ele: false, vez: g.r % 2 ? 2 : 1 }); tab(); if (!g.u && g.vez !== g.meu) setTimeout(pc, 600); }
  const solta = () => { if (g && g.u && !g.fora) manda(g.u, { a: 'sai', k: g.k }); if (conv) manda(conv.u, { a: 'desiste', k: conv.k }); g = conv = so = null; };

  const ped = document.createElement('div'); ped.id = 'jogo-ped'; ped.hidden = true; ped.setAttribute('role', 'alert'); document.body.append(ped);
  function pintaPed() { ped.hidden = !cham; if (cham) { ped.innerHTML = `<b>${h(Vivo.nome(cham.u))}</b><span>chamou você para ${h(JG[cham.j].n.toLowerCase())}</span><button type="button" class="b s g" data-j="topa">Jogar</button><button type="button" class="b s" data-j="nao">Agora não</button>`; } }
  // o que chega do outro jogador: só vale lance certo, na vez dele
  function chegou(u, d) {
    if (d.a === 'chama') { if (!JG[d.j] || typeof d.k !== 'string') return; if (!pode() || !la() || g && g.u && !g.f || conv || cham) return manda(u, { a: 'nao', k: d.k }); cham = { u, j: d.j, k: d.k, t: Date.now() }; Mapa.tone(660, 0, .3); return pintaPed(); }
    if (d.a === 'desiste') { if (cham && cham.u === u && cham.k === d.k) { cham = null; pintaPed(); } return; }
    if (conv && conv.u === u && conv.k === d.k) { if (d.a === 'topa') return comeca(conv.j, u, 1, conv.k); if (d.a === 'nao') { conv = null; toast(Vivo.nome(u) + ' não pode jogar agora.'); if (dlg.querySelector('.jogo')) menu(); } return; }
    if (!g || g.u !== u || g.k !== d.k) return;
    if (d.a === 'joga' && g.vez !== g.meu && d.n === g.n && d.r === g.r) lance(d.i);
    if (d.a === 'sai') { g.fora = true; tab(); } if (d.a === 'outra' && g.f && d.r === g.r) { g.ele = true; g.quero ? outra() : tab(); }
  }
  setInterval(() => { const ag = Date.now(); if (cham && ag - cham.t > 30000) { cham = null; pintaPed(); } if (conv && ag - conv.t > 33000) { toast(Vivo.nome(conv.u) + ' não respondeu.'); conv = null; if (dlg.querySelector('.jogo')) menu(); } if (g && g.u && !g.fora && !Vivo.online(Vivo._.gente.get(g.u)?.id)) { g.fora = true; tab(); } }, 1000);

  // memória: seis pares de instrumentos
  const INS = [['🎻', 'violino'], ['🎺', 'trompete'], ['🎷', 'saxofone'], ['🎹', 'teclado'], ['🥁', 'bateria'], ['🎸', 'guitarra']], mistura = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  function memoria(novo) { if (novo) { solta(); so = { t: 'memoria', c: mistura([...INS.keys(), ...INS.keys()]), ab: [], ok: [], n: 0 }; } const s = so, fimJ = s.ok.length === 12; abre(`<div class="cx jogo">${cab('Memória dos instrumentos')}<p role="status"><b>${fimJ ? `Você achou tudo em ${s.n} tentativas.` : 'Ache os pares.'}</b> ${ls.get('memo') ? 'Seu recorde: ' + h(ls.get('memo')) + '.' : ''}</p><div class="tab memo" style="--c:4">${s.c.map((v, i) => { const a = s.ab.includes(i) || s.ok.includes(i); return `<button type="button" data-j="vira" data-i="${i}" class="${a ? 'p1' : ''}${s.ok.includes(i) ? ' ok' : ''}" aria-label="${a ? INS[v][1] : 'Carta ' + (i + 1) + ' fechada'}">${a ? INS[v][0] : ''}</button>`; }).join('')}</div><div class="fim"><button type="button" class="b" data-j="menu">Outros jogos</button>${fimJ ? '<button type="button" class="b p" data-j="memoria">Jogar de novo</button>' : ''}</div></div>`); }
  function vira(i) { const s = so; if (!s || s.ab.length > 1 || s.ab.includes(i) || s.ok.includes(i)) return; s.ab.push(i); Mapa.tone([392, 440, 494, 523, 587, 659][s.c[i]], 0, .25); if (s.ab.length === 2) { s.n++; const [a, b] = s.ab; if (s.c[a] === s.c[b]) { s.ok.push(a, b); s.ab = []; if (s.ok.length === 12 && s.n < (+ls.get('memo') || 99)) ls.set('memo', s.n); } else setTimeout(() => { if (so === s && dlg.open) { s.ab = []; memoria(); } }, 900); } memoria(); }
  // repita a melodia
  const NT = [['Dó', 262, '#e24a4a'], ['Mi', 330, '#f0b94a'], ['Sol', 392, '#57c97b'], ['Si', 494, '#8fb7ff']];
  function siga(novo) { if (novo) { solta(); so = { t: 'siga', s: [], p: 0, toca: false, luz: -1 }; } const s = so; abre(`<div class="cx jogo">${cab('Repita a melodia')}<p role="status"><b>${s.fim ? `Fim! Você repetiu ${s.s.length - 1} ${s.s.length === 2 ? 'nota' : 'notas'}.` : !s.s.length ? 'Ouça as notas e toque na mesma ordem.' : s.toca ? 'Ouça...' : 'Sua vez.'}</b> ${ls.get('siga') ? 'Seu recorde: ' + h(ls.get('siga')) + '.' : ''}</p><div class="tab siga" style="--c:2">${NT.map(([n, , c], i) => `<button type="button" data-j="nota" data-i="${i}" style="--k:${c}" class="${s.luz === i ? 'luz' : ''}">${n}</button>`).join('')}</div><div class="fim"><button type="button" class="b" data-j="menu">Outros jogos</button>${!s.s.length || s.fim ? '<button type="button" class="b p" data-j="siga-vai">Começar</button>' : ''}</div></div>`); }
  const luz = (s, i, t = 260) => { s.luz = i; Mapa.tone(NT[i][1], 0, .4); siga(); setTimeout(() => { if (so === s && dlg.open) { s.luz = -1; siga(); } }, t); };
  function proxima(s) { s.s.push(Math.floor(Math.random() * 4)); s.p = 0; s.toca = true; siga(); s.s.forEach((n, i) => setTimeout(() => { if (so === s && dlg.open) luz(s, n); }, 500 + i * 520)); setTimeout(() => { if (so === s && dlg.open) { s.toca = false; siga(); } }, 500 + s.s.length * 520); }
  function nota(i) { const s = so; if (!s || s.toca || s.fim || !s.s.length) return; if (s.s[s.p] !== i) { s.fim = true; Mapa.tone(150, 0, .5); const r = s.s.length - 1; if (r > (+ls.get('siga') || 0)) ls.set('siga', r); return siga(); } s.p++; luz(s, i, 180); if (s.p === s.s.length) { s.toca = true; setTimeout(() => { if (so === s && dlg.open) proxima(s); }, 700); } }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-j]'); if (!b) return; const { j, k, u } = b.dataset, i = +b.dataset.i;
    if (j === 'prato') { Vivo.prato(k); dlg.close(); } if (j === 'menu') menu(); if (j === 'memoria') memoria(true); if (j === 'siga') siga(true); if (j === 'siga-vai') { so = { t: 'siga', s: [], p: 0, toca: false, luz: -1 }; proxima(so); } if (j === 'vira') vira(i); if (j === 'nota') nota(i);
    if (j === 'pc') { solta(); comeca(k, '', 1, ''); }
    if (j === 'chama') { solta(); conv = { u, j: k, k: crypto.randomUUID(), t: Date.now() }; manda(u, { a: 'chama', j: k, k: conv.k }); abre(`<div class="cx jogo">${cab(JG[k].n)}<p>Chamando ${h(Vivo.nome(u))}...</p><div class="fim"><button type="button" class="b" data-j="menu">Cancelar</button></div></div>`); }
    if (j === 'topa' && cham) { const c = cham; cham = null; pintaPed(); if (!pode()) return; solta(); manda(c.u, { a: 'topa', k: c.k }); comeca(c.j, c.u, 2, c.k); } if (j === 'nao' && cham) { manda(cham.u, { a: 'nao', k: cham.k }); cham = null; pintaPed(); }
    if (j === 'joga' && g && g.vez === g.meu && !g.f && !g.fora) { const n = g.n; if (lance(i)) { if (g.u) manda(g.u, { a: 'joga', k: g.k, i, n, r: g.r }); else setTimeout(pc, 450); } }
    if (j === 'outra' && g && g.f) { if (!g.u) return outra(); g.quero = true; manda(g.u, { a: 'outra', k: g.k, r: g.r }); g.ele ? outra() : tab(); }
  });
  dlg.addEventListener('close', solta);
  function jogar(q) { if (!pode()) return pede(); q === 'memoria' ? memoria(true) : q === 'siga' ? siga(true) : menu(q); }

  return {
    cartao, pede, pode, tique, poe, chegou, dentro: () => pode() && la(), ativo: () => resta() > 0,
    ponto: (t, a) => !pode() ? pede() : t === 'prato' ? prato() : t === 'papo' ? soltaChat() : jogar(t === 'jogo' ? a : ''),
    botoes: () => { const d = doc(); return [['prato', 'Escolher o prato'], ['jogos', 'Jogos'], ['papo', 'Papo do almoço'], ...(d && resta() && Date.now() - d.at < 59e4 ? [['corrige', 'Corrigir horário']] : []), ['sai', 'Sair do almoço']]; },
    faz: q => q === 'corrige' ? pede(true) : q === 'sai' ? sai('') : q === 'prato' ? prato() : q === 'papo' ? soltaChat() : jogar(''),
    acoes: {
      'passe-da': async b => { if (!gestor()) return; const i = b.dataset.id, m = +b.dataset.m, at = Math.max(min(ja()), falta((doc(i) || {}).volta) ? min(doc(i).volta) : 0), ate = m ? hm(Math.min(at + m, 1439)) : '23:59'; b.disabled = true; if (await grava('set', 'passe/' + i, { dia: hoje(), almoco: ate, at: Date.now() })) { dlg.close(); toast(`${P(i).name} pode entrar no almoço até ${dizAte(ate)}.`); } else b.disabled = false; },
      'passe-tira': async b => { if (!gestor()) return; const i = b.dataset.id; if (await grava('del', 'passe/' + i)) { dlg.close(); toast(`Autorização de ${P(i).name} retirada.`); } },
      'alm-livre': () => { livre = true; dlg.close(); entra(); }, 'alm-solta': async b => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Liberar mesmo?'; return; } if (await grava('del', 'almoco/' + b.dataset.id, undefined, true)) { b.closest('li').remove(); toast('Liberado. A pessoa já pode marcar de novo.'); } } }
  };
};
