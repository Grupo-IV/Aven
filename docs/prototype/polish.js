icons.EyeOff='<path d="m3 3 18 18M10 5.25A10 10 0 0 1 12 5c6 0 10 7 10 7a16 16 0 0 1-3 4M6.5 6.5C3.7 8.6 2 12 2 12s4 7 10 7a11 11 0 0 0 5.5-1.5M10 10a3 3 0 0 0 4 4"/>'
icons.LogOut='<path d="M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4m7-14 5 5-5 5m5-5H9"/>'
icons.ImagePlus='<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m3 16 5-5 3 3 4-4 6 6M15 6v5m-2.5-2.5h5"/>'
const railQuery=matchMedia('(min-width:971px)')
try{document.body.classList.toggle('collapsed',localStorage.getItem('aven.rail')==='1')}catch{}
function syncSidebar(){
 const b=$('side').querySelector('.railToggle'),expanded=!document.body.classList.contains('collapsed')
 if(b){
   const label=(expanded?'Recolher':'Expandir')+' barra lateral'
   b.setAttribute('aria-controls','side');b.setAttribute('aria-label',label);b.setAttribute('aria-expanded',expanded)
   b.removeAttribute('title');b.dataset.tip=label+' · '+commandKey+' + Shift + S';b.setAttribute("aria-keyshortcuts","Control+Shift+S")
 }
}
function toggleSide(){
 closeAccount();hideTip()
 const compact=document.body.classList.toggle('collapsed')
 syncSidebar()
 try{localStorage.setItem('aven.rail',compact?'1':'0')}catch{}
}
let accountTrigger
function account(){
 if($('accountMenu'))return closeAccount(true)
 hideTip()
 accountTrigger=$('side').querySelector('.person')
 accountTrigger.setAttribute('aria-expanded','true')
 accountTrigger.setAttribute('aria-controls','accountMenu')
 const popup=document.createElement('div')
 popup.id='accountMenu';popup.setAttribute('role','menu');popup.setAttribute('aria-label','A minha conta')
 popup.innerHTML=`<div class="accountLead">${av(0)}<div class="cut"><b>${esc(db.user)}</b><small class="cut">${esc(db.email)}</small></div></div><hr>${line('Perfil e segurança',"go('perfil')",'ShieldCheck')}${line('Preferências',"go('config')",'Settings2')}${line('Os meus projectos',"go('projectos')",'FolderKanban')}<hr><button type="button" id="helpTrigger" class="linkrow" aria-haspopup="menu" aria-expanded="false" aria-controls="helpMenu" onclick="showHelpMenu(true)">${ic('CircleHelp',17)}Ajuda<span class="right">${ic('ChevronRight',16)}</span></button>${line('Terminar sessão','signOut()','LogOut')}`
 const buttons=[...popup.querySelectorAll('button')]
 const here=['perfil','config','projectos'].indexOf(page)
 if(here>=0)buttons[here].setAttribute('aria-current','page')
 buttons.forEach(b=>b.setAttribute('role','menuitem'))
 popup.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&$('helpMenu')){e.preventDefault();e.stopPropagation();return hideHelpMenu(true)}
   if(e.key==='ArrowRight'&&e.target===$('helpTrigger')){e.preventDefault();return showHelpMenu(true)}
   const at=buttons.indexOf(document.activeElement)
   let to={ArrowUp:(at+buttons.length-1)%buttons.length,ArrowDown:(at+1)%buttons.length,Home:0,End:buttons.length-1}[e.key]
   if(to!=null){hideHelpMenu();e.preventDefault();buttons[to].focus()}
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeAccount(true)}
   if(e.key==='Tab')closeAccount(true)
 })
 $('side').append(popup)
 popup.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||!railQuery.matches)return
  if(e.target.closest('#helpTrigger'))showHelpMenu(false)
  else if(e.target.closest('button')&&!$('helpMenu')?.contains(document.activeElement))hideHelpMenu()
 })
 const r=accountTrigger.getBoundingClientRect()
 popup.style.left=Math.max(8,r.left-2)+'px'
 popup.style.bottom=Math.max(8,innerHeight-r.top+6)+'px'
 buttons[0].focus({preventScroll:true})
}
function closeAccount(restore=false){
 if(!$('accountMenu'))return
 hideHelpMenu();$('accountMenu').remove()
 accountTrigger?.setAttribute('aria-expanded','false')
 accountTrigger?.removeAttribute('aria-controls')
 if(restore)accountTrigger?.focus({preventScroll:true})
}
function profile(){go('perfil')}
function profilePage(){
 const others=socialNames.map((name,i)=>`<div class="connection"><img src="${name.toLowerCase()}.svg" width="22" alt=""><div class="grow"><b>${name}</b><small>${db.providers[i]?'Associado':'Por associar'}</small></div>${btn(db.providers[i]?'Desassociar':'Associar',`provider(${i})`)}</div>`).join('')
 return title('Perfil e segurança','Gere os teus dados e as formas de acesso à tua conta.')+`<div class="cols profileGrid">
 <div class="stack"><section class="panel">
 <div class="accountLead profileHead"><button type="button" aria-label="Editar imagem do perfil" class="imageAction" onclick="changePortrait()">${av(0)}<span>${ic('Pencil',13)}</span></button><div><h2>${esc(db.user)}</h2>${link('Alterar imagem','changePortrait()')}</div></div>${div}
 <form onsubmit="updateProfile(event)">${field('name','Nome',db.user,'text','maxlength="81" autocomplete="off"')}${field('email','E-mail de demonstração',db.email,'email','autocomplete="off" maxlength="100"')}${select('zone','Fuso horário',zones,db.zone||0)}<p id="error" role="alert"></p>
 <div class="wrap"><button class="btn primary">Guardar alterações</button>${link('Preferências','go("config")','Settings2')}</div></form></section></div>
 <div class="stack">${panel('Métodos de acesso',`<p>Estas associações servem para iniciar sessão. As integrações são geridas em cada projecto.</p>${others}`)}
 ${panel('Segurança',`<div class="row">${ic('MonitorSmartphone',20)}<div><b>Este navegador</b><small>Sessão de demonstração</small></div></div>${div}${line('Recuperar acesso','recoverProfile()','KeyRound')}${line('Terminar sessão','signOut()','LogOut')}`)}</div></div>`
}
function updateProfile(e){
 e.preventDefault()
 const o=Object.fromEntries(new FormData(e.target))
 if(!o.name.trim())return alertError('Introduz o teu nome.')
 db.user=o.name.trim();db.email=o.email.trim();db.zone=+o.zone;db.projects.forEach(p=>p.names[0]=db.user);finish('Perfil actualizado.')
}
function recoverProfile(){
 modal('Recuperar acesso',`<p>Simula o envio de uma ligação de recuperação para <strong>${esc(db.email)}</strong>. Não será enviado nenhum e-mail.</p>${gap}<div class="wrap">${btn('Cancelar','dlg.close()')}${primary('Simular envio',"finish('Pedido de recuperação simulado.')")}</div>`)
}
// Project images are resized locally before being added to the demonstration.
function projectImage(p){return p.logo===undefined&&p.key==='AV'?'aven.svg':p.logo}
function logoFor(p){
 const src=projectImage(p),fallback=ic(p.key==='BIB'?'BookOpen':'Layers',22)
 const valid=src==='aven.svg'||/^data:image\/(png|webp|jpeg);base64,/.test(src)
 return `<span class="projectIcon">${valid?`<img width="28" height="28" src="${esc(src)}" alt="" onerror="this.remove()">`:''}${fallback}</span>`
}
function logoButton(p){
 const label=(projectImage(p)?'Alterar':'Adicionar')+' logótipo'
 return `<button type="button" class="logoButton" onclick="editLogo(${pi(p)})" aria-label="${label} · ${esc(p.project)}" data-tip="${label}">${logoFor(p)}<span class="editLogo">${ic('Pencil',13)}</span></button>`
}
function githubBadge(p){
 if(!p.links[0]||!p.active)return ''
 const label=esc((+p.inputs?.origin===2?'GitHub Projects':'GitHub ligado')+' · '+(p.repo||'Ver integração'))
 return `<button type="button" data-tip="${label}" aria-label="${label}" class="gitBadge" onclick="switchTo(${pi(p)},'integracoes')"><img width="19" height="19" src="github.svg" alt=""></button>`
}
function editLogo(i){
 const p=db.projects[i]
 let preview=projectImage(p)
 modal('Logótipo do projecto',`<div class="logoEditor"><div class="row"><div id="previewLogo">${logoFor(p)}</div><div><b>${esc(p.project)}</b><small>PNG, JPG ou WebP até 5 MB</small></div></div><input type="file" accept="image/png,image/jpeg,image/webp" hidden id="logoFile"><div class="wrap">${btn('Escolher imagem',"$('logoFile').click()",'ImagePlus')}${link('Remover imagem','void 0')}</div><p id="logoError" role="alert"></p><div class="wrap">${btn('Cancelar','dlg.close()','','btn ghost')}<button class="btn primary" id="logoSave" disabled>Guardar</button></div></div>`)
 const input=$('logoFile'),box=$('previewLogo'),err=$('logoError'),saveLogo=$('logoSave'),remove=dlg.querySelector('.logoEditor .purple')
 remove.disabled=!preview
 const refresh=url=>{preview=url;box.innerHTML=logoFor({...p,logo:url});saveLogo.disabled=preview===projectImage(p);remove.disabled=!url;err.textContent=''}
 remove.onclick=()=>refresh('')
 input.onchange=async()=>{
  const file=input.files[0];input.value=''
  if(!file)return
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){err.textContent='Escolhe um ficheiro PNG, JPG ou WebP até 5 MB.';return}
  const img=new Image(),url=URL.createObjectURL(file)
  saveLogo.disabled=remove.disabled=true;input.disabled=true
  try{
   img.src=url;await img.decode()
   const c=document.createElement('canvas'),scale=Math.min(1,192/Math.max(img.naturalWidth,img.naturalHeight))
   c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale))
   c.getContext('2d').drawImage(img,0,0,c.width,c.height)
   refresh(c.toDataURL('image/png'))
  }catch{refresh(preview);err.textContent='Não foi possível ler esta imagem. Escolhe outra.'}
  finally{URL.revokeObjectURL(url);input.disabled=false}
 }
 saveLogo.onclick=()=>{
   const old=p.logo;p.logo=preview
   try{localStorage.setItem(key,JSON.stringify(db))}catch{p.logo=old;err.textContent='Não há espaço para guardar a imagem neste navegador.';return}
   dlg.close();render();toast('Logótipo actualizado.')
 }
}
let hoverTip,tipTimer
function hideTip(){
 clearTimeout(tipTimer);hoverTip?.remove();hoverTip=null
}
function findTip(el){
 const candidate=el.closest?.('[data-tip],#side .nav,#side .activeProject,#side .person')
 if(candidate&&(candidate.dataset.tip||railQuery.matches&&document.body.classList.contains('collapsed')))return candidate
}
function tipEvent(e){
 const trigger=findTip(e.target)
 if(!trigger||trigger.contains(e.relatedTarget)||$('accountMenu')||e.type==='focusin'&&!trigger.matches(':focus-visible'))return
 hideTip()
 tipTimer=setTimeout(()=>{
  if(!trigger.isConnected||dlg.open)return
  const t=hoverTip=document.createElement('div'),r=trigger.getBoundingClientRect()
  t.textContent=trigger.dataset.tip||trigger.getAttribute('aria-label')
  t.className='avenTip';t.setAttribute('role','tooltip');document.body.append(t)
  let x=r.left+(r.width-t.offsetWidth)/2,y=r.top-t.offsetHeight-9
  if(trigger.closest('#side')){x=r.right+14;y=r.top+(r.height-t.offsetHeight)/2}
  else if(y<6)y=r.bottom+9
  t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,x))+'px'
  t.style.top=Math.max(8,Math.min(innerHeight-t.offsetHeight-8,y))+'px'
 },e.type==='focusin'?60:300)
}
document.addEventListener('mouseover',tipEvent)
document.addEventListener('focusin',tipEvent)
document.addEventListener('mouseout',e=>{const t=findTip(e.target);if(t&&!t.contains(e.relatedTarget))hideTip()})
document.addEventListener('focusout',hideTip)
document.addEventListener('pointerdown',e=>{
 hideTip()
 if(!e.target.closest('#accountMenu,#helpMenu,.person'))closeAccount()
 if(!e.target.closest('.pickList,.pickBtn'))closePick()
})
window.addEventListener('resize',()=>{hideTip();closeAccount();closePick()})
window.addEventListener('scroll',e=>{hideTip();if(e.target===$('side'))closeAccount();if(currentPick&&e.target!==currentPick.list)positionPick()},true)
// A single accessible listbox for every picker, including those in modal forms.
let currentPick=null,pickIndex=0
function closePick(){
 if(!currentPick)return
 const {button,list}=currentPick
 currentPick=null
 list.remove()
 button.setAttribute('aria-expanded','false')
 button.removeAttribute('aria-activedescendant')
 button.removeAttribute('aria-controls')
}
function positionPick(){
 const {button,list}=currentPick,r=button.getBoundingClientRect()
 if(!button.isConnected||r.bottom<0||r.top>innerHeight)return closePick()
 const spaceBelow=innerHeight-r.bottom-16,spaceAbove=r.top-16
 const above=spaceBelow<Math.min(268,list.scrollHeight+2)&&spaceAbove>spaceBelow
 list.style.width=Math.min(innerWidth-24,Math.max(186,r.width))+'px'
 list.style.left=Math.min(innerWidth-list.offsetWidth-12,Math.max(12,r.left))+'px'
 list.style.maxHeight=Math.min(268,Math.max(52,above?spaceAbove:spaceBelow))+'px'
 list.style.top=(above?r.top-list.offsetHeight-6:r.bottom+6)+'px'
 list.style.transformOrigin=above?'bottom':'top'
}
function highlightPick(index){
 const p=currentPick
 if(!p)return
 const el=p.list.children[index]
 if(!el||el.getAttribute('aria-disabled')==='true')return
 p.active=index
 p.button.setAttribute('aria-activedescendant',el.id)
 for(const child of p.list.children)child.classList.toggle('pointed',child===el)
 if(el.offsetTop<p.list.scrollTop)p.list.scrollTop=el.offsetTop-5
 if(el.offsetTop+el.offsetHeight>p.list.scrollTop+p.list.clientHeight)p.list.scrollTop=el.offsetTop+el.offsetHeight-p.list.clientHeight+5
}
function commitPick(i){
 const {select,button}=currentPick
 if(!select.options[i]||select.options[i].disabled)return
 closePick();button.focus({preventScroll:true})
 if(select.selectedIndex===i)return
 select.selectedIndex=i
 select.dispatchEvent(new Event('input',{bubbles:true}))
 select.dispatchEvent(new Event('change',{bubbles:true}))
 if(!button.isConnected){
  refreshPicks()
  const b=[...(dlg.open?dlg:$('main')).querySelectorAll('.pickBtn')].find(b=>b.getAttribute('aria-label')===button.getAttribute('aria-label'))
  if(b)b.focus({preventScroll:true})
 }
}
function openPick(select,button){
 closePick()
 const list=document.createElement('div')
 list.id=button.id+'-list';list.className='pickList';list.setAttribute('role','listbox')
 list.setAttribute('aria-label',button.getAttribute('aria-label'))
 list.innerHTML=[...select.options].map((o,i)=>`<div id="${list.id}-${i}" role="option" aria-disabled="${o.disabled}" aria-selected="${o.selected}"><span>${esc(o.textContent)}</span>${o.selected?ic('Check',18):''}</div>`).join('')
 ;(select.closest('dialog')||document.body).append(list)
 button.setAttribute('aria-expanded','true');button.setAttribute('aria-controls',list.id)
 currentPick={list,button,select,active:select.selectedIndex}
 positionPick();highlightPick(select.selectedIndex)
 list.onmousedown=e=>e.preventDefault()
 const option=e=>[...list.children].indexOf(e.target.closest('[role=option]'))
 list.onpointermove=e=>{if(e.pointerType==='mouse'&&option(e)>=0)highlightPick(option(e))}
 list.onclick=e=>{const i=option(e);if(i>=0)commitPick(i)}
}
function upgradePick(select){
 const label=select.closest('label'),button=document.createElement('button')
 button.type='button';button.className='pickBtn';button.id='pick-'+ ++pickIndex
 button.setAttribute('role','combobox');button.setAttribute('aria-expanded','false');button.setAttribute('aria-haspopup','listbox')
 button.setAttribute('aria-label',label?.firstChild?.textContent.trim()||'Opção')
 if(label)label.htmlFor=button.id
 select.hidden=true;select.setAttribute('aria-hidden','true');select.tabIndex=-1
 select.after(button)
 const update=()=>{button.disabled=select.disabled;button.innerHTML=`<span class="cut">${esc(select.selectedOptions[0]?.textContent)}</span>${ic('ChevronDown',17)}`}
 select.addEventListener('change',update);update()
 button.onclick=()=>currentPick?.button===button?closePick():openPick(select,button)
 let typed='',timeout
 button.onkeydown=e=>{
  const open=currentPick?.button===button,key=e.key
  if(key==='Tab')return closePick()
  if(e.metaKey||e.ctrlKey)return
  if(['ArrowUp','ArrowDown','Home','End',' ','Enter'].includes(key)){
   e.preventDefault()
   if(!open){openPick(select,button);if(key!=='Home'&&key!=='End')return}
   if(key===' '||key==='Enter')return commitPick(currentPick.active)
   const n=select.options.length
   return highlightPick(key==='Home'?0:key==='End'?n-1:(currentPick.active+(key==='ArrowDown'?1:-1)+n)%n)
  }
  if(key.length===1){
   e.preventDefault();clearTimeout(timeout);typed+=norm(key)
   timeout=setTimeout(()=>typed='',700)
   if(!open)openPick(select,button)
   highlightPick([...select.options].findIndex(o=>norm(o.textContent).startsWith(typed)))
  }
 }
}
function refreshPicks(){
 if(currentPick&&!currentPick.button.isConnected)closePick()
 for(const root of [$('main'),dlg])root.querySelectorAll('select:not([hidden])').forEach(upgradePick)
}
const pickObserver=new MutationObserver(refreshPicks)
for(const root of [$('main'),dlg])pickObserver.observe(root,{childList:true,subtree:true})
dlg.addEventListener('close',closePick)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
   hideTip()
   if(currentPick){e.stopPropagation();e.preventDefault();closePick()}
 }
},true)
document.addEventListener('focusin',e=>{if(currentPick&&e.target!==currentPick.button)closePick()})
