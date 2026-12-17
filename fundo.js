// Fundo da câmera: recorta a pessoa e troca o que aparece atrás dela.
// Tudo acontece no aparelho de quem liga a câmera; os outros recebem o vídeo já pronto.
window.Fundo = (() => {
  const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0';
  const OPC = [['nada', 'Sem efeito'], ['embaca', 'Embaçar o fundo'], ['setor', 'Papel de parede do meu setor'], ['escritorio', 'Escritório à noite']];
  // cor, cor escura e logo de cada setor; sem logo, o papel usa a foto do escritório
  const SETOR = {
    vendas: { n: 'Casa da Orquestra', c: '#3a55a6', e: '#101a3a', logo: 'casa.png' },
    organistas: { n: 'Casa das Organistas', c: '#c8102e', e: '#4a0610', logo: 'organistas.png', estrelas: true },
    teclasom: { n: 'Teclasom', c: '#7a1f35', e: '#2a0a12', logo: 'teclasom.png' },
    onyx: { n: 'Onix', c: '#f2c200', m: '#3a3320', e: '#0b0b0b', logo: 'onix.png', texto: '#f2c200' },
    marketing: { n: 'Marketing', c: '#f0b94a', e: '#16213e', foto: 'marketing.jpg' },
    mktext: { n: 'Marketing externo', c: '#e07a4f', e: '#16213e', foto: 'marketing.jpg' },
    financeiro: { n: 'Financeiro', c: '#2f9e57', e: '#0f2a1b', foto: 'escritorio.jpg', logo: 'casa.png' },
    donos: { n: 'Fundadores', c: '#f0b94a', e: '#1c1a10', foto: 'escritorio.jpg', logo: 'casa.png' }
  };
  let modo = localStorage.getItem('fundo-cam') || 'nada'; if (!OPC.some(o => o[0] === modo)) modo = 'nada';
  let seg = null, vindo = null, atual = null;
  const imgs = new Map();
  const img = n => { if (!imgs.has(n)) imgs.set(n, new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = 'fundo/' + n; })); return imgs.get(n); };
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  async function segmentador() {
    if (seg) return seg;
    if (!vindo) vindo = (async () => {
      const m = await import(CDN + '/vision_bundle.mjs'), fs = await m.FilesetResolver.forVisionTasks(CDN + '/wasm');
      const op = d => ({ baseOptions: { modelAssetPath: new URL('fundo/selfie.tflite', location.href).href, delegate: d }, runningMode: 'VIDEO', outputCategoryMask: false, outputConfidenceMasks: true });
      try { seg = await m.ImageSegmenter.createFromOptions(fs, op('GPU')); } catch (e) { seg = await m.ImageSegmenter.createFromOptions(fs, op('CPU')); }
      return seg;
    })().catch(e => { vindo = null; throw e; });
    return vindo;
  }

  // a imagem cobre a tela toda, sem deformar
  const cobre = (g, i, w, h) => { const k = Math.max(w / i.width, h / i.height), iw = i.width * k, ih = i.height * k; g.drawImage(i, (w - iw) / 2, (h - ih) / 2, iw, ih); };
  // escreve o nome em linhas, do maior tamanho que couber na caixa
  function nome(g, t, x, y, w, h, cor) {
    const pal = t.split(' '); let tam = Math.round(h / 2.4), linhas;
    const quebra = () => { const l = []; let a = ''; pal.forEach(p => { const b = a ? a + ' ' + p : p; g.font = `800 ${tam}px system-ui, sans-serif`; if (a && g.measureText(b).width > w) { l.push(a); a = p; } else a = b; }); l.push(a); return l; };
    for (; tam > 10; tam -= 2) { linhas = quebra(); g.font = `800 ${tam}px system-ui, sans-serif`; if (linhas.length * tam * 1.12 <= h && linhas.every(l => g.measureText(l).width <= w)) break; }
    g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = tam / 6;
    const y0 = y + h / 2 - (linhas.length - 1) * tam * 1.12 / 2; linhas.forEach((l, i) => g.fillText(l, x + w / 2, y0 + i * tam * 1.12)); g.shadowBlur = 0; return y0 + (linhas.length - 1) * tam * 1.12 + tam;
  }

  // papel de parede: a pessoa fica no meio, então o logo vai à esquerda e o nome do setor à direita
  async function papel(qual, dep, rotulo, w, h) {
    const c = tela(w, h), g = c.getContext('2d');
    if (qual === 'escritorio') { cobre(g, await img('escritorio.jpg'), w, h); return c; }
    const s = SETOR[dep] || SETOR.vendas;
    if (s.foto) { cobre(g, await img(s.foto), w, h); g.fillStyle = 'rgba(10,14,30,.45)'; g.fillRect(0, 0, w, h); }
    else { const gr = g.createRadialGradient(w * .5, h * .45, h * .1, w * .5, h * .5, w * .75); gr.addColorStop(0, s.m || s.c); gr.addColorStop(1, s.e); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalAlpha = .07; g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(w * (i % 3) / 2, h * Math.floor(i / 3) / 2, h * .35, 0, 7); g.fill(); } g.globalAlpha = 1; }
    // faixa da cor do setor embaixo
    g.fillStyle = s.c; g.fillRect(0, h - h * .045, w, h * .045);
    const lado = w * .29, m = w * .03;
    if (s.logo) { const i = await img(s.logo), k = Math.min((lado - m) / i.width, h * .5 / i.height); g.drawImage(i, m, (h - i.height * k) / 2, i.width * k, i.height * k); }
    const fim = nome(g, rotulo || s.n, w - lado, h * .28, lado - m, h * .44, s.texto || '#fff');
    if (s.estrelas) { g.fillStyle = '#f0d03a'; g.font = `${Math.round(h * .07)}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillText('★★★★★', w - lado + (lado - m) / 2, fim + h * .05); }
    return c;
  }

  function desliga() { if (!atual) return; const a = atual; atual = null; a.vivo = false; a.relogio.terminate(); a.trilha.stop(); a.v.srcObject = null; }

  // devolve a faixa de vídeo pronta para mandar; sem efeito, devolve a própria câmera
  async function liga(cru, o) {
    desliga(); if (modo === 'nada' || !cru) return cru;
    const s = await segmentador(), v = document.createElement('video'); v.muted = v.playsInline = true; v.srcObject = new MediaStream([cru]); await v.play().catch(() => { });
    for (let i = 0; i < 40 && !v.videoWidth; i++) await new Promise(r => setTimeout(r, 50));
    const W = v.videoWidth || 640, H = v.videoHeight || 360, out = tela(W, H), g = out.getContext('2d'), pes = tela(W, H), gp = pes.getContext('2d'), pq = tela(64, Math.max(8, Math.round(64 * H / W))), gq = pq.getContext('2d');
    const fundo = modo === 'embaca' ? null : await papel(modo, o.dep, o.nome || '', W, H);
    let mk = null, gm = null, dado = null, antes = null;
    // timer num worker: continua rodando mesmo com a aba em segundo plano
    const relogio = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),45)'], { type: 'text/javascript' })));
    const a = { vivo: true, v, relogio, trilha: out.captureStream(24).getVideoTracks()[0] }; atual = a;
    let ult = -1;
    relogio.onmessage = () => {
      if (!a.vivo || v.readyState < 2 || v.currentTime === ult) return; ult = v.currentTime;
      try {
        s.segmentForVideo(v, performance.now(), r => {
          const ms = r.confidenceMasks || [], mm = ms.length > 1 ? ms[1] : ms[0]; if (!mm) return;
          const f = mm.getAsFloat32Array(), mw = mm.width, mh = mm.height;
          if (!mk || mk.width !== mw || mk.height !== mh) { mk = tela(mw, mh); gm = mk.getContext('2d'); dado = gm.createImageData(mw, mh); antes = new Float32Array(mw * mh); }
          const d = dado.data;
          // borda suave e menos tremida: mistura com o quadro anterior
          for (let i = 0; i < f.length; i++) { let p = f[i]; p = p < .25 ? 0 : p > .75 ? 1 : (p - .25) * 2; p = antes[i] = antes[i] * .35 + p * .65; d[i * 4 + 3] = p * 255; }
          gm.putImageData(dado, 0, 0);
        });
      } catch (e) { }
      if (!mk) { g.drawImage(v, 0, 0, W, H); return; }
      gp.globalCompositeOperation = 'copy'; gp.drawImage(v, 0, 0, W, H); gp.globalCompositeOperation = 'destination-in'; gp.imageSmoothingEnabled = true; gp.drawImage(mk, 0, 0, W, H); gp.globalCompositeOperation = 'source-over';
      if (fundo) g.drawImage(fundo, 0, 0); else { gq.drawImage(v, 0, 0, pq.width, pq.height); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(pq, 0, 0, W, H); }
      g.drawImage(pes, 0, 0);
    };
    return a.trilha;
  }

  return {
    OPC, liga, desliga,
    get modo() { return modo; },
    escolhe(m) { if (!OPC.some(o => o[0] === m)) return; modo = m; localStorage.setItem('fundo-cam', m); },
    // texto lido de frente (papel de parede) não pode aparecer espelhado para a própria pessoa
    espelha: () => modo === 'nada' || modo === 'embaca',
    previa: papel, ativo: () => !!atual
  };
})();
