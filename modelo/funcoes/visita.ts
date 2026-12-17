// Troca o convite de visitante por uma entrada temporaria. A conta do visitante nao le nada do escritorio:
// as regras do banco (private.pode) recusam tudo; ela so aparece no mapa e conversa.
// Publicar com verify_jwt: false.
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';
const novas = Deno.env.get('SUPABASE_SECRET_KEYS'), pubs = Deno.env.get('SUPABASE_PUBLISHABLE_KEYS');
const primeira = (s?: string) => s ? Object.values(JSON.parse(s))[0] as string : '';
const chave = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || primeira(novas), anon = Deno.env.get('SUPABASE_ANON_KEY') || primeira(pubs);
const op = { auth: { persistSession: false, autoRefreshToken: false } };
const sb = createClient(Deno.env.get('SUPABASE_URL')!, chave, op);
const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
const diz = (st: number, o: unknown) => new Response(JSON.stringify(o), { status: st, headers: cab });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cab });
  if (req.method !== 'POST') return diz(405, { erro: 'metodo' });
  try {
    const c = await req.json().catch(() => ({}));
    const cod = String(c.codigo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''), nome = String(c.nome ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 30);
    if (cod.length !== 10) return diz(400, { erro: 'convite' });
    if (!nome) return diz(400, { erro: 'nome' });
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(cod)))].map(b => b.toString(16).padStart(2, '0')).join('');
    const { data: v, error } = await sb.from('visitas').select('vaga,uid').eq('hash', hash).gt('expira', new Date().toISOString()).maybeSingle();
    if (error) throw new Error(error.message);
    if (!v) return diz(400, { erro: 'convite' });
    const email = `visitante${v.vaga}@visitante.invalid`, password = crypto.randomUUID() + crypto.randomUUID().slice(0, 20);
    let uid = v.uid as string | null;
    if (!uid) { const r = await sb.rpc('conta_por_email', { e: email }); if (r.error) throw new Error(r.error.message); uid = r.data; }
    if (uid) { await sb.rpc('fecha_sessoes', { u: uid }); const r = await sb.auth.admin.updateUserById(uid, { password }); if (r.error) throw new Error(r.error.message); }
    else { const r = await sb.auth.admin.createUser({ email, password, email_confirm: true }); if (r.error) throw new Error(r.error.message); uid = r.data.user!.id; }
    // quem entra agora nao herda a liberacao dada a pessoa anterior
    const u = await sb.from('visitas').update({ uid, nome, cor: Math.floor(Math.random() * 6), sala: false, passe: false }).eq('vaga', v.vaga); if (u.error) throw new Error(u.error.message);
    const s = await createClient(Deno.env.get('SUPABASE_URL')!, anon, op).auth.signInWithPassword({ email, password });
    if (s.error) throw new Error(s.error.message);
    return diz(200, { ok: true, access_token: s.data.session!.access_token, refresh_token: s.data.session!.refresh_token });
  } catch (e) { console.error('visita', (e as Error).message); return diz(500, { erro: 'servidor' }); }
});
