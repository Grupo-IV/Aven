# Aven · Design System v1.0

Abre [o catálogo](index.html) no navegador. O ficheiro funciona por si só, incluindo os exemplos interactivos. Para adicionar o kit ao repositório, extrai a pasta `design-system/` para dentro de `docs/` e mantém a sua estrutura.

## Explorar

- Em [Marca e movimento](index.html#marca), compara o primeiro acesso com o regresso. A preferência de redução de movimento do sistema é respeitada.
- Usa o controlo de tema no topo para alternar entre Claro, Escuro e Sistema. A escolha inicial é Claro. A preferência do guia é guardada localmente se o navegador o permitir.
- Em [Cor e temas](index.html#cor), escolhe uma amostra para copiar a variável CSS. Em [Ícones](index.html#icones), escolhe um símbolo para copiar o SVG.
- Em [Autenticação](index.html#acesso), escreve um e-mail fictício, abre Criar conta e regressa. O primeiro campo mantém a posição. Abre o exemplo completo para chegar à senha.
- Em [Metodologias](index.html#metodos), abre Rever impacto para examinar uma proposta de transição de Scrum para Kanban. A operação tem de ser confirmada dentro da demonstração.
- Em [Assistente](index.html#assistente), escreve um rascunho no painel e expande a conversa. A opção [Ajuda e tour](index.html#ajuda) permite comparar os percursos de Scrum e Kanban.

No catálogo, a tecla `/` foca a pesquisa. Os atalhos da aplicação actuam dentro da demonstração. A barra do exemplo permite alternar a largura disponível, repor os dados e fechar. Cada abertura começa com uma sessão isolada em memória. Usa dados fictícios. Autenticação, serviços externos e respostas do assistente são simulados.

## Organização do kit

| Local | Utilização |
|---|---|
| `index.html` | Catálogo autónomo gerado para consulta e partilha. |
| `examples.html` | Marcação mínima para integrar os componentes de base. |
| `interface/aven-tokens.json` | Fonte dos valores de cor, tipografia, dimensões, movimento e estados. `css` define os valores de base e `dark` as substituições. |
| `interface/aven-tokens.css` | Variáveis geradas a partir do JSON. |
| `interface/aven-ui.css` e `interface/patterns.css` | Controlos, superfícies, estados, quadros, selecção, guias e movimento. |
| `interface/select.js` | Melhoria progressiva dos selectores de escolha única com pesquisa por teclado e lista estilizada. |
| `sections/` | Estrutura, textos, exemplos, cenários e mapa de requisitos. |
| `interface/samples.js`, `base.css`, `catalog.css` e `catalog.js` | Comportamento e apresentação do guia. |
| `interface/sample.html` | Cópia portátil da interface usada para gerar as demonstrações. Para consulta abre o catálogo principal. |
| `brand/`, `app/`, `providers/` e `illustrations/` | Logótipos, símbolo, assinaturas para os temas, ícones da aplicação, imagens fictícias e paisagens. |
| `icons/` e `typography/` | 97 símbolos SVG, DM Sans Regular e Bold e respectivas licenças. |
| [coverage.md](coverage.md) | Correspondência entre RF01–RF35 e os padrões de interface. |

## Usar os componentes

Mantém os caminhos relativos entre `interface/` e `typography/`. Importa `aven-ui.css` uma vez e aplica `aven` ao elemento que envolve os componentes. Para o tema, usa `data-theme="light"`, `"dark"` ou `"system"` no elemento raiz. O script de selecção é opcional e actua sobre os campos existentes no carregamento.

```html
<link rel="stylesheet" href="interface/aven-ui.css">
<script defer src="interface/select.js"></script>
<main class="aven">
  <div class="av-panel">
    <label for="resumo" class="av-label">Resumo por e-mail</label>
    <select class="av-field" id="resumo">
      <option>Desactivado</option>
      <option selected>Diário</option>
      <option>Semanal</option>
    </select>
  </div>
</main>
```

Usa `--aven-primary` no texto de destaque e `--aven-solid` no fundo do botão primário. No tema claro, cartões, campos e diálogos usam branco. Em ambos os temas, combina estado, ícone e texto. Um bloqueio é independente da coluna da tarefa. Nas acções de risco, mostra o alcance e a forma de recuperação antes da confirmação.

## Editar e gerar

Edita `sections/guide.mjs` para mudar organização e orientações. Os exemplos reutilizam a interface através de `sections/scenarios.mjs`. Cada cenário define um título, uma rota, uma acção opcional e a metodologia do projecto. Para regenerar o catálogo, executa na pasta do kit com Node.js 20 ou superior, sem instalar pacotes.

```sh
node generate.mjs
```

Para actualizar também a interface das demonstrações a partir de uma exportação portátil compatível, passa o caminho do ficheiro como argumento. O comando actualiza `interface/sample.html`, o catálogo, o CSS de tokens e o mapa de cobertura.

```sh
node generate.mjs ../prototype/offline/Aven-Offline.html
```

O gerador adapta a navegação e o armazenamento da amostra para que as experiências não afectem a sessão do produto. Os componentes de base e as demonstrações têm estilos próprios. Ao alterar cores ou regras, verifica ambos. O guia impresso está disponível através da opção Imprimir no computador.

## Acessibilidade e licenças

Verifica teclado, foco após fechar janelas, leitura por tecnologia assistiva, zoom, rótulos extensos e larguras pequenas. Oferece sempre Alterar estado como alternativa ao arrastamento. Os exemplos permitem explorar a experiência, mas a autorização da operação e a persistência pertencem à aplicação.

Mantém [a licença da DM Sans](typography/OFL.txt) e [a licença dos ícones Lucide](icons/lucide-license.txt) junto dos recursos. As marcas Google e GitHub pertencem aos respectivos titulares. Os retratos de exemplo são fictícios.
