// Treino de oratória: tema, tempo e gravação que fica só no aparelho da pessoa.
window.fazTreino = ({ abre, h, toast, dlg }) => {
  let pronto = false;
  const TEMAS = {
    livre: ['Tema surpresa', ['Conte como a música entrou na sua vida.', 'Explique para uma criança de 8 anos o que é um órgão.', 'Um erro que me ensinou muito.', 'Por que vale a pena aprender um instrumento depois dos 40?', 'O melhor conselho que já recebi.', 'Defenda: ouvir é mais importante do que falar.', 'Uma pessoa que mudou a minha vida.', 'Convença a equipe a começar o dia com uma boa conversa.', 'O que é servir bem um cliente?', 'Conte um dia em que você quase desistiu.']],
    venda: ['Vender conversando', ['Apresente um saxofone para quem nunca tocou.', 'O cliente disse: "Vou pensar". O que você responde?', 'O cliente achou caro. Mostre o valor sem dar desconto.', 'Faça três perguntas para entender o cliente antes de oferecer.', 'Apresente um teclado para uma igreja pequena.', 'O cliente viu mais barato na internet. Responda com calma.', 'Retome a conversa com quem sumiu há uma semana.', 'Ajude uma mãe a escolher o primeiro violino do filho.']],
    video: ['Gravar vídeo', ['Comece um vídeo com uma pergunta que prende em 3 segundos.', 'Conte uma curiosidade sobre um instrumento da loja.', 'Mostre um erro comum de quem está começando a tocar.', 'Ensine uma coisa útil em um minuto.', 'Conte a história de um cliente que realizou um sonho.', 'Termine um vídeo com um convite claro.']],
    lider: ['Liderar e reunir', ['Abra uma reunião em um minuto: motivo, objetivo e tempo.', 'Dê um retorno difícil com respeito.', 'Comemore uma conquista da equipe.', 'Peça ajuda sem rodeios.', 'Explique uma mudança e por que ela é boa.', 'Feche uma reunião com quem faz o quê e até quando.']]
  };
  const CHECA = ['Comecei com algo que prende', 'Olhei para a câmera', 'Fiz pausas em vez de "ééé" e "né"', 'Falei em um ritmo tranquilo', 'Usei um exemplo ou uma história', 'Terminei com uma frase clara'];
  let fluxo = null, rec = null, url = '', rel = 0, tipo = 'livre', tema = '', vez = 0;
  const q0 = () => dlg.querySelector('.treino'), q = s => dlg.querySelector('.treino ' + s), sorteia = () => { const l = TEMAS[tipo][1].filter(t => t !== tema); tema = l[Math.floor(Math.random() * l.length)]; };
  const solta = () => { if (fluxo) fluxo.getTracks().forEach(t => t.stop()); fluxo = null; };
  function limpa() { vez++; clearInterval(rel); rel = 0; if (rec && rec.state !== 'inactive') { rec.onstop = null; rec.stop(); } rec = null; solta(); if (url) URL.revokeObjectURL(url); url = ''; }
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function abre2() {
    limpa(); if (!tema) sorteia();
    abre(`<div class="cx treino"><h2>Treino de oratória</h2><div class="tres"><label class="c">O que treinar<select name="tipo">${Object.entries(TEMAS).map(([k, v]) => `<option value="${k}" ${k === tipo ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></label><label class="c">Tempo<select name="tempo"><option value="60">1 minuto</option><option value="120">2 minutos</option><option value="180">3 minutos</option></select></label><label class="c">Gravar<select name="modo"><option value="video">Vídeo e voz</option><option value="voz">Só a voz</option><option value="nada">Não gravar</option></select></label></div><p class="tema" aria-live="polite">${h(tema)}</p><div class="relogio" role="timer">1:00</div><video playsinline hidden></video><p class="mut aviso">A gravação fica só neste aparelho e some quando você fechar. Ninguém mais vê.</p><div class="volta" hidden><h3>Como foi? Marque o que você fez</h3><div class="lista">${CHECA.map(c => `<label><input type="checkbox">${h(c)}</label>`).join('')}</div></div><div class="fim"><button type="button" class="b" data-a="fecha">Fechar</button><button type="button" class="b" data-t="outro">Outro tema</button><button type="button" class="b p" data-t="vai">Começar</button></div></div>`);
    q0().onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'outro') { sorteia(); q('.tema').textContent = tema; } else if (rel) para(); else vai(); };
    q0().onchange = e => { if (e.target.name === 'tipo') { tipo = e.target.value; sorteia(); q('.tema').textContent = tema; } if (e.target.name === 'tempo') q('.relogio').textContent = mmss(+e.target.value); };
  }
  const trava = s => { dlg.querySelectorAll('.treino select,[data-t=outro]').forEach(x => x.disabled = s); };
  async function vai() {
    const modo = q('[name=modo]').value, v = q('video'), b = q('[data-t=vai]'); limpa(); const eu = vez; let falta = +q('[name=tempo]').value; trava(true); b.disabled = true; q('.volta').hidden = true; v.hidden = true; v.removeAttribute('src');
    if (modo !== 'nada') {
      try { const f = await navigator.mediaDevices.getUserMedia({ audio: true, video: modo === 'video' ? { facingMode: 'user' } : false }); if (eu !== vez || !dlg.open) return f.getTracks().forEach(t => t.stop()); fluxo = f; const p = []; rec = new MediaRecorder(f); rec.ondataavailable = e => e.data.size && p.push(e.data); const r = rec; r.onstop = () => { solta(); if (eu !== vez || !q0()) return; url = URL.createObjectURL(new Blob(p, { type: r.mimeType })); v.srcObject = null; v.src = url; v.muted = false; v.controls = true; v.className = ''; v.hidden = false; if (modo === 'voz') v.style.height = '64px'; else v.style.height = ''; }; }
      catch (e) { solta(); rec = null; if (eu !== vez || !q0()) return; toast('Não consegui usar a câmera ou o microfone. O treino segue só com o tempo.'); }
      if (fluxo && modo === 'video') { v.srcObject = fluxo; v.muted = true; v.controls = false; v.className = 'eu'; v.hidden = false; v.play().catch(() => { }); }
    }
    if (eu !== vez || !q0()) return; if (rec) rec.start(); b.disabled = false; b.textContent = 'Parar'; const fimEm = Date.now() + falta * 1000, r = q('.relogio'); r.textContent = mmss(falta);
    rel = setInterval(() => { const s = Math.max(0, Math.ceil((fimEm - Date.now()) / 1000)); if (s === falta) return; falta = s; r.textContent = mmss(s); r.classList.toggle('acaba', s <= 10); if (!s) { Mapa.tone(660, 0, .3); Mapa.tone(880, .18, .4); para(); } }, 200);
  }
  function para() { clearInterval(rel); rel = 0; trava(false); if (rec && rec.state !== 'inactive') rec.stop(); else solta(); const b = q('[data-t=vai]'); if (!b) return; b.textContent = 'Treinar de novo'; q('.volta').hidden = false; q('.volta').querySelectorAll('input').forEach(i => i.checked = false); q('.relogio').classList.remove('acaba'); }
  return { abre: () => { abre2(); if (!pronto) { pronto = true; dlg.addEventListener('close', () => { limpa(); rel = 0; }); } } };
};
