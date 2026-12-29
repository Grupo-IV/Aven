// Help is available from the account, global search and keyboard.
const commandKey=/Mac|iPhone|iPad/.test(navigator.platform||'')?'⌘':'Ctrl'
const helpLinks=[
 ['Centro de ajuda','helpCentre()','BookOpen'],
 ['Tour guiado','startWalk()','Compass'],
 ['Atalhos do teclado','showKeys()','Keyboard']
]
function helpResults(q){
 return helpLinks.filter(([title])=>norm(title).includes(q)).map(item=>line(...item)).join('')
}
function hideHelpMenu(focus=false){
 $('helpMenu')?.remove()
 $('accountMenu')?.removeAttribute('inert')
 $('helpTrigger')?.setAttribute('aria-expanded','false')
 if(focus)$('helpTrigger')?.focus({preventScroll:true})
}
function showHelpMenu(focus){
 const root=$('accountMenu'),trigger=$('helpTrigger')
 if(!trigger)return
 if($('helpMenu')){if(focus)$('helpMenu').querySelector('[role=menuitem]')?.focus();return}
 const sub=document.createElement('div'),compact=!railQuery.matches
 sub.id='helpMenu';sub.setAttribute('role','menu');sub.setAttribute('aria-label','Ajuda')
 sub.innerHTML=(compact?line('Voltar à conta','hideHelpMenu(true)','ChevronLeft')+'<hr>':'')+
 helpLinks.map(([title,call,symbol],i)=>line(title+(i===2?`<kbd>${commandKey} + /</kbd>`:''),call,symbol)).join('')
 $('side').append(sub)
 const rect=root.getBoundingClientRect(),r=trigger.getBoundingClientRect()
 sub.style.left=(compact?rect.left:rect.right+3)+'px'
 sub.style.bottom=(compact?innerHeight-rect.bottom:Math.max(8,Math.min(innerHeight-sub.offsetHeight-8,innerHeight-r.bottom-7)))+'px'
 trigger.setAttribute('aria-expanded','true')
 const items=[...sub.querySelectorAll('button')]
 items.forEach(b=>b.setAttribute('role','menuitem'))
 sub.onkeydown=e=>{
  const i=items.indexOf(document.activeElement),n=items.length
  const to={ArrowUp:(i+n-1)%n,ArrowDown:(i+1)%n,Home:0,End:n-1}[e.key]
  if(to!=null){e.preventDefault();items[to].focus()}
  if(['Escape','ArrowLeft'].includes(e.key)){e.preventDefault();e.stopPropagation();hideHelpMenu(true)}
  if(e.key==='Tab')closeAccount(true)
 }
 if(compact)root.inert=true
 if(focus)items[compact?1:0].focus({preventScroll:true})
}
function dismissMenus(){
 hideTip();closePick();closeAccount(true);menu(false)
}
function helpWindow(name,content){
 dismissMenus()
 modal(name,content)
 dlg.classList.add('support')
}
function showKeys(){
 const groups=[
 ['Geral',[
  ['Mostrar atalhos',[commandKey,'/']],
  ['Mostrar atalhos fora dos campos de texto',['?']],
  ['Pesquisar no Aven',[commandKey,'K']],
  ...(data.active?[['Abrir o assistente',[commandKey,'.']]]:[]),
  ...(railQuery.matches?[['Expandir ou recolher a barra lateral',[commandKey,'Shift','S']]]:[]),
  ['Fechar janela ou painel lateral',['Esc']]
 ]],
 ...(data.active?[['Conversa',[['Enviar pergunta',['Enter']],['Mudar de linha',['Shift','Enter']]]]]:[]),
 ['Tour guiado',[['Passo anterior ou seguinte',['←','→']],['Sair do tour',['Esc']]]]
 ]
 helpWindow('Atalhos do teclado',groups.map(([name,items])=>`<section class="keyGroup"><h3>${name}</h3>${items.map(([title,codes])=>`<div><span>${title}</span><span class="keys">${codes.map(s=>'<kbd>'+s+'</kbd>').join('')}</span></div>`).join('')}</section>`).join('')+div+link('Centro de ajuda','helpCentre()','BookOpen'))
}
function guides(){
 const items=[
 ['FolderKanban','Como crio ou mudo de projecto?','Em Todos os projectos, escolhe Novo projecto para configurar a equipa e a metodologia. Para mudar rapidamente, usa o selector junto ao nome do projecto na barra lateral.','Todos os projectos','projectos'],
 ['SquareCheckBig','Onde encontro as minhas tarefas?','Abre As minhas tarefas e filtra por projecto ou estado. Selecciona uma tarefa para consultar os detalhes, os prazos e os impedimentos.','As minhas tarefas','tarefas'],
 ['Columns3','Como altero o estado de uma tarefa?','Em Trabalho, abre o quadro e escolhe Alterar estado no cartão. Também podes arrastá-lo para uma coluna permitida. Para concluir, verifica os critérios e regista a evidência.','Trabalho','quadro'],
 isFlow()?['ChartLine','Como controlo o trabalho em curso?','A vista Fluxo mostra a distribuição das tarefas e os impedimentos. Quando atingires o limite de trabalho em curso, termina uma tarefa antes de começar outra.','Fluxo','resumo']:['Layers','Qual é a diferença entre as três vistas de Trabalho?','O Product Backlog reúne o trabalho por priorizar. O Sprint Backlog mostra as tarefas do ciclo. O Incremento reúne o que já foi validado, com as respectivas evidências.','Trabalho','quadro'],
 ['CalendarDays','Onde consulto as reuniões?',isFlow()?'Abre Eventos para ver a agenda da equipa. No Calendário, consulta os compromissos de todos os teus projectos.':'Em Sprint, abre Eventos para consultar a agenda da equipa. O Calendário reúne os compromissos dos teus projectos.','Eventos','eventos'],
 ['Settings2','Como adapto a metodologia?','Nas Definições do projecto, abre Metodologia. Ajusta as práticas ou escolhe Scrum, Kanban ou Scrumban. Revê o impacto antes de confirmar a mudança.','Metodologia','metodo'],
 ['Sparkles','Como uso o assistente?','Usa o botão no canto inferior direito e escolhe o projecto na caixa de mensagem. Experimenta perguntar «Há impedimentos?». Em Sugestões, revê as evidências antes de decidir. As respostas são simuladas.','Assistente','assistente'],
 ['Moon','Como reduzo as interrupções?','Activa o Modo foco na barra superior. As sugestões ficam guardadas no assistente. Em Preferências, ajusta os avisos e os resumos por e-mail.','Preferências','config'],
 ['Palette','Como mudo o tema?','No menu da conta, abre Preferências. Em Personalização, escolhe Claro, Escuro ou Sistema para acompanhar a aparência do dispositivo.','Preferências','config'],
 ['ShieldCheck','Onde ficam os meus dados?','Esta demonstração guarda as alterações neste navegador. A autenticação e as integrações são simuladas. Usa dados fictícios. As mensagens da conversa desaparecem ao recarregar a página.','Perfil e segurança','perfil']
 ]
 return items.filter(a=>data.active||['projectos','config','perfil'].includes(a[4]))
}
function helpCentre(){
 helpWindow('Centro de ajuda',`<div class="findGuide">${ic('Search',18)}<input type="search" autofocus aria-label="Pesquisar na ajuda" placeholder="Pesquisar na ajuda" oninput="filterGuides(this.value)"></div>
 <div class="helpActions">${btn('Tour guiado','startWalk()','Compass')+btn('Atalhos do teclado','showKeys()','Keyboard')}</div>
 <h3>Perguntas frequentes</h3><div id="guides">${guides().map(([symbol,q,a,label,k])=>`<details name="answers"><summary>${ic(symbol,18)}<span>${q}</span>${ic('ChevronDown',16)}</summary><p>${a}</p>${link('Abrir '+label,`go('${k}')`)}</details>`).join('')}</div><p id="noGuide" hidden>Sem resultados. Experimenta outra palavra.</p>`)
}
function filterGuides(value){
 const words=norm(value.trim()).split(/\s+/)
 let found=0
 for(const article of $('guides').children){
  article.hidden=!words.every(word=>norm(article.textContent).includes(word))
  if(article.hidden)article.open=false
  else found++
 }
 $('noGuide').hidden=found!==0
}
window.addEventListener('keydown',e=>{
 if(!db.signed||location.hash==='#login'||e.isComposing||e.altKey)return
 const shortcut=(e.ctrlKey||e.metaKey)&&(e.key==='/'||e.code==='Slash'||(e.shiftKey&&e.code==='Digit7'))
 const question=e.key==='?'&&!e.ctrlKey&&!e.metaKey&&!e.target.closest?.('input,textarea,select,[contenteditable]')
 if(!shortcut&&!question)return
 if(dlg.open&&!dlg.classList.contains('support'))return
 e.preventDefault()
 if(e.repeat)return
 if(dlg.open&&dlg.getAttribute('aria-label')==='Atalhos do teclado')dlg.close()
 else showKeys()
})

// The tour previews live views without changing the route or submitting forms.
let walk=null
function walkSteps(){
 const steps=[]
 if(data.active)steps.push(['dia','.welcome','Sun','Começa pelo teu dia','Aqui vês as tarefas e os compromissos de hoje. Logo abaixo, o Aven mostra as sugestões que precisam da tua decisão.'])
 steps.push(['projectos','#main .head','FolderKanban','Escolhe o teu projecto','Usa Novo projecto para começar. Para regressar a um projecto, abre o respectivo cartão ou usa o selector na barra lateral.'])
 if(data.active){
  steps.push(['quadro','.viewTabs','Columns3','Organiza o trabalho',isFlow()?'Ordena os pedidos na Fila de trabalho. Quando a equipa puder avançar, usa o Quadro para acompanhar cada tarefa.':'Define prioridades no Product Backlog, acompanha o ciclo no Sprint Backlog e consulta o trabalho validado no Incremento.'])
  if(!data.closed)steps.push(['quadro','.board .ticket','SquareCheckBig','Acompanha uma tarefa',sprint().length?'Abre o título para ver os detalhes. Usa Alterar estado para avançar a tarefa ou consulta o impedimento se estiver bloqueada.':'Usa Nova tarefa para adicionar trabalho ao quadro. Cada coluna indica em que estado está a tarefa.'])
  steps.push(isFlow()?['resumo','.panel:has(.flowBar)','ChartLine','Observa o fluxo','Compara as tarefas por estado e consulta os impedimentos. Se atingires o limite de trabalho em curso, ajuda a terminar o que já começou.']:['resumo',data.closed?'#main .head':'.viewTabs','CalendarCheck',data.closed?'Planeia o próximo Sprint':'Acompanha o Sprint',data.closed?'Usa Planear Sprint para definir o objectivo e escolher tarefas. A agenda da equipa fica em Eventos.':'Consulta o progresso em Acompanhamento. Em Eventos, encontra o planeamento, o Daily Scrum, a revisão e a retrospectiva.'])
 }
 steps.push(['projectos','#top .primary','Plus','Cria a partir de qualquer página',data.active?'Usa Criar para registar uma tarefa, agendar um evento ou convidar alguém. Confirma o projecto antes de continuar.':'Usa Criar para configurar o teu primeiro projecto. Depois poderás adicionar tarefas, eventos e membros por aqui.'])
 if(data.active)steps.push(['dia','.chatFab','Sparkles','Pergunta ao Aven','Abre o assistente e pergunta «O que falta validar?». Podes expandir a conversa e rever sugestões sem perder o que escreveste.'])
 steps.push(['dia','#top .search','Search','Encontra o que precisas','Pesquisa tarefas, pessoas ou páginas com '+commandKey+' + K. Para repetir o tour ou consultar os atalhos, abre Ajuda no menu da tua conta.'])
 return steps
}
function startWalk(){
 if(walk)return
 dismissMenus();dlg.close()
 const layer=document.createElement('dialog')
 layer.id='walk'
 layer.setAttribute('aria-labelledby','walkTitle')
 layer.setAttribute('aria-describedby','walkText')
 layer.innerHTML=`<div class="spot" aria-hidden="true"></div><section class="coach"><div class="between"><div class="row"><span id="walkIcon"></span><b id="walkCounter"></b></div>${icon('X','endWalk()','Sair do tour')}</div>
 <div aria-live="polite" aria-atomic="true"><h2 id="walkTitle"></h2><p id="walkText"></p></div>
 <div class="walkProgress"><div></div></div>
 <div class="between"><button type="button" class="purple" onclick="endWalk()">Sair</button><div class="row"><button type="button" id="walkBack" class="btn" onclick="moveWalk(-1)">Anterior</button><button type="button" class="btn primary" id="walkNext" onclick="moveWalk(1)">Seguinte</button></div></div></section>`
 document.body.append(layer)
 walk={layer,steps:walkSteps(),i:-1,page,day,who,onlyBlocks,scope,filter,dockOpen,previousView,focus:document.activeElement,scroll:scrollY,rail:document.querySelector('.railScroll')?.scrollTop,content:[...$('main').childNodes]}
 dockOpen=false;day=0;scope=who=filter=-1;onlyBlocks=false
 layer.oncancel=e=>{e.preventDefault();endWalk()}
 layer.showModal()
 moveWalk(1)
}
function moveWalk(dir){
 if(!walk||walk.i+dir<0)return
 const w=walk
 if(w.i+dir>=w.steps.length)return endWalk(true)
 w.i+=dir
 const [route,selector,symbol,heading,text]=w.steps[w.i]
 if(w.i===0||page!==route)render(route)
 w.target=document.querySelector(selector)||document.querySelector('#main .toolbar .primary')||document.querySelector('#main h1')
 $('walkIcon').innerHTML=ic(symbol,19)
 $('walkCounter').textContent='Passo '+(w.i+1)+' de '+w.steps.length
 $('walkTitle').textContent=heading
 $('walkText').textContent=text
 $('walkNext').textContent=w.i===w.steps.length-1?'Concluir':'Seguinte'
 $('walkBack').disabled=!w.i
 document.querySelector('.walkProgress div').style.width=100*(w.i+1)/w.steps.length+'%'
 if(!w.i||!w.layer.contains(document.activeElement))$('walkNext').focus({preventScroll:true})
 positionWalk()
 requestAnimationFrame(positionWalk)
}
function positionWalk(){
 if(!walk)return
 const {target,layer}=walk,box=layer.querySelector('.coach'),spot=layer.querySelector('.spot')
 const W=layer.clientWidth,H=layer.clientHeight,margin=14,g=22
 scrollTo({top:0,behavior:'instant'})
 box.style.maxHeight=H-2*margin+'px'
 const h=box.offsetHeight,w=box.offsetWidth
 let r=target?.getBoundingClientRect()
 if(!r||!r.width||!r.height){spot.hidden=true;box.style.left=(W-w)/2+'px';box.style.top=(H-h)/2+'px';return}
 const room=H-h-margin-g
 if(!target.closest('#top,.chatFab')&&r.bottom>room&&r.height<room-85){
  scrollTo({top:Math.max(0,r.top-92),behavior:'instant'})
  r=target.getBoundingClientRect()
 }
 const clamp=(n,low,high)=>Math.max(low,Math.min(n,high))
 let x=clamp(r.left+(r.width-w)/2,margin,W-w-margin),y=r.bottom+g
 if(y+h>H-margin){
  if(r.top>=h+g+margin)y=r.top-h-g
  else if(r.right+g+w<=W-margin||r.left>g+w+margin){
   x=r.right+g+w<=W-margin?r.right+g:r.left-w-g
   y=clamp(r.top+(r.height-h)/2,margin,H-h-margin)
  }else y=H-margin-h
 }
 const top=Math.max(5,r.top-6),left=Math.max(5,r.left-6)
 spot.hidden=false
 Object.assign(spot.style,{left:left+'px',top:top+'px',width:Math.min(W-5,r.right+6)-left+'px',height:Math.min(H-5,r.bottom+6)-top+'px'})
 Object.assign(box.style,{left:x+'px',top:y+'px'})
}
function endWalk(done=false){
 if(!walk)return
 const w=walk;walk=null
 w.layer.close();w.layer.remove()
 ;({day,who,onlyBlocks,scope,filter,dockOpen}=w)
 render(w.page);previousView=w.previousView
 $('main').replaceChildren(...w.content)
 const rail=document.querySelector('.railScroll')
 if(rail)rail.scrollTop=w.rail||0
 ;(w.focus?.isConnected&&w.focus!==document.body?w.focus:$('main')).focus({preventScroll:true})
 scrollTo({top:w.scroll,behavior:'instant'})
 if(done)toast('Tour concluído. Podes repeti-lo em Ajuda.')
}
window.addEventListener('resize',positionWalk)
window.addEventListener('hashchange',()=>endWalk())
window.addEventListener('storage',e=>{if(e.key===key)endWalk()})
window.addEventListener('keydown',e=>{
 if(!walk)return
 e.stopImmediatePropagation()
 if(e.key==='Escape'){e.preventDefault();endWalk()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();if(!e.repeat)moveWalk(e.key==='ArrowLeft'?-1:1)}
},true)
