# Vila do Lampião

O cenário usa a arte aprovada de 1672 × 941 preparada em 3344 × 1882
para telas maiores. Só foram
retocados o personagem original, os marcadores e a interface impressa,
que são desenhados pelo jogo. A árvore da praça, duas copas e Tomás são
camadas separadas da pintura. Tomás fica na margem leste para manter o
tablado da ponte livre.
A posição dos moradores, os polígonos transitáveis e as silhuetas de
primeiro plano são definidos em `village.js`. As colisões acompanham o
contorno das ruas e da ponte. Ao encontrar uma borda inclinada, o passo
pode acompanhar a rua. Bento pode ser chamado da rua. Afonso atende na frente da banca.

Os arquivos em `assets/` incluem as peças separadas da etapa de criação.
`assets.json` lista suas dimensões e âncoras. O jogo carrega a pintura,
os retratos e as poses do personagem jogável. A folha de caminhada tem
quadros de 192 × 192. As colunas são baixo, esquerda, direita e cima, e as
linhas são a pose parada e os dois passos.

O Canvas desenha o cenário na resolução da tela com suavização. Em
janelas estreitas, a câmera segue o personagem e ajusta o enquadramento
para preservar as proporções do mapa. A água, os vagalumes, as copas
e a oscilação das luminárias seguem a preferência de movimento reduzido.

## Jogar

Abra `/Portfolio/projetos/vila-do-lampiao/` pelo servidor do Portfólio
(`npm run dev` na raiz). O jogo usa Canvas 2D e JavaScript, com os assets
locais e sem instalação de dependências.

Use WASD ou as setas para andar e E para conversar com o morador próximo.
Durante o diálogo, E avança a conversa e Esc fecha a janela. O botão no
canto superior abre tela cheia onde houver suporte. As setas e o botão
de conversa na tela atendem dispositivos com toque.

Os títulos e os controles usam Silkscreen, distribuída sob a SIL Open Font
License. A fonte e a licença estão em `assets/ui/`.
