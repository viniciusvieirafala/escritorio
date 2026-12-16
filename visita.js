// Tela do visitante: só o mapa e a conversa. Nada de tarefas, vendas ou murais passa por aqui.
(async () => {
  const $ = q => document.querySelector(q), app = $('#app'), canal = window.canalVivo(), l = await canal.quem(), uid = await (await claude.use('user')).id(), eu = l.find(p => p.uid === uid); let mapa = null, perto = null, tt;
  const toast = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, 4500); };
  app.className = 'visita'; $('#topo').innerHTML = '<strong></strong><button class="b s" type="button">Sair</button>'; $('#topo strong').textContent = 'Olá, ' + eu.nome + '!'; $('#topo button').onclick = () => window.sair();
  const monta = () => { $('#vista').innerHTML = '<div class="mapa" tabindex="0" aria-label="Escritório virtual. Use as setas ou toque no chão para andar."><canvas></canvas><div class="etiquetas"></div><button class="b g falar" type="button" hidden></button><div class="e-atalhos" hidden></div></div>'; $('.falar').onclick = () => perto && Vivo.pede(perto, 'conversa'); };
  monta();
  const x = 35 + Math.floor(Math.random() * 3), y = 50 + Math.floor(Math.random() * 2), gente = () => [...Vivo.equipe(), ...Vivo.visitantes()], acha = i => gente().find(p => p.id === i);
  const botao = () => { const b = $('.falar'), p = perto && acha(perto); b.hidden = true; if (p) b.textContent = 'Pedir para conversar com ' + p.name; };
  // mural e ideias da área dos visitantes: o banco só entrega e só aceita esta parte
  const db = await claude.use('db'); let esp = [];
  const grava = async (op, p, d) => { try { const r = db.doc(p); await (op === 'del' ? r.delete() : r[op === 'upd' ? 'update' : 'set'](d)); return true; } catch (e) { toast('Não salvou. Veja a internet e tente de novo.'); return false; } };
  const Espaco = window.fazEspaco({ itens: () => esp, grava, toast, eu: () => ({ uid, nome: eu.nome + ' (visitante)' }), visita: true, pronto: a => a === 'visitas' });
  db.collection('esp').onSnapshot(s => { esp = s.docs.map(d => ({ ...d.data(), id: d.id })); Espaco.pinta(); });
  Vivo.liga({ uid, ao: () => perto && acha(perto), eu: eu.id, canal, mapa: () => mapa, toast, x, y, mudou: () => { botao(); libera(); } });
  for (let i = 0; i < 50 && !acha(eu.id); i++) await new Promise(r => setTimeout(r, 100));
  // o mapa inteiro só aparece quando alguém da equipe libera
  let solto = false;
  function libera() { const v = !!(Vivo.euSou() || {}).passe; if (!mapa || v === solto) return; solto = v; canal.escritorio(v); mapa.stop(); monta(); if (!v && Mapa.area(Vivo.onde(eu.id).x, Vivo.onde(eu.id).y) !== 'visitas') Vivo.anda(x, y); comeca(); toast(v ? 'A equipe liberou: agora você pode andar pelo escritório.' : 'Você voltou para a área dos visitantes.'); }
  const comeca = () => { mapa = Mapa.start($('.mapa'), { energia: k => Vivo.energia(k), so: !solto, people: gente, me: () => eu.id, status: i => Vivo.onde(i) || { x, y }, info: i => /^visita-/.test(i) ? { label: 'Visitante', color: '#e2883b' } : { label: 'Equipe', color: '#2f9e57' },
    open: i => { if (i !== eu.id) Vivo.pede(i, 'conversa'); }, anda: (a, b) => Vivo.anda(a, b), aura: i => Vivo.aura(i), geladeira: () => { }, ponto: (t, a) => a !== 'visitas' && !(a === 'casa' && t === 'lousa') ? 0 : t === 'lousa' ? Vivo.abreLousa(a) : Espaco.abre(a, t), near: i => { perto = i; botao(); }, moved: () => { }, meta: () => ({ key: 'v', pct: 100, big: 'Casa da Orquestra', small: 'Bem-vindo!' }) }); }; comeca(); libera();
  setInterval(() => { botao(); const o = Vivo.onde(eu.id); Espaco.atalhos($('.e-atalhos'), o ? Mapa.area(o.x, o.y) : ''); }, 700);
  toast('Ande com as setas ou tocando no chão. Para a reunião, toque em Ir para a reunião.');
})();
