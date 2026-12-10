const botaoMenu = document.querySelector(".menu-toggle");
const menuPrincipal = document.querySelector("#menu-principal");
const cabecalho = botaoMenu.closest(".top");
const menuCompacto = matchMedia("(max-width: 700px), (max-width: 950px) and (max-height: 500px) and (pointer: coarse)");

function fecharMenu() {
  botaoMenu.setAttribute("aria-expanded", "false");
}

botaoMenu.hidden = false;
botaoMenu.addEventListener("click", () => {
  botaoMenu.setAttribute("aria-expanded", String(botaoMenu.getAttribute("aria-expanded") !== "true"));
});
menuCompacto.addEventListener("change", fecharMenu);
menuPrincipal.addEventListener("click", (evento) => {
  if (evento.target.closest("a")) fecharMenu();
});
document.addEventListener("pointerdown", (evento) => {
  if (botaoMenu.getAttribute("aria-expanded") === "true" && !cabecalho.contains(evento.target)) fecharMenu();
});
cabecalho.addEventListener("keydown", (evento) => {
  if (evento.key !== "Escape" || botaoMenu.getAttribute("aria-expanded") !== "true") return;
  fecharMenu();
  botaoMenu.focus();
});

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
const indicadorRolagem = document.querySelector(".scroll-trace");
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
let medidas;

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
  const rolagem = scrollY;
  if (!medidas) {
    const alturaVisivel = innerHeight;
    medidas = {
      alturaVisivel,
      distanciaDaPagina: Math.max(1, raiz.scrollHeight - alturaVisivel),
      amplitude: Math.min(innerWidth <= 700 ? 32 : 62, innerWidth * .07),
      posicoes: cenasAnimadas.map((cena) => {
        const { top, height } = cena.getBoundingClientRect();
        return { cena, inicio: top + rolagem, altura: height };
      }),
    };
  }

  const progresso = Math.max(0, Math.min(1, rolagem / medidas.distanciaDaPagina));
  indicadorRolagem.style.setProperty("--page-progress", progresso.toFixed(4));
  if (!animando) return;

  for (const { cena, inicio, altura } of medidas.posicoes) {
    const topo = inicio - rolagem;
    if (topo + altura < -80 || topo > medidas.alturaVisivel + 80) continue;
    const fase = (medidas.alturaVisivel - altura - topo * 2) / (medidas.alturaVisivel + altura);
    const deslocamento = Math.max(-1, Math.min(1, fase)) * medidas.amplitude;
    cena.style.setProperty("--travel", `${deslocamento.toFixed(2)}px`);
    if (cena === abertura) cena.style.setProperty("--hero-scroll", Math.max(0, -topo / altura).toFixed(4));
  }
}

function agendarParallax() {
  if (!quadro) quadro = requestAnimationFrame(atualizarParallax);
}

function invalidarMedidas() {
  medidas = null;
  agendarParallax();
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
addEventListener("resize", invalidarMedidas);
addEventListener("load", invalidarMedidas);
agendarParallax();

if ("ResizeObserver" in window) {
  const observadorTamanho = new ResizeObserver(invalidarMedidas);
  for (const cena of cenasAnimadas) observadorTamanho.observe(cena);
}

if ("IntersectionObserver" in window) {
  const observadorCenas = new IntersectionObserver((registros) => {
    for (const { target, isIntersecting } of registros) target.classList.toggle("in-view", isIntersecting);
  });
  for (const cena of cenasAnimadas) observadorCenas.observe(cena);

  controleMovimento.addEventListener("click", () => {
    pausado = !pausado;
    ajustarMovimento();
  });
  ajustarMovimento();
  movimento.addEventListener("change", ajustarMovimento);
}
