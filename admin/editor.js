import { h } from '/admin/vendor/vue.js'
import { field, panel, button } from './ui.js'

function collection(model, key, title, action, create, render) {
  return panel(title, [
    h('div',{id:key,tabindex:-1},model[key].map((item,i)=>h('div',{class:'collection-item'},[
      ...render(item,i),
      button('Retirer '+(key==='sections' ? 'la section ' : 'la référence ')+(i+1),()=>model[key].splice(i,1),{kind:'text-button'})
    ]))),
    button(action,()=>model[key].push(create()),{kind:'secondary',icon:'add'})
  ])
}

export function pageFields(p, upload, busy) {
  return [
    panel('Présentation',[
      field(p,'title','Titre de la page',{required:true}),
      field(p,'navTitle','Intitulé dans le menu',{required:true}),
      field(p,'intro','Introduction',{large:true,rows:4})
    ]),
    collection(p,'sections','Corps de la page','Ajouter une section',()=>({heading:'',body:''}),(s,i)=>[
      field(s,'heading','Intertitre '+(i+1),{id:'heading-'+i}),
      field(s,'body','Texte de la section '+(i+1),{large:true,rows:6,id:'body-'+i})
    ]),
    panel('Photographie',[
      p.imageUrl && h('img',{src:p.imageUrl,alt:p.imageAlt || '',class:'photo-preview'}),
      h('div',{class:'field'},[h('label',{for:'upload'},'Importer une photo'),h('input',{id:'upload',type:'file',accept:'image/jpeg,image/png,image/webp',disabled:busy,onChange:async e=>{const el=e.target;const file=el.files?.[0]; if(file)await upload(file);el.value=''}}),h('small','JPEG, PNG ou WebP, 5 Mo maximum. Choisissez une photo destinée à être publiée.')]),
      field(p,'imageUrl','Adresse de l’image'),
      field(p,'imageAlt','Description de la photo',{help:'Décrivez ce que la personne découvrirait en regardant l’image.'})
    ]),
    panel('Référencement et signature',[
      field(p,'description','Description pour les moteurs de recherche',{large:true,help:'Résumez en une ou deux phrases ce que le lecteur trouvera sur cette page.'}),
      field(p,'author','Autrice de la page'),
      field(p,'reviewedAt','Dernière relecture',{type:'date',help:'Renseignez le jour où vous avez réellement relu ce contenu.'})
    ]),
    collection(p,'references','Références','Ajouter une référence',()=>({label:'',url:''}),(ref,i)=>[
      field(ref,'label','Titre de la ressource '+(i+1),{id:'label-'+i}),
      field(ref,'url','Lien de la ressource '+(i+1),{id:'url-'+i,type:'url'})
    ])
  ]
}
export function settingsFields(s) {
  return [
    panel('Identité professionnelle',[
      field(s,'name','Nom de la praticienne',{required:true}),
      field(s,'profession','Intitulé professionnel',{required:true}),
      field(s,'qualification','Formation et qualifications',{large:true,help:'Indiquez uniquement des diplômes, titres ou formations vérifiables.'})
    ]),
    panel('Coordonnées du cabinet',[
      field(s,'phone','Téléphone',{type:'tel',autocomplete:'tel',required:true}),
      field(s,'email','Adresse e-mail',{type:'email',required:true}),
      field(s,'address','Rue et numéro',{required:true}),
      h('div',{class:'two-fields'},[field(s,'postalCode','Code postal',{required:true}),field(s,'city','Ville',{required:true})])
    ])
  ]
}
