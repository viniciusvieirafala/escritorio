# Guia do escritório virtual (modelo para novos projetos)

Escritório virtual em mapa 2D, feito em dezembro de 2026 para a Casa da Orquestra (versão 27).
Este guia existe para **recriar o sistema do zero em outro projeto** (por exemplo, a comunidade de
mentorados do @viniciusvieirafala), com outro endereço e outro banco.

Não há senha, chave nem dado de pessoa aqui. Tudo que é segredo fica guardado no Supabase.

## 1. Como o sistema é feito

- **Site:** HTML, CSS e JavaScript puro. Sem framework e sem etapa de compilar. Hospedado no GitHub Pages.
  O dono não programa. Ele publica tudo pelo Claude.
- **Banco e login:** Supabase (Postgres + Auth + Realtime + Storage + Edge Functions). Plano grátis.
- **Conversa por voz e vídeo:** WebRTC direto entre os navegadores (em malha, sem servidor de mídia).
  O Supabase Realtime só leva os "recados" (oferta, resposta e rota de rede).
- **Fundo da câmera:** MediaPipe Selfie Segmentation, carregado pela CDN jsdelivr, com o modelo em `fundo/selfie.tflite`.
- **IA do dono:** Edge Function `mentor`. Usa Gemini (grátis), ou Claude Haiku (pago) se não houver chave do Gemini.

### Arquivos do site (pasta raiz do repositório)

| Arquivo | O que faz |
|---|---|
| `index.html` | Casca. Carrega os scripts com `?v=N`. Esse número muda a cada versão publicada. |
| `ponte.js` | Liga o site ao Supabase (endereço e chave pública), cuida do login e carrega os outros arquivos. Guarda e lê `docs` (coleção/id → json) e escuta mudanças em tempo real. |
| `app.js` | Todas as telas: menu, painel do dono, tarefas, agenda, murais, ideias, chat, DISC, gráficos, logins e permissões, visitantes etc. |
| `mapa.js` | Mapa 2D em canvas: salas, mesas, bonecos (avatar), andar com teclado/toque, zoom, "Encontrar quem?", ir até alguém. |
| `vivo.js` | Conversa ao vivo: proximidade, roda, reuniões sentadas, ligação à distância (em grupo), câmera, tela, fundo, chat da reunião, câmeras móveis, barra minimizável, líder da sala, silenciar todos. |
| `fundo.js` | Fundo da câmera: embaçar, papel de parede do setor (logo, nome e cor), escritório à noite. |
| `lousa.js` | Lousa colaborativa de cada sala (tabela `lousa`). |
| `chat.js` | Chat escrito: geral, setor, almoço e conversa direta (tabela `chat`). |
| `almoco.js` | Almoço e descanso: marcar horário, sala do almoço, passe do dono. |
| `espaco.js` | Murais e ideias de cada sala ou setor (`docs` em `esp/...`). |
| `treino.js` | Treino da IA: o dono escreve perguntas e respostas no jeito dele. |
| `visita.js` | Entrada de visitante por convite. |
| `desfazer.js` | Desfazer a última ação. |
| `estilo.css` | Visual todo (pixel art, fontes Jersey 15, Rubik e Kalam). |
| `fundo/` | Logos e imagens dos papéis de parede, mais o modelo `selfie.tflite`. |
| `supabase-2.120.0.js` | Biblioteca do Supabase, copiada para dentro do site. |

### Banco (`modelo/banco.sql`)

- **Tudo mora em `public.docs`** como `coleção/id` → json. Exemplos: `people/<id>` (ficha), `status/<id>`,
  `tasks/<id>`, `ocupado/<id>` (agenda), `mural/<id>`, `esp/<sala>.<tipo>.<id>`, `painel/<uid>` (permissões),
  `shared/...` (configurações que todos leem), `interno/mente` (base da IA).
- **Quem lê e quem grava o quê** é decidido só no banco, pela função `private.pode(path, escreve)`.
  É o coração da privacidade. Nunca confie no navegador.
- **Papéis** (`private.papel()`): `owner` (o dono, tabela `donos`), `admin`, `interact`, `parceiro` e `visita`.
  O papel sai do setor (`dep`) da ficha da pessoa.
- **Gatilhos** fazem valer as regras que o navegador poderia burlar: almoço, passe, murais e limite do chat e da lousa.
- **Tempo real:** canais `escritorio` (posições no mapa), `visitas` e `caixa:<uid>` (recados para uma pessoa,
  pela função `avisa`, que só aceita os tipos da lista).

### Funções do servidor (`modelo/funcoes/`)

| Função | Para quê |
|---|---|
| `entrada` | Troca um **código de login** de uso único por conta com e-mail e senha. |
| `visita` | Troca o **convite de visitante** por uma entrada temporária (8 vagas). |
| `mentor` | **IA com a mente do dono.** Tem limite por dia e por mês e soma o gasto. |
| `bling`, `leads` | Só da loja (integração com o Bling e painel de leads). Não levar. |

Todas são publicadas com `verify_jwt: false`, porque conferem o login lá dentro.

## 2. O que existe (lista de funções)

**Mapa e presença**
- Mapa pixel art com salas, mesas por pessoa, recepção, café, palco, sala de reunião, brainstorm, estúdio e sala do dono.
- Cada pessoa tem um avatar configurável (roupa, cabelo, pele e cor). Status: Disponível, Em reunião, Com compromisso, Almoço...
- Zoom (+/−, pinça e mapa inteiro), "Encontrar quem?" e "Visitar...".

**Conversa ao vivo**
- Chegou perto, conversa (modo "Conversa livre"). No modo "Só com pedido", a pessoa precisa aceitar.
- Roda: quem chega perto de alguém da roda ouve a roda inteira.
- Reunião: sentar na sala de reunião junta quem está sentado. Tem líder da sala, silenciar todos e ampliar.
- Ligação à distância com aceite, e "Chamar mais alguém" para virar ligação em grupo.
- Câmera, compartilhar tela e fundo da câmera (embaçar, papel de parede do setor ou escritório).
- Chat escrito da reunião, só para quem está sentado na sala.
- Câmeras: arrastar para trocar a ordem, mover o grupo e esconder. Barra minimizável (▾ no canto).
- Lousa colaborativa por sala.

**Trabalho**
- Tarefas em quadro (A fazer, Fazendo, Conferir, Feito), por setor.
- Agenda: os outros veem só "ocupado", nunca o detalhe.
- Mural universal, murais e ideias por setor (com votos), e Ideias (Vamos fazer assim / Não vamos fazer).
- Pedidos entre setores, chat (geral, setor, almoço, direto) e "Falar com o dono".
- Almoço: a pessoa marca o horário; a sala do almoço só abre no horário dela ou com passe do dono.

**Gestão (só o dono vê: "Só eu vejo")**
- Logins e permissões: gerar códigos de login e convites de visitante, e ligar ou desligar telas por pessoa (`painel/<uid>`).
- Perfis DISC, matriz de confiança, números por pessoa, resumo para os fundadores.
- IA do dono: ligar ou desligar para a equipe, base de ideias, treino com perguntas e respostas, e gasto do mês.

**Só da loja (não levar ou trocar):** meta de vendas, Bling, leads, rotina de abrir e fechar a loja,
Novo vendedor, Caminho da meta, gráficos de venda, setores parceiros (Teclasom, Onix, marketing externo, organistas).

## 3. Regras de privacidade que valem para qualquer projeto

- Ninguém vê números de venda nem resultado de outra pessoa. Só o dono vê.
- A agenda mostra só "ocupado", sem o detalhe.
- O DISC e os dados pessoais são só do dono.
- Visitante não lê nada do sistema. Só aparece no mapa e conversa com quem o recebeu.
- Códigos de login: guardar só o hash; cada código vale uma vez e expira.
- Chave de API nunca vai no site. Fica nos segredos do Supabase.
- Repositório público: nada de segredo, e-mail ou dado pessoal em arquivo.

## 4. Como recriar num projeto novo (passo a passo)

1. **Supabase:** criar um projeto novo (região São Paulo, `sa-east-1`).
   O plano grátis aceita **2 projetos ligados** por conta. Se já houver 2, pausar um ou usar outra conta.
2. Rodar `modelo/banco.sql` e depois conferir com `get_advisors` (segurança).
3. Publicar as funções `entrada`, `visita` e `mentor` (com `verify_jwt: false`).
4. Em Auth: ligar e-mail e senha e **desligar o cadastro aberto** (só entra quem tem código).
5. **Site:** criar um repositório novo no GitHub e copiar os arquivos do site. Trocar em `ponte.js`
   o endereço do Supabase e a chave pública (publishable), e ligar o GitHub Pages.
6. **Adaptar:** nomes, cores, setores, salas do mapa (`mapa.js`), papéis de parede (`fundo.js` → `SETOR`),
   coleções e setores em `private.pode` e nas outras partes marcadas `>>> ADAPTAR` no `banco.sql`.
7. Criar a ficha do dono (`people/<id>`), gerar o código de login dele com `dono: true` e entrar.
8. Testar com o servidor falso (`modelo/testes`) e publicar.

## 5. Como publicar uma versão

1. Trocar `?v=N` por `?v=N+1` em `index.html` e em `ponte.js`.
2. Fazer commit e push no ramo `main`.
3. Esperar o novo `v=` aparecer no site e conferir cada arquivo com `cmp`.

## 6. Como testar sem mexer no banco de verdade

- `modelo/testes/falso.py` imita o Supabase na porta 8932, com pessoas de teste (`<nome>@loja.test`,
  senha `teste-<nome>-1`). Ele espera esta organização de pastas: `<raiz>/teste/falso.py`,
  `<raiz>/teste/exemplo.js` e o site em `<raiz>/web/`.
- Os testes `*.js` usam Playwright com o Chrome. `roda2.sh <teste>.js` liga o servidor falso e roda.
  Câmera de mentira: `--use-fake-device-for-media-stream`.
- Nunca ligar para pessoas reais nos testes.

## 7. Como o dono gosta de trabalhar

- Português simples, frases curtas. Ele não programa.
- Planejar tudo de uma vez, testar antes e publicar uma vez.
- Parar antes de gastar dinheiro ou de gerar algo com IA paga.
- Avisar quando ele precisar clicar em "Permitir".
- Nunca apagar, mover ou renomear arquivos dele sem perguntar.
