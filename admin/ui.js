import { h } from '/admin/vendor/vue.js'

const paths = {
  pages: ['M5 4h11a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2z', 'M8 8h7m-7 4h6'],
  cabinet: ['m3 10 9-7 9 7M5 9v11h14V9M10 20v-6h4v6'],
  audit: ['M3 19h18M5 15l4-5 4 2 6-7', 'M15 5h4v4'],
  rappel: ['M6 3h3l2 5-2 2a12 12 0 0 0 5 5l2-2 5 2v3c0 2-1 3-3 3A18 18 0 0 1 3 6c0-2 1-3 3-3z'],
  eye: ['M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  edit: ['m4 20 1-5L16 4a2 2 0 0 1 3 3L8 18z', 'm14 6 3 3'],
  exit: ['M10 4H4v16h6M8 12h12m-5-5 5 5-5 5'],
  lock: ['M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3'],
  circle: ['M20 12a8 8 0 1 1-4-7', 'M16 2v4h4'],
  add: ['M12 5v14M5 12h14'],
  back: ['m14 5-7 7 7 7']
}
export const icon = name => h('svg', {'aria-hidden': 'true', viewBox:'0 0 24 24',width:20,height:20,fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round'},(paths[name] || []).map(d=>h('path',{d})))
export const button = (label, action, opts={}) => h('button', { type:'button', class:opts.kind || 'button', disabled:opts.disabled, onClick:action, ...opts.attrs }, [opts.icon ? icon(opts.icon) : null,label])
export const routeLink = (href,label,kind='text-link',symbol) => h('a',{href,class:kind},[symbol ? icon(symbol) : null,label])
export const field = (model,key,label,opts={}) => {
  const id = opts.id || key
  const tag = opts.large ? 'textarea' : 'input'
  return h('div',{class:['field',opts.wide && 'wide']},[
    h('label',{for:id},label),
    h(tag,{id,name:id, type:opts.large ? undefined : opts.type || 'text',rows:opts.rows || 3,
      value:model[key] ?? '', required:opts.required, maxlength:opts.limit, autocomplete:opts.autocomplete, 'aria-describedby':opts.help ? id+'-hint' : undefined,
      onInput:e=>{model[key]=e.target.value}
    }),
    opts.help && h('small',{id:id+'-hint'},opts.help)
  ])
}
export const panel = (title, children, note) => h('section',{class:'panel'},[h('h2',title),note && h('p',{class:'subtle'},note),...children])
export const empty = (title,text) => h('div',{class:'empty'},[h('h2',title),h('p',text)])
export const friendlyDate = (date, time=false) => {
  const d = new Date(date)
  return date && !Number.isNaN(d.valueOf()) ? new Intl.DateTimeFormat('fr-FR',{dateStyle:'long', ...(time ? {timeStyle:'short'} : {})}).format(d) : ''
}
