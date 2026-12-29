let draft=null
function resume(i){
 draft=i==null?startProject():db.projects[i]
 wizard(draft.stage||0)
}
function wizard(step){
 let p=draft,o=p.inputs||{},origins=['Começar sem GitHub','Ligar um repositório','Importar um GitHub Project'],steps=['Projecto','Contexto','Proposta','Activar']
 const kanban=isFlow(p),method=methodName(p),roles=kanban?['Prioridades','Facilitação']:['Product Owner','Scrum Master']
 const profile={method,days:+o.days||0,weeks:+(o.weeks??1)+1,wip:+o.wip||3,cadence:+o.cadence||0}
 const track=`<div class="steps">${steps.map((v,k)=>`<span class="${k<=step?'past':''}">${v}</span>`).join('')}</div>`
 let body=''
 if(!step)body=field('project','Nome do projecto',p.project,'text','maxlength="48" autofocus')+area('objective','Objectivo do produto',p.objective,true)+select('approach','Metodologia',methods,+(o.approach??methods.indexOf(method)))+`<small id="approachHint" class="fieldHelp">${descriptions[+(o.approach??methods.indexOf(method))]}</small>`+select('zone','Fuso horário',zones,p.zone)+select('origin','Origem',origins,+(o.origin||0))+note('O rascunho fica guardado ao continuar.')
 if(step===1)body=(+o.origin?field('repo','Repositório GitHub',o.repo||'aven/web')+check('consent','Autorizar leitura simulada de Issues e Pull Requests',o.consent).replace('type="checkbox"','type="checkbox" required'):'')+field('team','Membros da equipa, separados por vírgulas',o.team??'José Tala, Carlos Tchípia').replace('required','')+field('availability','Disponibilidade',o.availability||'Após as aulas')+(kanban?select('cadence','Revisão do fluxo',cadenceNames,profile.cadence):select('weeks','Duração do Sprint',weeksOptions,profile.weeks-1)+select('days','Daily Scrum',frequencies,profile.days))+(hasLimit(p)?wipFields(profile):'')+check('cal','Usar Google Calendar para os eventos',o.cal)+note('As pessoas são fictícias. Nenhum convite será enviado.')
 if(step===2)body=select('po',roles[0],p.names,+(o.po||0))+select('sm',roles[1],p.names,+(o.sm??Math.min(1,p.names.length-1)))+note(kanban?'A equipa ordena a fila e inicia novas tarefas quando há capacidade. As responsabilidades podem acumular-se.':'Todos participam como Developers. Cada Sprint inclui planeamento, Daily, revisão e retrospectiva. A equipa gere os dois backlogs e o Incremento.')+(+o.origin===2?(kanban?'<h3>Pré-visualização · Fila de trabalho</h3>':'<h3>Pré-visualização · Product Backlog</h3>')+select('state','In progress',['Por iniciar','Em progresso'],+(o.state??1))+samples.map((t,i)=>check('i'+i,'#'+(70+i)+' · '+t,o.mapped?o['i'+i]:true)).join('')+note('A Issue #72 ficará sem responsável. Não será feita qualquer escrita no GitHub.'):'')+note(esc(profileText(profile)))+(kanban?'':+o.days?note('A referência prevê 15 minutos em cada dia útil. Com três reuniões por semana, os impedimentos podem ser identificados mais tarde.')+field('why','Motivo da adaptação',o.why||o.availability)+field('review','Rever em',o.review||dateAt(14),'date'):'<p>Daily Scrum de 15 minutos em cada dia útil.</p>')+check('approve','Aprovar o perfil e as adaptações',o.approve)
 if(step===3)body=`<h3>${esc(p.project)}</h3><p>${esc(p.objective)}</p>${note(method+' · '+zones[p.zone]+'<br>'+esc(profileText(profile))+'<br>'+origins[o.origin]+(o.cal?' · Google Calendar':''))}<p>${roles[0]} · ${esc(p.names[o.po])}<br>${roles[1]} · ${esc(p.names[o.sm])}</p>${o.approve?'<b>Configuração aprovada</b>':note('Volta à proposta para aprovar a configuração.') }`
 form('Novo projecto',track+body+(step?btn('Voltar',`wizardBack(${step})`,'','btn ghost'):''),step===3?'Activar projecto':'Continuar',v=>{
 if(!step){
 if(db.projects.some(a=>a!==p&&norm(a.project)===norm(v.project.trim())))return alertError('Já existe um projecto com este nome.')
 if(o.origin!==v.origin){delete o.repo;delete o.mapped;delete o.consent;delete o.approve}
 if(o.approach!==v.approach){delete o.approve;delete o.why;delete o.review}
 Object.assign(p,{method:methods[+v.approach],project:v.project.trim(),objective:v.objective.trim(),zone:+v.zone})
 if(!db.projects.includes(p)){p.key='P'+db.nextProjectNumber++;db.projects.push(p)}
 }
 if(step===1){
 p.names=[...new Set([db.user,...v.team.split(',').map(s=>s.trim()).filter(Boolean)])]
 o.sm=Math.min(+o.sm||0,p.names.length-1)||Math.min(1,p.names.length-1);o.po=Math.min(+(o.po||0),p.names.length-1)
 delete o.cal;delete o.approve
 }
 if(step===2){o.mapped=true;for(let k of ['approve','i0','i1','i2'])delete o[k]}
 if(step<3){p.inputs={...o,...v};p.stage=step+1;save();render();return wizard(step+1)}
 if(p.active||!o.approve)return alertError('A configuração aguarda aprovação.')
 Object.assign(p,{wip:profile.wip,weeks:profile.weeks,cadence:profile.cadence,closed:!kanban,active:true,configured:true,roles:[+o.po,+o.sm],size:p.names.length,availability:o.availability,links:[!!+o.origin,!!o.cal,true],repo:o.repo||'aven/web'})
 if(+o.origin===2)samples.forEach((t,i)=>{if(o['i'+i]){p.issues[70+i]={title:t,state:0,body:''};p.tasks.push({id:i+1,t,s:i?0:+o.state,p:1,a:i===2?-1:0,issues:[70+i],inSprint:false,checks:[false,false,false],d:'Sem prazo',due:''})}})
 db.index=pi(p);bind();if(kanban)scheduleFlow(p);else if(+o.days)applyDaily(1,o.why,o.review)
 log('Projecto activado · '+method);save();go(kanban?'quadro':'backlog');toast(kanban?'Projecto activo. O quadro está disponível.':'Projecto activo. Prepara o primeiro Sprint.')
 })
 if(!step)$('entry').elements.approach.addEventListener('change',e=>{$('approachHint').textContent=descriptions[+e.target.value]})
}
function wizardBack(step){
 const o=draft.inputs||{}
 for(let f of $('entry').elements)if(f.name){if(f.type==='checkbox'&&!f.checked)delete o[f.name];else o[f.name]=f.value}
 if(step===2)o.mapped=true
 draft.inputs=o;draft.stage=step-1;save();wizard(step-1)
}
