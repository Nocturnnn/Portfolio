const cartas = [
  ["A Lua", "Que parte desta situação parece diferente quando você dá tempo à dúvida?"],
  ["O Enforcado", "Que resposta aparece quando você muda o ponto de vista?"],
  ["A Estrela", "Qual gesto pequeno poderia devolver espaço à esperança?"],
  ["A Sacerdotisa", "O que você já percebeu, mas ainda não encontrou palavras para dizer?"],
];

let cartaAtual = -1;
function revelarCarta() {
  const deslocamento = 1 + Math.floor(Math.random() * (cartas.length - 1));
  cartaAtual = cartaAtual < 0
    ? Math.floor(Math.random() * cartas.length)
    : (cartaAtual + deslocamento) % cartas.length;
  const [titulo, reflexao] = cartas[cartaAtual];
  document.querySelector("#carta").textContent = titulo;
  document.querySelector("#reflexao").textContent = reflexao;
}

for (const botao of document.querySelectorAll("[data-open]")) {
  botao.addEventListener("click", () => {
    const dialogo = document.getElementById(botao.dataset.open);
    if (dialogo.id === "leitura") revelarCarta();
    dialogo.showModal();
  });
}
document.querySelector("#outra").addEventListener("click", revelarCarta);

document.querySelector("#mensagem").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const dados = new FormData(evento.currentTarget);
  const status = document.querySelector("#status");
  const texto = [dados.get("nome"), dados.get("email"), "", dados.get("mensagem")].join("\n");
  try {
    await navigator.clipboard.writeText(texto);
    status.textContent = "Mensagem copiada. Cole-a no aplicativo de sua escolha.";
  } catch {
    status.textContent = "A cópia automática está indisponível. Você ainda pode selecionar e copiar o texto.";
  }
});
