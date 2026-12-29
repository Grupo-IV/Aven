// One entry in the rail, deep links for each view.
function viewTabs(views){
 return `<nav class="tabs wrap viewTabs" aria-label="Vistas do projecto">${views.map(([route,label])=>`<a class="tab ${page===route?'on':''}" ${page===route?'aria-current="page"':''} href="#${route}" onclick="event.preventDefault();go('${route}')">${label}</a>`).join('')}</nav>`
}
function workHeader(action){
 const views=isFlow()?[['backlog','Fila de trabalho'],['quadro','Quadro']]:[['backlog','Product Backlog'],['quadro','Sprint Backlog'],['incremento','Incremento']]
 const subtitle=isFlow()?'Kanban':data.closed?'Sem Sprint activo':sprintName()+' · '+esc(data.period)
 return title('Trabalho',projectName()+' · '+subtitle,action)+viewTabs(views)
}
function cycleHeader(action){
 return title(data.closed?'Sprint':sprintName(),projectName()+' · '+(data.closed?'Sem Sprint activo':esc(data.period)),action)+viewTabs([['resumo','Acompanhamento'],['eventos','Eventos']])
}
const validated=x=>x.s===3&&!x.block&&!!x.proof&&x.checks?.length===3&&x.checks.every(Boolean)
function incrementPage(){
 const accepted=sprint().filter(validated),waiting=sprint().filter(x=>x.s===2)
 const archive=data.summary.filter(s=>s.items.some(validated)).map((s,i)=>`<details class="audit"><summary>${esc(s.title)} · ${plural(s.items.filter(validated).length,'tarefa validada','tarefas validadas')}</summary>${s.items.filter(validated).map(x=>`<article><b>${esc(x.t)}</b><p>${esc(x.proof)}</p></article>`).join('')}</details>`).join('')
 const results=accepted.map(x=>`<button class="listrow" onclick="detail(${x.id})"><span class="state3">${ic('CircleCheck',20)}</span><span class="grow"><strong>${esc(x.t)}</strong><small>${code(x.id)} · ${esc(x.proof)}</small></span>${ic('ChevronRight',17)}</button>`).join('')
 const proofs=panel('Definição de concluído',`<p>Uma tarefa só entra no Incremento depois de a equipa confirmar os critérios e registar a evidência.</p>${gap}${['Critérios de aceitação verificados','Revisão por outro membro','Código integrado e testes aprovados'].map(t=>`<div class="row proofItem">${ic('Check',17)}${t}</div>`).join('')}`)
 return workHeader(btn('Ver Sprint',"go('resumo')",'ChartLine'))+`<div class="cols"><div class="stack">
 ${!data.closed?`<section class="panel tasks"><div class="pad"><h2 class="row">Trabalho validado ${count(accepted.length)}</h2><p>${esc(data.goal)}</p></div>${results||empty('Ainda não há trabalho validado neste Sprint.')}</section>`:''}
 ${archive?panel('Incrementos anteriores',archive):data.closed?empty('Os incrementos ficam disponíveis após a validação das tarefas.'):''}
 </div><div class="stack">${proofs}${waiting.length?panel('Em validação',waiting.map(x=>line(esc(x.t),`detail(${x.id})`,'Eye')).join('')):''}</div></div>`
}
const meetingTypes=[
 ['Sprint Planning',/^(sprint planning|planeamento do sprint)$/i,'CalendarCheck',60,'08:00'],
 ['Daily Scrum',/^daily scrum$/i,'Clock',15,'09:00'],
 ['Sprint Review',/^sprint review$/i,'ScanEye',60,'14:00'],
 ['Sprint Retrospective',/^(sprint retrospective|retrospectiva( do sprint)?)$/i,'RotateCcw',45,'15:15']
]
const meetingKind=name=>meetingTypes.findIndex(([,test])=>test.test(name))
function cycleOccurrences(k){
 return data.events.filter(e=>!e.hidden&&meetingKind(e.t)===k&&(e.cycle===data.sprint||e.cycle==null&&e.d>=offset(data.start)&&e.d<=offset(data.end))).sort((a,b)=>a.d-b.d||a.time.localeCompare(b.time))
}
function cycleMeetings(){
 const list=meetingTypes.map(([name,,icon],k)=>{
  const group=cycleOccurrences(k),next=group.find(e=>!e.status&&e.d>=0)||group.at(-1)
  let status=next?(next.status?eventStates[next.status]+' · ':'')+shortDate(dateAt(next.d)).slice(0,5)+' · '+next.time:k===0?'Ver plano':'Agendar'
  return `<button class="sessionLine" onclick="openSession(${k})">${ic(icon,17)}<span>${name}</span><small>${status}</small>${ic('ChevronRight',15)}</button>`
 }).join('')
 return panel('Eventos do Sprint',list+gap+link('Ver agenda da equipa',"go('eventos')",'CalendarDays'))
}
function openSession(k){
 const group=cycleOccurrences(k),[name]=meetingTypes[k]
 if(group.length===1&&k!==1&&k!==0)return eventDetail(group[0].id)
 const plan=k===0?`<h3>Objectivo</h3><p>${esc(data.goal)}</p>${gap}<h3>Plano de trabalho</h3><p>${esc(data.plan)}</p>${gap}${link('Abrir Sprint Backlog',"go('quadro')",'Columns3')}${div}`:''
 const rows=group.map(e=>line(shortDate(dateAt(e.d))+' · '+e.time+'<small class="right">'+eventStates[e.status]+'</small>',`eventDetail(${e.id})`,'CalendarDays')).join('')
 modal(name,plan+rows+(!rows&&!plan?empty('Ainda não há ocorrências agendadas.'):'')+gap+primary('Agendar '+name,`planSession(${k})`,'Plus'))
}
function planSession(k){
 const [title,,,m,time]=meetingTypes[k]
 const d=k===0?offset(data.start):k===1?Math.min(offset(data.end),Math.max(0,offset(data.start))):offset(data.end)
 editEvent(undefined,{title,m,time,d})
}

// Conversations belong to a project and remain in memory while switching layouts.
const threads=new Map()
let dockOpen=false,dockTab=1,previousView='dia',previousY=0,chatProjectKey=''
icons.ExpandChat='<path d="M14 4h6v6m-6 0 6-6M10 20H4v-6m0 6 6-6"/>'
icons.DockChat='<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M14 4v16"/>'
icons.SendChat='<path d="M12 20V4m-7 7 7-7 7 7"/>'
icons.NewChat='<path d="M21 11v5a3 3 0 0 1-3 3H9l-6 3V7a3 3 0 0 1 3-3h5m7-3v7m-3.5-3.5h7"/>'
const chatMark=()=>`<span class="chatMark" aria-hidden="true">${ic('Sparkles',24)}</span>`
const prompts=()=>['O que tenho para hoje?',isFlow()?'Resumir o fluxo':'Resumir o Sprint','Há impedimentos?','Quais são os meus papéis?','O que falta validar?']
function thread(){
 const key=data.key
 if(!threads.has(key))threads.set(key,{messages:[],draft:''})
 return threads.get(key)
}
function clearChatUI(){
 dockOpen=false;dockTab=1;threads.clear();chatProjectKey=''
 $('assistantHost')?.remove();document.body.classList.remove('withDock','chatView')
}
function mountChat(){
 let host=$('assistantHost')
 if(!host){host=document.createElement('div');host.id='assistantHost';document.body.append(host)}
 if(!data.active){clearChatUI();return}
 if(page==='assistente')dockOpen=false
 else previousView=page
 if(chatProjectKey!==data.key){chatProjectKey=data.key;if(dockOpen)dockTab=1}
 document.body.classList.toggle('withDock',dockOpen)
 document.body.classList.toggle('chatView',page==='assistente')
 if(page==='assistente'){host.innerHTML='';return}
 const n=focused()?0:allChoices().length
 const label='Abrir assistente'+(n?' · '+plural(n,'sugestão pendente','sugestões pendentes'):'')
 const steady=host.querySelector('.chatDock')?' steady':''
 host.innerHTML=dockOpen?`<aside class="chatDock${steady}" aria-label="Assistente do Aven">${chatShell(false)}</aside>`:`<button class="chatFab" aria-label="${label}" data-tip="${label}" aria-keyshortcuts="Control+." onclick="assistant()">${chatMark()}${n?'<span>'+n+'</span>':''}</button>`
 if(dockOpen)scrollConversation()
}
function scrollConversation(){
 const log=$('chatTranscript')
 if(log)log.scrollTop=log.scrollHeight
}
function assistant(){
 if(page==='assistente')return chooseChatTab(1)
 if(!data.active)return projects()
 hideTip();closeAccount();menu(false);dockOpen=true;dockTab=1
 mountChat();$('chatPrompt')?.focus({preventScroll:true})
}
function closeChat(){
 dockOpen=false
 if(page==='assistente'){go(previousView);scrollTo(0,previousY)}
 else mountChat()
 document.querySelector('.chatFab')?.focus({preventScroll:true})
}
function switchChatLayout(){
 if(page==='assistente'){
   dockTab=tabKey;dockOpen=true
   go(previousView);scrollTo(0,previousY)
 }else{
   previousY=scrollY;const view=dockTab
   dockOpen=false;go('assistente');tabKey=view;render()
 }
 $('chatPrompt')?.focus({preventScroll:true})
}
function chooseChatTab(i){
 if(page==='assistente'){tabKey=i;render()}else{dockTab=i;mountChat()}
 if(i===1)$('chatPrompt')?.focus({preventScroll:true})
 else document.querySelector('.chatTabs [aria-pressed="true"]')?.focus({preventScroll:true})
}
function newConversation(){
 const t=thread()
 if(t.messages.length){t.previous??=[];t.previous.unshift(t.messages)}
 t.messages=[];t.draft='';chooseChatTab(1)
}
function resumeChat(i){
 const t=thread(),messages=t.previous.splice(i,1)[0]
 if(t.messages.length)t.previous.unshift(t.messages)
 t.messages=messages;t.draft='';chooseChatTab(1)
}
function chatContext(){
 modal('Projecto da conversa',activeProjects().map(p=>line(logoFor(p)+`<span class="grow">${esc(p.project)}</span>${p===data?ic('Check',16):''}`,`selectChatProject(${pi(p)})`)).join(''))
}
function selectChatProject(i){
 if(i!==db.index){
   db.index=i;scope=-1;filters={};bind();save();who=filter=-1;onlyBlocks=false;day=0
   if(isFlow()&&page==='incremento')return go('quadro')
 }
 dlg.close();chooseChatTab(1)
 if(page!=='assistente')render()
}
function assistantPage(){return chatShell(true)}
function chatShell(full){
 const view=full?tabKey:dockTab,n=focused()?0:allChoices().length
 const tools=icon('NewChat','newConversation()','Nova conversa')+icon(full?'DockChat':'ExpandChat','switchChatLayout()',full?'Abrir no painel lateral':'Expandir conversa')+icon('X','closeChat()','Fechar assistente')
 const chatTabs=[[1,'Conversa'],[0,'Sugestões'],[2,'Histórico']].map(([i,t])=>`<button type="button" onclick="chooseChatTab(${i})" aria-pressed="${view===i}">${t}${i===0&&n?count(n):''}</button>`).join('')
 const context=view===1?btn(logoFor(data)+'<span class="cut">'+projectName()+'</span>'+ic('ChevronDown',15),'chatContext()','','contextButton'):'<small>Todos os projectos</small>'
 return `<section class="chatShell ${full?'wideChat':'smallChat'}"><div class="chatTop"><div class="row">${ic('Sparkles',19)}<h2>Assistente</h2></div><div class="chatTools">${tools}</div></div>
 <div class="chatTabs" role="group" aria-label="Assistente">${chatTabs}</div>
 ${view===1?conversation(context):`<div class="chatFeed">${view===0?'<small>Todos os projectos</small>'+gap+allSuggestions():chatHistory()}</div>`}</section>`
}
function allSuggestions(){
 const items=allChoices()
 return items.length?items.map(({x,p})=>suggestion(x,p)).join(''):empty('Não há sugestões por decidir.')
}
function chatHistory(){
 const t=thread()
 const saved=(t.previous||[]).map((items,i)=>line('<span class="cut">'+esc(items[0].q)+'</span>',`resumeChat(${i})`,'History')).join('')
 const actions=activeProjects().flatMap(p=>p.history.filter(h=>h.id).map(h=>line(`<span>${esc(h.t)}<small>${esc(p.project)} · ${esc(h.result)}</small></span>`,openFor(p,'detail('+h.id+')'),'SquareCheckBig')))
 return `<h3>Conversas · ${projectName()}</h3><p>Disponíveis até recarregares ou terminares a sessão.</p>${t.messages.length?line('<span class="cut">'+esc(t.messages[0].q)+'</span><small class="right">Actual</small>','chooseChatTab(1)','Sparkles'):''}${saved||(!t.messages.length?empty('Sem conversas nesta sessão.'):'')}${div}<h3>Decisões e alterações · Todos os projectos</h3>${actions.join('')||empty('Sem alterações registadas.')}`
}
function conversation(context){
 const t=thread()
 const choices=prompts().map((q,i)=>btn(q,`askChat(${i})`,['CalendarDays','ChartLine','Flag','Users','Eye'][i],'chatSuggestion')).join('')
 const composer=`<form class="composeChat" onsubmit="event.preventDefault();askChat()">
 <textarea id="chatPrompt" aria-label="Pergunta ao Aven" rows="2" maxlength="1200" placeholder="Pergunta ao Aven…" oninput="draftChat(this)" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();askChat()}">${esc(t.draft)}</textarea>
 <div class="composeLine">${context}<button type="submit" class="sendChat" id="chatSend" aria-label="Enviar pergunta" ${!t.draft.trim()?'disabled':''}>${ic('SendChat',19)}</button></div></form>`
 const intro=`<div class="chatGreeting">${chatMark()}<h1>Como posso ajudar?</h1></div>`
 const blocks=t.messages.map(m=>`<div class="exchange"><p class="askBubble">${esc(m.q)}</p><div class="chatReply">${ic('Sparkles',19)}<div><p>${esc(m.reply)}</p><div class="replySources">${m.items.map(id=>task(id)?btn(esc(task(id).t),`detail(${id})`,'SquareCheckBig','chatSource'):'').join('')}${btn(esc(pages[m.source][0]),`chatSource('${m.source}')`,'Link2','chatSource')}</div></div></div></div>`).join('')
 const caption=`<small class="simulation">${db.settings.ai?'Respostas simuladas com dados de '+projectName()+'.':'Apenas regras e contagens locais.'}</small>`
 return `<div class="chatBody ${blocks?'started':'waiting'}">${blocks?`<div id="chatTranscript" aria-live="polite" role="log">${blocks}</div>`:intro}${composer}${blocks?'':'<div class="chatSuggestions">'+choices+'</div>'}${caption}</div>`
}
function chatSource(k){
 if(page==='assistente'||innerWidth<1050)dockOpen=false
 go(k)
}
function draftChat(input){
 thread().draft=input.value;$('chatSend').disabled=!input.value.trim()
 input.style.height='auto';input.style.height=Math.min(135,input.scrollHeight+2)+'px'
}
function askChat(i){
 const q=(i==null?$('chatPrompt').value:prompts()[i]).trim()
 if(!q)return
 const t=thread()
 t.draft=''
 t.messages.push({q,...projectAnswer(q)})
 chooseChatTab(1)
}
function projectAnswer(q){
 const query=norm(q)
 let items=[],source='geral',reply
 if(/bloqu|imped|travad/.test(query)){
  items=sprint().filter(x=>x.block);source='quadro'
  reply=items.length?items.map(x=>x.t+' — '+x.block).join('\n'):'Não há impedimentos no quadro de '+data.project+'.'
 }else if(/valid|revisao/.test(query)){
  items=sprint().filter(x=>x.s===2);source='quadro'
  reply=items.length?plural(items.length,'tarefa aguarda','tarefas aguardam')+' validação. Confirma os critérios e a evidência de cada tarefa.':'Não há tarefas à espera de validação.'
 }else if(/pape|responsabil|funcao|equipa/.test(query)){
  reply=myRoles(data)+'. '+(data.roles[0]===0?'Cabe-te ordenar o trabalho. ':'')+(data.roles[1]===0?'Facilita os eventos e ajuda a remover impedimentos. ':'')+(isFlow()?'Respeita a capacidade do quadro.':'Planeia e valida as entregas do Sprint.');source='equipa'
 }else if(/resum|sprint|progres|fluxo|quadro/.test(query)){
  source='resumo'
  const work=sprint()
  reply=data.closed?'Não há um Sprint activo. Podes preparar o próximo a partir do Product Backlog.':(isFlow()?'Fluxo de '+data.project:sprintName()+' · '+data.goal)+'\n'+work.filter(x=>x.s===3).length+' de '+work.length+' tarefas concluídas. '+(hasLimit()?'Trabalho em curso '+workInProgress(data)+' / '+wipMax()+'.':'')
 }else if(/hoje|tarefa|dia|agenda|evento|reuniao/.test(query)){
  items=mine().sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'))
  const meetings=data.events.filter(e=>!e.hidden&&!e.status&&e.att.includes(0)&&timeAt(e).d===0).map(e=>timeAt(e).time+' · '+e.t).sort()
  const due=items.filter(x=>x.due&&x.due<=today)
  reply=(meetings.length?'Hoje em '+data.project+'\n'+meetings.join('\n'):'Não tens reuniões hoje em '+data.project+'.')+'\n\n'+plural(items.length,'tarefa em aberto','tarefas em aberto')+' · '+due.length+' com prazo até hoje.'
  source='dia'
 }else{
  items=data.tasks.filter(x=>norm(x.t).includes(query)||query===norm(code(x.id))||query==='#'+x.id)
  reply=items.length?items.map(x=>x.t+' · '+states[x.s]).join('\n'):'Não encontrei essa informação em '+data.project+'. Posso resumir o trabalho, consultar a agenda ou mostrar impedimentos.'
 }
 return {reply,source,items:items.map(x=>x.id)}
}
window.addEventListener('keydown',e=>{
 if(!db.signed||dlg.open||location.hash==='#login')return
 if((e.ctrlKey||e.metaKey)&&e.key==='.'){e.preventDefault();if(dockOpen)closeChat();else assistant()}
 if(e.key==='Escape'&&dockOpen&&!currentPick&&!$('accountMenu'))closeChat()
})
