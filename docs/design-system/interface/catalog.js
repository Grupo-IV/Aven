const {demo,cenas}=JSON.parse(q('models').textContent)
const links=[...document.querySelectorAll('#nav nav a')]
const chapters=[...document.querySelectorAll('.chapter')]
const mobile=matchMedia('(max-width:970px)'),osMode=matchMedia('(prefers-color-scheme:dark)')
let theme='light'
const palette={primary:'Acção',hover:'Interacção',solid:'Botão primário',text:'Texto',muted:'Texto auxiliar',secondary:'Secundário',line:'Linha',canvas:'Página',background:'Fundo secundário',surface:'Superfície',field:'Campo',control:'Contorno',focus:'Foco',progress:'Progresso',validation:'Validação',success:'Conclusão',blocked:'Bloqueio',risk:'Confirmação',sidebar:'Barra lateral','sidebar-current':'Página activa','chat-tint':'Conversa','chat-fill':'Envio'}
async function copy(s){
 try{await navigator.clipboard.writeText(s);notify('Copiado para a área de transferência.')}
 catch{window.prompt('Copia o conteúdo',s)}
}
function setTheme(value){
 theme=value
 document.documentElement.dataset.theme=theme==='system'?(osMode.matches?'dark':'light'):theme
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===theme)))
 const computed=getComputedStyle(document.documentElement)
 q('palette').innerHTML=Object.entries(palette).map(([key,label])=>{
  const token='--aven-'+key,v=computed.getPropertyValue(token).trim()
  return `<button class="swatch" data-copy="var(${token})" title="Copiar var(${token})"><span style="background:${v}"></span><b>${label}</b><code>${v}</code></button>`
 }).join('')
 try{localStorage.setItem('aven.guia.tema',theme)}catch{}
}
try{let saved=localStorage.getItem('aven.guia.tema');if(['dark','system'].includes(saved))theme=saved}catch{}
setTheme(theme)
osMode.onchange=()=>{if(theme==='system')setTheme(theme)}
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function filter(){
 const needle=fold(q('filter').value.trim())
 links.forEach(a=>a.hidden=!fold(a.textContent+' '+q(a.hash.slice(1)).textContent).includes(needle))
 q('nothing').hidden=links.some(a=>!a.hidden)
 q('nav').querySelectorAll('h4').forEach(h=>{
  let next=h.nextElementSibling
  while(next?.matches('a[hidden]'))next=next.nextElementSibling
  h.hidden=!next?.matches('a')
 })
}
on('filter',filter,'input')
on('filter',e=>{if(e.key==='Enter')links.find(l=>!l.hidden)?.click()},'keydown')
on('filterIcons',()=>{
 const needle=fold(q('filterIcons').value)
 const icons=[...document.querySelectorAll('.copyIcon')]
 icons.forEach(b=>b.hidden=!fold(b.textContent).includes(needle))
 q('noIcons').hidden=icons.some(b=>!b.hidden)
},'input')
function menu(open){
 const showNav=open&&mobile.matches
 q('nav').classList.toggle('open',showNav)
 document.body.style.overflow=showNav?'hidden':''
 q('open').setAttribute('aria-expanded',String(showNav))
 q('shade').hidden=!showNav
 q('conteudo').inert=document.querySelector('header').inert=showNav
 if(showNav)q('shut').focus()
 else if(mobile.matches)q('open').focus()
}
mobile.onchange=()=>menu(false)
on('open',()=>menu(true));on('shut',()=>menu(false));on('shade',()=>menu(false))
function renderPage(focus){
 const active=chapters.find(p=>p.id===location.hash.slice(1))||q('inicio')
 chapters.forEach(p=>p.hidden=p!==active)
 links.forEach(a=>{
  if(a.hash==='#'+active.id)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
 document.title=active.getAttribute('aria-label')+' · Aven Design System v1.0'
 if(focus)q('conteudo').focus({preventScroll:true})
 window.scrollTo(0,0)
 const a=links.find(l=>l.hasAttribute('aria-current'))
 if(a?.offsetHeight&&(a.offsetTop+a.offsetHeight>q('nav').scrollTop+innerHeight||a.offsetTop<q('nav').scrollTop))a.scrollIntoView({block:'nearest'})
}
window.addEventListener('hashchange',()=>renderPage(true))
renderPage(false)
const frame=q('demo').querySelector('iframe')
function launch(id){
 const [title,route,action='',method='Scrum']=cenas[id]
 q('demo').dataset.id=id
 say('demoTitle',title)
 if(!q('demo').open)q('demo').showModal()
 frame.title='Aven · '+title
 frame.srcdoc=demo.replace('__ROUTE__','#'+route).replace('__THEME__',theme).replace('__METHOD__',method).replaceAll('__INTRO__',['first','return'].includes(id)?id:'skip').replace('__ACTION__',()=>action)
}
on('close',()=>q('demo').close())
on('reload',()=>launch(q('demo').dataset.id))
on('resize',()=>q('resize').setAttribute('aria-pressed',String(frame.classList.toggle('phone'))))
on('demo',()=>{frame.removeAttribute('srcdoc');frame.classList.remove('phone');q('resize').setAttribute('aria-pressed','false')},'close')
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 if(!b)return
 if(b.dataset.demo)launch(b.dataset.demo)
 if(b.dataset.mode)setTheme(b.dataset.mode)
 if(b.dataset.copy)copy(b.dataset.copy)
 if(b.matches('.copyIcon'))copy(b.querySelector('svg').outerHTML.replace('class="av-ico" ',''))
 if(b.matches('a[href^="#"]')){
  if(q('nav').classList.contains('open'))menu(false)
  q('filter').value='';filter()
  if(b.hash==='#conteudo'){e.preventDefault();q('conteudo').focus()}
  else if(b.hash===location.hash)renderPage(true)
 }
})
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return
 if(e.key==='Escape'&&q('nav').classList.contains('open'))menu(false)
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,textarea,select,[role=combobox]')){
  e.preventDefault();if(mobile.matches)menu(true);q('filter').focus()
 }
})
let signUp=false,personName=''
on('entrySwitch',()=>{
 const top=q('topField'),extra=q('extraField')
 if(signUp)personName=top.value
 else extra.value=top.value
 signUp=!signUp
 top.type=signUp?'text':'email';top.value=signUp?personName:extra.value
 top.placeholder=signUp?'O teu nome':'nome@example.test'
 say('entryTitle',signUp?'Criar conta':'Iniciar sessão')
 say('entryLabel',signUp?'Nome':'E-mail')
 say('entryStep',signUp?'Passo 1 de 2':'')
 say('entrySwitch',signUp?'Iniciar sessão':'Criar conta')
 q('entrySwitch').setAttribute('aria-expanded',String(signUp))
 q('growing').dataset.open=signUp;q('growing').inert=!signUp
 top.focus({preventScroll:true})
})
