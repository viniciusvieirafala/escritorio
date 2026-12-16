// Desfazer: guarda as últimas ações da própria pessoa nesta aba e sabe voltar cada uma.
window.fazDesfaz = ({ grava, toast, st, eu, ir, meuSt, mapa, view }) => {
  const NOMES = { tasks: 'tarefa', vendas: 'tarefa', privado: 'tarefa', pedidos: 'pedido', ideias: 'ideia', esp: 'mural e ideias', status: 'mudança de status', agora: 'mudança de status', vagora: 'mudança de status', ocupado: 'compromisso', marcos: 'etapa', trilha: 'treinamento', vrotina: 'rotina', vfeito: 'rotina', vquadro: 'mural de Vendas', vmural: 'mural de Vendas', people: 'cadastro', interno: 'mudança', gestor: 'mudança' };
  // só um item solto pode ser apagado ao desfazer; fichas inteiras de uma pessoa, nunca
  const ITEM = ['tasks', 'vendas', 'pedidos', 'ideias', 'esp', 'ocupado', 'marcos', 'trilha', 'people', 'vquadro', 'vmural'];
  const pilha = [], fora = new Set(); let g = 0, hora = 0, aviso = 0, rodando = false;
  const gesto = () => { g++; hora = Date.now(); };
  ['pointerdown', 'click', 'submit', 'change'].forEach(e => addEventListener(e, gesto, true));
  addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') gesto(); }, true);
  const base = p => p.split('/')[0].split('_')[0], serve = (p, d) => { const k = p.split('/')[1], c = base(p); if (!NOMES[c]) return false; if (c === 'gestor') return /^(comp|agendav|perm-.*)$/.test(k); if (c === 'interno') return k === 'mente' || k === 'meta'; return !(c === 'people' && (!d || 'uid' in d || 'login' in d)); };
  const obj = x => x && typeof x === 'object' && !Array.isArray(x);
  // só o que mudou volta: assim o que outra pessoa fez no mesmo cartão fica como está
  const inverso = (v, d) => { const o = {}; for (const k in d) o[k] = obj(d[k]) && obj((v || {})[k]) ? inverso(v[k], d[k]) : (v || {})[k] ?? null; return o; };
  const semFora = o => { if (Array.isArray(o)) return o.map(semFora); if (!obj(o)) return o; const r = {}; for (const k in o) r[k] = k === 'anx' && obj(o[k]) ? Object.fromEntries(Object.entries(o[k]).map(([a, b]) => [a, fora.has(a) ? null : b])) : semFora(o[k]); return r; };
  const entrada = () => { let u = pilha[pilha.length - 1]; if (!u || u.g !== g) { pilha.push(u = { g, docs: [] }); if (pilha.length > 20) pilha.shift(); } return u; };
  function anota(op, p, d, antes) {
    if (rodando || !g || Date.now() - hora > 20000 || !serve(p, d) || !antes && op === 'del') return () => { };
    const u = entrada(), c = base(p), novo = !antes && ITEM.includes(c), x = { p, op: novo ? 'del' : op === 'upd' || !antes ? 'upd' : 'set', d: novo ? null : op === 'upd' || !antes ? inverso(antes, d) : antes }; u.docs.push(x); u.nome = c === 'status' && d.av ? 'personagem' : c === 'gestor' && p.endsWith('/comp') ? 'compromisso' : u.nome || NOMES[c]; mostra();
    return () => { u.docs.splice(u.docs.indexOf(x), 1); if (!u.docs.length && !u.pos) { const i = pilha.indexOf(u); if (i >= 0) pilha.splice(i, 1); } mostra(); };
  }
  // andar: guarda de onde a pessoa saiu
  function anda(x, y, st, tecla) {
    if (rodando) return; const u = pilha[pilha.length - 1]; if (tecla && u && u.tecla && Date.now() - u.t < 2500) { u.t = Date.now(); return; }
    if (tecla) g++; const e = entrada(); if (!e.pos) Object.assign(e, { pos: [x, y], st, nome: e.nome || 'ir para lá', tecla, t: Date.now() }); mostra();
  }
  async function volta() {
    if (rodando) return; const u = pilha.pop(); if (!u) return toast('Não há nada para desfazer.'); rodando = true; clearTimeout(aviso); mostra(true); let ok = true;
    try {
      for (const x of u.docs.reverse()) if (await grava(x.op, '=' + x.p, x.d && semFora(x.d)) === false) ok = false;
      if (u.pos) { if (view() !== 'escritorio') ir('escritorio'); if (mapa()) mapa().goTo(u.pos[0], u.pos[1]); if (u.st && u.st !== st(eu()).st) await meuSt({ st: u.st }, true); }
    } finally { rodando = false; g = 0; mostra(true); }
    if (ok) toast(u.pos ? 'Desfeito. Voltando para onde você estava.' : 'Desfeito: ' + u.nome + '.' + (u.anx ? ' Os anexos apagados não voltam.' : ''));
  }
  const bt = document.createElement('button'); bt.type = 'button'; bt.id = 'desfaz'; bt.className = 'b'; bt.hidden = true; bt.onclick = volta; document.getElementById('app').append(bt);
  function mostra(quieto) {
    const u = pilha[pilha.length - 1], m = document.querySelector('.mapa [data-a=desfaz]'); if (m) { m.disabled = !u; m.title = u ? 'Desfazer: ' + u.nome : 'Nada para desfazer'; }
    if (!u || quieto || m) { bt.hidden = true; return; } bt.textContent = 'Desfazer: ' + u.nome; bt.hidden = false; clearTimeout(aviso); aviso = setTimeout(() => { bt.hidden = true; }, 20000);
  }
  addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.target.isContentEditable && !document.querySelector('dialog[open],#lousa')) { e.preventDefault(); volta(); } });
  return { anota, anda, volta, mostra, some: k => { fora.add(k); const u = pilha[pilha.length - 1]; if (u && u.g === g) u.anx = true; else if (g) entrada().anx = true; },
    // mudou de dono ou de setor com anexo: os arquivos trocaram de lugar, então esta não volta
    esquece: () => { const u = pilha[pilha.length - 1]; if (u && u.g === g) pilha.pop(); g = 0; mostra(); } };
};
