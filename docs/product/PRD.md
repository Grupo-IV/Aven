# Aven · Product Requirements Document

[Resumo](#1-resumo-executivo) · [Utilizadores](#2-utilizadores-e-responsabilidades) · [MVP](#3-âmbito-do-mvp) · [Experiência](#4-experiência-de-utilização) · [Requisitos funcionais](#5-requisitos-funcionais) · [Regras](#6-regras-de-negócio) · [Qualidade](#7-requisitos-não-funcionais) · [Aceitação](#8-cenários-de-aceitação) · [Piloto](#9-piloto-e-decisão-de-lançamento) · [Riscos](#10-riscos-e-dependências)

## 1. Resumo executivo

O Aven é uma aplicação web que ajuda equipas de desenvolvimento a manter o quadro do projecto actualizado. Reúne o plano de trabalho, as evidências do GitHub e os compromissos da equipa. Quando detecta uma diferença entre o trabalho realizado e o estado registado, apresenta a evidência e pede uma decisão a quem tem autorização para agir.

**Problema.** Um programador integra código, discute os testes numa reunião e volta à IDE. A tarefa continua «Em progresso». Antes da reunião seguinte, alguém precisa de consultar o repositório, perguntar o que falta e corrigir o quadro. Esse esforço repete-se a cada entrega e aumenta quando os membros participam em vários projectos.

**Público inicial.** A primeira equipa a utilizar o Aven será o Grupo IV do ISPTEC. Os seus membros conciliam aulas, prazos académicos e desenvolvimento de software. Precisam de adaptar a frequência das reuniões e de perceber o que mudou entre sessões de trabalho.

**Objectivo do piloto.** Reduzir os minutos gastos por item na manutenção do quadro, mantendo ou melhorando a exactidão dos estados. A equipa avaliará os dois resultados em conjunto, durante dois Sprints comparáveis.

### Uma decisão típica

> **A tarefa AV-24 · Recuperar acesso está pronta para validação?**
>
> O GitHub registou a integração do PR #42. A Issue #31 continua aberta e falta confirmar o envio do e-mail de recuperação.
>
> **Passar para validação** · **Manter em progresso**

A pessoa responsável pode abrir a tarefa, consultar as fontes e decidir. Se escolher a validação, o Aven regista a decisão e mantém o teste pendente visível. A tarefa só entra no Incremento, o conjunto de trabalho concluído e utilizável, depois de a equipa verificar os critérios de conclusão.

## 2. Utilizadores e responsabilidades

| Quem | O que precisa de fazer |
| --- | --- |
| Membro da equipa | Ver as prioridades do dia em vários projectos, executar tarefas, anexar evidências e comunicar bloqueios. |
| Product Owner | Definir o objectivo do produto, ordenar o Product Backlog e acompanhar o valor entregue. |
| Scrum Master | Identificar impedimentos, facilitar eventos e rever com a equipa as adaptações ao Scrum. |
| Pessoa com permissão de validação | Conferir critérios e evidências, aprovar a conclusão ou devolver a tarefa para correcção. |
| Administrador do projecto | Gerir membros, permissões, integrações, metodologia e ciclo de vida do projecto. |

Uma pessoa pode acumular responsabilidades ou desempenhar papéis diferentes em cada projecto. A administração exige permissão própria. Por exemplo, um Product Owner pode ordenar o backlog sem poder remover membros.

## 3. Âmbito do MVP

**O MVP cobre um Sprint completo em Scrum**, desde a definição do objectivo até à verificação do Incremento. A equipa poderá trabalhar manualmente, associar Issues ou importar um GitHub Project. A aplicação web deve funcionar em computador, tablet e telemóvel. O quadro e a validação manual continuam disponíveis se uma integração falhar.

O piloto mede quanto custa manter o quadro actualizado. Usar o mesmo método nos dois Sprints permite avaliar o efeito do Aven sem introduzir, em simultâneo, uma mudança no processo da equipa.

| Prioridade | Âmbito proposto | Critério de entrega |
| --- | --- | --- |
| P0 · 20 requisitos | Conta, projecto, equipa, contexto, Scrum adaptável, execução, Incremento, evidências do GitHub, sugestões e histórico. | A equipa consegue completar e auditar um Sprint com e sem GitHub. |
| P1 · 15 requisitos | Acesso externo, importação, sincronização, foco, estimativas, assistência, personalização, ajuda e arquivo reversível. | A equipa consegue gerir o trabalho entre serviços e recuperar o contexto de uma decisão. |
| P2 · 4 requisitos | Kanban, Scrumban, mudança de metodologia, limites de trabalho em curso e eliminação recuperável. | Entrega posterior ao MVP, sujeita a ensaios de migração e recuperação. |

**P0 e P1 constituem os 35 requisitos funcionais do MVP.** A prioridade define a ordem de execução. Os quatro requisitos P2 ficam fora da aceitação do piloto.

Também ficam fora do primeiro lançamento as aplicações nativas, extensões de IDE, instalação privada, autenticação institucional, perfis públicos e bloqueio de aplicações. O Aven exclui a vigilância da actividade individual, a classificação de pessoas e a aprovação autónoma de tarefas.

## 4. Experiência de utilização

| Necessidade | Percurso no Aven |
| --- | --- |
| Organizar o dia | Em **O meu dia**, o membro consulta tarefas, eventos e decisões pendentes. **As minhas tarefas** e **Calendário** permitem filtrar por projecto. |
| Mudar de contexto | **Todos os projectos** apresenta papéis, progresso, bloqueios e ligação ao GitHub. O membro pode consultar o resumo do projecto activo ou escolher outro em **Os meus projectos**. |
| Preparar a próxima entrega | Em **Trabalho**, o Product Owner ordena o Product Backlog. A equipa selecciona itens para o Sprint Backlog, acompanha-os no quadro e consulta o Incremento validado. |
| Acompanhar o Sprint | **Sprint** reúne objectivo, progresso, Sprint Planning, Daily Scrum, Sprint Review e Sprint Retrospective. A equipa pode adaptar os horários à disponibilidade dos membros. |
| Rever uma sugestão | O membro consulta a tarefa e a fonte, decide ou encaminha a sugestão. Pode consultar o resultado no histórico do projecto. |
| Administrar o projecto | Em **Equipa**, o administrador gere responsabilidades e convites. Em **Definições**, revê contexto, metodologia e integrações e pode arquivar o projecto. |

O Design System define a apresentação visual, as animações e o comportamento dos componentes. O PRD especifica os resultados que a pessoa deve conseguir alcançar.

## 5. Requisitos funcionais

Cada identificador designa um comportamento verificável e pode ser associado a uma Issue do projecto.

### 5.1 Conta, equipa e projectos

| ID | Prioridade | Comportamento esperado |
| --- | --- | --- |
| RF01 | P0 | Criar conta com nome, e-mail e senha, preservando o e-mail já indicado no início de sessão. Iniciar sessão por e-mail seguido de senha, terminar a sessão e recuperar o acesso por ligação temporária de uso único. |
| RF02 | P0 | Criar um projecto, configurar o contexto e rever a proposta de trabalho. Permitir retomar o rascunho e exigir confirmação para activar. |
| RF03 | P0 | Convidar por ligação, alterar permissões e remover membros. A remoção revoga o acesso ao projecto. |
| RF05 | P0 | Atribuir e consultar as responsabilidades de cada membro no projecto e na metodologia. |
| RF10 | P1 | Associar Google ou GitHub à conta e entrar com o fornecedor escolhido. Solicitar autorização separada para aceder a repositórios ou calendários. |
| RF16 | P0 | Alternar entre a vista pessoal consolidada e a área colectiva do projecto, mantendo visível o contexto activo. |
| RF23 | P0 | Listar, pesquisar e abrir apenas os projectos acessíveis à pessoa autenticada. |
| RF33 | P1 | Editar dados e fotografia em Perfil e segurança, usar a imagem de uma conta associada ou repor a imagem local. Disponibilizar os temas Claro, Escuro e Sistema em Preferências, com Claro por omissão. |
| RF37 | P0 | Editar o contexto de um projecto activo. Validar dimensão, disponibilidade e fuso, mostrar eventos afectados e permitir confirmar ou cancelar. |
| RF38 | P1 | Arquivar e reactivar um projecto com permissão administrativa. Preservar membros, tarefas, ligações e histórico e registar ambas as operações. |

### 5.2 Planeamento, execução e entrega

| ID | Prioridade | Comportamento esperado |
| --- | --- | --- |
| RF04 | P0 | Configurar a duração dos Sprints, a frequência dos eventos e as práticas Scrum acordadas pela equipa. |
| RF06 | P0 | Criar, consultar, editar e ordenar itens do Product Backlog, incluindo critérios de aceitação. |
| RF07 | P0 | Definir objectivo, datas e itens do Sprint. Permitir iniciar, acompanhar, encerrar e consultar o ciclo. |
| RF08 | P0 | Alterar responsável, prazo, estado e detalhes da tarefa. Registar evidências, bloqueios e a respectiva resolução. |
| RF09 | P0 | Verificar os critérios de conclusão e identificar o destino de cada item antes de encerrar o Sprint. Devolver trabalho incompleto ao backlog com o seu histórico. |
| RF24 | P0 | Mover cartões por arrastamento ou pelo controlo Alterar estado, com as mesmas regras para rato, teclado e toque. Explicar cada transição recusada. |
| RF26 | P1 | Refinar itens e permitir uma estimativa positiva ou a ausência de estimativa. |
| RF27 | P1 | Apresentar trabalho restante por data. Se faltarem estimativas, usar o número de itens em toda a série. Assinalar lacunas de medição. |
| RF31 | P0 | Adaptar práticas e cerimónias, registando o motivo, o impacto, quem aprovou e a data de revisão. |
| RF32 | P0 | Mostrar no Incremento apenas os itens elegíveis e permitir consultar os critérios, a revisão e as evidências de cada entrega. |

### 5.3 Integrações, agenda e comunicações

| ID | Prioridade | Comportamento esperado |
| --- | --- | --- |
| RF11 | P0 | Ligar uma Issue de um repositório autorizado a um item existente. Repetir a associação mantém uma única ligação. |
| RF12 | P0 | Receber alterações de Issues e Pull Requests (PR), identificar entregas repetidas e mostrar a evidência no item associado, com origem e instante. |
| RF13 | P1 | Pré-visualizar a importação de GitHub Projects, mapear campos e confirmar a operação. Na sincronização, comparar edições concorrentes e pedir uma escolha explícita. |
| RF14 | P0 | Criar, consultar e editar eventos internos com horário, fuso e participantes, mesmo sem calendário externo. |
| RF15 | P1 | Sincronizar eventos autorizados com o Google Calendar. Respeitar fusos horários, apresentar conflitos e permitir repetir envios falhados sem duplicar eventos. |
| RF18 | P1 | Escolher tipos de aviso, canais e horários. Permitir resumo por e-mail diário, semanal ou desactivado segundo o fuso pessoal. |
| RF19 | P0 | Disponibilizar avisos internos e histórico de actividade com autor, momento, origem e resultado de cada decisão. |
| RF25 | P1 | Durante o modo foco, reter avisos normais do Aven e respeitar excepções explícitas. Ao terminar, emitir no máximo um resumo das pendências, conforme as preferências. |
| RF28 | P1 | Preparar a pauta e a lista de verificação de cada ocorrência de um evento Scrum sem alterar as restantes. |

### 5.4 Assistente e ajuda

| ID | Prioridade | Comportamento esperado |
| --- | --- | --- |
| RF17 | P0 | Apresentar a tarefa com ligação aos detalhes, factos, fontes, interpretação e decisão pedida. Permitir aceitar, recusar ou encaminhar a sugestão e registar o resultado. |
| RF20 | P1 | Responder com dados autorizados do projecto seleccionado, citar as fontes e indicar quando a informação é insuficiente. |
| RF21 | P1 | Resumir objectivo, progresso, impedimentos e pendências do Sprint, permitindo consultar os itens que sustentam o resumo. |
| RF22 | P1 | Mostrar as práticas previstas, as adaptações aprovadas e os desvios observáveis ao nível da equipa. |
| RF34 | P1 | Oferecer ajuda pesquisável, lista de atalhos e visita guiada contextual, com avanço, recuo, saída e reinício pelo menu da conta ou pela pesquisa. |
| RF35 | P1 | Consultar pendências e abrir o assistente sem abandonar a tarefa actual. Alternar entre painel e página inteira preservando a conversa e o rascunho da sessão. Separar sugestões e histórico por projecto. |

### 5.5 Depois do MVP

| ID | Prioridade | Comportamento esperado |
| --- | --- | --- |
| RF29 | P2 | Permitir que a pessoa autorizada altere a metodologia de qualquer projecto em Definições após analisar o impacto e confirmar a operação. |
| RF30 | P2 | Disponibilizar Scrum, Kanban e Scrumban na criação e na mudança de perfil. Preservar configurações e histórico para recuperação. |
| RF36 | P2 | Configurar ou desactivar limites de trabalho em curso (WIP) em Kanban e Scrumban. Impedir entradas acima do limite e permitir a saída de trabalho existente. |
| RF39 | P2 | Exigir permissão e confirmação pelo nome exacto para mover um projecto para o Lixo. Permitir restaurá-lo durante a retenção e preservar os recursos externos. |

## 6. Regras de negócio

### 6.1 Estado e conclusão do trabalho

O fluxo de referência é **Por iniciar → Em progresso → Em validação → Concluído**. Cada tarefa tem um único estado. O bloqueio é uma condição adicional que impede a conclusão. Uma tarefa devolvida para correcção regressa a **Em progresso** com o motivo registado.

A equipa configura e mantém o histórico da **Definição de Concluído**, o conjunto de condições comuns a todas as entregas. Para integrar o Incremento, cada item deve estar concluído, sem bloqueios, com critérios de aceitação cumpridos, revisão confirmada e evidências válidas. Se uma condição deixar de se verificar, o item sai da vista actual e o histórico mantém-se.

A adaptação de uma prática Scrum (RF31) mantém o método activo. Se a equipa passar de cinco reuniões semanais para três, deve poder verificar o calendário resultante, a justificação e a data de revisão. Uma alteração de frequência mantém os registos das reuniões realizadas.

### 6.2 Sugestões e informação externa

- Um PR pode abranger vários itens. Cada relação exige uma ligação explícita. A coincidência de títulos é insuficiente.
- O Aven distingue o facto observado da interpretação. Uma decisão com efeito exige confirmação humana e nova verificação de acesso e do estado da tarefa. Uma sugestão desactualizada deve ser revista antes de produzir efeitos.
- A sincronização conserva origem, versão e instante observado. Perante conflito, o Aven mostra os valores local e remoto e regista a resolução escolhida.
- O modo foco controla as comunicações do Aven. Os avisos emitidos directamente pelo Google ou GitHub continuam sujeitos às preferências desses serviços.

### 6.3 Alterações ao projecto

**Contexto e arquivo no MVP (RF37 e RF38).** A dimensão prevista da equipa deve ser igual ou superior ao número de membros activos. A alteração de horários só produz efeitos depois de confirmada. Durante o arquivo, os dados ficam disponíveis para leitura pelos membros autorizados. O Aven suspende edições, sincronizações e avisos do projecto. A reactivação preserva o histórico e exige rever conflitos antes de retomar a sincronização.

### 6.4 Regras posteriores ao MVP

- **Perfis e limites (RF30 e RF36).** Kanban usa fila e quadro em fluxo contínuo, com eventos facultativos. Scrumban combina o fluxo com ciclos configuráveis. Quando activo, o limite WIP conta os itens em progresso e em validação, incluindo os bloqueados. Transferir um desses itens entre as duas etapas mantém a contagem.
- **Mudança de metodologia (RF29).** A pré-visualização identifica tarefas, estados, ciclos, eventos, estimativas e limites afectados. A equipa escolhe as correspondências. Os dados sem equivalente ficam arquivados e legíveis. Cancelar preserva o projecto. Uma edição concorrente obriga a recalcular o impacto. A confirmação guarda autor, data, motivo, mapeamento e configurações de origem e destino.
- **Recuperação (RF29 e RF39).** Antes de activar a mudança de método ou a eliminação, a equipa deve definir o prazo de retenção e demonstrar que consegue recuperar o projecto sem perder trabalho posterior. A eliminação no Aven preserva repositórios e calendários externos.

## 7. Requisitos não funcionais

As metas abaixo orientam os ensaios de aceitação. O plano de testes deve registar o ambiente, os resultados e as falhas observadas.

| ID | Qualidade | Critério de aceitação |
| --- | --- | --- |
| RNF01 | Autorização | Verificar permissões no servidor em cada operação. Recusar acesso cruzado entre projectos e acesso de membros removidos, incluindo pesquisa, assistente e tarefas em segundo plano. |
| RNF02 | Segurança | Cifrar ligações, verificar a autenticidade dos eventos recebidos e solicitar apenas os acessos necessários. A revogação impede novas operações. Omitir segredos de ecrãs, registos e pedidos externos. |
| RNF03 | Privacidade | Recolher apenas dados necessários. Com a assistência externa desactivada, nenhum conteúdo do projecto é enviado a um fornecedor de IA. |
| RNF04 | Desempenho | O percentil 95 do tempo até o quadro ficar utilizável deve ser de até 2 segundos com 100 itens e três sessões simultâneas. Medir 50 aberturas após aquecimento e registar as falhas. |
| RNF05 | Actualidade dos dados | Num lote de 100 eventos válidos, pelo menos 95 ficam visíveis até 60 segundos após a primeira recepção. Incluir novas tentativas no ensaio. |
| RNF06 | Recuperação | Após interrupção e reinício, preservar as operações confirmadas. Reprocessar uma entrega deve gerar um único efeito. |
| RNF07 | Acessibilidade | Completar os percursos críticos com teclado e leitor de ecrã, foco visível, nomes acessíveis e estados em texto. Verificar também o uso por toque e a disposição a 360 e 1280 px. |
| RNF08 | Compatibilidade | Registar os navegadores e versões suportados antes do piloto. Validar autenticação, quadro, agenda e decisões em cada combinação declarada. |
| RNF09 | Rastreabilidade | A partir de uma decisão, reconstruir o evento de origem, a evidência, o autor e o efeito produzido através de identificadores relacionados, sem expor credenciais. |

## 8. Cenários de aceitação

### 8.1 MVP

Os cenários seguintes verificam situações que cruzam vários requisitos. Cada Issue deve ainda cobrir o comportamento do respectivo RF e os critérios de qualidade aplicáveis.

| Cenário | Resultado observável | Referências |
| --- | --- | --- |
| O GitHub entrega duas vezes a integração do PR #42. | A AV-24 continua em progresso, com uma evidência e uma sugestão pendente. Confirmar a passagem para validação produz uma transição. | RF12, RF17, RNF06 |
| Dois membros decidem sobre a mesma sugestão. | A primeira decisão válida é registada. O segundo membro vê o estado actualizado e a decisão já tomada. | RF17, RF19 |
| O Sprint termina com uma tarefa bloqueada. | A tarefa volta ao Product Backlog com estado, ligações e bloqueio preservados. Fica excluída do Incremento. | RF08, RF09, RF32 |
| Um membro perde acesso enquanto tem o assistente aberto. | O Aven recusa novos pedidos desse projecto e impede a consulta das respectivas fontes ou do histórico. | RF03, RF20, RNF01 |
| Uma pessoa inicia a visita guiada com uma pergunta por enviar e sai a meio. | O Aven restaura página, posição de leitura, painel, foco e rascunho. A pergunta permanece por enviar. | RF34, RF35, RNF07 |
| A equipa propõe reunir-se três vezes por semana por causa das aulas. | A proposta mostra as ocorrências futuras afectadas. Após aprovação, o calendário reflecte os novos horários e o histórico identifica o motivo, o aprovador e a data de revisão. | RF04, RF14, RF31 |
| O administrador indica dois lugares para três membros activos e depois cancela uma alteração de fuso. | O Aven recusa a dimensão inválida e identifica os eventos afectados pela mudança de fuso. Cancelar mantém o fuso e as horas dos eventos. | RF03, RF37 |
| O administrador arquiva o projecto e depois reactiva-o. | Durante o arquivo, o quadro permanece legível e recusa edições. Na reactivação, os itens e o histórico estão intactos e os conflitos ficam visíveis antes da sincronização. | RF13, RF19, RF38 |
| Uma tarefa é alterada no GitHub e no Aven antes de sincronizar. | A equipa vê as duas versões, escolhe a que deve prevalecer e consegue consultar o resultado no histórico. | RF13, RF19 |
| Chegam três avisos normais durante uma sessão de foco com resumo activo. | Nenhum interrompe o trabalho. Ao terminar, o membro recebe um único resumo com as pendências que ainda estão abertas. | RF18, RF25 |

### 8.2 Pós-MVP

| Cenário | Resultado observável | Referências |
| --- | --- | --- |
| A equipa cancela a mudança de Scrum para Kanban e repete a operação até confirmar. | O cancelamento preserva o Sprint. Após confirmação, a equipa vê fila e quadro, sem eventos de Sprint obrigatórios, e consegue consultar o histórico do ciclo. | RF29, RF30 |
| O limite WIP é dois. Há um item bloqueado em progresso e outro em validação. | O Aven recusa o início de um terceiro item. A conclusão do segundo liberta uma vaga. | RF30, RF36 |
| O administrador indica um nome incorrecto na eliminação e depois confirma com o nome exacto. | A primeira tentativa mantém o projecto. A segunda permite recuperá-lo a partir do Lixo durante o prazo definido. Os serviços ligados preservam os seus dados. | RF39 |

## 9. Piloto e decisão de lançamento

**Entrada no piloto.** Os 35 requisitos P0 e P1, os nove requisitos não funcionais e os cenários da secção 8.1 devem passar nos ensaios antes do Sprint com o Aven. A equipa deve conseguir completar o percurso do backlog à entrega com registo manual e com evidências do GitHub. Falhas de isolamento, perda de dados ou transições sem autorização impedem o início do teste com dados da equipa.

O Grupo IV escolherá dois Sprints de duração, volume e composição semelhantes. No primeiro, usará o processo habitual. No segundo, usará o Aven. Em ambos, a equipa confrontará o estado de cada item com a pessoa responsável **antes de corrigir o quadro**.

| Indicador | Medição por Sprint | Meta |
| --- | --- | --- |
| Esforço por item | Minutos da equipa a actualizar o quadro e rever sugestões ÷ itens acompanhados | Diminuir. |
| Estados incorrectos | Itens com divergência ÷ itens verificados × 100 | Manter ou reduzir a percentagem. |
| Utilidade das sugestões | Sugestões consideradas úteis na retrospectiva ÷ sugestões avaliadas | Registar os motivos das rejeições e distinguir utilidade de aceitação. |
| Interrupções | Avisos indevidos durante o foco e resumos gerados por sessão | Zero avisos indevidos e até um resumo por sessão com pendências. |

**Critério de êxito.** O esforço por item deve diminuir e a taxa de estados incorrectos não pode aumentar. Se o esforço cair de cinco para três minutos por item, mas as divergências subirem de uma para duas em doze tarefas verificadas, o piloto falha o objectivo conjunto.

Registar os totais da equipa e os denominadores. Sem observações suficientes, indicar **Sem dados**. Se a carga ou a composição da equipa mudar substancialmente, repetir a comparação.

**Decisão de lançamento.** O Grupo IV pode alargar a utilização se cumprir a meta conjunta e os limites de interrupção, com os critérios de qualidade verificados. Se falhar uma meta, a equipa identifica a causa, corrige o fluxo afectado e repete a medição. Uma comparação inconclusiva prolonga o piloto.

## 10. Riscos e dependências

| Risco | Sinal de alerta ou dependência | Resposta e responsável proposto |
| --- | --- | --- |
| As sugestões criam trabalho adicional. | O tempo por item aumenta ou a equipa rejeita repetidamente sugestões pelo mesmo motivo. | O responsável de produto revê os motivos, elimina repetições e suspende a regra que gera ruído. |
| Acesso externo atrasado ou indisponível. | Faltam permissões do GitHub, aprovação do Google Calendar ou entrega de e-mails de teste. | A equipa de integrações valida cedo as credenciais e a revogação. Prossegue com o fluxo manual e a agenda interna e reprograma os ensaios afectados. |
| Uma sincronização perde alterações. | Existem duas versões do mesmo campo ou eventos repetidos. | A equipa de desenvolvimento identifica a origem de cada campo, suspende a escrita em conflito e testa a recuperação antes de retomar. |
| O assistente divulga dados sem autorização. | As fontes incluem itens inacessíveis ao utilizador ou o fornecedor externo retém conteúdo sem autorização. | O administrador desactiva o envio externo. A equipa verifica permissões, retenção e isolamento antes de reactivar o serviço. |
| A comparação entre Sprints é inconclusiva. | Exames, ausências ou diferenças de carga alteram o esforço disponível. | O facilitador regista a composição e o volume de trabalho e escolhe outro período comparável. |
| A entrega excede a capacidade da equipa. | O núcleo Scrum falha o ensaio previsto ou existem integrações por validar. | O Grupo IV revê as datas antes do piloto. Qualquer redução do âmbito exige decisão explícita e actualização dos critérios de aceitação. |
