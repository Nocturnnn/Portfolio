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

const contato = document.querySelector("#mensagem");
const newsletter = document.querySelector("#newsletter");

function prepararEmail(formulario, assunto, corpo, status) {
  const destinatario = formulario.getAttribute("action");
  const parametros = `subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
  const rascunho = document.createElement("a");
  rascunho.href = `${destinatario}?${parametros}`;
  rascunho.target = "_blank";
  rascunho.rel = "noopener";
  rascunho.textContent = "Abrir rascunho novamente";
  status.replaceChildren("Rascunho preparado. Confirme o envio no aplicativo de e-mail. ", rascunho);
  rascunho.click();
}

contato.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const dados = new FormData(contato);
  const corpo = `Nome: ${dados.get("nome")}\r\nE-mail: ${dados.get("email")}\r\n\r\n${dados.get("mensagem")}`;
  prepararEmail(contato, "Contato — Entre Mundos", corpo, document.querySelector("#contato-status"));
});

newsletter.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const email = new FormData(newsletter).get("email");
  const corpo = `Gostaria de receber novidades sobre Entre Mundos.\r\n\r\nE-mail: ${email}`;
  prepararEmail(newsletter, "Pedido de inscrição — Entre Mundos", corpo, document.querySelector("#newsletter-status"));
});

const movimento = matchMedia("(prefers-reduced-motion: no-preference)");
const raiz = document.documentElement;
const cenasAnimadas = [...document.querySelectorAll(".scene")];
const controleMovimento = document.querySelector("#movimento");
let pausado = false;
let animando = false;
let entrada;
let quadro = 0;

function atualizarParallax() {
  quadro = 0;
  const alturaVisivel = innerHeight;
  const distanciaDaPagina = Math.max(1, raiz.scrollHeight - alturaVisivel);
  const progresso = Math.max(0, Math.min(1, scrollY / distanciaDaPagina));
  const amplitude = Math.min(62, innerWidth * .07);
  const posicoes = animando ? cenasAnimadas.map((cena) => cena.getBoundingClientRect()) : [];

  raiz.style.setProperty("--page-progress", progresso.toFixed(4));
  for (const [indice, { top, bottom, height }] of posicoes.entries()) {
    if (bottom < -80 || top > alturaVisivel + 80) continue;
    const fase = (alturaVisivel - height - top * 2) / (alturaVisivel + height);
    const deslocamento = Math.max(-1, Math.min(1, fase)) * amplitude;
    cenasAnimadas[indice].style.setProperty("--travel", `${deslocamento.toFixed(2)}px`);
  }
}

function agendarParallax() {
  if (!quadro) quadro = requestAnimationFrame(atualizarParallax);
}

function ajustarMovimento() {
  animando = movimento.matches && !pausado;
  raiz.classList.toggle("motion", animando);
  controleMovimento.hidden = !movimento.matches;
  controleMovimento.textContent = pausado ? "Retomar animações" : "Pausar animações";
  entrada?.disconnect();

  if (animando) {
    entrada = new IntersectionObserver((registros) => {
      for (const registro of registros) {
        if (registro.isIntersecting) {
          registro.target.classList.add("is-visible");
          entrada.unobserve(registro.target);
        }
      }
    }, { threshold: .12 });
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((elemento) => entrada.observe(elemento));
  } else {
    for (const cena of cenasAnimadas) cena.style.removeProperty("--travel");
  }
  agendarParallax();
}

addEventListener("scroll", agendarParallax, { passive: true });
addEventListener("resize", agendarParallax);
addEventListener("load", agendarParallax);
agendarParallax();

if ("IntersectionObserver" in window) {
  controleMovimento.addEventListener("click", () => {
    pausado = !pausado;
    ajustarMovimento();
  });
  ajustarMovimento();
  movimento.addEventListener("change", ajustarMovimento);
}
