const currentTheme=()=>colourModes.includes(db.settings.theme)?db.settings.theme:'light'
function syncTheme(){
 displayTheme(currentTheme())
 const status=$('themeStatus')
 if(status)status.textContent=currentTheme()==='system'?'A seguir o sistema · '+(systemDark.matches?'Escuro':'Claro'):'Aplicado a todos os projectos neste navegador.'
}
systemDark.addEventListener?.('change',()=>{if(currentTheme()==='system')syncTheme()})
function setAppearance(mode){
 if(!colourModes.includes(mode))return
 const before=currentTheme()
 db.settings.theme=mode
 if(!save()){db.settings.theme=before;$('theme-'+before).checked=true}
 syncTheme()
}
function appearancePanel(){
 const cards=colourModes.map((mode,i)=>`<label class="themeOption">
 <span class="miniLayout ${mode}" aria-hidden="true"><i></i><i></i><i></i></span>
 <span><input id="theme-${mode}" type="radio" name="appearance" value="${mode}" onchange="setAppearance(this.value)" ${currentTheme()===mode?'checked':''}>${['Claro','Escuro','Sistema'][i]}</span>
 </label>`).join('')
 return panel('Personalização',`<fieldset class="themePicker"><legend>Tema</legend><div>${cards}</div></fieldset><small id="themeStatus" aria-live="polite">${currentTheme()==='system'?'A seguir o sistema · '+(systemDark.matches?'Escuro':'Claro'):'Aplicado a todos os projectos neste navegador.'}</small>`)
}
let removeIntro
function startIntro(){
 const splash=$('splash')
 if(reduced.matches)return splash.remove()
 clearTimeout(removeIntro)
 removeIntro=setTimeout(()=>splash.remove(),document.documentElement.dataset.intro==='return'?1290:2050)
}
function previewIntros(){
 modal('Animações de abertura',`<p>O primeiro acesso é guardado neste navegador. Podes rever as duas animações sem alterar essa preferência.</p>${gap}
 <div class="introSample" id="introStage"><img alt="Aven" width="145" src="aven-logo.svg"></div>${gap}
 <div class="wrap">${btn('Primeiro acesso',"playIntro('first')",'RotateCcw')}${btn('Próximos acessos',"playIntro('return')",'RotateCcw')}</div>${reduced.matches?note('A redução de movimento está activa no sistema. As prévias são estáticas.'):''}`)
}
function playIntro(mode){
 $('introStage').innerHTML=mode==='first'?'<div class="splashBrand"><img class="sunrise" src="aven.svg" alt=""><span class="revealWord"><img src="wordmark.svg" alt="Aven"></span></div>':'<img alt="Aven" class="returnMark" width="165" src="aven-logo.svg">'
}

const providerSource=i=>['sample-google.svg','sample-github.svg'][i]
function avatarContent(src=db.portrait){
 const choice=socialNames.findIndex((_,i)=>src===providerSource(i))
 if((choice>=0&&db.providers[choice])||/^data:image\/(png|webp|jpeg);base64,/.test(src))return `<img src="${esc(src)}" alt="">`
 return esc(initials[0])
}
function toggleProvider(i){
 const old=db.portrait
 db.providers[i]=!db.providers[i]
 if(!db.providers[i]&&db.portrait===providerSource(i))db.portrait=''
 if(!save()){db.providers[i]=!db.providers[i];db.portrait=old;return}
 dlg.close();render();toast('Conta actualizada.')
}
function changePortrait(){
 let value=db.portrait||''
 const providers=socialNames.map((n,i)=>db.providers[i]?`<button type="button" class="sourcePic" data-source="${providerSource(i)}"><img width="33" height="33" alt="" src="${providerSource(i)}"><span>Usar imagem do ${n}</span><img width="18" height="18" alt="" src="${n.toLowerCase()}.svg"></button>`:'').join('')
 modal('Imagem de perfil',`<div class="portraitEditor">
 <div class="row"><span class="avatar a0" id="portraitPreview">${avatarContent()}</span><div><b>${esc(db.user)}</b><small>PNG, JPG ou WebP até 5 MB</small><small>A imagem fica guardada neste navegador.</small></div></div>
 <input type="file" accept="image/png,image/jpeg,image/webp" hidden id="portraitFile">
 <div class="wrap">${btn('Escolher imagem',"$('portraitFile').click()",'ImagePlus')}<button class="purple" type="button" data-source="">Usar iniciais</button></div>
 ${providers?'<div class="picSources"><small>Imagens de demonstração das contas associadas</small>'+providers+'</div>':''}
 <p role="alert" id="modalError"></p>
 <div class="wrap">${btn('Cancelar','dlg.close()','','btn ghost')}<button class="btn primary" id="portraitSave" disabled>Guardar imagem</button></div></div>`)
 const picker=$('portraitFile'),preview=$('portraitPreview'),apply=$('portraitSave'),err=$('modalError')
 const options=dlg.querySelectorAll('[data-source]')
 function draw(src){
  value=src;preview.innerHTML=avatarContent(src);err.textContent=''
  apply.disabled=value===(db.portrait||'')
  options.forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed',String(b.dataset.source===value))})
 }
 options.forEach(b=>b.onclick=()=>draw(b.dataset.source))
 draw(value)
 picker.onchange=async()=>{
  const file=picker.files[0];picker.value=''
  if(!file)return
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880){err.textContent='Escolhe um PNG, JPG ou WebP até 5 MB.';return}
  const url=URL.createObjectURL(file),img=new Image()
  picker.disabled=apply.disabled=true;options.forEach(b=>b.disabled=true)
  try{
   img.src=url;await img.decode()
   const canvas=document.createElement('canvas'),side=Math.min(img.naturalWidth,img.naturalHeight)
   canvas.width=canvas.height=Math.min(320,side)
   canvas.getContext('2d').drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,canvas.width,canvas.height)
   draw(canvas.toDataURL('image/webp',.91))
  }catch{draw(value);err.textContent='Não foi possível ler a imagem. Escolhe outro ficheiro.'}
  finally{URL.revokeObjectURL(url);picker.disabled=false}
 }
 apply.onclick=()=>{
  const old=db.portrait;db.portrait=value
  if(!save()){db.portrait=old;err.textContent='Sem espaço para guardar a imagem.';return}
  dlg.close()
  document.querySelectorAll('.avatar.a0').forEach(el=>el.innerHTML=avatarContent())
  toast('Imagem de perfil actualizada.')
 }
}

// Keep inactive projects out of the live workspace. Restoring preserves the original key.
function dangerSection(){
 return `<section class="risk"><h2>Zona de perigo</h2><div class="riskBox">
 ${settingRow('Arquivar projecto','Retira o projecto das vistas de trabalho. Podes reactivá-lo em Todos os projectos.',btn('Arquivar projecto',"confirmProjectAction('archive')"))}
 ${settingRow('Eliminar projecto','Move o projecto para o lixo deste navegador. Os dados externos ficam intactos.',btn('Eliminar projecto',"confirmProjectAction('trash')",'','btn riskBtn'))}
 </div></section>`
}
function storedProjects(){
 const groups=[['archive','Arquivados'],['trash','Lixo']]
 return groups.map(([id,label])=>{
  const records=(db.stored||[]).map(({project:p,kind},i)=>kind===id?settingRow(esc(p.project),methodName(p)+' · '+plural(p.tasks.length,'tarefa'),btn(kind==='archive'?'Reactivar':'Restaurar',`restoreProject(${i})`,'RotateCcw'),logoFor(p)):'').join('')
  return records?`<section class="savedProjects"><h2>${label}</h2>${records}</section>`:''
 }).join('')
}
function confirmProjectAction(kind){
 const p=data,trash=kind==='trash',title=trash?'Eliminar projecto':'Arquivar projecto'
 const copy=trash?'O projecto vai para o Lixo em Todos os projectos. Podes restaurá-lo nesse ecrã.':'Podes reactivar o projecto em Todos os projectos, na secção Arquivados.'
 form(title+'?',`<h3>${projectName()}</h3><p>${plural(p.tasks.length,'tarefa')} · ${plural(p.events.length,'evento')} · ${plural(members().length,'membro')}</p>
 <p>${copy} O GitHub e o calendário externo não serão alterados.</p>`+(trash?field('confirmation','Para confirmar, escreve o nome do projecto','','text','autocomplete="off" spellcheck="false"'):''),title,values=>{
   if(data!==p||!p.active||db.projects[db.index]!==p)return alertError('Volta a abrir o projecto antes de continuar.')
   if(trash&&values.confirmation?.trim()!==p.project)return alertError('O nome não corresponde ao do projecto.')
   const before=structuredClone(db)
   db.stored??=[]
   db.stored.push({kind,project:p})
   db.projects.splice(db.index,1)
   db.index=db.projects.findIndex(a=>a.active)
   finishRelocation(before,trash?'Projecto movido para o lixo.':'Projecto arquivado.')
 })
 const submit=$('entry').querySelector('button:not([type="button"])')
 if(trash){
   submit.classList.add('riskConfirm')
   const input=$('entry').elements.confirmation
   submit.disabled=true
   input.oninput=()=>{submit.disabled=input.value.trim()!==p.project}
 }
}
function restoreProject(i){
 const p=db.stored?.[i]?.project
 if(!p)return
 const before=structuredClone(db)
 const used=n=>db.projects.some(x=>norm(x.project)===norm(n))
 const base=p.project
 let suffix=1
 while(used(p.project))p.project=base.slice(0,32)+' (cópia '+(suffix++)+')'
 p.names[0]=db.user
 db.stored.splice(i,1)
 db.index=db.projects.push(p)-1
 finishRelocation(before,base===p.project?'Projecto restaurado.':'Nome em uso. Restaurado como '+p.project+'.')
}
function finishRelocation(before,message){
 if(!save()){db=before;bind();return}
 filters={};scope=-1;draft=null;day=0;bind();go('projectos');toast(message)
}
