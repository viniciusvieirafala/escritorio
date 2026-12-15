// Tela do visitante: só o mapa e a conversa. Nada de tarefas, vendas ou murais passa por aqui.
(async () => {
  const $ = q => document.querySelector(q), app = $('#app'), canal = window.canalVivo(), l = await canal.quem(), uid = await (await claude.use('user')).id(), eu = l.find(p => p.uid === uid); let mapa = null, perto = null, tt;
  const toast = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, 4500); };
  app.className = 'visita'; $('#topo').innerHTML = '<strong></strong><button class="b s" type="button">Sair</button>'; $('#topo strong').textContent = 'Olá, ' + eu.nome + '!'; $('#topo button').onclick = () => window.sair();
  $('#vista').innerHTML = '<div class="mapa" tabindex="0" aria-label="Escritório virtual. Use as setas ou toque no chão para andar."><canvas></canvas><div class="etiquetas"></div><button class="b g falar" type="button" hidden></button></div>';
  const x = 29 + Math.floor(Math.random() * 3), y = 37 + Math.floor(Math.random() * 2), gente = () => [...Vivo.equipe(), ...Vivo.visitantes()], acha = i => gente().find(p => p.id === i);
  const botao = () => { const b = $('.falar'), p = perto && acha(perto); b.hidden = true; if (p) b.textContent = 'Pedir para conversar com ' + p.name; };
  Vivo.liga({ uid, ao: () => perto && acha(perto), eu: eu.id, canal, mapa: () => mapa, toast, x, y, mudou: botao });
  for (let i = 0; i < 50 && !acha(eu.id); i++) await new Promise(r => setTimeout(r, 100));
  mapa = Mapa.start($('.mapa'), { people: gente, me: () => eu.id, status: i => Vivo.onde(i) || { x, y }, info: i => /^visita-/.test(i) ? { label: 'Visitante', color: '#e2883b' } : { label: 'Equipe', color: '#2f9e57' },
    open: i => { if (i !== eu.id) Vivo.pede(i, 'conversa'); }, anda: (a, b) => Vivo.anda(a, b), aura: i => Vivo.aura(i), geladeira: () => { }, lousa: () => Vivo.abreLousa(), near: i => { perto = i; botao(); }, moved: () => { }, meta: () => ({ key: 'v', pct: 100, big: 'Casa da Orquestra', small: 'Bem-vindo!' }) });
  $('.falar').onclick = () => perto && Vivo.pede(perto, 'conversa'); setInterval(botao, 700);
  toast('Ande com as setas ou tocando no chão. Para a reunião, toque em Ir para a reunião.');
})();
