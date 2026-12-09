# Vila do Lampião

O mapa usa a arte aprovada de 1672 × 941 como cenário principal. Só foram
retocados o personagem original, os marcadores e a interface impressa,
que são desenhados pelo jogo. Os NPCs parados fazem parte do cenário.
A posição dos moradores, as colisões, as máscaras de primeiro plano e os
diálogos são definidos em `village.js`.

Os arquivos em `assets/` incluem as peças separadas da etapa de criação.
`assets.json` lista suas dimensões e âncoras. O jogo carrega a pintura,
os retratos e as poses do personagem jogável. A folha de caminhada tem
quadros de 96 × 96. As colunas são baixo, esquerda, direita e cima, e as
linhas são a pose parada e os dois passos.

O Canvas desenha o cenário na resolução da tela com suavização. Em
janelas estreitas, a câmera segue o personagem e ajusta o enquadramento
para preservar as proporções do mapa.

## Jogar

Abra `/Portfolio/projetos/vila-do-lampiao/` pelo servidor do Portfólio
(`npm run dev` na raiz). O jogo usa Canvas 2D e JavaScript, com os assets
locais e sem instalação de dependências.

Use WASD ou as setas para andar e E para conversar com o morador próximo.
Durante o diálogo, E avança a conversa e Esc fecha a janela. O botão no
canto superior abre tela cheia onde houver suporte. As setas e o botão
de conversa na tela atendem dispositivos com toque.
