function filterDialog(){
 modal('Filtrar tarefas',[page==='tarefas'?'Todas':'Todas as abertas',...states.slice(0,page==='tarefas'?4:3)].map((s,i)=>line(s,`filter=${i-1};dlg.close();render()`,filter===i-1?'Check':'Circle')).join(''))
}
function inbox(){
 let all=selectedProjects().flatMap(p=>p.history.map((h,i)=>({h,p,i}))),list=all.filter(({h})=>Object.entries(historyFilters).every(([k,v])=>!v||h[k]===v))
 if(tabKey===1)list=list.filter(({h})=>!h.read)

 return title('Notificações','Ler um aviso mantém a decisão pendente.',btn('Marcar como lidas','markRead()','CheckCheck'))+projectFilter()+`<div class="stack short">${tabs(['Tudo','Não lidas','Decisões','Histórico'],tabKey,i=>`tabKey=${i};render()`)}${tabKey===2?decisions():''}${tabKey!==2?`<section class="panel"><div class="between"><h2>Actividade</h2>${link('Filtrar','filterActivity()','ListFilter')}</div>${list.map(({h,p,i})=>div+`<div class="row feed">${ic(h.origin==='GitHub'?'GitBranch':h.origin==='Agenda'?'CalendarDays':'History',20)}<div class="grow"><small>${esc(p.project)} · ${esc(h.actor)} · ${esc(h.origin)} · ${h.time}</small><p>${esc(h.t)}</p><div class="wrap"><small>${h.result==='Por decidir'&&!p.tasks.some(x=>x.id===h.id&&pending(x))?'Registado':h.result}</small>${h.id?link('Ver tarefa',`openIn(${db.projects.indexOf(p)},()=>detail(${h.id}))`):h.event?link('Ver evento',openFor(p,`eventDetail(${h.event})`)):h.origin==='Assistente'?link('Ver assistente',`go('assistente')`):link('Ver projecto',`switchTo(${pi(p)})`)}${!h.read?link('Marcar como lida',`db.projects[${db.projects.indexOf(p)}].history[${i}].read=true;finish()`):''}</div></div></div>`).join('')||empty('Sem avisos nesta vista.')}</section>`:''}</div>`
}
function markRead(){selectedProjects().forEach(p=>p.history.forEach(h=>h.read=true));finish('Avisos marcados como lidos.')}
function filterActivity(){
 let opts={},keys=['actor','origin','result','time']
 form('Filtrar actividade',keys.map((k,i)=>{
 opts[k]=['Todos',...new Set(selectedProjects().flatMap(p=>p.history.map(h=>h[k])))]
 return select(k,['Pessoa','Origem','Resultado','Hora · 28 Dez'][i],opts[k],Math.max(0,opts[k].indexOf(historyFilters[k])))
 }).join('')+link('Limpar filtros','historyFilters={};finish()','RotateCcw'),'Aplicar filtros',o=>{keys.forEach(k=>historyFilters[k]=+o[k]?opts[k][o[k]]:'');finish()})
}
function settings(){
 let s=db.settings
 return title('Preferências','As tuas definições pessoais aplicam-se a todos os projectos.')+`<div class="cols"><div class="stack">${panel('Notificações',`<form onsubmit="prefs(event)">${check('mail','Receber lembretes por e-mail',s.mail)}${field('ahead','Antecedência em minutos',s.ahead,'number','min="0" max="1440"')}${select('summary','Resumo por e-mail',['Desactivado','Diário','Semanal'],s.summary)}${field('digest','Hora do resumo',s.digest||'08:30','time')}${check('urgent','Permitir avisos de prazos de hoje durante o foco',s.urgent)}${check('focus','Activar foco programado diariamente',s.focus)}<div class="two">${field('start','Das',s.start,'time')}${field('end','Até',s.end,'time')}</div>${check('ai','Permitir assistência contextual simulada',s.ai)}<p id="error" role="alert"></p><button class="btn primary">Guardar preferências</button></form>`)}${appearancePanel()}</div><div class="stack">${panel('Demonstração',`<p>Semana de 28 de Dezembro de 2026. Os dados ficam neste navegador. As integrações, o assistente e os e-mails são simulados.</p>${gap}${line('Perfil e segurança','profile()','UserRound')}${line('Animações de abertura','previewIntros()','Layers')}${line('Repor demonstração','resetDemo()','RotateCcw')}`)}</div></div>`
}
function prefs(e){e.preventDefault();let o=Object.fromEntries(new FormData(e.target));if(o.focus&&o.end<=o.start)return alertError('O fim deve ser posterior ao início.');db.schedule='';db.settings={...db.settings,...o,urgent:!!o.urgent,mail:!!o.mail,focus:!!o.focus,ai:!!o.ai,summary:+o.summary};finish('Preferências guardadas.')}
function provider(i){
 modal(db.providers[i]?'Desassociar conta':'Associar conta',note('Apenas para iniciar sessão. As permissões do projecto são configuradas nas integrações.')+gap+primary('Confirmar',`toggleProvider(${i})`))
}
