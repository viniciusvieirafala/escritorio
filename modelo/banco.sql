-- Estrutura do banco do escritório virtual (Supabase), SEM nenhum dado.
-- Tirada do projeto da Casa da Orquestra em 17/12/2026 (versão 27 do site).
-- Para um projeto novo: rode tudo no SQL Editor (ou apply_migration), na ordem.
-- Depois ADAPTE: nomes de setores (vendas, teclasom, onyx, mktext, organistas, marketing),
-- nomes de salas da lousa e as coleções de private.pode. Está marcado com  >>> ADAPTAR.

create extension if not exists pgcrypto;
create extension if not exists pg_net;    -- só se for chamar funções pelo relógio
create extension if not exists pg_cron;   -- só se precisar de tarefa com horário
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ============ TABELAS ============
-- docs: TUDO do sistema fica aqui, como "coleção/id" -> json (pessoas, status, tarefas, murais, agenda...)
create table if not exists public.docs (path text primary key, col text default split_part(path, '/', 1), dados jsonb not null, em timestamptz not null default now(),
  check (jsonb_typeof(dados) = 'object' and pg_column_size(dados) <= 262144),
  check (path ~ '^[a-z_]+(/[A-Za-z0-9_.-]+)+$' and length(path) <= 300));
-- fotos: imagens pequenas em json, separadas de docs  >>> ADAPTAR a lista de coleções
create table if not exists public.fotos (path text primary key, dados jsonb not null, em timestamptz not null default now(),
  check (jsonb_typeof(dados) = 'object' and pg_column_size(dados) <= 262144),
  check (path ~ '^(fpriv|fmural|gestor|fvendas(_(teclasom|organistas))?|fgeral(_(teclasom|onyx|mktext))?)(/[A-Za-z0-9_.-]+)+$' and length(path) <= 300));
-- donos: quem é o dono (só o Vinicius)
create table if not exists public.donos (uid uuid primary key references auth.users(id) on delete cascade);
-- convites: códigos de login de uso único (guarda só o hash SHA-256)
create table if not exists public.convites (pid text primary key check (pid ~ '^[A-Za-z0-9_-]{1,60}$'), hash text not null unique check (hash ~ '^[0-9a-f]{64}$'),
  dono boolean not null default false, painel jsonb, expira timestamptz not null default now() + interval '7 days');
-- segredos: só o servidor lê (chaves de integração, contador de gasto da IA)
create table if not exists public.segredos (id text primary key, dados jsonb not null default '{}', trava timestamptz);
-- visitas: 8 vagas de visitante com convite temporário
create table if not exists public.visitas (vaga int primary key check (vaga between 1 and 8), hash text, expira timestamptz not null default now(), uid uuid unique,
  nome text not null default '', cor int not null default 0, sala boolean not null default false, passe boolean not null default false);
-- lousa: desenhos da lousa de cada sala  >>> ADAPTAR nomes das salas
create table if not exists public.lousa (id uuid primary key, ordem bigint generated always as identity, por uuid not null default auth.uid(), dados jsonb not null,
  sala text not null default 'casa' check (sala in ('casa','visitas','mktext','brain','vini','marketing','organistas','teclasom','onyx')),
  check (jsonb_typeof(dados) = 'object' and pg_column_size(dados) < 600000));
-- chat: mensagens (salas: 'todos', 'almoco', 'dep:<setor>', 'dm:<uid>:<uid>')
create table if not exists public.chat (id uuid primary key default gen_random_uuid(), ordem bigint generated always as identity, sala text not null check (length(sala) <= 90),
  de uuid not null default auth.uid(), t text not null check (length(btrim(t)) between 1 and 2000), em timestamptz not null default now());
create table if not exists public.chat_lido (uid uuid not null default auth.uid(), sala text not null check (length(sala) <= 90), ate bigint not null default 0, primary key (uid, sala));
-- recepção: quem aceitou receber visitante (por 10 min)
create table if not exists private.recepcao (uid uuid primary key references auth.users(id) on delete cascade, ate timestamptz not null);

alter table public.docs enable row level security; alter table public.fotos enable row level security; alter table public.donos enable row level security;
alter table public.convites enable row level security; alter table public.segredos enable row level security; alter table public.visitas enable row level security;
alter table public.lousa enable row level security; alter table public.chat enable row level security; alter table public.chat_lido enable row level security;
alter table private.recepcao enable row level security;

grant select, insert, update, delete on public.docs, public.fotos, public.convites to authenticated;
grant select, update on public.visitas to authenticated;
grant select, delete on public.chat to authenticated; grant insert (t, sala, id) on public.chat to authenticated;
grant insert, select, update on public.chat_lido to authenticated;
grant select, delete on public.lousa to authenticated; grant insert (id, dados, sala) on public.lousa to authenticated; grant update (dados) on public.lousa to authenticated;
revoke all on public.segredos, public.donos from anon, authenticated;

-- ============ FUNÇÕES: QUEM É QUEM ============
-- pessoa(): id da ficha people/<id> do usuário logado (precisa login:true, ou setor vendas/marketing)
CREATE OR REPLACE FUNCTION private.pessoa() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  select split_part(d.path, '/', 2) from public.docs d
  where d.path like 'people/%' and coalesce(d.dados->>'uid','') <> '' and d.dados->>'uid' = (select auth.uid())::text
    and not coalesce((d.dados->>'futuro')::boolean, false)
    and coalesce((d.dados->>'login')::boolean, d.dados->>'dep' in ('vendas','marketing'))
  limit 1 $$;

-- papel(): owner | admin | interact | parceiro | visita | null   >>> ADAPTAR setores
CREATE OR REPLACE FUNCTION private.papel() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  select case
    when (select auth.uid()) is null then null
    when exists (select 1 from public.donos where uid = (select auth.uid())) then 'owner'
    when exists (select 1 from public.visitas where uid = (select auth.uid())) then
      (select 'visita' from public.visitas where uid = (select auth.uid()) and expira > now())
    else (select case when d.dados->>'dep' = 'vendas' then 'admin' when d.dados->>'dep' in ('teclasom','onyx','mktext') then 'parceiro' else 'interact' end from public.docs d where d.path = 'people/' || private.pessoa())
  end $$;

CREATE OR REPLACE FUNCTION private.meu_dep() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  select d.dados->>'dep' from public.docs d where d.path = 'people/' || private.pessoa() $$;

-- quem vê a sala/mural do marketing externo  >>> ADAPTAR
CREATE OR REPLACE FUNCTION private.ve_mktext() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  select case when private.papel() = 'owner' then true when private.papel() = 'parceiro' then private.meu_dep() = 'mktext'
    when private.papel() in ('admin','interact') then exists (select 1 from public.docs where path = 'painel/' || (select auth.uid()) and dados->'perm'->>'mktext' = 'true')
    else false end $$;

-- está no horário de almoço (marcou almoço ou tem passe do dono)?
CREATE OR REPLACE FUNCTION private.no_almoco() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  select exists (select 1 from public.docs d, (select now() at time zone 'America/Sao_Paulo' ag) h
    where d.dados->>'dia' = to_char(h.ag,'YYYY-MM-DD')
      and ((d.path = 'almoco/' || private.pessoa() and d.dados->>'volta' > to_char(h.ag,'HH24:MI'))
        or (d.path = 'passe/' || private.pessoa() and d.dados->>'almoco' > to_char(h.ag,'HH24:MI')))) $$;

-- pode entrar no canal ao vivo do escritório (visitante só com passe)
CREATE OR REPLACE FUNCTION private.no_escritorio() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  select case private.papel() when 'visita' then exists (select 1 from public.visitas where uid = (select auth.uid()) and passe and expira > now()) else private.papel() is not null end $$;

-- lista de quem existe no mapa (pessoas com conta + visitantes)
CREATE OR REPLACE FUNCTION private.quem_esta() RETURNS TABLE(uid text, id text, nome text, avatar jsonb, visita boolean, sala boolean, passe boolean, ext boolean)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$
  select p.dados->>'uid', split_part(p.path,'/',2), p.dados->>'name', coalesce(s.dados->'av', p.dados->'avatar'), false, false, false, coalesce(p.dados->>'dep' in ('teclasom','onyx','mktext'), false)
    from public.docs p left join public.docs s on s.path = 'status/' || split_part(p.path,'/',2)
    where p.path like 'people/%' and coalesce(p.dados->>'uid','') <> '' and not coalesce((p.dados->>'futuro')::boolean,false)
      and case (select private.papel()) when 'visita' then
          exists (select 1 from public.visitas v where v.uid = (select auth.uid()) and v.passe) or exists (select 1 from private.recepcao r where r.uid::text = p.dados->>'uid' and r.ate > now())
        else (select private.papel()) is not null end
  union all
  select v.uid::text, 'visita-' || v.vaga, v.nome, jsonb_build_object('cor', v.cor), true, v.sala, v.passe, false
    from public.visitas v where v.uid is not null and v.expira > now() and (select private.papel()) is not null $$;

-- ============ FUNÇÕES: O CORAÇÃO DA PRIVACIDADE ============
-- pode(path, escreve): decide quem lê/grava cada coleção de docs/fotos/anexos.  >>> ADAPTAR coleções e setores
CREATE OR REPLACE FUNCTION private.pode(p text, escreve boolean) RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
declare r text := private.papel(); c text := split_part(p,'/',1); s text := split_part(p,'/',2); u text := (select auth.uid())::text; a text;
begin
  if r is null then return false; end if;
  if r = 'owner' then return true; end if;
  if c = 'esp' then
    a := split_part(s,'.',1);
    if a = 'visitas' then return r in ('visita','admin','interact'); end if;
    if a = 'mktext' then return private.ve_mktext(); end if;
    if a = 'vini' then return r in ('admin','interact','parceiro'); end if;
    return r in ('interact','parceiro') and a in ('teclasom','onyx','marketing','organistas') and coalesce(a = private.meu_dep(), false);
  end if;
  if r not in ('admin','interact','parceiro') then return false; end if;
  -- mural universal: toda a empresa, parceiros tambem; fmural guarda so as fotos do mural
  if c in ('pedidos','mural','fmural') then return true; end if;
  -- agenda de trabalho: todos da equipe leem a agenda uns dos outros
  if c ~ '^ocupado(_(teclasom|onyx|mktext))?$' and not escreve then return true; end if;
  -- almoco: cada um marca o seu ponto; so a pessoa e o gestor leem
  if c = 'almoco' then return s = private.pessoa(); end if;
  -- passe: autorizacao do gestor para entrar fora do horario; a pessoa so le a dela
  if c = 'passe' then return coalesce(s = private.pessoa(), false); end if;
  -- colecoes separadas por setor
  if c ~ '^((tasks|fgeral|ocupado)_(teclasom|onyx|mktext)|(vrotina|vfeito|vmural|vquadro|fvendas)_(teclasom|organistas))$' then return coalesce(split_part(c,'_',2) = private.meu_dep(), false); end if;
  if r = 'parceiro' then
    if c = 'people' then return not escreve and not exists (select 1 from public.docs where path = p and coalesce((dados->>'futuro')::boolean,false)); end if;
    if c = 'painel' then return not escreve and s = u; end if;
    if c in ('conversa','privado','fpriv') then return s = u; end if;
    if c in ('status','agora') then return s = private.pessoa() or (not escreve and exists (select 1 from public.docs where path = 'people/' || s and dados->>'dep' = private.meu_dep())); end if;
    return false;
  end if;
  if c in ('people','shared') then return not escreve; end if;
  if c = 'painel' then return not escreve and s = u; end if;
  if c in ('conversa','privado','umaum','candidatos','fpriv') then return s = u; end if;
  if c in ('status','agora') then return not escreve or s = private.pessoa(); end if;
  if c = 'vagora' then return r = 'admin' and (not escreve or s = private.pessoa()); end if;
  if c = 'vrotina' then return r = 'admin' and not escreve; end if;
  if c in ('vendas','vmural','vquadro','marcos','vfeito','trilha','fvendas') then return r = 'admin'; end if;
  if c in ('ocupado','tasks','ideias','fgeral') then return true; end if;
  return false;
end $$;

-- quem entra em cada sala de chat
CREATE OR REPLACE FUNCTION private.pode_sala(s text) RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
declare r text := private.papel(); u text := (select auth.uid())::text; a text; b text;
begin
  if r is null or r not in ('owner','admin','interact','parceiro') then return false; end if;
  if s in ('todos','almoco') then return true; end if;
  if s like 'dep:%' then return r = 'owner' or coalesce('dep:' || private.meu_dep() = s, false); end if;
  if s like 'dm:%' then
    a := split_part(s, ':', 2); b := split_part(s, ':', 3);
    return s = 'dm:' || a || ':' || b and a < b and u in (a, b)
      and exists (select 1 from public.docs d where d.path like 'people/%' and d.dados->>'uid' = case when a = u then b else a end);
  end if;
  return false;
end $$;

-- salas de lousa que a pessoa vê  >>> ADAPTAR
CREATE OR REPLACE FUNCTION private.salas_lousa() RETURNS text[] LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO '' AS $$
declare r text := private.papel(); l text[] := '{}';
begin
  if r is null then return l; end if;
  l := array['visitas'];
  if r in ('owner','admin','interact') or (r = 'visita' and exists (select 1 from public.visitas where uid = (select auth.uid()) and sala and expira > now())) then l := l || 'casa'::text; end if;
  if r <> 'visita' then l := l || array['brain','vini','marketing','organistas','teclasom','onyx']; end if;
  if private.ve_mktext() then l := l || 'mktext'::text; end if;
  return l;
end $$;

-- ============ FUNÇÕES: AÇÕES ============
-- recado ao vivo (conversa por voz/vídeo, pedidos, chat da reunião) para a caixa de uma pessoa
CREATE OR REPLACE FUNCTION private.avisa(para uuid, tipo text, dados jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
declare r text := private.papel();
begin
  if r is null then raise exception 'negado' using errcode = '42501'; end if;
  if r = 'visita' and (tipo = 'jogo' or not exists (select 1 from private.quem_esta() q where q.uid = para::text)) then raise exception 'negado' using errcode = '42501'; end if;
  if tipo not in ('oferta','resposta','rota','tchau','pede','aceita','recusa','cancela','sala','muta','lider','jogo','fala','junta') or pg_column_size(dados) > 60000 then raise exception 'invalido' using errcode = '22023'; end if;
  perform realtime.send(jsonb_build_object('de', auth.uid(), 'tipo', tipo, 'dados', dados), 'recado', 'caixa:' || para, true);
end $$;

CREATE OR REPLACE FUNCTION private.recebe(sim boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
begin
  if coalesce(private.papel(),'visita') = 'visita' then raise exception 'negado' using errcode = '42501'; end if;
  if sim then insert into private.recepcao values ((select auth.uid()), now() + interval '10 minutes') on conflict (uid) do update set ate = excluded.ate;
  else delete from private.recepcao where uid = (select auth.uid()); end if;
end $$;

CREATE OR REPLACE FUNCTION private.sala_visita(quem uuid, pode boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
begin
  if coalesce(private.papel(),'visita') in ('visita','parceiro') then raise exception 'negado' using errcode = '42501'; end if;
  update public.visitas set sala = pode where uid = quem;
end $$;

CREATE OR REPLACE FUNCTION private.passe_visita(quem uuid, pode boolean) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
begin
  if coalesce(private.papel(),'visita') in ('visita','parceiro') then raise exception 'negado' using errcode = '42501'; end if;
  update public.visitas set passe = pode, sala = case when pode then sala else false end where uid = quem;
end $$;

-- ============ GATILHOS (regras que o navegador não consegue burlar) ============
CREATE OR REPLACE FUNCTION private.marca_hora() RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$ begin new.em := clock_timestamp(); return new; end $$;

-- mantém a roupa (avatar) no status quando a pessoa grava o status sem ela
CREATE OR REPLACE FUNCTION private.guarda_roupa() RETURNS trigger LANGUAGE plpgsql SET search_path TO '' AS $$
declare a jsonb;
begin
  if new.path like 'status/%' and not (new.dados ? 'av') then
    select dados->'av' into a from public.docs where path = new.path;
    if a is not null and jsonb_typeof(a) = 'object' then new.dados := new.dados || jsonb_build_object('av', a); end if;
  end if;
  return new;
end $$;

-- almoço: horário válido (10:30 a 16:00, 15 a 120 min), corrige só nos 10 primeiros minutos, só o dono apaga
CREATE OR REPLACE FUNCTION private.almoco_cuida() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
declare r text; p text := case when tg_op = 'DELETE' then old.path else new.path end; ag timestamp := now() at time zone 'America/Sao_Paulo'; s text; v text; m int; t0 bigint := (extract(epoch from now()) * 1000)::bigint;
begin
  if p not like 'almoco/%' then if tg_op = 'DELETE' then return old; end if; return new; end if;
  r := private.papel();
  if tg_op = 'DELETE' then
    if r is not null and r <> 'owner' then raise exception 'negado' using errcode = '42501'; end if;
    return old;
  end if;
  if r is null then return new; end if;
  if tg_op = 'UPDATE' and new.path <> old.path then raise exception 'negado' using errcode = '42501'; end if;
  s := new.dados->>'saida'; v := new.dados->>'volta';
  if s is null or v is null or s !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' or v !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'horario' using errcode = 'P0001'; end if;
  if tg_op = 'UPDATE' and old.dados->>'dia' = to_char(ag,'YYYY-MM-DD') then
    t0 := coalesce((old.dados->>'at')::bigint, t0);
    if r <> 'owner' and (extract(epoch from now()) * 1000)::bigint - t0 > 600000 then raise exception 'ja marcou' using errcode = 'P0001'; end if;
  end if;
  m := extract(epoch from (v::time - s::time)) / 60;
  if m < 15 or m > 120 or s < '10:30' or v > '16:00' or s::time > ag::time + interval '5 minutes' or v::time <= ag::time then raise exception 'horario' using errcode = 'P0001'; end if;
  new.dados := jsonb_build_object('dia', to_char(ag,'YYYY-MM-DD'), 'saida', s, 'volta', v, 'at', t0);
  return new;
end $$;

-- passe do almoço: só o dono cria; a pessoa só marca "entrou"
CREATE OR REPLACE FUNCTION private.passe_cuida() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
declare r text; eraP boolean := tg_op <> 'INSERT' and old.path like 'passe/%'; ehP boolean := tg_op <> 'DELETE' and new.path like 'passe/%'; ag timestamp := now() at time zone 'America/Sao_Paulo';
begin
  if not eraP and not ehP then if tg_op = 'DELETE' then return old; end if; return new; end if;
  r := private.papel();
  if tg_op = 'DELETE' then return old; end if;
  if r is null and (select auth.uid()) is null then return new; end if;
  if tg_op = 'UPDATE' and new.path <> old.path then raise exception 'negado' using errcode = '42501'; end if;
  if r = 'owner' then
    if coalesce(new.dados->>'almoco','') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then raise exception 'horario' using errcode = 'P0001'; end if;
    new.dados := jsonb_build_object('dia', to_char(ag,'YYYY-MM-DD'), 'almoco', new.dados->>'almoco', 'at', (extract(epoch from now()) * 1000)::bigint);
    return new;
  end if;
  if tg_op <> 'UPDATE' then raise exception 'negado' using errcode = '42501'; end if;
  new.dados := old.dados || '{"entrou":true}'::jsonb;
  return new;
end $$;

-- murais das salas (esp/<sala>.<tipo>.<id>): cada um mexe só no que é seu; voto é livre; visitante só ideia e mural
CREATE OR REPLACE FUNCTION private.esp_cuida() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
declare r text; u text := (select auth.uid())::text; p text := case when tg_op = 'DELETE' then old.path else new.path end; a text;
begin
  if p not like 'esp/%' then if tg_op = 'DELETE' then return old; end if; return new; end if;
  r := private.papel();
  if r is null then if tg_op = 'DELETE' then return old; end if; return new; end if;
  a := split_part(p,'.',1) || '.';
  if a = 'esp/vini.' and r <> 'owner' then
    if tg_op = 'INSERT' then new.dados := new.dados || jsonb_build_object('por', u);
    elsif tg_op = 'DELETE' then
      if old.dados->>'por' is distinct from u then raise exception 'negado' using errcode = '42501'; end if;
    elsif new.dados->>'por' is distinct from old.dados->>'por' or (old.dados->>'por' is distinct from u and (new.dados - 'votos') <> (old.dados - 'votos')) then raise exception 'negado' using errcode = '42501';
    end if;
  end if;
  if tg_op = 'DELETE' then
    if r = 'visita' and old.dados->>'por' is distinct from u then raise exception 'negado' using errcode = '42501'; end if;
    return old;
  end if;
  if tg_op = 'UPDATE' and new.path <> old.path then raise exception 'negado' using errcode = '42501'; end if;
  if pg_column_size(new.dados) > 12000 then raise exception 'grande demais' using errcode = 'P0001'; end if;
  if tg_op = 'INSERT' and r <> 'owner' and (select count(*) from public.docs where col = 'esp' and starts_with(path, a)) >= (case when a = 'esp/visitas.' then 400 else 6000 end) then raise exception 'cheio' using errcode = 'P0001'; end if;
  if r = 'visita' then
    if split_part(p,'.',2) not in ('ideia','mural') then raise exception 'negado' using errcode = '42501'; end if;
    if tg_op = 'UPDATE' and old.dados->>'por' is distinct from u then
      if (new.dados - 'votos') <> (old.dados - 'votos') then raise exception 'negado' using errcode = '42501'; end if;
    else
      new.dados := new.dados || jsonb_build_object('por', u, 'nome', (select nome || ' (visitante)' from public.visitas where uid = (select auth.uid())));
    end if;
  end if;
  return new;
end $$;

CREATE OR REPLACE FUNCTION private.chat_entra() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
begin
  if (select count(*) from public.chat where de = new.de and em > now() - interval '1 minute') >= 30 then raise exception 'muitas mensagens' using errcode = 'P0001'; end if;
  if new.sala = 'almoco' and private.papel() <> 'owner' and not private.no_almoco() then raise exception 'fora do almoco' using errcode = 'P0001'; end if;
  new.em := now(); return new;
end $$;

CREATE OR REPLACE FUNCTION private.lousa_limite() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO '' AS $$
begin if (select count(*) from public.lousa where sala = new.sala) >= 900 or (select coalesce(sum(pg_column_size(dados)),0) from public.lousa where sala = new.sala) > 15000000 then raise exception 'lousa cheia' using errcode = 'P0001'; end if; return new; end $$;

CREATE TRIGGER hora BEFORE INSERT OR UPDATE ON public.docs FOR EACH ROW EXECUTE FUNCTION private.marca_hora();
CREATE TRIGGER docs_guarda_roupa BEFORE INSERT ON public.docs FOR EACH ROW EXECUTE FUNCTION private.guarda_roupa();
CREATE TRIGGER almoco_cuida BEFORE INSERT OR DELETE OR UPDATE ON public.docs FOR EACH ROW EXECUTE FUNCTION private.almoco_cuida();
CREATE TRIGGER passe_cuida BEFORE INSERT OR DELETE OR UPDATE ON public.docs FOR EACH ROW EXECUTE FUNCTION private.passe_cuida();
CREATE TRIGGER esp_cuida BEFORE INSERT OR DELETE OR UPDATE ON public.docs FOR EACH ROW EXECUTE FUNCTION private.esp_cuida();
CREATE TRIGGER chat_entra BEFORE INSERT ON public.chat FOR EACH ROW EXECUTE FUNCTION private.chat_entra();
CREATE TRIGGER lousa_limite BEFORE INSERT ON public.lousa FOR EACH ROW EXECUTE FUNCTION private.lousa_limite();

-- ============ FUNÇÕES PÚBLICAS (o site chama por rpc) ============
CREATE OR REPLACE FUNCTION public.quem_sou() RETURNS text LANGUAGE sql STABLE SET search_path TO '' AS $$ select private.papel() $$;
CREATE OR REPLACE FUNCTION public.quem_esta() RETURNS TABLE(uid text, id text, nome text, avatar jsonb, visita boolean, sala boolean, passe boolean, ext boolean) LANGUAGE sql STABLE SET search_path TO '' AS $$ select * from private.quem_esta() $$;
CREATE OR REPLACE FUNCTION public.avisa(para uuid, tipo text, dados jsonb) RETURNS void LANGUAGE sql SET search_path TO '' AS $$ select private.avisa(para, tipo, dados) $$;
CREATE OR REPLACE FUNCTION public.recebe(sim boolean) RETURNS void LANGUAGE sql SET search_path TO '' AS $$ select private.recebe(sim) $$;
CREATE OR REPLACE FUNCTION public.sala_visita(quem uuid, pode boolean) RETURNS void LANGUAGE sql SET search_path TO '' AS $$ select private.sala_visita(quem, pode) $$;
CREATE OR REPLACE FUNCTION public.passe_visita(quem uuid, pode boolean) RETURNS void LANGUAGE sql SET search_path TO '' AS $$ select private.passe_visita(quem, pode) $$;

-- junta json por dentro (usado pela função entrada)
CREATE OR REPLACE FUNCTION public.junta_json(a jsonb, b jsonb) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path TO '' AS $$
declare k text; v jsonb; o jsonb := coalesce(a,'{}');
begin
  for k, v in select * from jsonb_each(b) loop
    if jsonb_typeof(v) = 'object' then o := jsonb_set(o, array[k], public.junta_json(case when jsonb_typeof(o->k) = 'object' then o->k else '{}' end, v), true);
    else o := jsonb_set(o, array[k], v, true); end if;
  end loop; return o;
end $$;
CREATE OR REPLACE FUNCTION public.mescla(p text, d jsonb) RETURNS void LANGUAGE plpgsql SET search_path TO '' AS $$
begin
  update public.docs set dados = public.junta_json(dados, d), em = now() where path = p;
  if not found then raise exception 'nao_encontrado' using errcode = 'P0002'; end if;
end $$;

-- só para as funções do servidor (entrada, visita)
CREATE OR REPLACE FUNCTION public.conta_por_email(e text) RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO '' AS $$ select id from auth.users where lower(email) = lower(e) limit 1 $$;
CREATE OR REPLACE FUNCTION public.fecha_sessoes(u uuid) RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO '' AS $$ delete from auth.sessions where user_id = u $$;

-- limite e gasto da IA (função mentor)
CREATE OR REPLACE FUNCTION public.conta_mentor(quem uuid, lim_dia integer, lim_mes integer) RETURNS text LANGUAGE plpgsql SET search_path TO '' AS $$
declare d jsonb; hj text := to_char(now() at time zone 'America/Sao_Paulo','YYYY-MM-DD'); ms text := left(hj,7); nm int; nd int;
begin
  select dados into d from public.segredos where id='mentor' for update;
  nm := case when d->>'mes' = ms then coalesce((d->>'n')::int,0) else 0 end;
  nd := case when d->>'dia' = hj then coalesce((d->'p'->>quem::text)::int,0) else 0 end;
  if nm >= lim_mes then return 'mes'; end if;
  if nd >= lim_dia then return 'dia'; end if;
  update public.segredos set dados = jsonb_build_object('mes',ms,'n',nm+1,'dia',hj,'p',(case when d->>'dia'=hj then coalesce(d->'p','{}') else '{}'::jsonb end) || jsonb_build_object(quem::text, nd+1)) where id='mentor';
  return 'ok';
end $$;
CREATE OR REPLACE FUNCTION public.gasta_mentor(micro bigint) RETURNS void LANGUAGE sql SET search_path TO '' AS $$
  update public.segredos set dados = jsonb_build_object(
    'desde', coalesce(dados->'desde', to_jsonb(to_char(now() at time zone 'America/Sao_Paulo','YYYY-MM-DD'))),
    'total', coalesce((dados->>'total')::bigint,0) + micro,
    'n', coalesce((dados->>'n')::int,0) + 1,
    'mes', to_char(now() at time zone 'America/Sao_Paulo','YYYY-MM'),
    'no_mes', case when dados->>'mes' = to_char(now() at time zone 'America/Sao_Paulo','YYYY-MM') then coalesce((dados->>'no_mes')::bigint,0) else 0 end + micro,
    'n_mes', case when dados->>'mes' = to_char(now() at time zone 'America/Sao_Paulo','YYYY-MM') then coalesce((dados->>'n_mes')::int,0) else 0 end + 1)
  where id = 'mentor_gasto' and micro >= 0; $$;

revoke all on function public.junta_json(jsonb, jsonb), public.mescla(text, jsonb), public.conta_por_email(text), public.fecha_sessoes(uuid),
  public.quem_sou(), public.quem_esta(), public.recebe(boolean), public.passe_visita(uuid, boolean), public.avisa(uuid, text, jsonb),
  public.sala_visita(uuid, boolean), public.conta_mentor(uuid, integer, integer), public.gasta_mentor(bigint) from public, anon;
-- só o servidor (service role) usa estas:
revoke all on function public.conta_por_email(text), public.fecha_sessoes(uuid), public.conta_mentor(uuid, integer, integer), public.gasta_mentor(bigint) from authenticated;
grant execute on function public.junta_json(jsonb, jsonb), public.mescla(text, jsonb), public.quem_sou(), public.quem_esta(), public.recebe(boolean),
  public.passe_visita(uuid, boolean), public.avisa(uuid, text, jsonb), public.sala_visita(uuid, boolean) to authenticated;
-- as funções public.* e as regras chamam private.*; as tabelas de private seguem fechadas
grant usage on schema private to authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.no_escritorio(), private.pessoa(), private.papel(), private.avisa(uuid, text, jsonb), private.sala_visita(uuid, boolean),
  private.pode_sala(text), private.meu_dep(), private.ve_mktext(), private.quem_esta(), private.recebe(boolean), private.passe_visita(uuid, boolean),
  private.salas_lousa(), private.guarda_roupa(), private.pode(text, boolean) to authenticated;

-- ============ REGRAS DE ACESSO (RLS) ============
create policy "ler" on public.docs for select to authenticated using (private.pode(path, false));
create policy "criar" on public.docs for insert to authenticated with check (private.pode(path, true));
create policy "mudar" on public.docs for update to authenticated using (private.pode(path, true)) with check (private.pode(path, true));
create policy "apagar" on public.docs for delete to authenticated using (private.pode(path, true));
create policy "ler" on public.fotos for select to authenticated using (private.pode(path, false));
create policy "criar" on public.fotos for insert to authenticated with check (private.pode(path, true));
create policy "mudar" on public.fotos for update to authenticated using (private.pode(path, true)) with check (private.pode(path, true));
create policy "apagar" on public.fotos for delete to authenticated using (private.pode(path, true));
create policy "sem_esp" on public.fotos as restrictive for all to authenticated using (split_part(path, '/', 1) <> 'esp') with check (split_part(path, '/', 1) <> 'esp');
create policy "so_dono" on public.convites for all to authenticated using ((select private.papel()) = 'owner') with check ((select private.papel()) = 'owner');
create policy "so_dono" on public.visitas for all to authenticated using ((select private.papel()) = 'owner') with check ((select private.papel()) = 'owner');
create policy "chat_le" on public.chat for select to authenticated using (private.pode_sala(sala));
create policy "chat_poe" on public.chat for insert to authenticated with check (de = (select auth.uid()) and private.pode_sala(sala));
create policy "chat_tira" on public.chat for delete to authenticated using (de = (select auth.uid()) and private.pode_sala(sala));
create policy "lido_le" on public.chat_lido for select to authenticated using (uid = (select auth.uid()));
create policy "lido_poe" on public.chat_lido for insert to authenticated with check (uid = (select auth.uid()) and private.pode_sala(sala));
create policy "lido_muda" on public.chat_lido for update to authenticated using (uid = (select auth.uid())) with check (uid = (select auth.uid()));
create policy "lousa_ve" on public.lousa for select to authenticated using (sala = any ((select private.salas_lousa())::text[]));
create policy "lousa_poe" on public.lousa for insert to authenticated with check (sala = any ((select private.salas_lousa())::text[]) and por = (select auth.uid()));
create policy "lousa_muda" on public.lousa for update to authenticated using (sala = any ((select private.salas_lousa())::text[])) with check (sala = any ((select private.salas_lousa())::text[]));
create policy "lousa_tira" on public.lousa for delete to authenticated using (sala = any ((select private.salas_lousa())::text[]) and (por = (select auth.uid()) or (select private.papel()) <> 'visita'));

-- arquivos anexos (bucket privado "anexos")  >>> ADAPTAR coleções
insert into storage.buckets (id, name, public) values ('anexos', 'anexos', false) on conflict (id) do nothing;
create policy "anexos_ler" on storage.objects for select to authenticated using (bucket_id = 'anexos' and private.pode(name, false));
create policy "anexos_apagar" on storage.objects for delete to authenticated using (bucket_id = 'anexos' and private.pode(name, true));
create policy "anexos_criar" on storage.objects for insert to authenticated with check (bucket_id = 'anexos' and split_part(name, '/', 1) ~ '^(fpriv|fmural|gestor|fvendas(_(teclasom|organistas))?|fgeral(_(teclasom|onyx|mktext))?)$' and private.pode(name, true));
create policy "anexos_mudar" on storage.objects for update to authenticated using (bucket_id = 'anexos' and private.pode(name, true)) with check (bucket_id = 'anexos' and split_part(name, '/', 1) ~ '^(fpriv|fmural|gestor|fvendas(_(teclasom|organistas))?|fgeral(_(teclasom|onyx|mktext))?)$' and private.pode(name, true));

-- ============ TEMPO REAL ============
-- canal "escritorio" (posições no mapa), "visitas" e "caixa:<uid>" (recados de cada pessoa)
create policy "escritorio_fala" on realtime.messages for insert to authenticated with check (extension in ('broadcast','presence') and ((realtime.topic() = 'escritorio' and (select private.no_escritorio())) or (realtime.topic() = 'visitas' and (select private.papel()) is not null)));
create policy "escritorio_ouve" on realtime.messages for select to authenticated using ((realtime.topic() = 'escritorio' and (select private.no_escritorio())) or (realtime.topic() = 'visitas' and (select private.papel()) is not null) or realtime.topic() = 'caixa:' || (select auth.uid())::text);
alter publication supabase_realtime add table public.docs;
alter publication supabase_realtime add table public.lousa;
alter publication supabase_realtime add table public.chat;

-- ============ LINHAS INICIAIS ============
insert into public.segredos (id) values ('mentor'), ('mentor_gasto') on conflict do nothing;
insert into public.visitas (vaga) select generate_series(1, 8) on conflict do nothing;
-- O dono: depois de criar a conta dele, rode:  insert into public.donos values ('<uid do dono>');
