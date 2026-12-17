// Liga as telas ao banco: login com e-mail e senha, dados, arquivos e ditado.
// A chave abaixo é pública por natureza; quem protege os dados são as regras do banco.
(() => {
  const URL_ = 'https://exidzchzlyoinpempzzg.supabase.co', CHAVE = 'sb_publishable_iPpynQjQRSbmxIubh27t7w_U9FvI7IT';
  // convite de visitante: entrada separada, que não mexe no login de quem já usa o escritório neste aparelho
  const CONVITE = (location.hash.match(/^#visita=([A-Za-z0-9-]{10,12})$/) || [])[1] || '';
  const sb = supabase.createClient(URL_, CHAVE, { auth: CONVITE ? { storageKey: 'cdo-visita', storage: sessionStorage } : { storageKey: 'cdo-login' } });
  const $ = q => document.querySelector(q);
  let eu = null, papel = null;
  window.sair = async () => { await sb.auth.signOut({ scope: 'local' }); CONVITE ? location.reload() : location.replace(location.pathname); };

  // ---------- dados ----------
  const banco = new Map(), ouvintes = [], escrevendo = new Map();
  let ligado = false, carga = null;
  const FOTO = /^(fpriv|fmural|fvendas\w*|fgeral\w*|gestor\/arq)\//;
  const foto = p => ({ metadata: { fromCache: false }, docs: [...banco].filter(([k]) => k.startsWith(p + '/') && k.split('/').length === 2).map(([k, v]) => ({ id: k.slice(p.length + 1), data: () => structuredClone(v.dados) })) });
  const avisa = cs => ouvintes.forEach(([c, f]) => cs.has(c) && f(foto(c)));
  const junta = (a, b) => { const o = { ...(a || {}) }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? junta(o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? o[k] : {}, b[k]) : b[k]; return o; };
  const erro = e => ({ code: e.code === '42501' ? 'invalid_argument' : e.code === 'P0002' ? 'not_found' : 'rede', message: e.message });
  const certo = r => { if (r.error) throw erro(r.error); return r.data; };
  // compara só os horários e baixa apenas o que mudou
  async function atualiza() {
    if (carga) return carga;
    carga = (async () => {
      const vivos = new Map();
      for (let i = 0; ; i += 1000) { const l = certo(await sb.from('docs').select('path,em').order('path').range(i, i + 999)); l.forEach(d => vivos.set(d.path, d.em)); if (l.length < 1000) break; }
      const muda = [...vivos].filter(([p, em]) => !escrevendo.get(p) && (banco.get(p) || {}).em !== em).map(x => x[0]), cs = new Set();
      for (let i = 0; i < muda.length; i += 60) certo(await sb.from('docs').select('path,dados,em').in('path', muda.slice(i, i + 60))).forEach(d => { if (escrevendo.get(d.path)) return; banco.set(d.path, d); cs.add(d.path.split('/')[0]); });
      for (const p of [...banco.keys()]) if (!vivos.has(p) && !escrevendo.get(p)) { banco.delete(p); cs.add(p.split('/')[0]); }
      ligado = true; avisa(cs);
    })();
    try { await carga; } finally { carga = null; }
  }
  const tenta = () => atualiza().catch(() => { });
  let vivo = false;
  function aoVivo() {
    sb.channel('docs').on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, m => {
      if (m.errors && m.errors.length) return tenta();
      const p = (m.eventType === 'DELETE' ? m.old : m.new).path; if (!p) return tenta(); if (escrevendo.get(p)) return;
      if (m.eventType === 'DELETE') { if (!banco.delete(p)) return; }
      else { const a = banco.get(p); if (a && a.em && new Date(a.em) > new Date(m.new.em)) return; banco.set(p, { dados: m.new.dados, em: m.new.em }); }
      avisa(new Set([p.split('/')[0]]));
      if (p.startsWith('people/') && papel !== 'owner') confere();
    }).subscribe(s => { vivo = s === 'SUBSCRIBED'; if (vivo) tenta(); });
    setInterval(() => { if (!document.hidden && !vivo) tenta(); }, 15000);
    setInterval(() => { if (!document.hidden) { tenta(); confere(); } }, 120000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tenta(); });
    addEventListener('online', tenta);
  }
  // acesso bloqueado ou trocado pelo gestor: a página recarrega e mostra a tela certa
  async function confere() { const r = await sb.rpc('quem_sou'); if (!r.error && r.data !== papel) location.reload(); }
  async function escreve(p, novo, vai) {
    const c = p.split('/')[0], grande = FOTO.test(p); escrevendo.set(p, (escrevendo.get(p) || 0) + 1);
    if (!grande) { if (novo === null) banco.delete(p); else banco.set(p, { dados: structuredClone(novo), em: '' }); avisa(new Set([c])); }
    let falhou; try { certo(await vai()); } catch (e) { falhou = e; }
    escrevendo.set(p, escrevendo.get(p) - 1); if (!escrevendo.get(p)) escrevendo.delete(p);
    if (falhou) { tenta(); throw falhou; }
  }
  const db = {
    doc: p => {
      const t = FOTO.test(p) ? 'fotos' : 'docs', velho = () => (banco.get(p) || {}).dados;
      return {
        agora: () => t === 'fotos' ? undefined : structuredClone(velho()),
        get: async () => { const d = t === 'fotos' ? (certo(await sb.from('fotos').select('dados').eq('path', p).maybeSingle()) || {}).dados : velho(); return { exists: !!d, data: () => d && structuredClone(d) }; },
        set: d => escreve(p, d, () => sb.from(t).upsert({ path: p, dados: d })),
        update: d => escreve(p, junta(velho(), d), () => sb.rpc('mescla', { p, d })),
        delete: () => escreve(p, null, () => sb.from(t).delete().eq('path', p))
      };
    },
    collection: c => ({ onSnapshot(f) { ouvintes.push([c, f]); if (ligado) setTimeout(() => f(foto(c))); } })
  };
  const user = { isOwner: async () => papel === 'owner', canEdit: async () => papel === 'owner' || papel === 'admin', id: async () => eu, profiles: async () => ({}) };

  // ---------- documentos ----------
  const caixa = () => sb.storage.from('anexos');
  const assets = {
    upload: async (f, o) => { const n = o.area + crypto.randomUUID(); certo(await caixa().upload(n, f, { contentType: o.type })); return { id: n }; },
    delete: async n => { certo(await caixa().remove([n])); },
    move: async (n, area) => { const m = area + crypto.randomUUID(); certo(await caixa().move(n, m)); return m; },
    url: async (n, nome) => certo(await caixa().createSignedUrl(n, 120, /\.(pdf|txt|csv|md)$/i.test(nome) ? {} : { download: nome })).signedUrl
  };

  // ---------- ditado do próprio navegador ----------
  const Fala = window.SpeechRecognition || window.webkitSpeechRecognition;
  const dictation = Fala ? (() => {
    const P = [], F = [], E = []; let r = null, quer = false, motivo = '';
    const st = (state, reason) => E.forEach(f => f({ state, reason }));
    const liga = (ok, nao) => {
      r = new Fala(); r.lang = 'pt-BR'; r.interimResults = true; r.continuous = !/Android/i.test(navigator.userAgent);
      let abriu = false, ruim = '';
      r.onstart = () => { abriu = true; st('listening'); ok && ok(); };
      r.onresult = e => { let p = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) { if (t.trim()) F.forEach(f => f({ text: t.trim() })); } else p += t; } P.forEach(f => f({ text: p })); };
      r.onerror = e => { if (e.error !== 'no-speech') ruim = e.error; };
      r.onend = () => {
        if (quer && !ruim) { try { return liga(ok && !abriu ? ok : null, nao); } catch (e) { ruim = 'aborted'; } }
        const c = ['not-allowed', 'service-not-allowed'].includes(ruim) ? 'not_granted' : ['audio-capture', 'language-not-supported'].includes(ruim) ? 'unavailable' : ruim ? 'upstream_error' : '';
        quer = false; r = null; st('idle', c === 'upstream_error' ? c : motivo || 'stopped'); if (!abriu && nao) nao({ code: c || 'stopped' });
      };
      r.start();
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden && quer) { motivo = 'hidden'; quer = false; r && r.stop(); } });
    return {
      active: () => quer || !!r, onPartial: f => P.push(f), onFinal: f => F.push(f), onState: f => E.push(f),
      start: () => new Promise((ok, nao) => { if (r) return ok(); quer = true; motivo = ''; st('starting'); try { liga(ok, nao); } catch (e) { quer = false; r = null; st('idle', 'stopped'); nao({ code: 'upstream_error' }); } }),
      stop: () => new Promise(ok => { if (!r) return ok(); quer = false; st('finishing'); E.push(function f(e) { if (e.state === 'idle') { E.splice(E.indexOf(f), 1); ok(); } }); r.stop(); })
    };
  })() : null;

  // ---------- chat: o banco só entrega as conversas que a pessoa pode ler ----------
  const CC = 'id,ordem,sala,de,t,em';
  window.chatWeb = CONVITE ? null : {
    le: async sala => { let q = sb.from('chat').select(CC).order('ordem', { ascending: false }).limit(sala ? 200 : 500); if (sala) q = q.eq('sala', sala); return certo(await q); },
    poe: async (sala, t) => certo(await sb.from('chat').insert({ sala, t }).select(CC).single()), tira: async id => certo(await sb.from('chat').delete().eq('id', id)),
    lidos: async () => certo(await sb.from('chat_lido').select('sala,ate')), marca: async (sala, ate) => certo(await sb.from('chat_lido').upsert({ uid: eu, sala, ate })),
    ouve: (f, st) => sb.channel('chat').on('postgres_changes', { event: '*', schema: 'public', table: 'chat' }, m => { if (m.errors && m.errors.length) return st(true); if (m.eventType === 'DELETE') f({ tira: m.old.id }); else if (m.new && m.new.t) f(m.new); else st(true); }).subscribe(s => st(s === 'SUBSCRIBED'))
  };
  window.claude = { use: async n => ({ db, user, assets, dictation })[n] || null };

  // ---------- mapa ao vivo: presença, passos e recados diretos ----------
  // dois canais: 'escritorio' só para a equipe (e visitante liberado) e 'visitas', que só fala de quem está na área dos visitantes
  window.canalVivo = () => {
    const privado = { config: { private: true } }, sou = papel === 'visita'; let O = null, V = null, f = null, ult = null, naV = 0, vez = Promise.resolve(), pO = [], pV = [];
    // um fio = um canal que se cuida: o servidor derruba quem marca presença mais de 5 vezes em 30 s, então a presença é dosada
    // (quem já está na sala recebe tudo na hora pelo recado 'estado'); se o canal cair, liga de novo sozinho
    const fio = (n, poe, st) => {
      let c = null, vivo = false, fim = false, quero, tem = false, usos = [], tm, falha = 0, vistos = new Set();
      const passa = () => {
        clearTimeout(tm); if (!vivo || quero === undefined) return; if (!quero && !tem) { quero = undefined; return; }
        const ag = Date.now(), max = quero ? 4 : 5; usos = usos.filter(t => ag - t < 31000);
        if (usos.length >= max) { tm = setTimeout(passa, usos[usos.length - max] + 31050 - ag); return; }
        usos.push(ag); if (quero) { tem = true; c.track(quero); } else { tem = false; c.untrack(); } quero = undefined;
      };
      const diz = (event, payload) => { if (vivo) c.send({ type: 'broadcast', event, payload }); };
      const abre = () => {
        const k = c = sb.channel(n, { config: { private: true, presence: { key: crypto.randomUUID() }, broadcast: { self: false } } });
        k.on('presence', { event: 'sync' }, () => {
          if (k !== c) return; const l = Object.values(k.presenceState()).map(l => l[l.length - 1]), novo = l.some(o => o && !vistos.has(o.s)); vistos = new Set(l.map(o => o && o.s));
          poe(l); f.gente([...pO, ...pV]);
          if (novo && tem && quero !== null) setTimeout(() => { if (tem && quero !== null && ult) diz('estado', ult); }, 200 + Math.random() * 600);
        }).on('broadcast', { event: 'anda' }, m => f.anda(m.payload)).on('broadcast', { event: 'estado' }, m => f.estado(m.payload)).subscribe(s => {
          if (k !== c || fim) return; vivo = s === 'SUBSCRIBED'; if (vivo) falha = 0; else { tem = false; vistos = new Set(); } st(s);
          if (s === 'CLOSED') { c = null; setTimeout(() => { if (!fim && !c) abre(); }, Math.min(20000, 1500 * 2 ** falha++)); }
        });
      };
      abre();
      return { diz, marca: o => { quero = o; passa(); }, fecha: () => { fim = true; vivo = false; clearTimeout(tm); if (c) sb.removeChannel(c); } };
    };
    const dentro = o => sou || !!o && Mapa.area(o.x, o.y) === 'visitas';
    const portao = () => vez = vez.then(async () => {
      if (!ult || !V) return; if (dentro(ult)) { if (!sou && Date.now() - naV > 240000) { certo(await sb.rpc('recebe', { sim: true })); naV = Date.now(); } V.marca(ult); }
      else if (naV) { naV = 0; V.marca(null); await sb.rpc('recebe', { sim: false }); }
    }).catch(() => { naV = 0; });
    return {
      async liga(g) {
        f = g;
        await sb.realtime.setAuth();
        sb.channel('caixa:' + eu, privado).on('broadcast', { event: 'recado' }, m => f.recado(m.payload)).subscribe();
        V = fio('visitas', l => { pV = l; }, s => { const ok = s === 'SUBSCRIBED'; if (sou) f.ligado(ok); else if (ok) portao(); });
        if (!sou) O = fio('escritorio', l => { pO = l; }, s => f.ligado(s === 'SUBSCRIBED'));
        setInterval(() => { if (naV) portao(); }, 60000);
      },
      // visitante liberado passa a ver o escritório; sem a liberação, o canal fecha
      escritorio: sim => { if (!sou || !!O === sim) return; if (sim) O = fio('escritorio', l => { pO = l; }, () => { }); else { O.fecha(); O = null; pO = []; f.gente([...pV]); } },
      estado: o => { ult = o; if (O && !sou) { O.marca(o); O.diz('estado', o); } if (V && dentro(o)) V.diz('estado', o); portao(); },
      anda: o => { const era = dentro(ult); if (ult) ult = { ...ult, x: o.x, y: o.y, n: o.n }; if (O && !sou) O.diz('anda', o); if (dentro(o) !== era) portao(); else if (V && dentro(o)) V.diz('anda', o); },
      avisa: async (para, tipo, dados) => certo(await sb.rpc('avisa', { para, tipo, dados })), quem: async () => certo(await sb.rpc('quem_esta')),
      lousa: sala => ({
        le: async () => certo(await sb.from('lousa').select('id,ordem,dados').eq('sala', sala).order('ordem').limit(1000)), poe: async (id, dados) => certo(await sb.from('lousa').insert({ id, dados, sala })), muda: async (id, dados) => certo(await sb.from('lousa').update({ dados }).eq('id', id)), tira: async id => certo(await sb.from('lousa').delete().eq('id', id)), limpa: async () => certo(await sb.from('lousa').delete().eq('sala', sala)),
        ouve: f => { const k = sb.channel('lousa').on('postgres_changes', { event: '*', schema: 'public', table: 'lousa' }, m => f(m.errors && m.errors.length ? { tipo: 'rele' } : m.eventType === 'DELETE' ? { tipo: 'tira', id: m.old.id } : m.new.sala && m.new.sala !== sala ? {} : m.new.dados ? { id: m.new.id, ordem: m.new.ordem, dados: m.new.dados } : { tipo: 'rele' })).subscribe(s => { if (s === 'SUBSCRIBED') f({ tipo: 'rele' }); }); return () => sb.removeChannel(k); }
      }), salaVisita: async (quem, pode) => certo(await sb.rpc('sala_visita', { quem, pode })), passe: async (quem, pode) => certo(await sb.rpc('passe_visita', { quem, pode }))
    };
  };
  // convites de visitante: só o gestor lê e escreve; no banco fica só a marca do código
  const marca = async c => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(c)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const sorteia = () => { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c = ''; while (c.length < 10) { const n = crypto.getRandomValues(new Uint8Array(1))[0]; if (n < 248) c += L[n % 31]; } return c; };
  window.visitasWeb = {
    lista: async () => certo(await sb.from('visitas').select('vaga,nome,expira').order('vaga')),
    gera: async (vaga, dias) => { const c = sorteia(); certo(await sb.from('visitas').update({ hash: await marca(c), expira: new Date(Date.now() + dias * 864e5).toISOString(), nome: '', sala: false, passe: false }).eq('vaga', vaga)); return location.origin + location.pathname + '#visita=' + c; },
    encerra: async vaga => certo(await sb.from('visitas').update({ hash: null, expira: new Date(0).toISOString(), nome: '', sala: false, passe: false }).eq('vaga', vaga)),
    // visita nova não vê o que a visita anterior escreveu; os avisos da equipe no mural ficam
    limpa: async () => { certo(await sb.from('lousa').delete().eq('sala', 'visitas')); const l = [...banco].filter(([k, v]) => k.startsWith('esp/visitas.ideia.') || k.startsWith('esp/visitas.mural.') && / \(visitante\)$/.test(v.dados.nome || '')).map(x => x[0]); for (let i = 0; i < l.length; i += 60) certo(await sb.from('docs').delete().in('path', l.slice(i, i + 60))); tenta(); }
  };

  // ---------- tela de entrada ----------
  const DIZ = { email: 'Confira o e-mail.', senha: 'Esta senha não serve. Use pelo menos 8 letras ou números, difíceis de adivinhar.', codigo: 'Este código não vale mais ou foi digitado errado. Peça um novo ao Vinicius.', email_usado: 'Este e-mail já é de outra pessoa do escritório.' };
  const turma = () => { const c = [['#e8b48c', '#3a2416', '#16213e', 'curto'], ['#8d5a3a', '#3a2416', '#e8649a', 'afro'], ['#f3cfb0', '#7a4a22', '#2f9e57', 'longo'], ['#c98d62', '#1d1512', '#f0b94a', 'coque'], ['#e8b48c', '#9aa0ab', '#8a5ad6', 'espetado']]; return c.map(([skin, hair, shirt, style]) => { const a = Mapa.sprite({ skin, hair, shirt, style }), k = document.createElement('canvas'); k.width = k.height = 20; k.getContext('2d').drawImage(a, 0, 0, 20, 20, 0, 0, 20, 20); return `<img src="${k.toDataURL()}" alt="">`; }).join(''); };
  function tela(modo, aviso = '') {
    $('#app').hidden = true; let t = $('#porta'); if (!t) { t = document.createElement('main'); t.id = 'porta'; document.body.prepend(t); }
    const novo = modo === 'codigo';
    t.innerHTML = `<div class="turma" aria-hidden="true">${turma()}</div><section><h1>Casa da Orquestra</h1>${modo === 'fora' ? `<p>Seu acesso ao escritório está bloqueado. Fale com o Vinicius para liberar.</p><button class="b p" type="button" id="p-sair">Entrar com outra conta</button>` : `<p>${novo ? 'Primeiro acesso, ou esqueceu a senha? Use o código que o Vinicius mandou.' : 'Entre no escritório com o seu e-mail e a sua senha.'}</p><form>
      ${novo ? '<label class="c">Código<input name="codigo" required autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="14" placeholder="XXXXX-XXXXX"></label>' : ''}
      <label class="c">E-mail<input name="email" type="email" required autocomplete="username" autocapitalize="none"></label>
      <label class="c">${novo ? 'Crie a sua senha' : 'Senha'}<input name="senha" type="password" required ${novo ? 'minlength="8" maxlength="72"' : ''} autocomplete="${novo ? 'new-password' : 'current-password'}"></label>
      ${novo ? '<label class="c">Repita a senha<input name="outra" type="password" required autocomplete="new-password"></label>' : ''}
      <p class="erro" role="alert">${aviso}</p><button class="b p">${novo ? 'Criar senha e entrar' : 'Entrar'}</button></form><button class="b" type="button" id="p-troca">${novo ? 'Já tenho senha' : 'Tenho um código ou esqueci a senha'}</button>`}</section>`;
    const s = $('#p-sair'); if (s) s.onclick = sair; const tr = $('#p-troca'); if (tr) tr.onclick = () => tela(novo ? '' : 'codigo');
    const f = t.querySelector('form'); if (f) f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector('button'), er = f.querySelector('.erro'), email = f.email.value.trim().toLowerCase(), senha = f.senha.value, txt = b.textContent; er.textContent = '';
      if (novo && senha !== f.outra.value) return er.textContent = 'As duas senhas estão diferentes.';
      b.disabled = true; b.textContent = 'Abrindo...'; const falha = m => { b.disabled = false; b.textContent = txt; er.textContent = m; };
      if (novo) { let r; try { const x = await fetch(URL_ + '/functions/v1/entrada', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CHAVE }, body: JSON.stringify({ email, senha, codigo: f.codigo.value }) }); r = await x.json(); } catch (x) { return falha('Sem ligação com o servidor. Veja a internet e tente de novo.'); } if (!r.ok) return falha(DIZ[r.erro] || 'Não deu certo agora. Tente de novo em um minuto.'); }
      const { error } = await sb.auth.signInWithPassword({ email, password: senha });
      if (error) return falha(error.code === 'invalid_credentials' ? 'E-mail ou senha errados.' : error.code === 'email_not_confirmed' ? 'Esta conta ainda não foi liberada. Use o código que o Vinicius mandou.' : error.status === 429 ? 'Muitas tentativas. Espere um minuto e tente de novo.' : 'Sem ligação com o servidor. Veja a internet e tente de novo.');
      abre();
    };
  }
  function telaVisita(aviso = '') {
    $('#app').hidden = true; let t = $('#porta'); if (!t) { t = document.createElement('main'); t.id = 'porta'; document.body.prepend(t); }
    t.innerHTML = `<div class="turma" aria-hidden="true">${turma()}</div><section><h1>Casa da Orquestra</h1><p>Você foi convidado para uma reunião no nosso escritório virtual.</p><form><label class="c">Seu nome<input name="nome" required maxlength="30" autocomplete="name"></label><p class="erro" role="alert"></p><button class="b p">Entrar como visitante</button></form><p class="mut">Você aparece no mapa com este nome. O microfone e a câmera começam desligados.</p></section>`;
    const f = t.querySelector('form'), er = t.querySelector('.erro'); er.textContent = aviso;
    f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector('button'); b.disabled = true; er.textContent = ''; let r;
      try { const x = await fetch(URL_ + '/functions/v1/visita', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CHAVE }, body: JSON.stringify({ codigo: CONVITE, nome: f.nome.value }) }); r = await x.json(); } catch (x) { r = { erro: 'rede' }; }
      if (r.ok) { const { error } = await sb.auth.setSession(r); if (!error) return abre(); r = { erro: 'rede' }; }
      b.disabled = false; er.textContent = r.erro === 'convite' ? 'Este convite não vale mais. Peça um novo a quem chamou você.' : r.erro === 'nome' ? 'Escreva o seu nome.' : 'Sem ligação com o servidor. Veja a internet e tente de novo.';
    };
  }
  async function abreVisita() {
    const { data: { session } } = await sb.auth.getSession(); if (!session) return telaVisita();
    const r = await sb.rpc('quem_sou'); if (r.error || r.data !== 'visita') { await sb.auth.signOut({ scope: 'local' }); return telaVisita(r.error ? '' : 'Sua visita terminou. Obrigado por vir!'); }
    if (aberto) return; aberto = true; eu = session.user.id; papel = 'visita'; const t = $('#porta'); if (t) t.remove(); $('#app').hidden = false; tenta(); await poe('espaco.js?v=26'); await poe('visita.js?v=26'); aoVivo(); setInterval(confere, 30000);
  }
  const poe = src => new Promise((ok, nao) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = nao; document.body.append(s); });
  let aberto = false;
  async function abre() {
    if (CONVITE) return abreVisita();
    const { data: { session } } = await sb.auth.getSession(); if (!session) return tela('');
    const r = await sb.rpc('quem_sou');
    if (r.error) { if (r.status === 401 || r.error.code === 'PGRST301' || r.error.code === 'PGRST303') { await sb.auth.signOut({ scope: 'local' }); return tela(''); } return tela('', 'Sem ligação com o servidor. Veja a internet e tente de novo.'); }
    if (!r.data || r.data === 'visita') return tela('fora'); if (aberto) return; aberto = true; eu = session.user.id; papel = r.data;
    try { await atualiza(); } catch (e) { aberto = false; return tela('', 'Sem ligação com o servidor. Veja a internet e tente de novo.'); }
    const t = $('#porta'); if (t) t.remove(); $('#app').hidden = false; await poe('chat.js?v=26'); await poe('espaco.js?v=26'); await poe('treino.js?v=26'); await poe('almoco.js?v=26'); await poe('desfazer.js?v=26'); await poe('app.js?v=26'); aoVivo();
  }
  // pede ao servidor para ler o Bling; a chave do Bling nunca passa por aqui
  window.mentorWeb = async corpo => { const { data: { session } } = await sb.auth.getSession(); const r = await fetch(URL_ + '/functions/v1/mentor', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CHAVE, Authorization: 'Bearer ' + (session ? session.access_token : '') }, body: JSON.stringify(corpo) }); return r.json(); };
  window.leadsWeb = async () => { const { data: { session } } = await sb.auth.getSession(); const r = await fetch(URL_ + '/functions/v1/leads', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CHAVE, Authorization: 'Bearer ' + (session ? session.access_token : '') }, body: '{}' }); return r.json(); };
  window.blingWeb = async acao => { const { data: { session } } = await sb.auth.getSession(); const r = await fetch(URL_ + '/functions/v1/bling', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CHAVE, Authorization: 'Bearer ' + (session ? session.access_token : '') }, body: JSON.stringify({ acao }) }); return r.json(); };
  // gera o código que o gestor manda para a pessoa; no banco fica só a marca dele, nunca o código
  window.geraCodigo = async (pid, painel) => {
    const c = sorteia(), hash = await marca(c);
    certo(await sb.from('convites').upsert({ pid, hash, painel, dono: false, expira: new Date(Date.now() + 7 * 864e5).toISOString() })); return c.slice(0, 5) + '-' + c.slice(5);
  };
  // versão nova no ar: a página se atualiza sozinha quando ninguém está falando nem escrevendo
  const VER = (document.querySelector('script[src*="vivo.js"]') || { src: '' }).src.split('?v=')[1]; let nova = false;
  async function veVersao() { try { const r = await fetch(location.pathname + '?t=' + Date.now(), { cache: 'no-store' }), m = r.ok && (await r.text()).match(/vivo\.js\?v=(\w+)/); if (m && VER && m[1] !== VER) nova = true; } catch (e) { } }
  setInterval(veVersao, 180000); document.addEventListener('visibilitychange', () => { if (!document.hidden) veVersao(); });
  setInterval(() => { const d = document.querySelector('dialog[open]'), a = document.activeElement; if (nova && !d && !Vivo.emUso() && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) && ![...document.querySelectorAll('textarea')].some(t => t.value.trim())) location.reload(); }, 5000);
  addEventListener('hashchange', () => { if (/^#visita=/.test(location.hash) !== !!CONVITE) location.reload(); });
  sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && aberto) location.reload(); });
  abre();
})();
