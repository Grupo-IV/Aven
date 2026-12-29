/* Conserva o select no formulário. O botão controla a lista e mantém o foco. */
(()=>{
let current,serial=0
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function close(){
 if(!current)return
 const {btn,list}=current
 list.remove()
 btn.setAttribute('aria-expanded','false')
 btn.removeAttribute('aria-controls')
 btn.removeAttribute('aria-activedescendant')
 current=null
}
function position(){
 if(!current)return
 const {btn,list}=current,r=btn.getBoundingClientRect()
 if(!r.width||r.bottom<0||r.top>innerHeight)return close()
 const below=innerHeight-r.bottom-16,above=r.top-16
 const up=below<Math.min(268,list.scrollHeight+2)&&above>below
 list.style.width=Math.min(innerWidth-24,Math.max(186,r.width))+'px'
 list.style.left=Math.min(innerWidth-list.offsetWidth-12,Math.max(12,r.left))+'px'
 list.style.maxHeight=Math.min(268,Math.max(52,up?above:below))+'px'
 list.style.top=(up?r.top-list.offsetHeight-6:r.bottom+6)+'px'
}
function upgrade(select){
 if(select.dataset.enhanced)return
 select.dataset.enhanced='true'
 const button=document.createElement('button')
 button.className='av-picker av-field'
 button.type='button';button.id='av-picker-'+ ++serial
 const label=select.labels?.[0]
 button.setAttribute('aria-label',select.getAttribute('aria-label')||label?.textContent.trim()||'Opção')
 if(label)label.htmlFor=button.id
 button.setAttribute('role','combobox');button.setAttribute('aria-expanded','false');button.setAttribute('aria-haspopup','listbox')
 select.after(button)
 select.hidden=true
 function sync(){
  button.disabled=select.disabled
  if(select.id==='minutes')button.hidden=select.disabled
  button.textContent=select.selectedOptions[0]?.textContent||'Seleccionar'
 }
 sync()
 new MutationObserver(()=>{if(!select.hidden)select.hidden=true;sync()}).observe(select,{attributes:true,childList:true,subtree:true})
 select.addEventListener('change',sync)
 const isOpen=()=>current?.btn===button
 function point(i,scroll=true){
  if(!isOpen()||!select.options[i]||select.options[i].disabled)return
  const {list}=current,el=list.children[i]
  current.index=i
  button.setAttribute('aria-activedescendant',el.id)
  for(const c of list.children)c.toggleAttribute('data-current',c===el)
  if(scroll)el.scrollIntoView({block:'nearest'})
 }
 function commit(i){
  if(!select.options[i]||select.options[i].disabled)return
  close();button.focus({preventScroll:true})
  select.selectedIndex=i
  for(const type of ['input','change'])select.dispatchEvent(new Event(type,{bubbles:true}))
 }
 function open(){
  close()
  const list=document.createElement('div')
  list.className='av-options';list.id=button.id+'-list';list.setAttribute('role','listbox')
  list.setAttribute('aria-label',button.getAttribute('aria-label'))
  Array.from(select.options).forEach((opt,i)=>{
   const item=document.createElement('div')
   item.textContent=opt.textContent;item.id=list.id+'-'+i
   item.setAttribute('role','option');item.setAttribute('aria-selected',String(opt.selected));item.setAttribute('aria-disabled',String(opt.disabled))
   item.onclick=()=>commit(i);item.onpointermove=e=>{if(e.pointerType==='mouse')point(i,false)}
   list.append(item)
  })
  list.onmousedown=e=>e.preventDefault()
  current={btn:button,list,index:select.selectedIndex}
  button.setAttribute('aria-controls',list.id);button.setAttribute('aria-expanded','true')
  ;(select.closest('dialog,.aven')||document.body).append(list)
  position();point(select.selectedIndex)
 }
 button.onclick=()=>isOpen()?close():open()
 let typed='',timer
 button.onkeydown=e=>{
  const k=e.key,wasOpen=isOpen()
  if(k==='Tab')return close()
  if(k==='Escape'&&wasOpen){e.preventDefault();e.stopPropagation();return close()}
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
  if(!['Enter',' ','ArrowDown','ArrowUp','Home','End'].includes(k)&&k.length!==1)return
  e.preventDefault()
  if(!wasOpen)open()
  if(!isOpen())return
  const opts=[...select.options].map((o,i)=>o.disabled?-1:i).filter(i=>i>=0)
  if(k===' '||k==='Enter'){if(wasOpen)commit(current.index);return}
  if(k==='Home'||k==='End')return point(k==='Home'?opts[0]:opts.at(-1))
  if(k==='ArrowUp'||k==='ArrowDown'){
   if(wasOpen)point(opts[(opts.indexOf(current.index)+(k==='ArrowUp'?-1:1)+opts.length)%opts.length])
   return
  }
  clearTimeout(timer);typed+=norm(k);timer=setTimeout(()=>typed='',700)
  point(opts.find(i=>norm(select.options[i].textContent).startsWith(typed)))
 }
}
document.addEventListener('pointerdown',e=>{if(current&&!current.list.contains(e.target)&&!current.btn.contains(e.target))close()},true)
document.addEventListener('close',close,true)
window.addEventListener('resize',position)
window.addEventListener('scroll',e=>{if(current&&current.list!==e.target)position()},true)
document.querySelectorAll('.aven select.av-field:not([multiple])').forEach(upgrade)
})()
