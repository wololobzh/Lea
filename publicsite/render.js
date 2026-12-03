import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';

const contact = '/rendez-vous-et-acces/';
const privacy = '/politique-de-confidentialite/';
const pathFor = slug => slug === 'accueil' ? '/' : '/' + encodeURIComponent(slug) + '/';
const tel = number => 'tel:' + String(number || '').replace(/[^+\d]/g, '');
const svgPaths = {
  phone: 'M6.5 3.8 9 8.5 7.3 10c1.6 3.1 3.5 5.2 6.8 6.7l1.5-1.8 4.7 2.5c.6.4.8.9.4 1.8-.6 1.5-2.1 2.3-3.8 2-7.4-1.2-13-7.5-14.2-14.2-.3-1.9.5-3.3 2-3.9.8-.3 1.4-.1 1.8.7Z',
  pin: 'M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z',
  leaf: 'M4 20c1.5-7.5 7-13 15-15M5 16C1 8 9 5 19 4c1 10-4 16-11 13',
  book: 'M12 6C8.5 4 5 4 2.5 5v13c3-.9 6.5-.8 9.5 1 3-1.8 6.5-1.9 9.5-1V5c-2.5-1-6-1-9.5 1Zm0 0v13',
  chat: 'M20.5 11c0 4.8-4 8.5-9 8.5-1.4 0-2.8-.3-4-.8L3 20l1.3-4.1A8.3 8.3 0 0 1 2.5 11c0-4.6 4-8.3 9-8.3s9 3.7 9 8.3Z'
};
function icon(name) {
  return h('svg', {class:'icon',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.5,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},[h('path',{d:svgPaths[name]})]);
}
function mark() {
  return h('svg',{class:'mark',viewBox:'0 0 45 52',fill:'none',stroke:'currentColor','stroke-width':1.6,'aria-hidden':'true'},[
    h('path',{d:'M24 49C4 43 2 25 14 11c4-5 9-7 12-9 2 13-1 24-10 31M26 48C12 38 14 24 26 17c5-3 10-4 15-4-1 16-7 27-19 30M19 49c-2-10 5-21 13-26'})
  ]);
}
const link = (href,label,cl,props={}) => h('a',{href,class:cl,...props},label);
function identity(s) {
  return link('/',[mark(),h('span',[h('strong',s.name),h('small',s.profession)])],'identity');
}
function header(s,pages,slug) {
  const links=pages.map(p=>link(pathFor(p.slug),p.navTitle,null,{'aria-current':p.slug===slug?'page':undefined}));
  return h('header',{class:'mast'},[h('div',{class:'frame mast-inner'},[
    identity(s),h('nav',{'aria-label':'Navigation principale',class:'desktop-nav'},links.filter((_,i)=>pages[i].slug!=='rendez-vous-et-acces' && pages[i].slug!=='accueil')),
    link(contact,'Prendre rendez-vous','header-cta'),
    h('details',{class:'mobile-menu'},[h('summary',[h('span','Menu'),h('span',{'aria-hidden':'true',class:'hamb'},'☰')]),h('nav',{'aria-label':'Navigation mobile'},links)])
  ])]);
}
function footer(s,pages) {
  return h('footer',{class:'footer'},[h('div',{class:'frame footer-inner'},[
    identity(s),h('address',[s.address,h('br'),s.postalCode+' '+s.city]),
    h('div',[link(tel(s.phone),s.phone),h('br'),link('mailto:'+s.email,s.email)]),
    h('div',[link(contact,'Rendez-vous et accès'),h('br'),link(privacy,'Confidentialité')])
  ]),h('nav',{class:'frame footer-nav','aria-label':'Toutes les rubriques'},pages.map(p=>link(pathFor(p.slug),p.navTitle)))]);
}
function contactButtons(s) {
  return h('div',{class:'actions'},[link(tel(s.phone),[icon('phone'),'Appeler le cabinet'],'btn primary'),link(contact+'#rappel','Être rappelé','text-link')]);
}
function media(p, s, framed=false) {
  if(!p.imageUrl) return null;
  return h('figure',{class:framed?'hero-media':'story-media'},[h('img',{src:p.imageUrl,alt:p.imageAlt||'',width:990,height:1320,fetchpriority:framed?'high':undefined,loading:framed?'eager':'lazy'}), framed?h('figcaption',[icon('pin'),s.address+' · '+s.city]):null]);
}
function attribution(p) {
  const items=[];
  if(p.author) items.push('Texte de '+p.author);
  if(p.reviewedAt) {
    const date=new Date(p.reviewedAt);
    if(Number.isFinite(date.getTime())) items.push('Relu le '+new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeZone:'UTC'}).format(date));
  }
  return items.length?h('p',{class:'attribution'},items.join(' · ')):null;
}
const safeHttp = value => { try { const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url:null; } catch{return null;} };
function sections(p) {return (p.sections||[]).map(s=>h('section',{class:'prose-section'},[h('h2',s.heading),...s.body.split(/\n+/).filter(Boolean).map(t=>h('p',t))]));}
function refs(p) {
  const list=(p.references||[]).map(ref=>({ref,url:safeHttp(ref.url)})).filter(item=>item.url);
  return list.length?h('section',{class:'references'},[h('h2','Références et ressources'),h('ul',list.map(({ref,url})=>h('li',[link(url.href,[h('span',ref.label),h('small',url.hostname.replace(/^www\./,''))])])))]):null;
}
function home(p,pages,s) {
  const words=p.title.trim().split(/\s+/);
  const tail=words.splice(-2).join(' ');
  const routes=[['motifs-de-consultation','chat'],['psychanalyse','leaf'],['choisir-un-psy','book']];
  return [
    h('section',{class:'hero-zone'},[h('div',{class:'hero frame'},[
      h('div',{class:'hero-text'},[h('p',{class:'eyebrow'},[h('span',{class:'stroke'}),s.profession+' à '+s.city]),
        h('h1',[words.join(' ')+' ',h('em',tail)]),h('p',{class:'intro'},p.intro),contactButtons(s)]),
      media(p,s,true)
    ])]),
    h('section',{class:'explore frame'},[h('h2','Préparer votre première consultation'),h('div',{class:'paths'},routes.map(([slug,i])=>{
      const dest=pages.find(row=>row.slug===slug);return dest?link(pathFor(slug),[icon(i),h('span',dest.navTitle)],'path'):null;
    }))]),
    h('article',{class:'home-article frame'},[h('div',{class:'reading'},[...sections(p),refs(p),attribution(p)])])
  ];
}
function callback(preview) {
  return h('section',{id:'rappel',class:'callback'},[h('h2','Demander un rappel'),h('p','Laissez votre prénom et le numéro auquel je peux vous joindre.'),
    h('form',{method:'post',action:'/api/callbacks',id:'callback-form'},[
      h('label',{'for':'firstName'},'Votre prénom'),h('input',{id:'firstName',name:'firstName',required:true,maxlength:80,autocomplete:'given-name'}),
      h('label',{'for':'phone'},'Votre téléphone'),h('input',{id:'phone',name:'phone',type:'tel',required:true,maxlength:32,autocomplete:'tel'}),
      h('small',['Ces coordonnées servent au rappel. ',link(privacy,'Confidentialité')]),
      h('button',{class:'btn primary',type:'submit',disabled:preview},'Envoyer ma demande'),
      h('p',{role:'status',id:'callback-status','aria-live':'polite'})
    ])]);
}
function article(p,pages,s,preview) {
  const isContact=p.slug==='rendez-vous-et-acces';
  return h('div',{class:'frame inner-page'},[
    h('nav',{class:'crumb','aria-label':'Fil d’Ariane'},[link('/','Accueil'),h('span',{'aria-hidden':'true'},' / '),p.navTitle]),
    h('header',{class:'article-head'},[h('p',{class:'eyebrow'},[h('span',{class:'stroke'}),s.name]),h('h1',p.title),h('p',{class:'intro'},p.intro)]),
    h('div',{class:'article-grid'},[h('article',{class:'reading'},[
      ...(isContact?[h('section',{class:'prose-section details-contact'},[h('h2','Le cabinet'),h('address',[s.address,h('br'),s.postalCode+' '+s.city]),link(tel(s.phone),[icon('phone'),s.phone],'contact-line'),link('mailto:'+s.email,s.email,'contact-line'),link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([s.address,s.postalCode,s.city].join(' ')),'Ouvrir l’itinéraire','text-link')]),callback(preview)]:[]),
      ...sections(p),refs(p),attribution(p)
    ]),h('aside',{class:'story-aside'},[media(p,s),h('div',{class:'aside-card'},[icon('leaf'),h('h2',s.name),h('p',s.profession+' à '+s.city),s.qualification?h('p',s.qualification):null,!isContact?link(contact,'Rendez-vous et accès','text-link'):null])])])
  ]);
}
async function document({s,p,pages,origin,preview,body,path}) {
  const url=new URL(path,origin).href;
  const fullTitle=p.title+' | '+s.name+' · '+s.city;
  const website=new URL('/',origin).href;
  const org={'@type':'ProfessionalService','@id':website+'#cabinet',name:s.name,url:website,telephone:s.phone,email:s.email,address:{'@type':'PostalAddress',streetAddress:s.address,postalCode:s.postalCode,addressLocality:s.city,addressCountry:'FR'}};
  const page={'@type':'WebPage','@id':url+'#page',url,name:p.title,description:p.description,inLanguage:'fr',about:{'@id':org['@id']}};
  if(p.author) page.author={'@type':'Person',name:p.author};
  if(p.reviewedAt) page.lastReviewed=p.reviewedAt;
  const structured=JSON.stringify({'@context':'https://schema.org','@graph':[org,page]}).replace(/</g,'\\u003c');
  const nodes=[h('head',[
    h('meta',{charset:'UTF-8'}),h('meta',{name:'viewport',content:'width=device-width, initial-scale=1'}),h('title',fullTitle),
    h('meta',{name:'description',content:p.description}),preview?h('meta',{name:'robots',content:'noindex, nofollow'}):null,
    h('link',{rel:'canonical',href:url}),h('link',{rel:'stylesheet',href:'/assets/site.css'}),h('link',{rel:'icon',href:'/assets/leaf.svg',type:'image/svg+xml'}),
    ...[['og:type','website'],['og:title',fullTitle],['og:description',p.description],['og:url',url],['og:locale','fr_FR']].map(([property,content])=>h('meta',{property,content})),
    p.imageUrl?h('meta',{property:'og:image',content:new URL(p.imageUrl,origin).href}):null,
    h('script',{type:'application/ld+json',innerHTML:structured}),h('script',{src:'/assets/site.js',defer:true})
  ]),h('body',[link('#contenu','Aller au contenu','skip'),preview?h('div',{class:'preview-banner'},'Prévisualisation du brouillon'):null,header(s,pages,p.slug),h('main',{id:'contenu'},body),footer(s,pages)])];
  return '<!doctype html>'+await renderToString(createSSRApp({render:()=>h('html',{lang:'fr'},nodes)}));
}
export async function renderPublic({page:p,pages,settings:s,preview=false,origin}) {
  return document({s,p,pages,origin,preview,path:pathFor(p.slug),body:p.slug==='accueil'?home(p,pages,s):article(p,pages,s,preview)});
}
export async function renderPrivacy({settings:s,origin,pages=[]}) {
  const p={title:'Confidentialité',description:'Utilisation des coordonnées transmises au cabinet lors d’une demande de rappel.',slug:'politique-de-confidentialite'};
  return document({s,p,pages,origin,path:privacy,body:h('article',{class:'frame legal reading'},[link('/','Accueil','text-link'),h('h1',p.title),
    h('h2','Votre demande de rappel'),h('p','Le prénom et le numéro que vous transmettez servent à vous rappeler. La praticienne les consulte dans son espace privé, puis supprime la demande après traitement. Les demandes sont conservées au maximum trente jours dans la liste active.'),
    h('h2','Contacter le cabinet'),h('p',['Pour une question sur votre demande ou pour en demander la suppression, contactez ',s.name,' à ',link('mailto:'+s.email,s.email),'. Vous pouvez aussi écrire au cabinet : ',s.address+', '+s.postalCode+' '+s.city,'.']),
    h('h2','Navigation sur le site'),h('p','Les pages publiques fonctionnent sans outil de mesure d’audience. L’espace d’administration utilise un cookie de session pour protéger son accès. Les liens externes ouvrent des services possédant leurs propres règles de confidentialité.')])});
}
