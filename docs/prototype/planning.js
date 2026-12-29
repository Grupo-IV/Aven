const validMoves=x=>!x.inSprint||data.closed?[]:x.s===2?(x.block?[1]:[1,3]):x.s===3?[1]:x.a===0?[x.s+1]:[]
let dragId=null
function dragStart(e,id){
 if(!validMoves(task(id)).length){e.preventDefault();return}
 dragId=id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(id))
}
function unhighlight(){document.querySelectorAll('.over').forEach(e=>e.classList.remove('over'))}
function overLane(e,i){
 if(!dragId)return
 e.preventDefault();unhighlight()
 if(i===1&&[0,3].includes(task(dragId).s)&&atLimit())return
 if(validMoves(task(dragId)).includes(i))e.currentTarget.classList.add('over')
}
function dropLane(e,i){
 e.preventDefault();unhighlight();let id=dragId;dragId=null
 if(id)transition(id,i)
}
function moveMenu(id){
 let x=task(id)
 modal('Alterar estado',`<h3>${esc(x.t)}</h3>${gap}${tag(x.s)}${div}`+(validMoves(x).map(i=>line(states[i],`transition(${id},${i})`,symbols[i])).join('')||note('Só o responsável pode avançar a tarefa.'))+(x.block?note('Resolve o impedimento antes de concluir.'):'')+line('Abrir detalhes',`detail(${id})`,'FileText'))
}
function transition(id,s){
 let x=task(id),from=x.s
 if(s===from)return
 if(s===1&&[0,3].includes(from)&&atLimit())return modal('Limite de trabalho em curso',note(limitWarning())+gap+btn('Ver limite',"go('metodo')"))
 if(!validMoves(x).includes(s))return finish(x.block&&s===3?'Resolve o impedimento antes de concluir.':'Movimento indisponível. Consulta «Alterar estado».')
 function apply(reason=''){
 if(!navigator.onLine&&location.protocol!=='file:')return finish('Sem ligação. A tarefa manteve a posição inicial.')
 if(task(id)!==x||x.s!==from||!validMoves(x).includes(s))return finish('O cartão foi actualizado. Revê o estado.')
 invalidate(x);x.s=s
 if(s===1){x.checks.fill(false);x.proof=''}
 if(s===3){x.checks.fill(true);x.proof=reason+' · v1'}
 if(s===3||from===3)measure((s===3?'Conclusão':'Reabertura')+' · '+x.t)
 log(x.t+' · '+states[s]+' '+reason,'Aven','Registado',id);finish(x.t+' · '+states[s]);$('move'+id)?.focus({preventScroll:true})
 }
 if(s===3)return form('Concluir tarefa',note(x.t?esc(x.t):'')+['Critérios de aceitação verificados','Revisão por outro membro','Código integrado e testes aprovados'].map((v,i)=>check('c'+i,v,x.checks[i]).replace('type="checkbox"','type="checkbox" required')).join('')+field('proof','Evidência da revisão e dos testes','','text','placeholder="PR, revisor e resultado dos testes"'),'Confirmar conclusão',o=>apply(o.proof))
 if(from>=2)return form(from===3?'Reabrir tarefa':'Devolver para progresso',field('why','Motivo'),'Confirmar',o=>apply(o.why))
 apply()
}
function board(){
 const header=workHeader(data.closed?primary('Planear Sprint','planSprint()'):isFlow()?btn('Ver fluxo',"go('resumo')",'ChartLine'):btn('Ver Sprint',"go('resumo')",'ChartLine'))+(hasLimit()&&!data.closed?wipBar():'')
 if(data.closed)return header+empty('Planeia o próximo Sprint para utilizar o quadro.')+archives()
 return header+`<div class="between wrap toolbar"><div class="wrap">${[-1,...members()].map(i=>btn(i<0?'Toda a equipa':esc(people[i]),`who=${i};render()`,'','tab '+(who===i?'on':''))).join('')}${btn('Bloqueadas '+sprint().filter(x=>x.block).length,'onlyBlocks=!onlyBlocks;render()','Flag','tab '+(onlyBlocks?'on':''))}</div>${primary('Nova tarefa','create(1)','Plus')}</div>
 <div class="board">${states.map((s,i)=>{
 let items=sprint().filter(x=>x.s===i&&(who<0||x.a===who)&&(!onlyBlocks||x.block))
 return `<section class="lane" ondragover="overLane(event,${i})" ondragleave="if(!this.contains(event.relatedTarget))this.classList.remove('over')" ondrop="dropLane(event,${i})"><div class="between">${tag(i)}${count(items.length)}</div>${items.map(x=>`<article class="panel ticket" draggable="${!!validMoves(x).length}" ondragstart="dragStart(event,${x.id})" ondragend="dragId=null;unhighlight()" onclick="detail(${x.id})">
 <div class="between"><small>${validMoves(x).length?ic('GripVertical',15):ic('Lock',14)} ${code(x.id)}</small><button id="move${x.id}" aria-label="Alterar estado de ${esc(x.t)}" title="Alterar estado" onclick="event.stopPropagation();moveMenu(${x.id})">${ic('Ellipsis')}</button></div>
 <button class="ticketname" onclick="event.stopPropagation();detail(${x.id})">${esc(x.t)}</button>${x.block?'<span class="danger row">'+ic('Flag',15)+'Bloqueada</span>':''}${pending(x)?'<span class="row purple mini">'+ic('Sparkles',15)+' Sugestão</span>':''}
 <small>${esc(x.d)} · ${x.points||'–'} pts</small><div class="between">${av(x.a)}${link('Alterar estado',`event.stopPropagation();moveMenu(${x.id})`)}</div></article>`).join('')||empty('Sem tarefas')}</section>`
 }).join('')}</div>`
}
function workload(){const l=sprint().filter(x=>x.s!==3);return [l.length,l.reduce((a,x)=>a+(x.points||0),0)]}
function measure(change){
 if(isFlow())return
 if(sprint().some(x=>!x.points))data.useItems=true
 if(change)(data.changes??=[]).push(change)
}
function business(start,end){let n=0;for(let d=offset(start);d<=offset(end)&&d<offset(start)+35;d++)if((d%7+7)%7<5)n++;return n}
function burn(){
 const limited=data.useItems||sprint().some(x=>!x.points),k=limited?0:1,unit=k?'pontos':'itens',current=workload()[k]
 let series=(data.series||[data.baseline||workload()]).map(v=>v?.[k]??null)
 let days=business(data.start,data.end),max=Math.max(1,days,series.length),total=series[0]
 if(days)series.push(current)
 let top=Math.max(total,current,...series,1),X=i=>42+i*500/max,Y=v=>183-155*v/top
 let grid=[0,.5,1].map(f=>`<path stroke="#E4E4E4" d="M42 ${Y(top*f)}H542"/><text x="30" y="${5+Y(top*f)}" text-anchor="end">${+(top*f).toFixed(1)}</text>`).join('')
 let plot=series.map((v,i)=>v===null?'':(i&&series[i-1]!=null?`<path d="M${X(i-1)} ${Y(series[i-1])} L${X(i)} ${Y(v)}" fill="none" stroke="#5848d9" stroke-width="3"/>`:'')+`<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="#5848d9"><title>Dia ${i} · ${v} ${unit}</title></circle>`).join('')
 return panel('Trabalho restante',`<div class="between wrap"><b>${current} ${unit}</b><small>Real · linha contínua &nbsp; Ideal · tracejada</small></div>${days?`<svg style="width:100%" viewBox="0 0 575 222" role="img" aria-label="Trabalho restante em ${unit}. Valores na tabela."><g fill="#505872" font-size="14">${grid}<path d="M42 ${Y(total)} L542 183" stroke="#777" stroke-width="2" stroke-dasharray="6 6"/>${plot}<text x="42" y="208">Início</text><text x="542" y="208" text-anchor="end">Dia ${days}</text></g></svg>`:'<p>Sem dias úteis para calcular a linha ideal.</p>'}${limited?'<p>O Sprint inclui trabalho sem estimativa. Toda a série usa itens.</p>':''}
 <details><summary>Tabela e alterações de âmbito</summary><table><thead><tr><th>Dia</th><th>Real</th><th>Ideal</th></tr></thead><tbody>${series.map((v,i)=>`<tr><td>${i||'Início'}</td><td>${v??'Sem dados'}</td><td>${days?+(total*(days-i)/days).toFixed(1):'–'}</td></tr>`).join('')}</tbody></table>${(data.changes||[]).map(c=>'<p>'+esc(c)+'</p>').join('')}</details>`)
}
function overview(){
 if(isFlow())return flowPage(true)
 if(data.closed)return title(`<span class="row">${logoFor(data)}${projectName()}</span>`,'Sem Sprint activo',primary('Planear Sprint','planSprint()','Plus'))+archives()+gap+btn('Abrir Product Backlog',"go('backlog')")
 let remaining=business(dateAt(Math.max(0,offset(data.start))),data.end)
 return title(`<span class="row">${logoFor(data)}${projectName()}</span>`,sprintName()+' · '+remaining+' dias úteis restantes',primary('Abrir quadro',"go('quadro')",'Columns3'))+`<div class="cols"><div class="stack">${panel('Objectivo do Sprint',`<p>${esc(data.goal)}</p>${gap}${progress()}<div class="wrap">${states.map((s,i)=>'<span class="row">'+tag(i)+count(sprint().filter(x=>x.s===i).length)+'</span>').join('')}</div><details style="margin-top:16px"><summary>Plano do Sprint</summary><p>${esc(data.plan)}</p></details>`)}${burn()}</div><div class="stack">${panel('Impedimentos',sprint().filter(x=>x.block).map(x=>line(esc(x.t)+' · '+esc(x.block),`detail(${x.id})`,'Flag')).join('')||'<p>Nenhum impedimento registado.</p>')}${panel('Próximos eventos',upcoming())}${panel('Práticas de '+methodName(),compliance()+div+link('Rever metodologia',"go('metodo')",'Waypoints'))}${panel('Actividade recente',data.history.slice(0,4).map(h=>'<p>'+esc(h.t)+'</p>').join(div)||empty('Sem actividade.'))}</div></div>`
}
function compliance(){
 if(isFlow())return kanbanCompliance()
 return (hasLimit()?`<div class="between"><span>Trabalho em curso</span><small>${workInProgress(data)} de ${wipMax()}</small></div>${gap}`:'')+[[ 'Papéis','Conforme'],['Daily Scrum',data.reason?'Adaptação aprovada':data.events.some(e=>!e.hidden&&e.t==='Daily Scrum')?'Conforme':'Por verificar'],['Reuniões',data.events.some(e=>e.status===2)?'Por esclarecer':data.events.some(e=>e.status===1)?'Com registo':'Por verificar'],['Incremento',sprint().some(validated)?'Com evidências':'Por verificar']].map(([label,value])=>`<div class="between wrap"><span>${label}</span><small>${value}</small></div>`).join(gap)+(data.reason?'<p>'+esc(data.reason)+'</p>':'')
}
