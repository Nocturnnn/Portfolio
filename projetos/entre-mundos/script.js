for (const botao of document.querySelectorAll("[data-open]")) {
  botao.addEventListener("click", () => {
    const dialogo = document.getElementById(botao.dataset.open);
    dialogo.showModal();
  });
}

const contato = document.querySelector("#mensagem");
const newsletter = document.querySelector("#newsletter");
const camposContato = [...contato.querySelectorAll("input, textarea")];

function atualizarSelo() {
  contato.classList.toggle("has-writing", camposContato.some((campo) => campo.value.trim() !== ""));
}

contato.addEventListener("input", atualizarSelo);
contato.addEventListener("change", atualizarSelo);
addEventListener("pageshow", atualizarSelo);
atualizarSelo();

const constelacao = document.querySelector(".constellation-board");
const estrelas = [...constelacao.querySelectorAll("[data-member]")];
const perfis = document.querySelectorAll("#constellation-detail [data-profile]");

for (const estrela of estrelas) {
  estrela.addEventListener("click", () => {
    const membro = estrela.dataset.member;
    constelacao.dataset.active = membro;
    for (const botao of estrelas) botao.setAttribute("aria-pressed", String(botao === estrela));
    for (const perfil of perfis) perfil.hidden = perfil.dataset.profile !== membro;
  });
}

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
const abertura = document.querySelector(".hero");
const discoEclipse = abertura.querySelector(".eclipse-disc");
const controleEclipse = abertura.querySelector(".eclipse-control");
const cenasAnimadas = [...document.querySelectorAll(".scene")];
const controleMovimento = document.querySelector("#movimento");
let pausado = false;
let animando = false;
let entrada;
let quadro = 0;
let repeticaoEclipse;

if (typeof discoEclipse.animate === "function") {
  controleEclipse.hidden = false;
  controleEclipse.addEventListener("click", () => {
    repeticaoEclipse?.cancel();
    repeticaoEclipse = discoEclipse.animate([
      { translate: "-50% 0", opacity: 0 },
      { translate: "-27% 0", opacity: .78, offset: .24 },
      { translate: "0% 0", opacity: 1, offset: .5 },
      { translate: "27% 0", opacity: .78, offset: .76 },
      { translate: "50% 0", opacity: 0 },
    ], { duration: 2300, easing: "ease-in-out" });
  });
}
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
    const cena = cenasAnimadas[indice];
    const fase = (alturaVisivel - height - top * 2) / (alturaVisivel + height);
    const deslocamento = Math.max(-1, Math.min(1, fase)) * amplitude;
    cena.style.setProperty("--travel", `${deslocamento.toFixed(2)}px`);
    if (cena === abertura) cena.style.setProperty("--hero-scroll", Math.max(0, -top / height).toFixed(4));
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
    abertura.style.removeProperty("--hero-scroll");
    repeticaoEclipse?.cancel();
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
