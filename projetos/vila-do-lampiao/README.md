# Vila do Lampião

Pacote de arte para montar o mapa explorável. As construções e os objetos
são PNGs separados com transparência. O arquivo `assets.json` lista os
tamanhos e as âncoras sugeridas, em pixels. Nos sprites, a âncora fica
próxima aos pés. Use-a para posicionar e ordenar os personagens e objetos
por profundidade.

## Animação

- **Jogador** · folha de 384 × 288, em quadros de 96 × 96.
  As colunas são baixo, esquerda, direita e cima. As linhas são a
  pose parada e os dois passos do ciclo.
- **Água** · quatro quadros horizontais de 64 × 64, com velocidade
  sugerida de 5 quadros por segundo.
- **NPCs** · uma pose estática por personagem.

## Tela cheia

A arte conserva o estilo pixel art. Para preservar os contornos e evitar
borrões, desenhe o Canvas com `imageSmoothingEnabled = false` e aplique
`image-rendering: pixelated` se ele for escalado por CSS. Em 1920 × 1080,
uma área lógica de 960 × 540 permite ampliar a cena exatamente 2×.
Em janelas com outras proporções, ajuste o enquadramento da câmera
ou use margens para preservar uma escala inteira.

A geometria do mapa, as colisões e os diálogos estão em `village.js`.

## Jogar

Abra `/Portfolio/projetos/vila-do-lampiao/` pelo servidor do Portfólio
(`npm run dev` na raiz). O jogo usa Canvas 2D e JavaScript, com os assets
locais e sem instalação de dependências.

Use WASD ou as setas para andar e E para conversar com o morador próximo.
Durante o diálogo, E avança a conversa e Esc fecha a janela. O botão no
canto superior abre tela cheia onde houver suporte. As setas e o botão
de conversa na tela atendem dispositivos com toque.
