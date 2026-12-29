// id, grupo, ícone, nome, descrição, exemplos activos, notas de utilização
export default [
 ['inicio','Catálogo','LayoutDashboard','Visão geral'],
 ['marca','Fundamentos','Layers','Marca e movimento','',['first','return'],[
  ['Primeiro acesso','O símbolo surge em 520 ms. Aos 540 ms, a palavra Aven desliza durante 760 ms com desaceleração. A marca desloca-se para manter o conjunto centrado.'],
  ['Regresso','A marca completa surge em 600 ms. Com redução de movimento, apresenta o conteúdo de imediato. O mesmo princípio aplica-se ao painel da conversa e aos formulários.']]],
 ['cor','Fundamentos','Palette','Cor e temas','',['themes'],[
  ['Claro, escuro e sistema','O modo claro é inicial. Sistema acompanha a preferência do dispositivo. No tema escuro, separa o violeta dos textos do preenchimento de botões com texto branco.'],
  ['Hierarquia','Usa canvas para o fundo da página, surface para cartões e field para entradas. Reserva sidebar-current para a página activa na barra lateral.']]],
 ['tipo','Fundamentos','Type','Tipografia e espaço'],
 ['icones','Fundamentos','Blocks','Ícones','Pesquisa pelo nome do ficheiro. Selecciona um ícone para copiar a marcação SVG. Mantém um nome acessível em cada botão que só apresenta um símbolo.'],
 ['base','Componentes','MousePointerClick','Acções e formulários','',['prefs','filters'],[
  ['Selecção única','Abre com Enter ou Espaço. As setas percorrem a lista e a escrita procura pelo início da opção. Enter confirma. Esc cancela. A marca de selecção distingue o valor actual do foco.'],
  ['Posicionamento','A lista abre acima do campo quando não há espaço abaixo. Dentro de um diálogo, mantém a lista e o foco no mesmo diálogo.']]],
 ['acesso','Componentes','KeyRound','Autenticação','Ao alternar entre entrar e criar conta, o cartão conserva o primeiro campo e expande apenas a segunda linha. Usa dados fictícios nos exemplos.',['login','signup','recover'],[
  ['Entrar','Solicita o e-mail e apresenta a senha no mesmo cartão. A identificação do utilizador permite corrigir o endereço. Google e GitHub abrem uma confirmação própria.'],
  ['Criar conta','O campo superior passa de E-mail para Nome. A nova linha de e-mail abre em 390 ms. No passo 2, pede a senha. O contador fica junto da marca, fora do título.'],
  ['Regressar','Recolhe a segunda linha, desactiva a sua entrada e devolve o foco ao campo superior. Conserva o endereço introduzido.'],
  ['Erro','Mantém a informação válida. Descreve a correcção junto ao campo e permite mostrar ou ocultar a senha.']]],
 ['contexto','Componentes','PanelLeft','Navegação e projectos','A navegação separa o espaço pessoal dos projectos. A metodologia activa dá nome ao grupo de trabalho.',['rail','projects','switch','team','search'],[
  ['Barra lateral','A partir de 971 px, recolhe para 74 px. Os ícones mantêm o eixo da coluna de 50 px. Ao focar ou apontar para o símbolo, surge o controlo de expansão. Em ecrãs menores, o menu cobre a página e fecha por completo.'],
  ['Projecto activo','O nome abre a visão geral. A seta ao lado abre Os meus projectos, com pesquisa e indicação do projecto activo. Quando a barra está recolhida, expande-a para usar a seta.'],
  ['Cartão de projecto','Mostra logótipo ou ícone de reserva, metodologia, participação, progresso e impedimentos. O ícone GitHub identifica a ligação e abre os detalhes.'],
  ['Conta e pesquisa','O avatar abre perfil, preferências, projectos, ajuda e saída. A pesquisa global encontra páginas, membros, tarefas e recursos de ajuda.']]],
 ['perfil','Componentes','UserRound','Perfil e preferências','A conta reúne dados pessoais, imagem e métodos de acesso. As preferências aplicam-se a todos os projectos do utilizador.',['profile','photo','themes'],[
  ['Imagem de perfil','Mostra iniciais quando faltar a imagem. Oferece uma prévia antes de guardar. Para recuperar uma imagem externa, apresenta apenas fornecedores associados.'],
  ['Preferências','Agrupa notificações, resumo e foco. A escolha de tema aparece abaixo das notificações. As miniaturas têm texto e um controlo de selecção única.']]],
 ['config','Projectos','Waypoints','Novo projecto','',['new','context'],[
  ['Escolha inicial','O primeiro passo reúne nome, objectivo, metodologia e origem. O contexto ajusta os campos e os papéis à metodologia.'],
  ['Editar contexto','Permite rever dimensão prevista, disponibilidade e fuso. A dimensão proposta deve abranger os membros actuais.']]],
 ['metodos','Projectos','ArrowLeftRight','Metodologias','As definições dispõem Geral, Metodologia, Integrações e Zona de perigo numa única página. A proposta de mudança apresenta as consequências antes de pedir confirmação.',['settings','method','adapt','impact'],[
  ['Scrum','Configura duração do Sprint e frequência do Daily. Uma mudança de duração aplica-se aos ciclos seguintes.'],
  ['Kanban','Usa fluxo contínuo, limite de trabalho em curso e frequência de revisão. Ao sair de Scrum, o ciclo em curso fica em pausa e a prévia identifica os eventos afectados.'],
  ['Scrumban','Combina as vistas do Sprint com limite de trabalho em curso. Ao atingir o limite, é possível avançar trabalho iniciado. Novos inícios aguardam capacidade.'],
  ['Rever impacto','Compara a configuração actual com a proposta. Identifica tarefas preservadas, alterações ao ciclo e eventos. Permite voltar, cancelar ou indicar o motivo e a data de revisão para confirmar. O histórico regista a decisão.']]],
 ['risco','Projectos','TriangleAlert','Zona de perigo','Separa acções de risco das definições correntes. Reserva o preenchimento vermelho para a confirmação de eliminação.',['risk','archive','trash'],[
  ['Arquivar','Mostra o projecto e as quantidades afectadas. A equipa pode reactivar o projecto em Todos os projectos.'],
  ['Eliminar','Pede o nome exacto para activar a confirmação. O projecto passa para o Lixo, onde pode ser restaurado. Os recursos externos mantêm-se intactos.']]],
 ['trabalho','Projectos','Layers','Trabalho','Um único destino na barra lateral reúne as vistas do trabalho. O nome das guias acompanha a metodologia.',['backlog','board','increment','kanban','scrumban'],[
  ['Scrum e Scrumban','Product Backlog ordena prioridades. Sprint Backlog apresenta o quadro. Incremento reúne tarefas concluídas com evidência e verificações satisfeitas.'],
  ['Kanban','A Fila de trabalho alimenta o Quadro. Em progresso e Em validação contam para o limite. Mostra o total e a capacidade com texto, além da barra.']]],
 ['quadro','Projectos','Columns3','Cartões e estados','',['task','board']],
 ['sprint','Projectos','CalendarCheck','Sprint e fluxo','Sprint reúne Acompanhamento e Eventos. O calendário pessoal reúne compromissos dos vários projectos.',['cycle','meetings','flow','calendar'],[
  ['Eventos do Sprint','Agrupa Sprint Planning, Daily Scrum, Sprint Review e Sprint Retrospective. Mostra a ocorrência relevante ou a acção de agendar.'],
  ['Fluxo contínuo','Em Kanban, substitui o Sprint pelo acompanhamento do fluxo e mantém Eventos como destino próprio. Mostra capacidade, distribuição e bloqueios.']]],
 ['ritmo','Projectos','ChartLine','Estimativas e progresso','',['cycle']],
 ['eventos','Projectos','CalendarDays','Preparar eventos','',['meetings']],
 ['decisao','Assistência','Moon','Sugestões e foco','',['today','focus']],
 ['assistente','Assistência','Sparkles','Assistente','O botão flutuante abre a conversa a partir do trabalho. O contador assinala sugestões pendentes.',['dock','wide','suggest','reply'],[
  ['Painel e página inteira','No computador, o painel ocupa até 410 px. Expandir ou voltar ao painel conserva projecto, mensagens e rascunho. No telemóvel, ocupa a largura disponível.'],
  ['Composição','Disponibiliza perguntas iniciais, campo de texto e projecto activo. Sem texto, o envio fica desactivado. Enter envia e Shift + Enter cria uma linha.'],
  ['Fontes e decisões','As respostas incluem ligações a tarefas e vistas do projecto. Uma sugestão apresenta evidências e opções de decisão. O utilizador confirma qualquer alteração.'],
  ['Histórico','Separa conversas e actividade. Ao mudar de projecto, apresenta as conversas desse projecto e conserva o rascunho de cada contexto.']]],
 ['ajuda','Assistência','CircleHelp','Ajuda e tour','O menu da conta e a pesquisa dão acesso ao centro de ajuda, aos atalhos e ao tour.',['help','keys','tour','tourFlow'],[
  ['Centro de ajuda','Filtra perguntas enquanto se escreve. Oferece ligações às áreas referidas e uma resposta explícita quando não encontra resultados.'],
  ['Tour guiado','Destaca o alvo e mostra um passo de cada vez. Avançar, recuar e sair são acções explícitas. Ao sair, recupera o contexto e a posição de leitura. Os passos dependem do projecto e da metodologia.']]],
 ['sync','Referência','RefreshCw','Integrações e falhas','',['links','alerts']],
 ['mapa','Referência','ListChecks','Mapa de requisitos','Cada ligação aponta para o padrão visual principal. A cobertura descreve a interface. Os exemplos usam dados fictícios e operações locais.']
]
