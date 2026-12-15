// Chat da equipe: todos, o departamento de cada um e conversa particular entre duas pessoas.
// Quem lê cada conversa é decidido no banco; aqui é só a tela. O app.js entrega as funções que ela usa.
window.fazChat = ({ $, h, S, P, DEP, eu, meuUid, meuDep, chefe, gestor, temLogin, pessoas, cara, cab, toast, nav, ir, hoje, ymd, quando, horaDe, vista, vendoComo }) => {
  const T = window.chatWeb, msgs = new Map(), rasc = {}; let lidos = {}, sala = '', vivo = false, pronto = false, mandando = false;
  const u = () => meuUid(), dm = x => 'dm:' + [u(), x].sort().join(':'), outro = s => s.split(':').slice(1).find(x => x !== u());
  const quem = x => S.people.find(p => p.uid && p.uid === x) || { id: '', name: 'Alguém que saiu', avatar: {} };
  const nomeDep = d => (DEP[d] || { n: d }).n;
  const nome = s => s === 'todos' ? 'Todos os departamentos' : s.startsWith('dep:') ? 'Equipe: ' + nomeDep(s.slice(4)) : quem(outro(s)).name;
  const leem = s => s === 'todos' ? 'Toda a equipe da loja lê.' : s.startsWith('dep:') ? (s === 'dep:vendas' ? 'Só a equipe de Vendas lê.' : `Só o departamento e o ${chefe().name} leem.`) : `Só você e ${quem(outro(s)).name} leem.`;
  const da = s => [...msgs.values()].filter(m => m.sala === s).sort((a, b) => a.ordem - b.ordem);
  const novas = s => da(s).filter(m => m.de !== u() && m.ordem > (lidos[s] || 0)).length;
  const fora = d => !!(DEP[d] || {}).ext, deps = () => gestor() ? Object.keys(DEP).filter(d => d === 'vendas' || pessoas(d).some(p => p.uid)) : [meuDep()];
  const gente = () => S.people.filter(p => !p.futuro && p.id !== eu() && (p.gestor || temLogin(p)));
  const fechado = vendoComo;
  const total = () => fechado() ? 0 : [...new Set([...msgs.values()].map(m => m.sala))].reduce((a, s) => a + novas(s), 0);
  const hora = m => { const d = ymd(new Date(m.em)); return (d === hoje() ? '' : quando(d) + ' ') + horaDe(m.em); };
  function poe(m) { msgs.set(m.id, m); }
  async function carrega() { try { const [l, li] = await Promise.all([T.le(), T.lidos()]); const antes = pronto ? new Set(msgs.keys()) : null; const menor = l.length ? l[l.length - 1].ordem : 0; [...msgs.values()].forEach(m => { if (m.ordem >= menor && !l.some(x => x.id === m.id)) msgs.delete(m.id); }); l.forEach(poe); li.forEach(x => { lidos[x.sala] = Math.max(lidos[x.sala] || 0, x.ate); }); pronto = true; if (antes) { const n = l.filter(m => !antes.has(m.id)); if (n.length) avisa(n[0]); } muda(); } catch (e) { } }
  const olhando = s => vista() === 'chat' && sala === s && !document.hidden;
  function avisa(m) { if (m.de !== u() && !olhando(m.sala) && !fechado()) toast(quem(m.de).name + (m.sala.startsWith('dm:') ? '' : ' em ' + nome(m.sala)) + ': ' + (m.t.length > 70 ? m.t.slice(0, 70) + '...' : m.t)); }
  function muda() { if (document.activeElement !== $('#comoquem')) nav(); if (vista() === 'chat') pinta(); }
  function marca() { if (!olhando(sala) || fechado()) return; const l = da(sala), n = l.length ? l[l.length - 1].ordem : 0; if (n > (lidos[sala] || 0)) { lidos[sala] = n; T.marca(sala, n).catch(() => { }); nav(); } }
  function liga() { if (!T) return; T.ouve(m => { if (m.tira) { msgs.delete(m.tira); return muda(); } const novo = !msgs.has(m.id); poe(m); if (novo) avisa(m); muda(); }, s => { vivo = s; if (s) carrega(); }); carrega(); setInterval(() => { if (!vivo && !document.hidden) carrega(); }, 10000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { carrega(); marca(); } }); }
  const item = (s, rosto, t, n) => { const l = da(s), m = l[l.length - 1]; return `<button type="button" data-a="chat-abre" data-s="${h(s)}" ${sala === s ? 'aria-current="true"' : ''}>${rosto}<span><b>${h(t)}</b><small>${m ? h((m.de === u() ? 'Você: ' : s.startsWith('dm:') ? '' : quem(m.de).name + ': ') + m.t.slice(0, 60)) : h(n)}</small></span>${novas(s) ? `<em>${novas(s)}</em>` : ''}</button>`; };
  const pess = p => {
    if (gestor() || p.gestor) return p.uid ? `<button type="button" data-a="chat-conversa" data-id="${h(p.id)}">${cara(p)}<span><b>${h(p.name)}</b><small>Só vocês dois leem</small></span></button>` : `<div>${cara(p)}<span><b>${h(p.name)}</b><small>Ainda não entrou no sistema</small></span></div>`;
    return p.uid ? item(dm(p.uid), cara(p), p.name, p.cargo || 'Mandar mensagem') : `<div>${cara(p)}<span><b>${h(p.name)}</b><small>Ainda não entrou no sistema</small></span></div>`;
  };
  function lista() {
    const meu = meuDep(), l = gente(), a = l.filter(p => p.dep === meu), b = l.filter(p => p.dep !== meu), gr = t => `<i class="c-gr" aria-hidden="true">${t}</i>`;
    return `<h3>Grupos</h3>${deps().map(d => item('dep:' + d, gr(nomeDep(d)[0]), 'Equipe: ' + nomeDep(d), 'Nenhuma mensagem ainda')).join('')}${!gestor() && fora(meuDep()) ? '' : item('todos', gr('T'), 'Todos os departamentos', 'Nenhuma mensagem ainda')}<h3>Da minha equipe</h3>${a.map(pess).join('') || '<p class="mut">Ninguém mais por aqui.</p>'}<h3>De outros departamentos</h3>${b.map(pess).join('') || '<p class="mut">Ninguém mais por aqui.</p>'}`;
  }
  const balao = (m, i, l) => { const eu_ = m.de === u(), junto = i && l[i - 1].de === m.de && new Date(m.em) - new Date(l[i - 1].em) < 3e5; return `<div class="c-m ${eu_ ? 'eu' : ''}">${junto ? '' : `<span class="mut">${eu_ ? 'Você' : h(quem(m.de).name)}, ${hora(m)}</span>`}<p>${h(m.t)}</p>${eu_ ? `<button type="button" class="c-x" data-a="chat-tira" data-id="${h(m.id)}" aria-label="Apagar esta mensagem">Apagar</button>` : ''}</div>`; };
  const tela = () => `<div class="pag">${cab('Chat', 'Converse com a sua equipe e com os outros departamentos.')}<div id="chat"></div></div>`;
  function pinta() {
    const c = $('#chat'); if (!c) return;
    if (fechado()) { c.className = ''; c.innerHTML = `<p class="vazio">Você está vendo como ${h(P(eu()).name)}. As conversas não aparecem aqui. Volte para ${h(chefe().name)} para usar o seu chat.</p>`; return; }
    if (sala.startsWith('dep:') && !deps().includes(sala.slice(4)) || sala.startsWith('dm:') && !quem(outro(sala)).id) sala = '';
    if (!sala && innerWidth > 760) sala = 'dep:' + meuDep();
    if (!c.firstChild || !$('.c-lista', c)) c.innerHTML = '<nav class="c-lista" aria-label="Conversas"></nav><section class="c-sala"></section>';
    c.className = sala ? 'aberta' : ''; const [li, sa] = c.children, hl = lista(); if (li.dataset.k !== hl) { const r = li.scrollTop; li.dataset.k = hl; li.innerHTML = hl; li.scrollTop = r; }
    if (!sala) { sa.innerHTML = ''; sa.dataset.s = ''; return; }
    if (sa.dataset.s !== sala) {
      sa.dataset.s = sala; sa.innerHTML = `<header><button type="button" class="b s c-volta" data-a="chat-volta">Voltar</button><div><b>${h(nome(sala))}</b><span class="mut">${h(leem(sala))}</span></div></header><div class="c-fio" tabindex="0" aria-label="Mensagens" aria-live="polite"></div><form id="f-chat"><textarea name="t" rows="2" required maxlength="2000" aria-label="Sua mensagem" placeholder="Escreva sua mensagem"></textarea><button class="b p">Enviar</button></form>`;
      $('textarea', sa).value = rasc[sala] || '';
    }
    const fio = $('.c-fio', sa), l = da(sala), hf = l.map(balao).join('') || `<p class="vazio">${pronto ? 'Escreva a primeira mensagem.' : 'Abrindo a conversa...'}</p>`;
    if (fio.dataset.k !== hf) { const fim_ = !fio.dataset.k || fio.scrollHeight - fio.scrollTop - fio.clientHeight < 80; fio.dataset.k = hf; fio.innerHTML = hf; if (fim_) fio.scrollTop = fio.scrollHeight; }
    marca();
  }
  async function abreSala(s) { sala = s; if (vista() !== 'chat') ir('chat'); else pinta(); const f = $('#f-chat textarea'); if (f && innerWidth > 760) f.focus(); try { (await T.le(s)).forEach(poe); if (sala === s) { pinta(); const x = $('.c-fio'); if (x) x.scrollTop = x.scrollHeight; } } catch (e) { } }
  async function envia(f) {
    const t = f.t.value.trim(), s = sala; if (!t || mandando || fechado()) return; mandando = true; const b = $('button', f); b.disabled = true;
    try { poe(await T.poe(s, t)); rasc[s] = ''; if (sala === s) f.t.value = ''; const x = $('.c-fio'); if (x) x.scrollTop = x.scrollHeight; muda(); } catch (e) { toast(/muitas/.test(e.message) ? 'Muitas mensagens seguidas. Espere um minuto.' : 'A mensagem não foi. Veja a internet e tente de novo.'); }
    mandando = false; b.disabled = false; if (sala === s && innerWidth > 760) f.t.focus();
  }
  document.addEventListener('input', e => { if (e.target.form && e.target.form.id === 'f-chat') rasc[sala] = e.target.value; });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && innerWidth > 760 && e.target.form && e.target.form.id === 'f-chat') { e.preventDefault(); envia(e.target.form); } });
  return { liga, tela, pinta, total, envia, tem: () => !!T, pessoa: i => { const p = P(i); if (!p.uid) return toast(p.name + ' ainda não entrou no sistema.'); abreSala(dm(p.uid)); },
    acoes: { 'chat-abre': b => abreSala(b.dataset.s), 'chat-volta': () => { sala = ''; pinta(); }, 'chat-tira': async b => { if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Apagar mesmo?'; return; } try { await T.tira(b.dataset.id); msgs.delete(b.dataset.id); muda(); } catch (e) { toast('Não apagou. Tente de novo.'); } } } };
};
