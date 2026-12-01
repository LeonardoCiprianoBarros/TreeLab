# TreeLab — Laboratório Interativo de Árvores AVL

Recurso Educacional Digital (RED) desenvolvido no contexto da disciplina Educação em Computação, em 2026. Desenvolvido por Leonardo Barros, com licenciamento aberto para disponibilização como Recurso Educacional Aberto (REA).

## Público-alvo e objetivo de aprendizagem

Estudantes de graduação em Computação e áreas afins, especialmente em disciplinas de Estruturas de Dados. O recurso busca apoiar a compreensão da altura dos nós, do fator de balanceamento e da identificação e aplicação das rotações de árvores AVL.

## Módulos

- **Aprender:** conceitos, cálculo de altura, fator de balanceamento, quatro casos de rotação e regra de transferência de subárvores.
- **Visualizar:** quatro demonstrações guiadas de rotação (LL, RR, LR e RL), mais dois exemplos de transferência de subárvores. Inclui cálculos, setas, animações e verificação do equilíbrio.
- **Praticar:** dez questões fixas, com feedback, pontuação e resumo de desempenho. Os resultados não são persistidos entre sessões.

Convenção: altura da árvore vazia = −1; altura da folha = 0; FB = altura esquerda − altura direita.

## Como utilizar

Abra `index.html` em um navegador. Os três arquivos `index.html`, `style.css` e `script.js` devem permanecer na mesma pasta. Também é possível usar a extensão Live Server do VS Code. Não é necessário banco de dados, cadastro ou dependências externas.

Em sala de aula, o professor pode utilizar o recurso para introdução conceitual, demonstração guiada das rotações ou prática individual. O aluno pode avançar no próprio ritmo e repetir os exemplos.

## Como adaptar

- `index.html`: estrutura e conteúdo textual.
- `style.css`: identidade visual, apresentação e responsividade.
- `script.js`: exemplos, diagramas, animações, questões e feedback.

Professores podem baixar ou copiar o repositório, alterar os exemplos, adaptar a linguagem, traduzir os materiais e criar novas questões, respeitando as licenças abaixo. Mantenha a atribuição e indique alterações no conteúdo educacional.

## Licenciamento

O licenciamento adotado é CC BY 4.0 para textos didáticos, exemplos, questões, feedback e diagramas educacionais; MIT para a implementação de software (HTML estrutural, CSS e JavaScript, excluídos os conteúdos educacionais abrangidos pela CC BY 4.0).

- Conteúdo educacional: [Creative Commons Atribuição 4.0 Internacional](https://creativecommons.org/licenses/by/4.0/deed.pt-br). Consulte `LICENSE-CONTENT.md`.
- Código: licença MIT. Consulte `LICENSE`.

Atribuição sugerida: *TreeLab — Laboratório Interativo de Árvores AVL*, Leonardo Barros, 2026, CC BY 4.0. Ao republicar, acrescente o endereço de origem e indique eventuais alterações.

Antes de publicar, confirme a titularidade e a autorização de licenciamento dos materiais. Não é necessário inserir dados pessoais de contato.

## Avaliação e limitações

O projeto oferece exemplos guiados e questões fixas; não inclui inserção livre de valores ou remoção de nós. Os testes técnicos relatados durante o desenvolvimento não constituem uma avaliação de eficácia pedagógica. Não foi realizada avaliação formal com estudantes. A compatibilidade em diferentes dispositivos físicos ainda deve ser verificada.

## Publicação no GitHub Pages

Crie um repositório público, envie os arquivos desta pasta para a raiz do repositório e configure Settings → Pages → Deploy from a branch → main → /(root). Salve e confira o endereço exibido pelo GitHub após a publicação. O site ainda não foi publicado por este pacote.
