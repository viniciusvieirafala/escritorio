// Conversa ao vivo no mapa: voz e vídeo vão direto de um computador para o outro, sem gravar e sem passar pelo banco.
// Quem é quem vem sempre do servidor (quem_esta e o carimbo dos recados), nunca do que o outro lado diz.
window.Vivo = (() => {
  const ICE = [{ urls: 'stun:stun.cloudflare.com:3478' }, { urls: 'stun:stun.l.google.com:19302' }], SETOR = ['marketing', 'organistas', 'onyx', 'teclasom'], PERTO = 3, LONGE = 4.6, CHAMA = 30000;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const ls = { get: k => { try { return localStorage.getItem('cdo-' + k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem('cdo-' + k, v); } catch (e) { } } };
  let T = null, eu = '', op = {}, caixa = null, ligado = false, outro = false, micT = null, camT = null, camF = null, menuF = false, minBar = ls.get('minbar') === '1', minCam = false, rch = null, chatR = { sala: '', msgs: [], aberto: false, novas: 0, n: -1 }, telaT = null, pedido = null, ampla = false, ultimoSinal = 0, foraDaCadeira = new Map(), negados = new Set(), lista = false, querLousa = false, titulo = '';
  const PRESO = /Claude\//.test(navigator.userAgent), diretos = new Map();
  const S = crypto.randomUUID(), meu = { u: '', s: S, n: 0, t: Date.now(), x: null, y: null, mic: false, cam: false, tela: false, aberto: ls.get('aberto') !== '0' };
  const gente = new Map(), vivos = new Map(), pares = new Map(), ofertas = new Map(), soltas = new Map(), aceitos = new Map(), espera = new Map(), chamadas = new Map();
  const ext = u => !!(g(u) || {}).ext, g = u => gente.get(u), nome = u => (g(u) || {}).nome || 'Alguém', visita = u => !!(g(u) || {}).visita, euVisita = () => visita(eu);
  const on = u => vivos.has(u) && gente.has(u), uidDe = id => [...gente.values()].find(p => p.id === id)?.uid;
  const toast = t => op.toast && op.toast(t);

  // ---------- onde cada um está ----------
  function pos(u) {
    const m = op.mapa && op.mapa(), p = g(u), a = m && p && !document.hidden && m.pos(p.id); if (a) return a;
    const v = u === eu ? meu : vivos.get(u); return v && v.x !== null ? { x: v.x, y: v.y } : null;
  }
  const senta = p => !!p && !p.indo && Mapa.sentado(p.x, p.y);
  // quem pode usar cada sala: a da Casa é da equipe (visitante só liberado); a dos visitantes é de todos; a do marketing externo é de quem trabalha
  const pode = (u, s) => s === 'visitas' || (SETOR.includes(s) ? !visita(u) : (s === 'vini' || s === 'brain' ? !visita(u) || !!g(u).passe : s === 'casa' || s === 'mktext' ? podeSala(u, s) : false));
  const podeSala = (u, s) => s === 'casa' ? !ext(u) && (!visita(u) || !!g(u).sala) : !visita(u);
  // qual sala combina com quem vai conversar
  // cada setor tem a própria sala; com visitante, a reunião é na área dos visitantes
  const salaCom = u => { const l = u === undefined ? [eu] : [eu, u], ar = meu.x === null ? '' : Mapa.area(meu.x, meu.y), ms = op.dep ? op.dep() : '', minha = SETOR.includes(ms) || ms === 'mktext' ? ms : ''; if (!l.some(visita) && SETOR.includes(ar)) return ar; if (!l.some(visita) && minha && !['vini', 'visitas', 'mktext'].includes(ar)) return minha; return ar === 'vini' && !l.some(visita) ? (Mapa.lugar(meu.x, meu.y) === 'g-brain' ? 'brain' : 'vini') : l.some(visita) || ar === 'visitas' ? 'visitas' : ar === 'mktext' ? 'mktext' : l.some(ext) ? 'visitas' : 'casa'; };
  const aberto = () => meu.aberto && !diretos.size && !(op.ocupado && op.ocupado());
  function deve(u) {
    if (outro || !ligado || !on(u) || !gente.has(eu)) return false;
    const a = pos(eu), b = pos(u); if (!a || !b) return false; const sa = senta(a), sb = senta(b);
    if (diretos.size) { if (!sa && !sb) return diretos.has(u); }
    if (sa || sb) return sa === sb && pode(eu, sa) && pode(u, sa);
    const lim = pares.has(u) || Date.now() - (ofertas.get(u) || { t: 0 }).t < 15000 ? LONGE : PERTO, perto = junto(a, b, lim), k = aceitos.get(u);
    if (k && perto) k.junto = true; if (k && !perto && k.junto) aceitos.delete(u);
    if (perto) return aceitos.has(u) || livres(u);
    // roda de conversa: quem está perto de alguém da roda ouve a roda inteira
    if (!livres(u)) return false;
    for (const w of vivos.keys()) { if (w === u || !livres(w)) continue; const c = pos(w); if (c && !senta(c) && junto(a, c, lim) && junto(c, b, lim)) return true; }
    return false;
  }
  // no cantinho do descanso a conversa não abre sozinha
  const junto = (a, b, lim) => Mapa.lugar(a.x, a.y) !== 'a-descanso' && Mapa.lugar(a.x, a.y) === Mapa.lugar(b.x, b.y) && Math.hypot(a.x - b.x, a.y - b.y) <= lim;
  const livres = u => aberto() && vivos.get(u).aberto && gente.has(u) && visita(u) === euVisita();
  // verde: é só chegar; amarelo tracejado: precisa pedir; azul: conversando agora
  function aura(id) {
    const u = id === op.eu ? eu : uidDe(id); if (!u || !ligado || outro || (u !== eu && !on(u))) return null;
    const p = pos(u); if (senta(p)) return { cor: '#8a5ad6', r: .8, fala: u === eu ? pares.size > 0 : !!(pares.get(u) || {}).ok };
    if (u === eu ? [...pares.values()].some(x => x.ok) : (pares.get(u) || {}).ok) return { cor: '#2f7de0', fala: true };
    const livre = u === eu ? aberto() : vivos.get(u).aberto && visita(u) === euVisita(); return livre ? { cor: '#1f9d4d' } : { cor: '#f0a020', pede: true };
  }

  // ---------- líder da reunião ----------
  // quem da equipe sentou primeiro lidera, até passar para outra pessoa; visitante só lidera se receber ou se não houver equipe na sala
  const dados = u => u === eu ? meu : vivos.get(u) || {}, naSala = s => [eu, ...vivos.keys()].filter(u => gente.has(u) && senta(pos(u)) === s && pode(u, s));
  function lider(s = senta(pos(eu))) { if (!s) return ''; const l = naSala(s); if (Date.now() - meu.sent < 8000 && l.some(u => !dados(u).sent)) return ''; return l.sort((a, b) => (s === 'vini' && ((g(b).id === op.chefe) - (g(a).id === op.chefe))) || (dados(b).lid || 0) - (dados(a).lid || 0) || visita(a) - visita(b) || (dados(a).sent || 9e15) - (dados(b).sent || 9e15) || (a < b ? -1 : 1))[0] || ''; }
  let salaEra = '';
  function marcaSala() { const s = senta(pos(eu)) || ''; if (s === salaEra) return; salaEra = s; meu.sent = s ? Date.now() : 0; meu.lid = 0; if (!s) surdo.clear(); pares.forEach(som); estado(); }
  const surdo = new Set(), som = p => { if (p.audio) p.audio.muted = surdo.has(p.u); };
  function naoOuvir(u) { surdo.has(u) ? surdo.delete(u) : surdo.add(u); const p = pares.get(u); if (p) som(p); toast(surdo.has(u) ? `Você não ouve mais ${nome(u)}. Os outros continuam ouvindo.` : `Você voltou a ouvir ${nome(u)}.`); pinta(); }
  function muta(u) { if (lider() !== eu) return; manda(u, 'muta', { sent: meu.sent, lid: meu.lid }); }
  function mutaTodos() { if (lider() !== eu) return; const l = naSala(senta(pos(eu))).filter(u => u !== eu && dados(u).mic); l.forEach(muta); toast(l.length ? 'Microfones desligados. Quem quiser falar liga de novo.' : 'Todos já estão com o microfone desligado.'); }
  function passaLider(u) { if (lider() !== eu) return; const n = Math.max(0, ...naSala(senta(pos(eu))).map(x => dados(x).lid || 0)) + 1; manda(u, 'lider', { n }); dados(u).lid = n; pinta(); toast(`${nome(u)} agora é líder da sala.`); }

  // ---------- ligação entre duas pessoas ----------
  const manda = (u, tipo, dados) => T.avisa(u, tipo, { s: S, ps: (vivos.get(u) || {}).s || null, ...dados }).catch(() => { });
  const video = () => telaT || camF || camT;
  function cria(u, k) {
    const pc = new RTCPeerConnection({ iceServers: ICE, bundlePolicy: 'max-bundle' }), p = { u, k, pc, s: vivos.get(u).s, t: Date.now(), fila: [], ok: false, audio: null, video: null };
    pares.set(u, p);
    pc.onicecandidate = e => { if (!e.candidate) return; p.fila.push(e.candidate.toJSON()); clearTimeout(p.ft); p.ft = setTimeout(() => { if (pares.get(u) === p) manda(u, 'rota', { k, c: p.fila.splice(0) }); }, 120); };
    pc.ontrack = e => {
      if (e.track.kind === 'audio') { p.audio = p.audio || Object.assign(new Audio(), { autoplay: true }); p.audio.srcObject = new MediaStream([e.track]); som(p); toca(p); p.ra = e.receiver; }
      else { p.video = e.track; e.track.onunmute = pinta; }
      pinta();
    };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'connected') { p.ok = true; chamadas.delete(u); ajusta(); } if (pc.connectionState === 'failed') falhou(p); pinta(); };
    return p;
  }
  const toca = p => p.audio && p.audio.play().catch(() => { p.mudo = true; pinta(); });
  async function poe(p) { const [a, v] = p.tr; await Promise.all([a.sender.replaceTrack(micT), v.sender.replaceTrack(video())]); }
  async function soltaRotas(p) { const l = soltas.get(p.k) || []; soltas.delete(p.k); for (const c of l) await p.pc.addIceCandidate(c).catch(() => { }); }
  async function chama(u) {
    const p = cria(u, crypto.randomUUID());
    try { p.tr = [p.pc.addTransceiver('audio', { direction: 'sendrecv' }), p.pc.addTransceiver('video', { direction: 'sendrecv' })]; await poe(p); await p.pc.setLocalDescription(); manda(u, 'oferta', { k: p.k, sdp: p.pc.localDescription.sdp }); } catch (e) { falhou(p); }
  }
  async function responde(u, o) {
    ofertas.delete(u); const p = cria(u, o.k);
    try {
      await p.pc.setRemoteDescription({ type: 'offer', sdp: o.sdp }); p.tr = p.pc.getTransceivers(); p.tr.forEach(t => { t.direction = 'sendrecv'; }); await poe(p); await p.pc.setLocalDescription();
      manda(u, 'resposta', { k: p.k, sdp: p.pc.localDescription.sdp }); p.pronto = true; await soltaRotas(p);
    } catch (e) { falhou(p); }
  }
  function fecha(u, avisa) { const p = pares.get(u); if (!p) return; pares.delete(u); clearTimeout(p.ft); p.pc.onconnectionstatechange = p.pc.ontrack = p.pc.onicecandidate = null; p.pc.close(); if (p.audio) { p.audio.pause(); p.audio.srcObject = null; } if (avisa) manda(u, 'tchau', { k: p.k }); pinta(); }
  function falhou(p) {
    if (pares.get(p.u) !== p) return; const n = p.ok ? 1 : (chamadas.get(p.u) || 0) + 1; chamadas.set(p.u, n); fecha(p.u, true); espera.set(p.u, Date.now() + Math.min(30000, 2000 * n));
    if (n === 3) toast('A internet de um dos lados não deixou ligar a voz com ' + nome(p.u) + '. Vale tentar em outra rede.');
  }
  // reunião cheia: imagem menor para não travar a internet de ninguém
  function ajusta() {
    const n = pares.size, max = telaT ? 1200000 : n > 4 ? 180000 : n > 2 ? 350000 : 900000;
    pares.forEach(p => { if (!p.tr) return; const s = p.tr[1].sender; try { const q = s.getParameters(); if (!q.encodings || !q.encodings.length) return; q.encodings[0].maxBitrate = max; q.encodings[0].scaleResolutionDownBy = telaT ? 1 : n > 4 ? 3 : n > 2 ? 2 : 1; s.setParameters(q).catch(() => { }); } catch (e) { } });
  }
  function avalia() {
    if (!T || !ligado) return;
    for (const [u, p] of [...pares]) { const v = vivos.get(u); if (!v || v.s !== p.s) fecha(u, false); else if (!deve(u)) fecha(u, true); else if (!p.ok && Date.now() - p.t > 15000) falhou(p); }
    for (const u of vivos.keys()) {
      if (pares.has(u) || !deve(u)) continue; const o = ofertas.get(u);
      if (o && o.s === vivos.get(u).s && Date.now() - o.t < 15000) responde(u, o); else if (eu < u && (espera.get(u) || 0) < Date.now()) chama(u);
    }
    for (const [u, s] of [...diretos]) { const v = vivos.get(u); if (!v || v.s !== s || senta(pos(eu)) || senta(pos(u))) { diretos.delete(u); estado(); } }
    marcaSala(); const a = pos(eu);
    pares.forEach(p => { const b = pos(p.u); if (p.audio && a && b) p.audio.volume = senta(a) || diretos.has(p.u) ? 1 : Math.max(.35, Math.min(1, 1.15 - Math.hypot(a.x - b.x, a.y - b.y) * .17)); });
    // dois na mesma cadeira: um dos dois troca
    if (senta(a)) for (const u of vivos.keys()) { const b = pos(u); if (senta(b) && b.x === a.x && b.y === a.y && eu > u) { sentar(senta(a)); break; } }
    vigia(); porta(); pinta();
  }
  // visitante que levantou precisa ser liberado de novo
  function vigia() {
    if (euVisita()) return; const equipe = [eu, ...vivos.keys()].filter(u => gente.has(u) && !visita(u) && !ext(u)).sort();
    for (const p of gente.values()) { if (!p.visita) continue; const s = on(p.uid) && senta(pos(p.uid)) === 'casa'; if (s) { foraDaCadeira.delete(p.uid); continue; } negados.delete(p.uid); if (!p.sala) continue; const d = foraDaCadeira.get(p.uid) || Date.now(); foraDaCadeira.set(p.uid, d); if (Date.now() - d > 4000 && equipe[0] === eu) { foraDaCadeira.set(p.uid, Date.now() + 10000); libera(p.uid, false); } }
  }
  // quem senta na sala do facilitador quer falar com ele: ele recebe um aviso onde estiver
  const esperando = new Set();
  function porta() {
    if ((g(eu) || {}).id !== op.chefe) return; const la = senta(pos(eu)) === 'vini';
    for (const u of [...esperando]) if (!on(u) || senta(pos(u)) !== 'vini') esperando.delete(u);
    for (const u of vivos.keys()) if (gente.has(u) && senta(pos(u)) === 'vini' && !esperando.has(u)) { esperando.add(u); if (!la) { sino(); toast(nome(u) + ' está esperando você na sua sala de reunião.'); } }
  }
  async function libera(u, sim) { if (!sim) negados.add(u); try { await T.salaVisita(u, sim); } catch (e) { return toast('Não deu certo agora. Tente de novo.'); } if (g(u)) g(u).sala = sim; for (const x of vivos.keys()) manda(x, 'sala', {}); avalia(); }

  // deixa o visitante sair da área dele e ver o mapa inteiro, ou fecha de novo
  async function passe(u, sim) { try { await T.passe(u, sim); } catch (e) { return toast('Não deu certo agora. Tente de novo.'); } if (g(u)) g(u).passe = sim; manda(u, 'sala', {}); toast(sim ? `${nome(u)} já pode andar pelo escritório. Continua sem ver tarefas, vendas e conversas.` : `${nome(u)} voltou a ver só a área dos visitantes.`); pinta(); }

  // ---------- recados que chegam ----------
  let lendo = null;
  const releQuem = () => lendo = lendo || T.quem().then(l => { gente.clear(); l.forEach(p => gente.set(p.uid, p)); op.mudou && op.mudou(); }).catch(() => { }).finally(() => { lendo = null; });
  async function recado(m) {
    const u = m.de, d = m.dados || {}; if (!u || u === eu || (d.ps && d.ps !== S)) return; if (!gente.has(u)) await releQuem(); if (!gente.has(u)) return;
    const p = pares.get(u);
    if (m.tipo === 'oferta') { ofertas.set(u, { k: d.k, sdp: d.sdp, s: d.s, t: Date.now() }); if (p) fecha(u, false); return avalia(); }
    if (m.tipo === 'resposta') { if (p && p.k === d.k && !p.pronto) { try { await p.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }); p.pronto = true; await soltaRotas(p); } catch (e) { falhou(p); } } return; }
    if (m.tipo === 'rota') { const l = Array.isArray(d.c) ? d.c.slice(0, 40) : []; if (p && p.k === d.k && p.pronto) { for (const c of l) await p.pc.addIceCandidate(c).catch(() => { }); } else { if (soltas.size > 40) soltas.clear(); soltas.set(d.k, [...(soltas.get(d.k) || []), ...l]); } return; }
    if (m.tipo === 'tchau') { const o = ofertas.get(u); if (o && o.k === d.k) ofertas.delete(u); if (p && p.k === d.k) { espera.set(u, Date.now() + 1500); fecha(u, false); } return; }
    if (m.tipo === 'muta') { const v = vivos.get(u); if (v) { v.sent = +d.sent || v.sent; v.lid = Math.max(v.lid || 0, Math.min(+d.lid || 0, 1e6)); } if (lider() === u && micT) { micT.stop(); micT = null; trocaFaixas(); toast(`${nome(u)}, líder da sala, desligou o seu microfone. Ligue de novo quando for falar.`); } return; }
    if (m.tipo === 'lider') { if (lider() === u && Number.isInteger(d.n) && d.n > 0 && d.n < 1e6) { meu.lid = d.n; estado(); toast('Você agora é líder da sala. Pode desligar o microfone dos outros.'); pinta(); } return; }
    if (m.tipo === 'jogo') { if (op.jogo && !visita(u)) op.jogo(u, d); return; }
    if (m.tipo === 'sala') { await releQuem(); return avalia(); }
    if (m.tipo === 'junta') { if (!diretos.has(u) || !Array.isArray(d.l)) return; let mais = 0; for (const x of d.l.slice(0, 12)) { const w = x && x.u; if (typeof w === 'string' && w !== eu && !diretos.has(w) && on(w) && gente.has(w)) { diretos.set(w, vivos.get(w).s); mais++; } } if (mais) { toast('Mais gente entrou na ligação.'); estado(); } return avalia(); }
    if (m.tipo === 'fala') { const sa = senta(pos(eu)); if (!sa || senta(pos(u)) !== sa || d.sala !== sa || typeof d.t !== 'string' || !d.t.trim()) return; if (chatR.sala !== sa) chatR = { sala: sa, msgs: [], aberto: chatR.aberto, novas: 0, n: -1 }; chatR.msgs.push({ u, t: d.t.slice(0, 500) }); if (chatR.msgs.length > 200) chatR.msgs.shift(); if (!chatR.aberto) { chatR.novas++; Mapa.tone(880, 0, .15); } return pinta(); }
    if (m.tipo === 'pede') { if (entra.has(u)) return; entra.set(u, { modo: ['reuniao', 'ligar'].includes(d.modo) ? d.modo : 'conversa', sala: d.sala, t: Date.now() }); sino(); return pinta(); }
    if (m.tipo === 'cancela') { entra.delete(u); if (d.fim) { aceitos.delete(u); if (diretos.delete(u)) { toast(nome(u) + ' encerrou a conversa.'); estado(); } return avalia(); } return pinta(); }
    if ((m.tipo === 'aceita' || m.tipo === 'recusa') && pedido && pedido.u === u) {
      const q = pedido; pedido = null;
      if (m.tipo === 'recusa') toast(nome(u) + ' não pode agora.'); else { toast(nome(u) + ' aceitou.'); if (q.modo === 'reuniao') sentar(q.sala); else { if (q.modo === 'ligar') (diretos.size ? junta(u) : direto(u)); else { aceitos.set(u, { junto: false }); chega(u); } if (!micT) mic(); } }
      avalia();
    }
  }
  const entra = new Map(), sino = () => { [660, 880].forEach((f, i) => Mapa.tone(f, i * .18, .35)); };

  // ---------- pedir conversa ou reunião ----------
  // ligação direta: os dois conversam de onde estiverem; quem está por perto não ouve
  function direto(u) {
    if (senta(pos(eu))) levanta(); [...aceitos.keys(), ...diretos.keys()].forEach(x => { if (x !== u) manda(x, 'cancela', { fim: true }); }); aceitos.clear(); diretos.clear(); diretos.set(u, vivos.get(u).s); estado(); setTimeout(avalia, 300);
  }
  function desliga() { [...diretos.keys()].forEach(u => manda(u, 'cancela', { fim: true })); diretos.clear(); estado(); avalia(); }
  // ligação com mais gente: quem já está na ligação passa a lista para todos se ligarem entre si
  function junta(u) {
    if (!vivos.get(u)) return; diretos.set(u, vivos.get(u).s); const l = [eu, ...diretos.keys()].slice(0, 12).map(w => ({ u: w }));
    for (const w of diretos.keys()) manda(w, 'junta', { l }); estado(); setTimeout(avalia, 300);
  }
  async function pede(id, modo) {
    const u = uidDe(id); if (!u || !on(u)) return toast('Essa pessoa não está com o escritório aberto agora.'); if (modo === 'ligar' && senta(pos(u))) return toast(nome(u) + ' está em reunião.'); if (pedido) return toast('Espere a resposta de ' + nome(pedido.u) + '.');
    // visitante sem liberação só enxerga quem está na área dele: primeiro vou até lá
    if (visita(u) && !euVisita() && !g(u).passe && Mapa.area(meu.x, meu.y) !== 'visitas') { toast(`${nome(u)} só vê quem está na área dos visitantes. Estou levando você até lá.`); return chega(u); }
    const sala = salaCom(u); pedido = { u, modo, sala, t: Date.now() }; pinta(); try { await T.avisa(u, 'pede', { s: S, ps: vivos.get(u).s, modo, sala }); } catch (e) { pedido = null; pinta(); toast('Sem ligação. Tente de novo.'); }
  }
  async function atende(u, sim) {
    const q = entra.get(u); entra.delete(u); pinta(); if (!q) return; manda(u, sim ? 'aceita' : 'recusa', {}); if (!sim) return;
    if (q.modo === 'reuniao') sentar(SALAS.includes(q.sala) && !(euVisita() && q.sala !== 'visitas') ? q.sala : salaCom(u)); else { if (q.modo === 'ligar') (diretos.size ? junta(u) : direto(u)); else { aceitos.set(u, { junto: false }); avalia(); } if (!micT) mic(); }
  }
  async function mapaPronto() { if (op.irMapa) op.irMapa(); for (let i = 0; i < 30; i++) { const m = op.mapa && op.mapa(); if (m && m.pos(g(eu).id)) return m; await new Promise(r => setTimeout(r, 100)); } return null; }
  async function chega(u) { const m = await mapaPronto(); if (m && g(u)) m.go(g(u).id); }
  async function sentar(qual) {
    lista = false;
    const sala = SALAS.includes(qual) ? qual : salaCom(); if (sala === 'casa' && ext(eu)) return;
    const m = await mapaPronto(); if (!m) return; const cheias = [...vivos.keys()].map(u => { const v = vivos.get(u), p = pos(u); return [v.x + ',' + v.y, p ? p.x + ',' + p.y : '']; }).flat();
    const c = Mapa.cadeiras[sala].find(([x, y]) => !cheias.includes(x + ',' + y)); if (!c) return toast('A sala de reunião está cheia.'); m.goTo(c[0], c[1]);
  }
  async function levanta() { const s = senta(pos(eu)), m = await mapaPronto(); if (m) m.goTo(...Mapa.saida[s || 'casa']); }

  // ---------- microfone, câmera e tela ----------
  const trocaFaixas = () => { pares.forEach(p => p.tr && poe(p).catch(() => { })); ajusta(); estado(); pinta(); };
  const semAparelho = (e, n) => toast(PRESO ? `O navegador de dentro do Claude não libera ${n}. Abra o escritório no Chrome para falar.` : e.name === 'NotAllowedError' ? `O navegador bloqueou ${n}. Toque no cadeado ao lado do endereço e permita.` : e.name === 'NotFoundError' ? `Não achei ${n} neste aparelho.` : `Não consegui ligar ${n}. Outro programa pode estar usando.`);
  async function mic() {
    if (micT) { micT.stop(); micT = null; } else try { micT = (await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })).getAudioTracks()[0]; micT.onended = () => { micT = null; trocaFaixas(); }; } catch (e) { return semAparelho(e, 'o microfone'); }
    trocaFaixas();
  }
  async function cam() {
    if (camT) { semFundo(); camT.stop(); camT = null; menuF = false; } else try { camT = (await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 20, max: 24 }, facingMode: 'user' } })).getVideoTracks()[0]; camT.onended = () => { semFundo(); camT = null; trocaFaixas(); }; } catch (e) { return semAparelho(e, 'a câmera'); }
    trocaFaixas(); if (camT && window.Fundo && Fundo.modo !== 'nada') poeFundo();
  }
  // fundo da câmera: embaçar ou papel de parede do setor
  function semFundo() { if (window.Fundo) Fundo.desliga(); camF = null; }
  let fundoVez = 0;
  async function poeFundo() {
    const vez = ++fundoVez; semFundo(); trocaFaixas(); if (!camT || !window.Fundo || Fundo.modo === 'nada') return;
    const d = (op.dep && op.dep()) || 'vendas';
    if (!Fundo.ativo()) toast('Preparando o fundo da câmera...');
    try { const t = await Fundo.liga(camT, { dep: d }); if (vez !== fundoVez || !camT) { if (t !== camT) Fundo.desliga(); return; } camF = t === camT ? null : t; }
    catch (e) { camF = null; toast('Não consegui trocar o fundo neste aparelho. A câmera continua normal.'); }
    trocaFaixas();
  }
  async function tela() {
    if (telaT) { telaT.stop(); telaT = null; } else try { telaT = (await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { max: 12 } } })).getVideoTracks()[0]; telaT.contentHint = 'detail'; telaT.onended = () => { telaT = null; trocaFaixas(); }; } catch (e) { if (e.name !== 'NotAllowedError') toast('Não consegui mostrar a tela.'); return; }
    trocaFaixas();
  }

  // ---------- avisar onde estou ----------
  let et, at, proximo = 0;
  const estado = () => { clearTimeout(et); et = setTimeout(() => { if (!T || !ligado || meu.x === null) return; Object.assign(meu, { mic: !!micT, cam: !!camT, tela: !!telaT }); meu.n++; T.estado({ ...meu, aberto: aberto() }); }, 60); };
  // durante a caminhada vai no máximo um aviso a cada 0,35 s; parado, não vai nada
  function anda(x, y) { if (!T || outro) return; meu.x = x; meu.y = y; clearTimeout(at); const falta = Math.max(0, proximo - Date.now()); at = setTimeout(() => { proximo = Date.now() + 350; if (ligado) T.anda({ u: eu, s: S, n: ++meu.n, x, y }); }, falta); clearTimeout(et); et = setTimeout(estado, 900); }
  const inteiro = (v, m) => Number.isInteger(v) && v >= 0 && v < m;
  const PRATOS = { arroz: '🍛', salada: '🥗', massa: '🍝', pizza: '🍕', lanche: '🍔', marmita: '🍱', fruta: '🍎', cafe: '☕' };
  // n cresce a cada aviso da pessoa: o mais novo vale, venha da presença ou de um recado direto
  const ficha = v => ({ s: v.s, n: +v.n || 0, t: v.t, x: v.x, y: v.y, px: v.x, py: v.y, mic: !!v.mic, cam: !!v.cam, tela: !!v.tela, aberto: v.aberto !== false, sent: +v.sent || 0, lid: +v.lid || 0, prato: PRATOS[v.prato] ? v.prato : '', nrg: !!v.nrg });
  const vale = v => !!v && !!v.u && !!v.s && inteiro(v.x, Mapa.W) && inteiro(v.y, Mapa.H);
  function contou(m) { const v = vale(m) && m.u !== eu && vivos.get(m.u); if (!v || v.s !== m.s || !(m.n > v.n)) return; vivos.set(m.u, ficha(m)); op.mudou && op.mudou(); avalia(); }
  function chegou(l) {
    const antes = new Set(vivos.keys()), novo = new Map(); let mais = meu.t, novos = false;
    for (const v of l) {
      if (!vale(v)) continue;
      if (v.u === eu) { if (v.s !== S && v.t > mais) mais = v.t; continue; }
      const a = novo.get(v.u); if (!a || v.t > a.t || v.t === a.t && v.n > a.n) novo.set(v.u, ficha(v));
    }
    const era = outro; outro = mais > meu.t; if (outro && !era) { [...pares.keys()].forEach(u => fecha(u, true)); [micT, camT, telaT].forEach(t => t && t.stop()); semFundo(); micT = camT = telaT = null; }
    const velho = new Map(vivos); vivos.clear(); novo.forEach((v, u) => { const z = velho.get(u); if (z && z.s === v.s && !v.n && z.px === v.px && z.py === v.py) { v.x = z.x; v.y = z.y; } vivos.set(u, z && z.s === v.s && z.n > v.n ? z : v); if (!gente.has(u)) novos = true; if (!antes.has(u)) espera.delete(u); });
    entra.forEach((_, u) => { if (!vivos.has(u)) entra.delete(u); }); if (pedido && !vivos.has(pedido.u)) { toast(nome(pedido.u) + ' saiu do escritório.'); pedido = null; }
    (novos || [...novo.keys()].some(u => visita(u) && !antes.has(u)) ? releQuem() : Promise.resolve()).then(() => { op.mudou && op.mudou(); avalia(); });
  }
  function andou(m) { const v = m && vivos.get(m.u); if (!v || v.s !== m.s || !inteiro(m.x, Mapa.W) || !inteiro(m.y, Mapa.H) || m.n <= v.n) return; v.x = m.x; v.y = m.y; if (m.n) v.n = m.n; }

  // ---------- o que aparece na tela ----------
  const IC = {
    mic: '<path d="M9 3h6v9H9zM6 10v3h3v3h6v-3h3v-3M12 16v5M8 21h8"/>', cam: '<path d="M3 6h12v12H3zM15 10l6-3v10l-6-3"/>', tela: '<path d="M3 4h18v12H3zM8 20h8M12 16v4"/>', porta: '<path d="M5 3h14v18H5zM14 12h2"/>'
  };
  const svg = (k, off) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${IC[k]}${off ? '<path d="M3 3l18 18" stroke="#e24a4a" stroke-width="3"/>' : ''}</svg>`;
  const acao = { mutaTodos, mic, cam, tela, sentar: () => sentar(), levanta, amplia: () => { ampla = !ampla; pinta(); }, som: () => { pares.forEach(p => { p.mudo = false; toca(p); }); pinta(); }, pessoas: () => { lista = !lista; menuF = false; pinta(); }, minbar: () => { minBar = !minBar; ls.set('minbar', minBar ? '1' : '0'); if (minBar) { lista = menuF = false; } pinta(); }, mincam: () => { minCam = !minCam; pinta(); }, rchat: () => { chatR.aberto = !chatR.aberto; chatR.novas = 0; pinta(); if (chatR.aberto) setTimeout(() => rch.querySelector('input').focus(), 50); }, fundo: () => { menuF = !menuF; if (menuF) lista = false; pinta(); }, desliga, lousa: () => { if (Lousa.aberta()) return Lousa.fecha(); abreLousa(); }, aqui: () => { meu.t = Date.now(); outro = false; estado(); pinta(); }, aberto: () => { meu.aberto = !meu.aberto; ls.set('aberto', meu.aberto ? '1' : '0'); estado(); avalia(); toast(meu.aberto ? 'Quem chegar perto já pode conversar com você.' : 'Agora só conversa com você quem pedir e você aceitar.'); } };
  const SALAS = ['casa', 'visitas', 'mktext', 'vini', 'brain', ...SETOR]; let naLousa = '';
  function abreLousa(qual) {
    const a = pos(eu), s = senta(a), quer = SALAS.includes(qual) ? qual : s || salaCom(); if (quer === 'mktext' && op.lousaDe && !op.lousaDe(quer)) return toast('Esta lousa é só do marketing externo.');
    if (quer === 'casa' && ext(eu)) return toast('Esta sala é da equipe da Casa da Orquestra.'); if (s !== quer) { querLousa = quer; toast('A lousa abre quando você sentar na reunião.'); return sentar(quer); } if (!pode(eu, s)) return toast('Espere alguém da equipe deixar você entrar.'); ampla = false; lista = false; naLousa = s; Lousa.abre({ canal: T.lousa(s), toast, visita: euVisita(), fechou: pinta }); pinta(); }
  function monta() {
    caixa = el('div'); caixa.id = 'vivo'; caixa.innerHTML = '<div class="v-lista"></div><div class="v-ped" role="alert"></div><div class="v-bar" role="toolbar" aria-label="Conversa ao vivo"></div><div class="v-diz" hidden><span role="status"></span><button type="button" data-v="fecha-diz" aria-label="Fechar este aviso" title="Fechar este aviso">×</button></div><div class="v-gente"></div>'; document.body.append(caixa);
    montaChat(); arrastaCams(caixa.lastElementChild);
    caixa.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const k = b.dataset.v, u = b.dataset.u; if (acao[k]) acao[k](); if (k === 'fecha-diz') { dizX = caixa.querySelector('.v-diz span').textContent; if (fixo(dizX) >= 0) ls.set('diz' + fixo(dizX), '1'); pinta(); } if (k === 'fundo-x' && window.Fundo) { const era = Fundo.modo; Fundo.escolhe(u); if (u !== era) poeFundo(); pinta(); } if (k === 'sim') atende(u, true); if (k === 'nao') atende(u, false); if (k === 'cancela' && pedido) { manda(pedido.u, 'cancela', {}); pedido = null; pinta(); } if (k === 'ligar' || k === 'chamar') { lista = false; pede(g(u).id, k === 'ligar' ? 'ligar' : 'reuniao'); } if (k === 'pedir') pede(g(u).id, 'conversa'); if (k === 'muta') muta(u); if (k === 'ouvir') naoOuvir(u); if (k === 'lider') passaLider(u); if (k === 'deixa') libera(u, true); if (k === 'passe') passe(u, !g(u).passe); if (k === 'barra') libera(u, false); if (k === 'depois') { negados.add(u); pinta(); } });
  }
  // chat escrito da reunião: só quem está sentado na mesma sala recebe; some quando a pessoa levanta
  function montaChat() {
    rch = el('div'); rch.id = 'r-chat'; rch.hidden = true; rch.setAttribute('role', 'dialog'); rch.setAttribute('aria-label', 'Chat da reunião');
    rch.innerHTML = '<header><b>Chat da reunião</b><button type="button" class="b s" data-r="x" aria-label="Fechar o chat">×</button></header><div class="r-msgs" role="log" aria-live="polite"></div><form><input class="inp" maxlength="500" autocomplete="off" placeholder="Escreva para quem está na sala" aria-label="Mensagem para a sala"><button class="b p">Enviar</button></form>';
    document.body.append(rch);
    rch.querySelector('[data-r=x]').onclick = () => { chatR.aberto = false; pinta(); };
    rch.querySelector('form').onsubmit = e => {
      e.preventDefault(); const i = rch.querySelector('input'), t = i.value.trim(), sa = senta(pos(eu)); if (!t || !sa || !pode(eu, sa)) return; i.value = '';
      if (chatR.sala !== sa) chatR = { sala: sa, msgs: [], aberto: true, novas: 0, n: -1 }; chatR.msgs.push({ u: eu, t: t.slice(0, 500) });
      naSala(sa).forEach(u => { if (u !== eu) manda(u, 'fala', { t: t.slice(0, 500), sala: sa }); }); pinta();
    };
  }
  function pintaChat(sentei, dentro) {
    if (!rch) return; if (!sentei || !dentro) { if (chatR.sala || chatR.aberto) chatR = { sala: '', msgs: [], aberto: false, novas: 0, n: -1 }; rch.hidden = true; return; }
    if (chatR.sala !== sentei) chatR = { sala: sentei, msgs: [], aberto: chatR.aberto, novas: 0, n: -1 };
    rch.hidden = !chatR.aberto; if (rch.hidden) return;
    const m = document.querySelector('.mapa'), r = m && m.getBoundingClientRect(), bb = caixa.querySelector('.v-bar'), q = bb && !bb.hidden ? bb.getBoundingClientRect() : null, fundo = q ? innerHeight - q.top + 10 : 150; rch.style.left = (r ? r.left : 0) + (innerWidth < 700 ? 8 : 70) + 'px'; rch.style.bottom = fundo + 'px'; rch.style.maxHeight = Math.max(180, Math.min(420, innerHeight - fundo - 70)) + 'px';
    if (chatR.n !== chatR.msgs.length) { chatR.n = chatR.msgs.length; const b = rch.querySelector('.r-msgs'); b.innerHTML = chatR.msgs.length ? chatR.msgs.map(x => `<p class="${x.u === eu ? 'eu' : ''}"><b>${x.u === eu ? 'Você' : esc(nome(x.u))}</b>${esc(x.t)}</p>`).join('') : '<p class="mut">Escreva aqui um link, um número ou um recado. Só quem está sentado nesta sala recebe.</p>'; b.scrollTop = b.scrollHeight; }
  }
  // câmeras: arraste uma câmera para cima de outra para trocar de lugar; solte fora para mover o grupo todo
  let ordem = []; try { ordem = JSON.parse(ls.get('ordem-cam') || '[]'); } catch (e) { } let camXY = { x: 0, y: 0 }; try { camXY = JSON.parse(ls.get('cam-xy') || '{"x":0,"y":0}'); } catch (e) { }
  function arrumaCams(tiles) {
    tiles.hidden = minCam && !ampla; [...tiles.children].forEach(x => { if (!ordem.includes(x.dataset.u)) ordem.push(x.dataset.u); x.style.order = ordem.indexOf(x.dataset.u); });
    if (ampla) { tiles.style.translate = ''; return; } tiles.style.translate = camXY.x || camXY.y ? `${camXY.x}px ${camXY.y}px` : '';
    if (!tiles.children.length || tiles.hidden) return; const q = tiles.getBoundingClientRect(); let dx = 0, dy = 0;
    if (q.right > innerWidth) dx = innerWidth - q.right; if (q.left + dx < 0) dx = -q.left; if (q.bottom > innerHeight) dy = innerHeight - q.bottom; if (q.top + dy < 0) dy = -q.top;
    if (dx || dy) { camXY = { x: camXY.x + dx, y: camXY.y + dy }; tiles.style.translate = `${camXY.x}px ${camXY.y}px`; }
  }
  function arrastaCams(tiles) {
    let a = null;
    tiles.addEventListener('pointerdown', e => { const f = e.target.closest('figure'); if (!f || e.button || ampla || e.target.closest('button')) return; a = { f, id: e.pointerId, x: e.clientX, y: e.clientY, foi: false }; });
    addEventListener('pointermove', e => { if (!a || e.pointerId !== a.id) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; if (!a.foi && Math.hypot(dx, dy) < 8) return; if (!a.foi) { a.foi = true; a.f.classList.add('anda'); try { a.f.setPointerCapture(a.id); } catch (x) { } } a.f.style.translate = `${dx}px ${dy}px`; e.preventDefault(); });
    const solta = e => {
      if (!a || e.pointerId !== a.id) return; const q = a; a = null; if (!q.foi) return; q.f.classList.remove('anda'); q.f.style.translate = '';
      q.f.style.pointerEvents = 'none'; const alvo = document.elementFromPoint(e.clientX, e.clientY); q.f.style.pointerEvents = ''; const o = alvo && alvo.closest && alvo.closest('#vivo .v-gente figure');
      if (o && o !== q.f) { const i = ordem.indexOf(q.f.dataset.u), j = ordem.indexOf(o.dataset.u); if (i >= 0 && j >= 0) [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; ls.set('ordem-cam', JSON.stringify(ordem.slice(-40))); }
      else { camXY = { x: camXY.x + e.clientX - q.x, y: camXY.y + e.clientY - q.y }; ls.set('cam-xy', JSON.stringify(camXY)); }
      pinta();
    };
    addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
    // dois toques numa câmera: o grupo volta para o lugar de sempre
    tiles.addEventListener('dblclick', e => { if (!e.target.closest('figure') || ampla) return; camXY = { x: 0, y: 0 }; ls.set('cam-xy', JSON.stringify(camXY)); pinta(); });
  }
  // aviso fechado no x: as dicas fixas não voltam neste aparelho; os que falam de alguém voltam só quando mudam
  const FIXOS = ['Você está na sala.', 'Aqui dentro do Claude']; let dizX = '';
  const fixo = t => FIXOS.findIndex(x => t.startsWith(x)), fechou = t => t === dizX || fixo(t) >= 0 && ls.get('diz' + fixo(t)) === '1';
  const troca = (e, h) => { if (e.dataset.k !== h) { e.dataset.k = h; e.innerHTML = h; } };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function pinta() {
    if (!caixa || !T) return; const a = pos(eu), sentei = senta(a), noMapa = !!(op.mapa && op.mapa()), n = pares.size, [lis, ped, bar, diz, tiles] = caixa.children, ao = op.ao && op.ao(), aw = ao && uidDe(ao.id), lou = Lousa.aberta(); const dentro = sentei && pode(eu, sentei); if (lou && (sentei !== naLousa || !dentro || !noMapa)) Lousa.fecha(); if (querLousa && sentei === querLousa && dentro && noMapa) { const q = querLousa; querLousa = false; return abreLousa(q); }
    const v = document.querySelector('#vista'), r = v && v.getBoundingClientRect(), cel = innerWidth <= 700, cheia = ampla && n > 0, st = caixa.style;
    const modo = cheia ? 'ampla' : noMapa ? 'naloja' : cel ? 'baixo' : 'solta'; caixa.className = modo + (sentei ? ' reuniao' : ''); st.left = st.top = st.bottom = st.width = st.height = '';
    if (r && cheia) { st.left = r.left + 12 + 'px'; st.top = r.top + 12 + 'px'; st.width = r.width - 24 + 'px'; st.height = r.height - 24 + 'px'; }
    if (r && modo === 'naloja') { const pn = !lou && document.querySelector('.mapa .painel'), dt = document.querySelector('.mapa>.datas'); st.left = r.left + 10 + 'px'; st.width = r.width - 20 + 'px'; st.bottom = innerHeight - (pn ? pn.getBoundingClientRect().top : r.bottom) + 8 + 'px'; const topo = dt && !lou ? Math.max(r.top + 12, dt.getBoundingClientRect().bottom + 8) : r.top + 12; tiles.style.setProperty('--topo', topo + 'px'); tiles.style.setProperty('--esq', r.left + 10 + 'px'); tiles.style.setProperty('--alt', r.bottom - topo - 180 + 'px'); }
    // pedidos
    let h = ''; entra.forEach((q, u) => { h += `<div><b>${esc(nome(u))}${visita(u) ? ' (visitante)' : ''}</b><span>${q.modo === 'reuniao' ? 'chamou você para a sala de reunião' : q.modo === 'ligar' ? 'está ligando para você' : 'quer conversar com você'}</span><button class="b s g" data-v="sim" data-u="${esc(u)}">Aceitar</button><button class="b s" data-v="nao" data-u="${esc(u)}">Agora não</button></div>`; });
    if (pedido) h += `<div><span>Chamando ${esc(nome(pedido.u))}...</span><button class="b s" data-v="cancela">Cancelar</button></div>`;
    if (sentei === 'casa' && !euVisita()) for (const u of vivos.keys()) if (visita(u) && !g(u).sala && !negados.has(u) && senta(pos(u)) === 'casa') h += `<div><b>${esc(nome(u))} (visitante)</b><span>quer entrar na reunião</span><button class="b s g" data-v="deixa" data-u="${esc(u)}">Deixar entrar</button><button class="b s" data-v="depois" data-u="${esc(u)}">Não</button></div>`;
    troca(ped, h);
    h = ''; if (menuF && camT && window.Fundo) h = `<b>Fundo da câmera</b>${Fundo.OPC.map(([k, t]) => `<div><i style="background:${Fundo.modo === k ? '#1f9d4d' : '#9aa4bd'}"></i><span>${t}${k === 'setor' ? `<small>Com o logo e o nome do seu setor</small>` : ''}</span><button class="b s ${Fundo.modo === k ? 'g' : ''}" data-v="fundo-x" data-u="${k}" aria-pressed="${Fundo.modo === k}">${Fundo.modo === k ? 'Escolhido' : 'Usar'}</button></div>`).join('')}<div><span><small>Só você vê esta lista. Quem conversa com você vê o vídeo já com o fundo.</small></span></div>`;
    else if (lista && noMapa && !lou && dentro) { const ld = lider(); h = `<b>Quem está na sala</b>${naSala(sentei).map(u => { const q = u === eu ? { mic: !!micT } : dados(u); return `<div><i style="background:${q.mic ? '#1f9d4d' : '#9aa4bd'}"></i><span>${u === eu ? 'Você' : esc(nome(u))}${visita(u) ? ' (visitante)' : ''}<small>${[ld === u ? 'Líder da sala' : '', q.mic ? 'microfone ligado' : 'microfone desligado', surdo.has(u) ? 'você não ouve' : ''].filter(Boolean).join(', ')}</small></span>${u === eu ? '' : `${ld === eu && q.mic ? `<button class="b s g" data-v="muta" data-u="${esc(u)}">Silenciar</button>` : ''}<button class="b s" data-v="ouvir" data-u="${esc(u)}" aria-pressed="${surdo.has(u)}">${surdo.has(u) ? 'Voltar a ouvir' : 'Não ouvir'}</button>${ld === eu ? `<button class="b s" data-v="lider" data-u="${esc(u)}">Passar liderança</button>` : ''}`}</div>`; }).join('')}<div><span><small>Estão lado a lado de verdade? Deixe só um microfone ligado ou toque em Não ouvir, para não dar eco.</small></span></div>`; }
    else if (lista && noMapa && !lou && !sentei) { const l = [...gente.values()].filter(p => p.uid !== eu).map(p => { const o = on(p.uid); return { p, o, r: o && senta(pos(p.uid)), l: o && vivos.get(p.uid).aberto }; }).sort((x, y) => y.o - x.o || x.p.nome.localeCompare(y.p.nome)); h = `<b>Falar com alguém</b>${l.map(({ p, o, r, l }) => `<div><i style="background:${!o ? '#9aa4bd' : r ? '#8a5ad6' : l ? '#1f9d4d' : '#f0a020'}"></i><span>${esc(p.nome)}${p.visita ? ' (visitante)' : ''}<small>${!o ? 'Não está com o escritório aberto' : r ? 'Em reunião' : l ? 'Disponível' : 'Só com pedido'}</small></span>${o && !r ? `<button class="b s g" data-v="ligar" data-u="${esc(p.uid)}">Ligar</button>` : ''}${o && !r ? `<button class="b s" data-v="chamar" data-u="${esc(p.uid)}">Reunião</button>` : ''}${o && p.visita && !ext(eu) ? `<button class="b s" data-v="passe" data-u="${esc(p.uid)}">${p.passe ? 'Fechar o escritório' : 'Mostrar o escritório'}</button>` : ''}</div>`).join('') || '<div><span>Ninguém mais criou o login ainda.</span></div>'}`; }
    troca(lis, h);
    // botões
    const mostra = noMapa || n || micT || camT || telaT; bar.hidden = !mostra;
    if (outro) troca(bar, '<button class="b s g" data-v="aqui">Usar a conversa aqui</button>');
    else if (minBar) troca(bar, `<button class="b" data-v="mic" aria-pressed="${!!micT}" aria-label="${micT ? 'Desligar o microfone' : 'Ligar o microfone'}" title="${micT ? 'Desligar o microfone' : 'Ligar o microfone'}">${svg('mic', !micT)}</button><button class="b" data-v="cam" aria-pressed="${!!camT}" aria-label="${camT ? 'Desligar a câmera' : 'Ligar a câmera'}" title="${camT ? 'Desligar a câmera' : 'Ligar a câmera'}">${svg('cam', !camT)}</button>${chatR.novas ? `<button class="b g" data-v="rchat">Chat (${chatR.novas})</button>` : ''}<button class="b" data-v="minbar" aria-label="Mostrar todos os botões" title="Mostrar todos os botões">▴</button>`);
    else troca(bar, `<button class="b ${n && !micT ? 'g' : ''}" data-v="mic" aria-pressed="${!!micT}" aria-label="${micT ? 'Desligar o microfone' : 'Ligar o microfone'}" title="${micT ? 'Desligar o microfone' : 'Ligar o microfone'}">${svg('mic', !micT)}${n && !micT ? 'Ligar microfone' : ''}</button><button class="b" data-v="cam" aria-pressed="${!!camT}" aria-label="${camT ? 'Desligar a câmera' : 'Ligar a câmera'}" title="${camT ? 'Desligar a câmera' : 'Ligar a câmera'}">${svg('cam', !camT)}</button>${camT && window.Fundo ? `<button class="b" data-v="fundo" aria-expanded="${menuF}" title="Fundo da câmera">Fundo</button>` : ''}${n && navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia ? `<button class="b" data-v="tela" aria-pressed="${!!telaT}" title="Mostrar a minha tela" aria-label="Mostrar a minha tela">${svg('tela')}</button>` : ''}${sentei ? '<button class="b g" data-v="levanta">Sair da reunião</button>' : '<button class="b" data-v="sentar">Ir para a reunião</button>'}${dentro && noMapa ? `<button class="b" data-v="lousa" aria-pressed="${lou}">Lousa</button>` : ''}${dentro && n && lider() === eu ? '<button class="b" data-v="mutaTodos">Silenciar todos</button>' : ''}${diretos.size ? '<button class="b x" data-v="desliga">Encerrar conversa</button>' : ''}${!sentei && !diretos.size && aw && on(aw) && !pares.has(aw) && !pedido && !senta(pos(aw)) ? `<button class="b g" data-v="pedir" data-u="${esc(aw)}">Pedir para conversar com ${esc(ao.name)}</button>` : ''}${euVisita() || sentei ? '' : `<button class="b ${n ? '' : 'g'}" data-v="pessoas" aria-expanded="${lista}">${diretos.size ? 'Chamar mais alguém' : 'Falar com alguém'}</button>`}${sentei && dentro ? `<button class="b ${chatR.novas ? 'g' : ''}" data-v="rchat" aria-expanded="${chatR.aberto}">Chat${chatR.novas ? ` (${chatR.novas})` : ''}</button>` : ''}${caixa.querySelector('.v-gente figure') && !ampla ? `<button class="b" data-v="mincam" aria-pressed="${minCam}">${minCam ? 'Mostrar câmeras' : 'Esconder câmeras'}</button>` : ''}<button class="b" data-v="minbar" aria-label="Minimizar a barra" title="Minimizar a barra">▾</button>${euVisita() ? '' : `<button class="b s" data-v="aberto" aria-pressed="${meu.aberto}">${meu.aberto ? 'Conversa livre' : 'Só com pedido'}</button>`}${dentro && !lou ? `<button class="b" data-v="pessoas" aria-expanded="${lista}">Quem está na sala</button>` : ''}${n && !lou ? `<button class="b s" data-v="amplia">${ampla ? 'Diminuir' : 'Ampliar'}</button>` : ''}${[...pares.values()].some(p => p.mudo) ? '<button class="b s g" data-v="som">Ativar o som</button>' : ''}`);
    const l = [...pares.values()], ok = l.filter(p => p.ok).map(p => nome(p.u)), vai = l.filter(p => !p.ok).map(p => nome(p.u)); let t = '';
    if (!ligado) t = 'Ligando a conversa ao vivo...'; else if (outro) t = 'O escritório está aberto em outra aba ou aparelho seu.';
    else if (sentei && !dentro) t = ext(eu) ? 'Esta sala é da equipe da Casa da Orquestra. Use a sala do seu setor.' : 'Espere alguém da equipe deixar você entrar na reunião.';
    else if (ok.length) t = (sentei ? 'Na reunião com ' : 'Conversando com ') + ok.join(', ') + (dentro ? (lider() === eu ? '. Você é líder da sala' : lider() ? '. Líder: ' + nome(lider()) : '') : '') + (micT ? '' : PRESO ? '. Aqui dentro do Claude você só ouve. Para falar, abra no Chrome.' : '. Seu microfone está desligado.'); else if (vai.length) t = 'Ligando com ' + vai.join(', ') + '...'; else if (!sentei && ao && ao.id) { const w = uidDe(ao.id), q = ao.name; t = !w ? q + ' ainda não criou o login.' : !on(w) ? q + ' não está com o escritório aberto agora.' : pos(w) && senta(pos(w)) ? q + ' está em reunião.' : !aberto() ? 'Você está em Só com pedido. Toque em Conversa livre para abrir.' : !vivos.get(w).aberto ? q + ' prefere receber um pedido antes.' : visita(w) !== euVisita() ? 'Com visitantes, peça para conversar.' : 'Chegue um pouco mais perto de ' + q + '.'; }
    else if (sentei) t = 'Você está na sala. Só quem sentar aqui vê e ouve.';
    if (!t && PRESO && noMapa) t = 'Aqui dentro do Claude o microfone é bloqueado. Para falar, abra o escritório no Chrome.';
    if (diz.firstChild.textContent !== t) diz.firstChild.textContent = t; diz.hidden = !mostra || !t || fechou(t);
    // imagens
    const ld = dentro ? lider() : '', quer = new Set(l.map(p => p.u)); if (n && (camT || telaT) || camT && menuF) quer.add(eu); [...tiles.children].forEach(x => { if (!quer.has(x.dataset.u)) x.remove(); });
    quer.forEach(u => {
      let x = [...tiles.children].find(c => c.dataset.u === u); if (!x) { x = el('figure'); x.dataset.u = u; const vd = el('video'); vd.autoplay = vd.playsInline = vd.muted = true; x.append(vd, el('canvas'), el('figcaption')); if (!euVisita() && visita(u)) { const b = el('button', 'b s', 'Tirar'); b.dataset.v = 'barra'; b.dataset.u = u; x.append(b); } tiles.append(x); }
      const p = pares.get(u), q = u === eu ? { mic: !!micT, cam: !!camT, tela: !!telaT } : vivos.get(u) || {}, fx = u === eu ? video() : p.video, vd = x.children[0], ver = !!fx && (q.cam || q.tela);
      if (ver && (!vd.srcObject || vd.srcObject.getVideoTracks()[0] !== fx)) { vd.srcObject = new MediaStream([fx]); vd.play().catch(() => { }); } if (!ver && vd.srcObject) vd.srcObject = null;
      vd.hidden = !ver; x.children[1].hidden = ver; x.classList.toggle('espelho', u === eu && !telaT && !(camF && window.Fundo && !Fundo.espelha())); x.classList.toggle('mostra', !!q.tela);
      if (!ver) { const c = x.children[1], s = Mapa.sprite(boneco(g(u))); if (c.s !== s) { c.s = s; c.width = c.height = 20; c.getContext('2d').drawImage(s, 0, 0, 20, 20, 0, 0, 20, 20); } }
      x.children[2].textContent = (u === eu ? 'Você' : nome(u)) + (ld === u ? ', líder' : '') + (q.mic ? '' : ' (sem som)');
    });
    const bt = tiles.querySelector('[data-v=barra]'); if (bt) bt.hidden = sentei !== 'casa';
    arrumaCams(tiles); pintaChat(sentei, dentro);
    if (Lousa.aberta() && r) { const c = caixa.getBoundingClientRect(), q = tiles.children.length ? tiles.getBoundingClientRect() : null, lado = innerWidth >= 1000; Lousa.lugar(r.left, q && !lado ? q.bottom + 6 : r.top, q && lado ? q.left - 6 : r.right, c.top - 6); }
  }
  function falando() { pares.forEach(p => { let n = 0; try { const s = p.ra && p.ra.getSynchronizationSources()[0]; n = s && s.audioLevel || 0; } catch (e) { } const x = caixa && [...caixa.lastElementChild.children].find(c => c.dataset.u === p.u); if (x) x.classList.toggle('fala', n > .02); }); }
  const CORES = [['#e8b48c', '#3a2416'], ['#8d5a3a', '#1d1512'], ['#f3cfb0', '#7a4a22'], ['#c98d62', '#1d1512'], ['#e8b48c', '#b5532a'], ['#5f3a24', '#1d1512']];
  const boneco = p => { if (!p || !p.visita) return (p || {}).avatar || {}; const [skin, hair] = CORES[(p.avatar || {}).cor % 6 || 0]; return { skin, hair, shirt: '#f2f2f2', style: ['curto', 'cacheado', 'longo', 'coque', 'espetado', 'curto'][(p.avatar || {}).cor % 6 || 0] }; };

  // ---------- ligar ao escritório ----------
  async function liga(o) {
    if (T) return; op = o; eu = meu.u = o.uid; T = o.canal; meu.x = o.x; meu.y = o.y; monta(); await releQuem();
    T.liga({ gente: chegou, anda: andou, estado: contou, recado: m => { recado(m); }, ligado: s => { ligado = s; if (s) { estado(); releQuem().then(avalia); } else pinta(); } });
    setInterval(avalia, 500); setInterval(falando, 250); setInterval(() => { if (!document.hidden) releQuem(); }, 60000);
    setInterval(() => { if (pedido && Date.now() - pedido.t > CHAMA) { manda(pedido.u, 'cancela', {}); toast(nome(pedido.u) + ' não respondeu.'); pedido = null; } entra.forEach((q, u) => { if (Date.now() - q.t > CHAMA + 5000) entra.delete(u); else if (Math.round((Date.now() - q.t) / 1000) % 4 === 3) sino(); }); if (!titulo) titulo = document.title; const q = [...entra.keys()][0]; document.title = q && Date.now() % 2000 < 1000 ? nome(q) + ' está chamando' : titulo; }, 1000);
    addEventListener('pagehide', () => { pares.forEach(p => p.pc.close()); });
  }
  return {
    liga, pinta, anda, pede, aura, abreLousa, emUso: () => pares.size > 0 || Lousa.aberta() || !!(micT || camT || telaT || pedido || entra.size), sentar, passe, boneco, euSou: () => g(eu), salaCom, ativo: () => !!T && ligado, mudouStatus: () => { estado(); },
    online: id => { const u = uidDe(id); return !!u && u !== eu && on(u); }, ligadoCom: id => { const p = pares.get(uidDe(id)); return !!p; },
    onde: id => { const u = id === op.eu ? eu : uidDe(id); if (!u) return null; if (u === eu) return meu.x === null ? null : { x: meu.x, y: meu.y, voz: (micT ? '🎙' : '') + (meu.nrg ? '⚡' : '') + (PRATOS[meu.prato] || '') }; const v = vivos.get(u); return v ? { x: v.x, y: v.y, voz: (v.mic ? '🎙' : '') + (v.nrg ? '⚡' : '') + (PRATOS[v.prato] || '') } : null; },
    pratos: PRATOS, energia: k => { meu.nrg = !!k; estado(); }, prato: k => { meu.prato = PRATOS[k] ? k : ''; estado(); }, jogo: (u, d) => T.avisa(u, 'jogo', { s: S, ps: (vivos.get(u) || {}).s || null, ...d }), naPraca: () => [...vivos].filter(([u, v]) => gente.has(u) && !visita(u) && Mapa.naPraca(v.x, v.y)).map(([u]) => ({ uid: u, nome: nome(u), id: g(u).id })), nome,
    temConta: id => !!uidDe(id), visitantes: () => [...gente.values()].filter(p => p.visita && (on(p.uid) || p.uid === eu)).map(p => ({ id: p.id, name: p.nome, avatar: boneco(p), visita: true, passe: !!p.passe, desk: '' })),
    equipe: () => [...gente.values()].filter(p => !p.visita && on(p.uid)).map(p => ({ id: p.id, name: p.nome, avatar: p.avatar || {}, desk: '' })), _: { pares, vivos, gente, meu, pos, deve }
  };
})();
