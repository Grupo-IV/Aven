// Rótulo, rota, acção após montagem, perfil opcional
export default {
 evidence:['Evidências do PR #42','dia','evidence(24)'],
 history:['Histórico','assistente','chooseChatTab(2)'],
 first:['Primeiro acesso','login'],return:['Regresso','login'],
 themes:['Personalização','config',"document.querySelector('.themePicker').scrollIntoView({block:'center'})"],
 prefs:['Resumo por e-mail','config'],filters:['Filtro de projecto','tarefas'],
 login:['Iniciar sessão','login'],signup:['Criar conta','login',"showStep('signup')"],recover:['Recuperar acesso','login',"showStep('recover')"],
 rail:['Barra lateral','dia',"if(!railQuery.matches)menu(true)"],projects:['Cartões de projecto','projectos'],switch:['Mudar de projecto','geral','projects()'],team:['Equipa','equipa'],search:['Pesquisa global','dia','search()'],
 profile:['Perfil e segurança','perfil'],photo:['Alterar imagem','perfil','changePortrait()'],
 new:['Criar projecto','projectos','newProject()'],context:['Editar contexto','projecto','openProjectContext()'],
 settings:['Definições','projecto'],method:['Mudar metodologia','projecto','methodDialog()'],adapt:['Adaptar práticas','projecto','methodDialog(methodName(),true)'],impact:['Rever impacto','projecto',"methodDialog('Kanban'); $('entry').requestSubmit()"],
 risk:['Zona de perigo','projecto',"document.querySelector('.risk').scrollIntoView()"],archive:['Arquivar','projecto',"confirmProjectAction('archive')"],trash:['Eliminar','projecto',"confirmProjectAction('trash')"],
 backlog:['Product Backlog','backlog'],board:['Sprint Backlog','quadro'],increment:['Incremento','incremento'],kanban:['Quadro Kanban','quadro','','Kanban'],scrumban:['Quadro Scrumban','quadro','','Scrumban'],
 task:['Detalhes da tarefa','quadro','detail(24)'],cycle:['Acompanhamento','resumo'],meetings:['Eventos','eventos'],flow:['Fluxo Kanban','resumo','','Kanban'],calendar:['Calendário pessoal','agenda'],
 today:['O meu dia','dia'],focus:['Modo foco','dia','focusDialog()'],
 dock:['Painel lateral','dia','assistant()'],wide:['Página inteira','assistente'],suggest:['Sugestões','dia','assistant();chooseChatTab(0)'],reply:['Resposta com fontes','assistente','askChat(0)'],
 help:['Centro de ajuda','dia','helpCentre()'],keys:['Atalhos','dia','showKeys()'],tour:['Tour Scrum','dia','startWalk()'],tourFlow:['Tour Kanban','dia','startWalk()','Kanban'],
 links:['Integrações','integracoes'],alerts:['Notificações','caixa']
}
