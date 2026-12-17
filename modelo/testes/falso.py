import threading,http.server,json,os,re,hashlib,datetime,uuid,urllib.parse as U,subprocess
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG='https://exidzchzlyoinpempzzg.supabase.co'
js=subprocess.run(['node','-e','global.window={};eval(require("fs").readFileSync("%s/teste/exemplo.js","utf8"));console.log(JSON.stringify(window.EXEMPLO))'%B],capture_output=True,text=True).stdout
n=[0]
def em(): n[0]+=1; return (datetime.datetime(2026,12,15,tzinfo=datetime.timezone.utc)+datetime.timedelta(milliseconds=n[0])).isoformat()
T={'docs':{},'fotos':{},'convites':{}}; contas={'dono@loja.test':['teste-dono-1','u-dono']}; donos={'u-dono'}; arqs={}
for p,d in json.loads(js): T['docs'][p]={'path':p,'dados':d,'em':em()}
for p in list(T['docs']):
  if p.startswith('people/'): T['docs'][p]['dados'].pop('uid',None)
T['docs']['people/vinicius']['dados']['uid']='u-dono'
T['docs']['shared/deps']={'path':'shared/deps','dados':{'marketing':{'lider':'jonas','d':'x'}},'em':em()}
def pessoa(u):
  for p,r in T['docs'].items():
    d=r['dados']
    if p.startswith('people/') and d.get('uid')==u and u and not d.get('futuro') and d.get('login',d.get('dep') in('vendas','marketing')): return p[7:],d
  return None,None
def papel(u):
  if u in donos: return 'owner'
  i,d=pessoa(u); return None if not i else 'admin' if d['dep']=='vendas' else 'parceiro' if d['dep'] in FORA else 'interact'
FORA=('teclasom','onyx','mktext')
def dep(u): return (pessoa(u)[1] or {}).get('dep')
def ve_mk(u): r=papel(u); return r=='owner' or (dep(u)=='mktext' if r=='parceiro' else bool(r) and T['docs'].get('painel/'+u,{'dados':{}})['dados'].get('perm',{}).get('mktext') is True)
def pode(u,p,w):
  r='visita' if e_visita(u) else papel(u); x=p.split('/'); c,s=x[0],x[1]
  if not r: return False
  if r=='owner': return True
  if c=='esp':
    a=s.split('.')[0]
    return r in('visita','admin','interact') if a=='visitas' else ve_mk(u) if a=='mktext' else r in('admin','interact','parceiro') if a=='vini' else r in('interact','parceiro') and a in('teclasom','onyx','marketing','organistas') and a==dep(u)
  if r=='visita': return False
  if c in('pedidos','mural','fmural'): return True
  if c=='almoco': return s==pessoa(u)[0]
  if c=='passe': return s==pessoa(u)[0]
  if c.split('_')[0]=='ocupado' and not w: return True
  if re.match(r'^((tasks|fgeral|ocupado)_(teclasom|onyx|mktext)|(vrotina|vfeito|vmural|vquadro|fvendas)_(teclasom|organistas))$',c): return c.split('_')[1]==dep(u)
  if r=='parceiro':
    if c=='people': return not w and not T['docs'].get(p,{'dados':{}})['dados'].get('futuro')
    if c=='painel': return not w and s==u
    if c in('conversa','privado','fpriv'): return s==u
    if c in('status','agora'): return s==pessoa(u)[0] or not w and T['docs'].get('people/'+s,{'dados':{}})['dados'].get('dep')==dep(u)
    return False
  if c in('people','shared'): return not w
  if c=='painel': return not w and s==u
  if c in('conversa','privado','umaum','candidatos','fpriv'): return s==u
  if c in('status','agora'): return not w or s==pessoa(u)[0]
  if c=='vagora': return r=='admin' and(not w or s==pessoa(u)[0])
  if c=='vrotina': return r=='admin' and not w
  if c in('vendas','vmural','vquadro','marcos','vfeito','trilha','fvendas'): return r=='admin'
  return c in('ocupado','tasks','ideias','fgeral')
def mer(a,b):
  o=dict(a)
  for k,v in b.items(): o[k]=mer(o.get(k) if isinstance(o.get(k),dict) else {},v) if isinstance(v,dict) else v
  return o
LOU={}; CHAT={}; LIDO={}; negados=[]; bus=[]; trava=threading.Lock()
VIS={i:{'vaga':i,'nome':'','expira':'1970-01-01T00:00:00Z','hash':None,'uid':None,'sala':False,'passe':False} for i in range(1,9)}; REC={}
for i,nm,dp,dk in (('lu','Lu Teste','teclasom','t1'),('eze','Eze Teste','onyx','x1'),('mk','Mk Teste','mktext','k1')): T['docs']['people/'+i]={'path':'people/'+i,'dados':{'name':nm,'cargo':'Parceiro','dep':dp,'desk':dk,'ordem':40,'avatar':{}},'em':em()}
for i,n_ in enumerate(('Casa da Orquestra','Casa das Organistas','Teclasom','Onyx')): T['docs']['esp/mktext.emp.e%d'%i]={'path':'esp/mktext.emp.e%d'%i,'dados':{'n':n_,'ordem':i},'em':em()}
T['docs'].setdefault('people/grazi',{'path':'people/grazi','dados':{'name':'Grazi','cargo':'Gerente','dep':'organistas','desk':'o1','ordem':30,'avatar':{}},'em':em()})
for nm in ('orlando','raquel','lu','eze','mk','grazi'):
  contas[nm+'@loja.test']=['teste-'+nm+'-1','u-'+nm]; T['docs']['people/'+nm]['dados'].update(uid='u-'+nm,login=True); T['docs']['painel/u-'+nm]={'path':'painel/u-'+nm,'dados':{'pid':nm,'perm':{'agenda':True,'mural':True,'departamentos':True,'ideias':True,'graficos':True,'meta':'total'}},'em':em()}
def quem(u):
  ev=e_visita(u); ps=ev and any(v['uid']==u and v['passe'] for v in VIS.values()); ag=datetime.datetime.now().timestamp()
  a=[{'uid':r['dados']['uid'],'id':p[7:],'nome':r['dados']['name'],'avatar':r['dados'].get('avatar'),'visita':False,'sala':False,'passe':False,'ext':r['dados'].get('dep') in FORA} for p,r in T['docs'].items() if p.startswith('people/') and r['dados'].get('uid') and (not ev or ps or REC.get(r['dados']['uid'],0)>ag)]
  return a+[{'uid':v['uid'],'id':'visita-%d'%v['vaga'],'nome':v['nome'],'avatar':{'cor':v['vaga']},'visita':True,'sala':v['sala'],'passe':v['passe'],'ext':False} for v in VIS.values() if v['uid'] and v['expira']>'2026']
def canal(u,c):
  if c.startswith('caixa:'): return c=='caixa:'+u
  if e_visita(u): return c in('visitas','docs','lousa') or c=='escritorio' and any(v['uid']==u and v['passe'] for v in VIS.values())
  return bool(papel(u))
def salas(u):
  if e_visita(u): return ['visitas']+(['casa'] if any(v['uid']==u and v['sala'] for v in VIS.values()) else [])
  r=papel(u); return [] if not r else ['visitas']+([] if r=='parceiro' else ['casa'])+(['mktext'] if ve_mk(u) else [])+['brain','vini','marketing','organistas','teclasom','onyx']
def e_visita(u): return any(v['uid']==u and v['expira']>'2026' for v in VIS.values())
class S(http.server.SimpleHTTPRequestHandler):
  def __init__(s,*a,**k): super().__init__(*a,directory=B+'/web',**k)
  def log_message(s,*a): pass
  def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
  def o(s,st,d,ct='application/json'):
    b=d if isinstance(d,bytes) else json.dumps(d).encode(); s.send_response(st); s.send_header('Content-Type',ct); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
  def faz(s):
    u=U.urlparse(s.path); q=dict(U.parse_qsl(u.query)); p=u.path; tk=s.headers.get('authorization','').replace('Bearer ',''); eu=tk.split('.')[1] if tk.startswith('tk.') else json.loads(__import__('base64').urlsafe_b64decode(tk.split('.')[1]+'==='))['sub'] if tk.count('.')==2 else ''
    L=int(s.headers.get('content-length') or 0); raw=s.rfile.read(L) if L else b''
    try: c=json.loads(raw) if raw else {}
    except Exception: c={}
    m=s.command
    if p=='/negados': return s.o(200,negados)
    if p=='/arqs': return s.o(200,list(arqs))
    if p=='/auth/v1/token':
      x=contas.get(c.get('email'))
      if not x or x[0]!=c.get('password'): return s.o(400,{'code':'invalid_credentials','error_code':'invalid_credentials','msg':'x'})
      return s.o(200,{'access_token':'tk.'+x[1]+'.x','token_type':'bearer','expires_in':360000,'expires_at':4000000000,'refresh_token':'r','user':{'id':x[1],'aud':'authenticated','email':c['email'],'app_metadata':{},'user_metadata':{},'created_at':'2026-01-01'}})
    if p.startswith('/auth/v1') and p!='/auth/v1/user': return s.o(200,{})
    if p=='/functions/v1/entrada':
      h=hashlib.sha256(re.sub('[^A-Z0-9]','',c['codigo'].upper()).encode()).hexdigest(); k=next((v for v in T['convites'].values() if v['hash']==h),None)
      if not k: return s.o(400,{'erro':'codigo'})
      del T['convites'][k['pid']]; r=T['docs']['people/'+k['pid']]; i=r['dados'].get('uid') or 'u-'+k['pid']
      contas[c['email']]=[c['senha'],i]; r['dados']=mer(r['dados'],{'uid':i,'login':True}); r['em']=em(); T['docs']['painel/'+i]={'path':'painel/'+i,'dados':k['painel'],'em':em()}; return s.o(200,{'ok':True})
    if p=='/bus':
      if m=='POST':
        if not canal(eu,c['ch']) or c['ch'].startswith('caixa:'): negados.append([eu,'canal '+c['ch']]); return s.o(200,{})
        with trava: bus.append(c)
        return s.o(200,{})
      d=int(q['de']); return s.o(200,{'n':len(bus),'l':[x for x in bus[d:] if x['t']=='muda' or canal(eu,x['ch'])] if d>=0 else []})
    if p=='/pode': return s.o(200,canal(eu,q['c']))
    if p=='/rest/v1/rpc/recebe':
      if e_visita(eu): negados.append([eu,'recebe']); return s.o(403,{'code':'42501','message':'x'})
      REC[eu]=datetime.datetime.now().timestamp()+(600 if c['sim'] else -1); return s.o(204,b'')
    if p=='/rest/v1/rpc/passe_visita':
      if e_visita(eu) or papel(eu)=='parceiro': negados.append([eu,'passe']); return s.o(403,{'code':'42501','message':'x'})
      for v in VIS.values():
        if v['uid']==c['quem']: v['passe']=c['pode']
      return s.o(204,b'')
    if p=='/functions/v1/leads':
      if papel(eu)!='owner': negados.append([eu,'leads']); return s.o(403,{'erro':'negado'})
      import random; random.seed(3); hj=datetime.date.today()
      T['docs']['gestor/leads']={'path':'gestor/leads','em':em(),'dados':{'at':int(datetime.datetime.now().timestamp()*1000),'painel':'15/12/2026 as 17:50','ini':str(hj-datetime.timedelta(days=20)),'dias':{str(hj-datetime.timedelta(days=i)):{'orlando':[random.randint(0,2),random.randint(0,2),random.randint(0,4),random.randint(0,4)]} for i in range(20)}}}
      bus.append({'t':'muda','tab':'docs','ch':''}); return s.o(200,{'ok':True})
    if p=='/functions/v1/mentor': return s.o(200,{'chave':True,'base':len([1 for v in T['docs'].get('interno/mente',{'dados':{}})['dados'].values() if v]),'on':False,'gasto':{'desde':'2026-12-15','total':1234567,'n':900,'mes':__import__('time').strftime('%Y-%m'),'no_mes':4210,'n_mes':3}} if c.get('acao') else {'ok':True,'t':'Resposta de teste.'})
    if p=='/rest/v1/rpc/quem_esta': return s.o(200,quem(eu))
    if p=='/rest/v1/rpc/avisa':
      if e_visita(eu) and not any(x['uid']==c['para'] for x in quem(eu)): negados.append([eu,'avisa '+c['para']]); return s.o(403,{'code':'42501','message':'x'})
      with trava: bus.append({'ch':'caixa:'+c['para'],'t':'bc','ev':'recado','d':{'de':eu,'tipo':c['tipo'],'dados':c['dados']}})
      return s.o(204,b'')
    if p=='/rest/v1/rpc/sala_visita':
      if e_visita(eu) or papel(eu)=='parceiro': negados.append([eu,'sala']); return s.o(403,{'code':'42501','message':'x'})
      for v in VIS.values():
        if v['uid']==c['quem']: v['sala']=c['pode']
      return s.o(204,b'')
    if p=='/functions/v1/visita':
      h=hashlib.sha256(re.sub('[^A-Z0-9]','',c['codigo'].upper()).encode()).hexdigest(); v=next((v for v in VIS.values() if v['hash']==h and v['expira']>'2026'),None)
      if not v: return s.o(400,{'erro':'convite'})
      v.update(uid='v-%d'%v['vaga'],nome=c['nome'],sala=False,passe=False); b64=lambda o:__import__('base64').urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
      return s.o(200,{'ok':True,'access_token':b64({'alg':'none'})+'.'+b64({'sub':v['uid'],'exp':4000000000})+'.AAAA','refresh_token':'r'})
    if p=='/auth/v1/user': return s.o(200,{'id':eu,'aud':'authenticated','email':'v@x.test','app_metadata':{},'user_metadata':{},'created_at':'2026-01-01'})
    if p=='/rest/v1/visitas':
      if papel(eu)!='owner': return s.o(200,[])
      if m=='PATCH': VIS[int(q['vaga'][3:])].update(c); return s.o(204,b'')
      return s.o(200,[{k:v[k] for k in ('vaga','nome','expira')} for v in VIS.values()])
    if p=='/rest/v1/lousa':
      ss=salas(eu); fl=q.get('sala','')[3:]
      if m=='GET': return s.o(200,[r for r in sorted(LOU.values(),key=lambda r:r['ordem']) if r['sala'] in ss and (not fl or r['sala']==fl)])
      alvo=c.get('sala','casa') if m=='POST' else LOU.get(q['id'][3:],{}).get('sala') if 'id' in q else fl
      if alvo and alvo not in ss: negados.append([eu,'lousa '+str(alvo)]); return s.o(403,{'code':'42501','message':'x'})
      with trava:
        if m=='POST': n[0]+=1; LOU[c['id']]={'sala':'casa',**c,'ordem':n[0]}
        elif m=='PATCH': LOU[q['id'][3:]].update(c)
        elif 'id' in q: LOU.pop(q['id'][3:],None)
        else: [LOU.pop(k) for k in list(LOU) if LOU[k]['sala']==fl]
        bus.append({'t':'muda','tab':'lousa','ch':''})
      return s.o(201 if m=='POST' else 204,b'')
    if p=='/rest/v1/chat':
      pp=pessoa(eu); dd=pp[1]['dep'] if pp[1] else ''
      def ps(x): return bool(papel(eu)) and (x in('todos','almoco') or x=='dep:'+dd or x.startswith('dep:') and papel(eu)=='owner' or x.startswith('dm:') and eu in x.split(':'))
      if m=='GET': return s.o(200,[r for r in sorted(CHAT.values(),key=lambda r:-r['ordem']) if ps(r['sala']) and ('sala' not in q or q['sala'][3:]==r['sala'])])
      if m=='DELETE':
        if CHAT.get(q['id'][3:],{}).get('de')==eu: CHAT.pop(q['id'][3:])
        return s.o(204,b'')
      if not ps(c['sala']): negados.append([eu,c['sala']]); return s.o(403,{'code':'42501','message':'x'})
      n[0]+=1; r={'id':str(uuid.uuid4()),'ordem':n[0],'sala':c['sala'],'de':eu,'t':c['t'],'em':datetime.datetime.now(datetime.timezone.utc).isoformat()}; CHAT[r['id']]=r; bus.append({'t':'muda','tab':'chat','ch':''}); return s.o(201,r)
    if p=='/rest/v1/chat_lido':
      if m=='GET': return s.o(200,[{'sala':k[1],'ate':v} for k,v in LIDO.items() if k[0]==eu])
      LIDO[(eu,c['sala'])]=c['ate']; return s.o(201,b'')
    if p=='/rest/v1/rpc/quem_sou': return s.o(200,'visita' if e_visita(eu) else papel(eu))
    if p=='/rest/v1/rpc/mescla':
      if c['p'] not in T['docs'] or not pode(eu,c['p'],True): negados.append([eu,c['p']]); return s.o(404,{'code':'P0002','message':'x'})
      r=T['docs'][c['p']]; r['dados']=mer(r['dados'],c['d']); r['em']=em(); bus.append({'t':'muda','tab':'docs','ch':''}); return s.o(204,b'')
    if p.startswith('/rest/v1/'):
      t=T[p.split('/')[3]]; conv=p.endswith('convites')
      if m=='GET':
        l=[r for k,r in t.items() if conv and papel(eu)=='owner' or not conv and pode(eu,k,False)]
        if 'path' in q:
          op,v=q['path'].split('.',1); w=[v] if op=='eq' else [x.strip('"') for x in v[1:-1].split(',')]; l=[r for r in l if r['path'] in w]
        cs=q.get('select','').split(','); return s.o(200,[{k:r[k] for k in cs if k in r} for r in sorted(l,key=lambda r:r['path'])])
      if m=='POST':
        for r in (c if isinstance(c,list) else [c]):
          k=r['pid'] if conv else r['path']
          if (papel(eu)!='owner') if conv or k.startswith('passe/') else not pode(eu,k,True): negados.append([eu,k]); return s.o(403,{'code':'42501','message':'x'})
          if k.startswith('esp/') and e_visita(eu): r['dados'].update(por=eu,nome=next(v['nome'] for v in VIS.values() if v['uid']==eu)+' (visitante)')
          t[k]={**r,'em':em()}; bus.append({'t':'muda','tab':'docs','ch':''})
        return s.o(201,b'')
      if m=='DELETE':
        ks=[q['path'][3:]] if q['path'].startswith('eq.') else [x.strip('"') for x in q['path'][4:-1].split(',')]
        for k in ks:
          if pode(eu,k,True) and not (e_visita(eu) and t.get(k,{'dados':{}})['dados'].get('por')!=eu): t.pop(k,None)
          else: negados.append([eu,'del '+k])
        bus.append({'t':'muda','tab':'docs','ch':''})
        return s.o(204,b'')
    if p.startswith('/storage/v1/object/sign/'):
      k=p.split('/anexos/')[1]
      return s.o(200,{'signedURL':'/object/aberto/'+k}) if k in arqs and pode(eu,k,False) else s.o(400,{'error':'x','message':'x'})
    if p.startswith('/storage/v1/object/aberto/'): return s.o(200,b'ok','text/plain')
    if p=='/storage/v1/object/move':
      if not(pode(eu,c['sourceKey'],True) and pode(eu,c['destinationKey'],True)): return s.o(400,{'message':'x'})
      arqs[c['destinationKey']]=arqs.pop(c['sourceKey']); return s.o(200,{'message':'ok'})
    if p.startswith('/storage/v1/object/anexos'):
      if m=='DELETE': [arqs.pop(k,None) for k in c.get('prefixes',[]) if pode(eu,k,True)]; return s.o(200,[])
      k=p.split('/anexos/')[1]
      if not pode(eu,k,True): return s.o(400,{'message':'x'})
      arqs[k]=len(raw); return s.o(200,{'Key':k,'Id':'1','path':k})
    if p=='/supabase-2.120.0.js': return s.o(200,(open(B+'/web/supabase-2.120.0.js').read()+open(B+'/teste/tempo_real.js').read()).encode(),'text/javascript')
    if p=='/ponte.js': return s.o(200,open(B+'/web/ponte.js').read().replace(ORIG,'http://localhost:8932').encode(),'text/javascript')
    if p=='/app.js': return s.o(200,open(B+'/web/app.js').read().replace('ligaVoz();\ncomeca();','Object.assign(window,{ir,Chat,S,pessoa,Espaco,eu,st,tarefas,acha,salvaT,junta,grava,caminhoT,minhaArea,Treino,genteMapa,chefe,dlg,Almoco,pede:b=>A[b](document.createElement("button"))});Object.defineProperty(window,"mapa",{get:()=>mapa});Object.defineProperty(window,"view",{get:()=>view});ligaVoz();\ncomeca();').encode(),'text/javascript')
    if m=='GET': return super().do_GET()
    s.o(404,{})
  do_GET=do_POST=do_DELETE=do_PATCH=do_PUT=faz
http.server.ThreadingHTTPServer(('127.0.0.1',8932),S).serve_forever()
