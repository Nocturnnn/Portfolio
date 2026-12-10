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
const cenasAnimadas = document.querySelectorAll(".hero, .ritual");
let entrada;
let quadro = 0;

function atualizarParallax() {
  quadro = 0;
  for (const cena of cenasAnimadas) {
    const { top, bottom } = cena.getBoundingClientRect();
    if (bottom > 0 && top < innerHeight) {
      const deslocamento = Math.max(-14, Math.min(14, -top * .028));
      cena.style.setProperty("--drift", `${deslocamento}px`);
    }
  }
}

function agendarParallax() {
  if (!quadro) quadro = requestAnimationFrame(atualizarParallax);
}

function ajustarMovimento() {
  if (movimento.matches) {
    document.documentElement.classList.add("motion");
    entrada = new IntersectionObserver((registros) => {
      for (const registro of registros) {
        if (registro.isIntersecting) {
          registro.target.classList.add("is-visible");
          entrada.unobserve(registro.target);
        }
      }
    }, { threshold: .12 });
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((elemento) => entrada.observe(elemento));
    addEventListener("scroll", agendarParallax, { passive: true });
    addEventListener("resize", agendarParallax);
    agendarParallax();
    return;
  }

  document.documentElement.classList.remove("motion");
  entrada?.disconnect();
  removeEventListener("scroll", agendarParallax);
  removeEventListener("resize", agendarParallax);
  cancelAnimationFrame(quadro);
  quadro = 0;
  for (const cena of cenasAnimadas) cena.style.removeProperty("--drift");
}

if ("IntersectionObserver" in window) {
  ajustarMovimento();
  movimento.addEventListener("change", ajustarMovimento);
}
