// The prototype holds a single local sample identity. No credentials are stored or sent.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let access,authMotion
try{if(!localStorage.getItem(key)&&!location.hash)db.signed=false}catch{}
const socialNames=['Google','GitHub']
function signOut(){
 closeAccount();db.signed=false;save();go('login')
}
function authView(){
 document.body.classList.add('signedOut')
 $('side').innerHTML=$('top').innerHTML=''
 access={mail:db.email,first:'',entry:'signin'}
 $('main').innerHTML=`<section class="auth panel" aria-labelledby="accessTitle"><div class="accessHead">${brand}<span id="accessProgress" role="status" class="stepCount"></span></div><div id="stage"></div></section>`
 showStep('signin',true)
}
function cacheAccess(){
 const fields=$('entryAuth')?.elements
 if(fields)for(const k of ['mail','first'])if(fields[k])access[k]=fields[k].value.trim()
}
const backTo=(step,label='Voltar')=>btn(label,`showStep('${step}',false,true)`,'','authLink')
const providerButtons=()=>`<div class="or">ou</div><div class="providers">${socialNames.map((name,i)=>btn(`<img alt="" width="19" height="19" src="${name.toLowerCase()}.svg">Continuar com ${name}`,`socialChoice(${i})`,'','btn')).join('')}</div>`
function socialChoice(i){
 access.provider=i;access.entry=access.step
 showStep('provider')
}
function passwordEntry(isLogin){
 return `<label for="pass">Senha de demonstração</label><div class="secret"><input type="password" id="pass" autocomplete="off" placeholder="${isLogin?'Introduz a senha de teste':'Pelo menos 8 caracteres'}" aria-describedby="passHelp" maxlength="100"><button type="button" aria-label="Mostrar senha" aria-pressed="false" onclick="revealDemo(this)">${ic('Eye',19)}</button></div><span class="passHelp" id="passHelp">${isLogin?'Usa a senha fictícia '+btn('aven2026',"$('pass').value='aven2026';$('pass').focus()",'','inlinePass')+'.':'Usa pelo menos 8 caracteres fictícios. A senha não fica guardada.'}</span>`
}
function revealDemo(b){
 const visible=$('pass').type==='password'
 $('pass').type=visible?'text':'password'
 b.setAttribute('aria-label',visible?'Ocultar senha':'Mostrar senha');b.setAttribute('aria-pressed',visible)
 b.innerHTML=ic(visible?'EyeOff':'Eye',19)
}
function showStep(step,initial=false,back=false){
 cacheAccess()
 const stage=$('stage'),card=stage.parentElement,old=card.getBoundingClientRect(),a=access
 const swap=(a.step==='signin'&&step==='signup')||(a.step==='signup'&&step==='signin')
 if(swap){
   a.step=step
   switchEntry(step==='signup')
   return
 }
 a.step=step
 let title,sub='',inputs='',action,foot='',providers=false,progress=0,identity=''
 const email=()=>field('mail','E-mail',a.mail,'email','autocomplete="off" inputmode="email" placeholder="nome@example.test" maxlength="100"')
 const intro='Usa apenas dados fictícios nesta demonstração.'
 switch(step){
 case 'signin':
 case 'signup':{
   const creating=step==='signup'
   title=creating?'Criar conta':'Iniciar sessão'
   progress=creating?1:0;sub=intro;providers=true;action='Continuar'
   inputs=`<div class="entryPair">${field('mail','E-mail',a.mail,'email','autocomplete="off" inputmode="email" maxlength="100" placeholder="nome@example.test"')}<div class="growField"><div>${field('extraMail','E-mail','','email','autocomplete="off" inputmode="email" maxlength="100" placeholder="nome@example.test" disabled')}</div></div></div>`
   break
 }
 case 'password':
   title='Olá, '+db.user.split(' ')[0];identity=identityChip('signin');inputs=passwordEntry(true);action='Entrar'
   foot=backTo('signin','Mudar de conta')+backTo('recover','Recuperar acesso');break
 case 'createPass':
   title='Cria uma senha';progress=2;identity=identityChip('signup')
   inputs=passwordEntry(false);action='Criar conta e entrar';foot=backTo('signup')+backTo('signin','Iniciar sessão')
   sub='A confirmação do e-mail é simulada. Os projectos de exemplo serão mantidos.'
   break
 case 'recover':
   title='Recuperar acesso';sub='Usa o e-mail da tua conta de demonstração para simular a recuperação.'
   inputs=email();action='Pedir ligação';foot=backTo('signin','Voltar ao início de sessão');break
 case 'sent':
   title='Verifica o teu e-mail';sub='Se a conta existir, receberás uma ligação de acesso. Nesta demonstração, podes abri-la aqui.'
   action='Abrir ligação simulada';foot=backTo('recover','Alterar e-mail')+backTo('signin','Cancelar');break
 case 'provider':
   const provider=socialNames[a.provider]
   title='Continuar com '+provider;sub='Esta simulação associa a conta de exemplo ao Aven. As permissões dos projectos são independentes.'
   inputs=`<div class="providerId"><img src="${provider.toLowerCase()}.svg" width="24" alt=""><span><strong>${esc(db.user)}</strong><small>${esc(db.email)}</small></span></div>`
   action=a.entry==='signup'?'Criar conta e entrar':'Confirmar e entrar';foot=backTo(a.entry,'Cancelar');break
 }
 const signup=['signup','createPass'].includes(step)
 document.title=(signup?'Criar conta':step==='recover'||step==='sent'?'Recuperar acesso':'Iniciar sessão')+' · Aven'
 showAccessProgress(progress)
 stage.innerHTML=`<div class="accessPage"><h1 tabindex="-1" id="accessTitle">${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}${identity}<form id="entryAuth" novalidate autocomplete="off" onsubmit="submitAccess(event)"><div class="accessInputs">${inputs}</div><p id="authError" role="alert"></p><button type="submit" class="btn primary">${action}</button></form>${providers?providerButtons():''}<div class="authFoot">${foot}</div></div>`
 if(providers)switchEntry(step==='signup',true)
 authMotion?.cancel()
 if(!initial&&!reduced.matches){
   const target=card.getBoundingClientRect(),timing={duration:315,easing:'cubic-bezier(.22,.75,.2,1)'}
   authMotion=card.animate([{height:old.height+'px'},{height:target.height+'px'}],timing)
   stage.firstElementChild.animate([{transform:'translateY('+(back?-6:6)+'px)'},{transform:'none'}],timing)
 }
 if(!initial){
   const next=stage.querySelector('input:not(:disabled)')||$('accessTitle')
   next.focus({preventScroll:true})
   if(card.getBoundingClientRect().top<0)scrollTo(0,0)
 }
}
function showAccessProgress(number){
 const status=$('accessProgress')
 status.textContent=number?'Passo '+number+' de 2':''
}
function switchEntry(creating,initial=false){
 const stage=$('stage'),pair=stage.querySelector('.entryPair'),[top,bottom]=pair.querySelectorAll('input')
 authMotion?.cancel()
 // The first input never leaves the DOM. Only the second row expands.
 if(!initial&&creating&&access.mail===db.email)access.mail=''
 const label=creating?'Criar conta':'Iniciar sessão'
 document.title=label+' · Aven'
 $('accessTitle').textContent=label
 showAccessProgress(creating?1:0)
 $('authError').textContent=''
 for(const input of [top,bottom]){
   input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby')
 }
 top.closest('label').firstChild.nodeValue=creating?'Nome':'E-mail'
 top.name=creating?'first':'mail'
 top.type=top.inputMode=creating?'text':'email'
 top.maxLength=creating?81:100
 top.placeholder=creating?'O teu nome':'nome@example.test'
 top.value=creating?access.first:access.mail||db.email
 bottom.closest('.growField').inert=!creating
 bottom.disabled=!creating;bottom.name=creating?'mail':'extraMail'
 if(creating)bottom.value=access.mail
 pair.classList.toggle('register',creating)
 stage.querySelector('.authFoot').innerHTML=creating?'<span>Já tens uma conta?</span>'+backTo('signin','Iniciar sessão'):backTo('signup','Criar conta')+backTo('recover','Recuperar acesso')
 if(!initial)top.focus({preventScroll:true})
}
function identityChip(step){
 return btn(`${ic('UserRound',16)}<span class="cut">${esc(access.mail)}</span>${ic('Pencil',14)}`,`showStep('${step}',false,true)`,'','identityChip')
}
function submitAccess(e){
 e.preventDefault();cacheAccess()
 const a=access,f=e.target.elements
 const invalid=(el,msg,extra='')=>{
   $('authError').innerHTML=esc(msg)+extra;el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','authError')
   el.focus();el.addEventListener('input',()=>{el.removeAttribute('aria-invalid');$('authError').textContent=''}, {once:true})
 }
 if(a.step==='signup'&&!a.first)return invalid(f.first,'Introduz o teu nome.')
 if(f.mail&&(!f.mail.validity.valid||!a.mail))return invalid(f.mail,'Introduz um e-mail válido.')
 const known=a.mail.toLowerCase()===db.email.toLowerCase()
 switch(a.step){
 case 'signin':
   if(!known)return invalid(f.mail,'Este e-mail não corresponde ao perfil local. ',backTo('signup','Criar conta')+' · '+btn('Usar conta de exemplo',`$('entryAuth').elements.mail.value=db.email;showStep('signin')`,'','authLink'))
   a.mail=db.email;return showStep('password')
 case 'password':
   if($('pass').value!=='aven2026')return invalid($('pass'),'Usa a senha de teste indicada acima.')
   break
 case 'signup':
   if(known)return invalid(f.mail,'Este e-mail já está em uso. ',backTo('signin','Iniciar sessão'))
   return showStep('createPass')
 case 'createPass':
   if($('pass').value.trim().length<8)return invalid($('pass'),'Introduz pelo menos 8 caracteres.')
   db.user=a.first;db.email=a.mail;db.portrait='';db.providers=[false,false];db.projects.forEach(p=>p.names[0]=db.user);break
 case 'provider':db.providers[a.provider]=true;if(a.entry==='signup'||!db.portrait)db.portrait=providerSource(a.provider);break
 case 'recover':return showStep('sent')
 case 'sent':
   if(!known)return showStep('signin')
   break
 }
 access=null;db.signed=true;save();go('dia')
}
