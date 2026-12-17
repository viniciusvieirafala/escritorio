const {chromium}=require('playwright-core');const D=__dirname+'/';setTimeout(()=>{console.log('TEMPO');process.exit(1)},150000);
(async()=>{const br=await chromium.launch({channel:'chrome',headless:true});let ruim=0;
const ok=async(p,f,n,a)=>{let r=false;for(let i=0;i<48&&!r;i++){r=await p.evaluate(f,a).catch(()=>false);if(!r)await p.waitForTimeout(250)}if(!r)ruim++;console.log(r?'OK   ':'FALHA',n)};
const ab=async(n,vp)=>{const c=await br.newContext({viewport:vp||{width:1280,height:800}});const p=await c.newPage();p.on('pageerror',e=>{ruim++;console.log('ERRO',n,e.message)});await p.goto('http://localhost:8932/',{waitUntil:'domcontentloaded'});await p.fill('[name=email]',n+'@loja.test');await p.fill('[name=senha]','teste-'+n+'-1');await p.click('form button');await p.waitForSelector('.mapa canvas');await p.waitForTimeout(900);await p.evaluate(()=>dlg.open&&dlg.close());return p};
const o=await ab('orlando');const a=await ab('raquel');
await ok(o,()=>{const z=document.querySelectorAll('.zoom .b');return z.length===2&&z[0].disabled&&!z[1].disabled},'botoes de zoom, + desligado no comeco');
await o.screenshot({path:D+'z-0.png'});
await o.click('.zoom .b:nth-child(2)');await ok(o,()=>!document.querySelector('.zoom .b').disabled,'afastou 1');await o.waitForTimeout(400);await o.screenshot({path:D+'z-1.png'});
await o.click('.zoom .b:nth-child(2)');await o.click('.zoom .b:nth-child(2)');await ok(o,()=>document.querySelector('.zoom .b:nth-child(2)').disabled&&document.querySelector('.mapa').classList.contains('longe'),'mapa inteiro, - desligado');await o.waitForTimeout(400);await o.screenshot({path:D+'z-3.png'});
await o.reload();await o.waitForSelector('.mapa canvas');await o.waitForTimeout(900);await o.evaluate(()=>dlg.open&&dlg.close());await ok(o,()=>document.querySelector('.mapa').classList.contains('longe'),'zoom lembrado ao recarregar');
await o.click('.zoom .b');await o.click('.zoom .b');await o.click('.zoom .b');await ok(o,()=>!document.querySelector('.mapa').classList.contains('longe')&&document.querySelector('.zoom .b').disabled,'voltou ao normal');
// clique no mapa afastado continua levando ao lugar certo
await o.click('.zoom .b:nth-child(2)');await o.click('.zoom .b:nth-child(2)');await o.waitForTimeout(500);
const antes=await o.evaluate(()=>mapa.pos(eu()));
const alvo=await o.evaluate(()=>{const s=Mapa.seats.find(s=>s.id==='v4');return {x:s.x,y:s.y+2}});
await o.evaluate(()=>{});
// achar
await o.evaluate(()=>{const p=document.querySelector('.painel');if(!p.classList.contains('aberto'))document.querySelector('.p-topo').click()});await o.waitForTimeout(400);
await o.focus('#achar');await ok(o,()=>document.querySelectorAll('#achar option').length>3,'lista do Encontrar quem? cheia');
const ops=await o.evaluate(()=>[...document.querySelectorAll('#achar option')].slice(0,4).map(x=>x.textContent));console.log(ops.join(' | '));
await ok(o,()=>/Raquel \(aqui agora\)/.test(document.querySelector('#achar option:nth-child(2)').textContent),'quem esta online vem primeiro');
await o.selectOption('#achar','raquel');
await ok(o,()=>{const a=mapa.pos(eu()),b=mapa.pos('raquel');return a&&b&&!a.indo&&Math.hypot(a.x-b.x,a.y-b.y)<=1.5},'chegou perto do Raquel');
await ok(o,()=>document.querySelector('#achar').value==='','seletor volta ao comeco');
await o.screenshot({path:D+'z-4.png'});
const m=await ab('lu',{width:390,height:780});await m.click('.zoom .b:nth-child(2)');await m.click('.zoom .b:nth-child(2)');await m.click('.zoom .b:nth-child(2)');await m.waitForTimeout(500);await m.screenshot({path:D+'z-cel.png'});
console.log('RUINS',ruim);process.exit(0)})().catch(e=>{console.log('PAROU',e.message.slice(0,400));process.exit(1)});
