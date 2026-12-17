// Troca um codigo de uso unico (gerado pelo gestor) por uma conta com e-mail e senha.
// Sem JWT de proposito: quem chega aqui ainda nao tem conta. O codigo e a prova.
// Publicar com verify_jwt: false.
import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

const novas = Deno.env.get('SUPABASE_SECRET_KEYS');
const chave = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || (novas ? Object.values(JSON.parse(novas))[0] as string : '');
const sb = createClient(Deno.env.get('SUPABASE_URL')!, chave, { auth: { persistSession: false, autoRefreshToken: false } });
const cab = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Content-Type': 'application/json' };
const diz = (st: number, o: unknown) => new Response(JSON.stringify(o), { status: st, headers: cab });
const sha = async (t: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cab });
  if (req.method !== 'POST') return diz(405, { erro: 'metodo' });
  let c: Record<string, unknown>; try { c = await req.json(); } catch { return diz(400, { erro: 'dados' }); }
  const email = String(c.email ?? '').trim().toLowerCase(), senha = String(c.senha ?? ''), codigo = String(c.codigo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return diz(400, { erro: 'email' });
  if (senha.length < 8 || new TextEncoder().encode(senha).length > 72) return diz(400, { erro: 'senha' });
  if (codigo.length !== 10) return diz(400, { erro: 'codigo' });

  // apagar devolvendo a linha: o mesmo codigo nunca vale duas vezes
  const { data: cv, error: e0 } = await sb.from('convites').delete().eq('hash', await sha(codigo)).gt('expira', new Date().toISOString()).select().maybeSingle();
  if (e0) { console.error('convite', e0.message); return diz(500, { erro: 'servidor' }); }
  if (!cv) return diz(400, { erro: 'codigo' });
  const volta = async (st: number, erro: string, det?: string) => { if (det) console.error(erro, det); await sb.from('convites').insert(cv); return diz(st, { erro }); };

  const { data: ficha, error: e1 } = await sb.from('docs').select('dados').eq('path', 'people/' + cv.pid).maybeSingle();
  if (e1 || !ficha) return volta(500, 'servidor', e1?.message ?? 'sem ficha');
  let uid = String(ficha.dados.uid ?? '');
  const { data: deQuem, error: e2 } = await sb.rpc('conta_por_email', { e: email });
  if (e2) return volta(500, 'servidor', e2.message);
  if (deQuem && deQuem !== uid) {
    const { data: outra, error: e3 } = await sb.from('docs').select('path').like('path', 'people/%').eq('dados->>uid', deQuem).maybeSingle();
    const { data: dono, error: e4 } = await sb.from('donos').select('uid').eq('uid', deQuem).maybeSingle();
    if (e3 || e4) return volta(500, 'servidor', (e3 ?? e4)!.message);
    if (outra || (dono && !cv.dono)) return volta(409, 'email_usado');
    uid = deQuem; // conta sem dono no escritorio: passa a ser desta pessoa, com a senha nova
  }
  if (uid) {
    const { error } = await sb.auth.admin.updateUserById(uid, { email, password: senha, email_confirm: true });
    if (error) return volta(error.code === 'weak_password' ? 400 : 500, error.code === 'weak_password' ? 'senha' : 'servidor', error.message);
    await sb.rpc('fecha_sessoes', { u: uid });
  } else {
    const { data, error } = await sb.auth.admin.createUser({ email, password: senha, email_confirm: true });
    if (error || !data.user) return volta(error?.code === 'weak_password' ? 400 : 500, error?.code === 'weak_password' ? 'senha' : 'servidor', error?.message ?? 'sem conta');
    uid = data.user.id;
  }
  const { error: e5 } = await sb.rpc('mescla', { p: 'people/' + cv.pid, d: { uid, ...(cv.dono ? {} : { login: true }) } });
  if (e5) return volta(500, 'servidor', e5.message);
  if (cv.dono) { const { error } = await sb.from('donos').upsert({ uid }); if (error) return volta(500, 'servidor', error.message); }
  else if (cv.painel) { const { error } = await sb.from('docs').upsert({ path: 'painel/' + uid, dados: cv.painel }); if (error) console.error('painel', error.message); }
  return diz(200, { ok: true });
});
