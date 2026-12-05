import { createApp, h, reactive, computed, ref, nextTick, onMounted, onBeforeUnmount } from '/admin/vendor/vue.js'
import { icon, button, routeLink, field, friendlyDate, empty } from './ui.js'
import { pageFields, settingsFields } from './editor.js'

const menu = [
  ['pages','pages','Pages du site'],['cabinet','cabinet','Mon cabinet'],
  ['audit','audit','Audit GEO'],['rappels','rappel','Demandes de rappel']
]
const priorities = {haute:'Priorité haute',moyenne:'Priorité moyenne'}
const base='/api/admin/'
const parse = hash => {
  const [kind='pages',slug='',focus='']=(hash.replace(/^#\/?/,'')||'pages').split('/')
  return {kind:menu.some(([key])=>key===kind) ? kind : 'pages',slug,focus}
}
const clone = obj=>JSON.parse(JSON.stringify(obj))
const encode = encodeURIComponent
function safeMedia(file) {
  if(file.size>5*1024*1024 || !['image/webp','image/jpeg','image/png'].includes(file.type))throw new Error('Choisissez une image JPEG, PNG ou WebP de 5 Mo maximum.')
}

createApp({
  setup(){
    const auth=ref(null), startupError=ref(''), busy=ref(false), loading=ref(false), error=ref(''), notice=ref('')
    const credentials=reactive({password:''})
    let recoverDraft=null
    const route=ref(parse(location.hash)), pages=ref([]), editor=ref(null), original=ref(''), published=ref(null), issues=ref([]), checked=ref(''), callbacks=ref([])
    let activeHash=location.hash, sequence=0, rollingBack=false
    const dirty=computed(()=>!!editor.value && original.value!==JSON.stringify(editor.value))
    const differs=computed(()=>{
      if(!editor.value || !published.value)return false
      const {version:_a,...draft}=editor.value, {version:_b,...live}=published.value
      return JSON.stringify(draft)!==JSON.stringify(live)
    })
    const cabinet=computed(()=>route.value.kind==='cabinet')
    const endpoint=()=>cabinet.value ? 'settings' : 'pages/'+encode(route.value.slug)
    const preview=()=>'/admin/preview/'+encode(cabinet.value?'accueil':route.value.slug)
    const pageTitle=slug=>pages.value.find(p=>p.slug===slug)?.navTitle || slug
    function clear(){error.value='';notice.value=''}
    function setDoc(payload) {
      const draft=clone(payload.draft)
      if(!cabinet.value){
        draft.sections??=[];draft.references??=[]
        if(draft.reviewedAt)draft.reviewedAt=draft.reviewedAt.slice(0,10)
      }
      editor.value=draft; original.value=JSON.stringify(draft); published.value=payload.published
    }
    async function api(path,method='GET',body){
      let response
      try{
        response=await fetch(base+path,{method, cache:'no-store',credentials:'same-origin', headers:body!==undefined?{'Content-Type':body instanceof File?body.type:'application/json'}:{}, body:body===undefined?undefined:body instanceof File?body:JSON.stringify(body)})
      }catch{throw new Error('Connexion au cabinet interrompue. Vérifiez le réseau puis réessayez.')}
      const result=response.status===204?{}:await response.json().catch(()=>({}))
      if(!response.ok){
        if(response.status===401 && path!=='session'){
          if(dirty.value)recoverDraft={hash:location.hash,doc:clone(editor.value),baseline:original.value}
          auth.value=false;editor.value=null;published.value=null;pages.value=[];callbacks.value=[];issues.value=[]
          throw new Error('Votre session a expiré. Reconnectez-vous pour reprendre votre travail.')
        }
        const message=response.status===409?'Cette fiche a été modifiée dans un autre onglet. Copiez votre saisie, puis rechargez la fiche avant de la réappliquer.':result.error
        throw new Error(typeof message==='string'?message:'Impossible de terminer cette action ('+response.status+').')
      }
      return result
    }
    async function act(fn){if(busy.value)return;busy.value=true;clear();try{await fn()}catch(err){error.value=err.message}finally{busy.value=false}}
    async function load(){
      const ticket=++sequence, r=route.value
      loading.value=true;clear();editor.value=null;published.value=null
      try{
        const listing=await api('pages')
        if(ticket!==sequence)return
        pages.value=listing.pages
        if(r.kind==='cabinet'||r.kind==='pages'&&r.slug){
          const doc=await api(endpoint())
          if(ticket!==sequence)return
          setDoc(doc)
        }else if(r.kind==='audit'){
          const a=await api('audit');if(ticket!==sequence)return;issues.value=a.issues;checked.value=a.checkedAt
        }else if(r.kind==='rappels'){
          const a=await api('callbacks');if(ticket!==sequence)return;callbacks.value=a.callbacks
        }
      }catch(err){if(ticket===sequence)error.value=err.message}
      finally{if(ticket===sequence){loading.value=false;await nextTick();if(r.focus){const el=document.getElementById(r.focus);el?.focus();el?.scrollIntoView({block:'center'})}}}
    }
    function canLeave(){return !busy.value && (!dirty.value || window.confirm('Quitter la fiche et perdre les modifications non enregistrées ?'))}
    async function changeRoute(){
      if(rollingBack){rollingBack=false;return}
      if(!canLeave()){rollingBack=true;location.hash=activeHash || '#/pages';return}
      activeHash=location.hash;route.value=parse(activeHash);if(auth.value)await load()
    }
    function beforeUnload(e){if(dirty.value){e.preventDefault();e.returnValue=''}}
    async function start(){startupError.value='';auth.value=null;try{const session=await api('session');auth.value=session.authenticated;if(auth.value)await load()}catch(e){startupError.value=e.message}}
    onMounted(()=>{window.addEventListener('hashchange',changeRoute);window.addEventListener('beforeunload',beforeUnload);start()})
    onBeforeUnmount(()=>{window.removeEventListener('hashchange',changeRoute);window.removeEventListener('beforeunload',beforeUnload)})
    const login=()=>act(async()=>{
      await api('session','POST',{password:credentials.password})
      credentials.password='';auth.value=true;await load()
      if(recoverDraft && editor.value && location.hash===recoverDraft.hash){
        const conflict=editor.value.version!==recoverDraft.doc.version
        editor.value=recoverDraft.doc;original.value=recoverDraft.baseline
        if(conflict)error.value='Votre saisie a été conservée, mais la fiche a changé. Copiez le texte puis rechargez la fiche avant de le réappliquer.'
        else notice.value='Votre saisie a été conservée. Vous pouvez enregistrer le brouillon.'
      }
      recoverDraft=null
    })
    const logout=()=>{if(canLeave())act(async()=>{await api('session','DELETE');auth.value=false;editor.value=null;published.value=null;pages.value=[];callbacks.value=[];issues.value=[];recoverDraft=null;credentials.password=''})}
    async function save(){
      const key=cabinet.value?'settings':'page', d=editor.value
      const res=await api(endpoint()+'/draft','PUT',{[key]:d,version:d.version})
      setDoc(res)
    }
    function valid(){
      return document.getElementById('editor-form')?.reportValidity()
    }
    const saveDraft=()=>{if(valid())act(async()=>{await save();notice.value='Le brouillon est enregistré.'})}
    const publish=()=>{if(valid()&&window.confirm('Publier ces informations sur le site du cabinet ?'))act(async()=>{
      if(dirty.value)await save()
      setDoc(await api(endpoint()+'/publish','POST',{version:editor.value.version}));notice.value='Les modifications sont publiées sur le site.'
    })}
    const upload=file=>act(async()=>{safeMedia(file);const result=await api('media','POST',file);editor.value.imageUrl=result.url;notice.value='Photo importée. Décrivez-la puis enregistrez le brouillon.'})
    const banners=()=>[error.value&&h('p',{class:'alert',role:'alert'},error.value),notice.value&&h('p',{class:'success',role:'status'},notice.value)]
    const brand=()=>h('div',{class:'brand'},[h('span',{class:'monogram','aria-hidden':'true'},'lc'),h('div',[h('strong','Le cabinet'),h('span','Espace de gestion')])])
    const nav=()=>h('aside',{class:'sidebar'},[
      brand(),h('nav',{'aria-label':'Administration'},menu.map(([key,sym,label])=>h('a',{href:'#/'+key,'aria-current':route.value.kind===key?'page':undefined},[icon(sym),label]))),
      h('div',{class:'footnav'},[h('a',{href:'/',target:'_blank',rel:'noopener'},[icon('eye'),'Voir le site']),button('Déconnexion',logout,{kind:'nav-button',icon:'exit',disabled:busy.value})])
    ])
    function loginForm(){
      return h('main',{id:'contenu',class:'login-layout'},[
        h('div',{class:'login-intro'},[brand(),h('div',[h('p',{class:'overline'},'Administration du cabinet'),h('h1','Votre espace éditorial'),h('p','Retrouvez les pages de votre site et les demandes de rappel du cabinet.')]),routeLink('/','Revenir au site','login-return')]),
        h('form',{class:'login-form',onSubmit:e=>{e.preventDefault();login()}},[icon('lock'),h('h2','Connexion'),...banners(),field(credentials,'password','Mot de passe',{type:'password',required:true,autocomplete:'current-password'}),h('button',{class:'button',disabled:busy.value},busy.value?'Connexion…':'Se connecter')])
      ])
    }
    const heading=(kicker,title,desc,action)=>h('header',{class:'heading'},[h('div',[h('p',{class:'overline'},kicker),h('h1',title),desc&&h('p',{class:'lead'},desc)]),action])
    function pageList(){return [
      heading('Contenus','Pages du site','Choisissez une page pour modifier son contenu et préparer sa publication.'),
      h('div',{class:'list'},pages.value.map(p=>h('a',{class:'list-row',href:'#/pages/'+encode(p.slug)},[h('span',{class:'row-icon'},icon('pages')),h('div',{class:'grow'},[h('strong',p.navTitle||p.title),h('small',p.slug==='accueil'?'/':'/'+p.slug+'/')]),h('span',{class:'edit-link'},[icon('edit'),'Modifier'])])))
    ]}
    function edit(){
      const d=editor.value
      if(!d)return []
      return [
        !cabinet.value&&routeLink('#/pages','Toutes les pages','text-link','back'),
        heading(cabinet.value?'Réglages du site':'Édition de page',cabinet.value?'Mon cabinet':d.navTitle||d.title,cabinet.value?'Ces informations sont partagées par les pages du site.':undefined),
        h('form',{id:'editor-form',onSubmit:e=>{e.preventDefault();saveDraft()}},[h('fieldset',{disabled:busy.value},cabinet.value?settingsFields(d):pageFields(d,upload,busy.value))]),
        h('div',{class:'actions'},[
          h('span',{class:'edit-state',role:'status'},dirty.value?'Saisie non enregistrée':differs.value?'Brouillon enregistré':'Version publiée'),
          button('Enregistrer',saveDraft,{kind:'secondary',disabled:busy.value||!dirty.value}),
          dirty.value?h('span',{class:'secondary inactive',title:'Enregistrez le brouillon pour le prévisualiser.'},'Aperçu'):h('a',{href:preview(),target:'_blank',rel:'noopener',class:'secondary'},[icon('eye'),'Aperçu']),
          button('Publier',publish,{disabled:busy.value||!dirty.value&&!differs.value})
        ])
      ]
    }
    function audit(){return [
      heading('Visibilité éditoriale','Audit GEO','Vérifiez les informations que les lecteurs et les moteurs peuvent retrouver sur vos pages publiées.',button('Relancer l’audit',()=>load(),{kind:'secondary',icon:'circle',disabled:busy.value})),
      h('div',{class:'summary'},[h('strong',issues.value.length+' action'+(issues.value.length>1?'s':'')+' à réaliser'),h('span','Vérifié le '+friendlyDate(checked.value,true))]),
      issues.value.length? h('div',{class:'issue-list'},issues.value.map(issue=>h('article',{class:'issue',key:issue.id+issue.slug},[
        h('div',{class:'issue-top'},[h('span',{class:'overline'},issue.slug==='settings'?'Mon cabinet':pageTitle(issue.slug)),h('span',{class:'priority'},priorities[issue.priority]||issue.priority)]),
        h('h2',issue.action),h('p',issue.evidence),routeLink(issue.slug==='settings'?'#/cabinet/_/'+encode(issue.field):'#/pages/'+encode(issue.slug)+'/'+encode(issue.field),'Ouvrir le champ à modifier','text-link','edit')
      ]))):empty('Les vérifications sont satisfaisantes','Relancez cet audit après une prochaine publication.'),
      h('p',{class:'subtle'},'Ces contrôles portent sur le contenu publié. La place dans les résultats de recherche et les citations par les outils d’IA dépendent des moteurs.')
    ]}
    function reminders(){return [
      heading('Contact','Demandes de rappel','Après avoir rappelé la personne, vous pouvez retirer sa demande de la liste.',button('Actualiser',()=>load(),{kind:'secondary',icon:'circle'})),
      callbacks.value.length?h('div',{class:'list'},callbacks.value.map(c=>h('article',{class:'list-row callback',key:c.id},[
        h('div',{class:'grow'},[h('strong',c.firstName),h('small',friendlyDate(c.createdAt,true))]),
        h('a',{class:'phone',href:'tel:'+String(c.phone).replace(/[^+0-9]/g,'')},c.phone),
        button('Retirer',()=>{if(window.confirm('Retirer définitivement cette demande de rappel ?'))act(async()=>{await api('callbacks/'+encode(c.id),'DELETE');callbacks.value=callbacks.value.filter(x=>x.id!==c.id);notice.value='La demande a été retirée.'})},{kind:'secondary',disabled:busy.value})
      ]))):empty('Aucun rappel en attente','Les nouvelles demandes envoyées depuis le site apparaîtront ici.')
    ]}
    return ()=>{
      if(auth.value===null)return h('main',{id:'contenu',class:'loading'},startupError.value?[h('p',{role:'alert'},startupError.value),button('Réessayer',start)]:'Ouverture de l’espace du cabinet…')
      if(!auth.value)return loginForm()
      const inner=loading.value?[h('p',{role:'status'},'Chargement…')]:error.value&&!editor.value?[button('Réessayer',load,{kind:'secondary'})]:route.value.kind==='pages'&&!route.value.slug?pageList():route.value.kind==='audit'?audit():route.value.kind==='rappels'?reminders():edit()
      return h('div',{class:'layout'},[nav(),h('main',{id:'contenu',tabindex:-1},[...banners(),...inner])])
    }
  }
}).mount('#app')
