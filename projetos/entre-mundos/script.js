for (const botao of document.querySelectorAll("[data-open]")) {
  botao.addEventListener("click", () => {
    const dialogo = document.getElementById(botao.dataset.open);
    dialogo.showModal();
  });
}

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
  prepararEmail(contato, "Contato — NYX", corpo, document.querySelector("#contato-status"));
});

newsletter.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const email = new FormData(newsletter).get("email");
  const corpo = `Gostaria de receber novidades sobre NYX.\r\n\r\nE-mail: ${email}`;
  prepararEmail(newsletter, "Pedido de inscrição — NYX", corpo, document.querySelector("#newsletter-status"));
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
  const secaoContato = contato.closest("section");
  const visibilidadeMinima = .1;
  const observadorContato = new IntersectionObserver(([registro]) => {
    secaoContato.classList.toggle("fog-visible", registro.intersectionRatio >= visibilidadeMinima);
  }, { threshold: visibilidadeMinima });
  observadorContato.observe(secaoContato);

  controleMovimento.addEventListener("click", () => {
    pausado = !pausado;
    ajustarMovimento();
  });
  ajustarMovimento();
  movimento.addEventListener("change", ajustarMovimento);
}
