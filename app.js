const BLOCOS = {
  terceiro: {
    titulo: "Rumo ao 3º ano",
    frase: "Novo nível desbloqueado: 3º ano. A rede só precisa funcionar na hora da demo.",
    perguntas: [
      "Que conhecimento de redes você já se sente à vontade para aplicar em um projeto do 3º ano?",
      "Qual assunto ou habilidade você ainda quer praticar para chegar mais preparado?",
    ],
  },
  continua: {
    titulo: "Continua no próximo semestre",
    frase: "Próximo episódio confirmado: “Professor, o pipeline rodou ontem…”",
    perguntas: [
      "Que assunto você gostaria que a gente retomasse ou aprofundasse no próximo semestre?",
      "Se pudesse escolher uma prática para abrir o próximo semestre, qual seria e por quê?",
    ],
  },
  final: {
    titulo: "Fase final concluída",
    frase: "Conquista desbloqueada: “Sobrevivi às entregas, às demos e ao ‘funcionou na minha máquina’.”",
    perguntas: [
      "Olhando para o fim do curso, o que você aprendeu comigo que pretende levar para o mercado de trabalho?",
      "Que situação de trabalho ou de processo seletivo você gostaria de ter praticado em aula antes de se formar?",
    ],
  },
};

const TURMAS = {
  "2ESPI": "terceiro", "2ESS": "terceiro",
  "2TDSPA": "continua", "2TDSPB": "continua",
  "2TDSPO": "final", "2TSCPF": "final", "2TSCPW": "final",
};

const NOTAS = [
  "Travou na tela de carregamento",
  "Foi difícil acompanhar",
  "Algumas partes funcionaram, outras precisavam de ajuste",
  "Foi uma boa experiência",
  "Curti e aprendi bastante",
  "Aprendi muito. Salvei nos favoritos",
];

const $ = (s) => document.querySelector(s);
const form = $("#form");

const radio = (nome, valor, rotulo) =>
  `<label class="opcao"><input type="radio" name="${nome}" value="${valor}"><span>${rotulo}</span></label>`;

$("#turmas").innerHTML = Object.keys(TURMAS).map((t) => radio("turma", t, t)).join("");
$("#notas").innerHTML = NOTAS.map((texto, n) => radio("nota", n, `<b>${n}</b> ${texto}`)).join("");
document.querySelectorAll(".tres").forEach((el) => {
  el.innerHTML = ["Sim", "Em parte", "Não"].map((v) => radio(el.dataset.nome, v, v)).join("");
});

// um bloco por grupo; só o da turma escolhida fica visível e habilitado
$("#bloco").innerHTML = Object.entries(BLOCOS).map(([id, b]) => `
  <fieldset class="bloco" data-bloco="${id}" hidden disabled>
    <h2>${b.titulo}</h2>
    <blockquote>${b.frase}</blockquote>
    ${b.perguntas.map((p, i) => `<div class="cartao">
      <label for="${id}_${i + 1}">${p}</label>
      <textarea id="${id}_${i + 1}" name="${id}_${i + 1}" maxlength="2000" rows="4"></textarea>
    </div>`).join("")}
  </fieldset>`).join("");

function mostrarBloco() {
  const turma = form.elements.turma.value;
  $("#perguntas").hidden = !turma;
  document.querySelectorAll("[data-bloco]").forEach((el) => {
    el.hidden = el.disabled = el.dataset.bloco !== TURMAS[turma];
  });
}

let alterado = false;
form.addEventListener("input", () => { alterado = true; });
form.addEventListener("change", (e) => {
  if (e.target.name === "turma") mostrarBloco();
  e.target.closest("fieldset")?.classList.remove("faltando");
});
addEventListener("beforeunload", (e) => { if (alterado) e.preventDefault(); });
mostrarBloco(); // o navegador pode restaurar a turma ao recarregar

function mostrarErro(texto) {
  $("#erro").textContent = texto;
  $("#erro").hidden = false;
}

async function enviar(dados) {
  // text/plain evita a pré-requisição CORS, que o Apps Script não responde
  const resposta = await fetch(window.URL_COLETOR, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(dados),
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(30000),
  });
  const json = await resposta.json();
  if (!json.ok) throw new Error(json.erro || "resposta recusada");
}

function finalizar() {
  alterado = false;
  form.hidden = true;
  $(".intro").hidden = true;
  // o GIF só é carregado depois do envio
  $("#gif").innerHTML = '<img class="gif" src="https://media.giphy.com/media/5xtDarmwsuR9sDRObyU/giphy.gif" alt="Michael Scott, de The Office, agradecendo">';
  $("#fim").hidden = false;
  $("#fim").focus();
  scrollTo(0, 0);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  $("#erro").hidden = true;
  const dados = Object.fromEntries(new FormData(form));
  const faltam = ["turma", "nota", "claros", "cumpridos"].filter((n) => !dados[n]);
  if (faltam.length) {
    faltam.forEach((n) => $(`#q-${n}`).classList.add("faltando"));
    mostrarErro("Faltou responder as perguntas obrigatórias marcadas em rosa.");
    $(`#q-${faltam[0]}`).scrollIntoView({ block: "center" });
    $(`#q-${faltam[0]} input`).focus({ preventScroll: true });
    return;
  }
  if (!window.URL_COLETOR) {
    // no seu computador, mostra a tela final para conferência; publicado, não finge que enviou
    if (["localhost", "127.0.0.1", ""].includes(location.hostname)) return finalizar();
    return mostrarErro("O envio ainda não está disponível. Avise o professor.");
  }

  const botao = $("#enviar");
  botao.disabled = true;
  botao.textContent = "Enviando…";
  try {
    await enviar(dados);
    finalizar();
  } catch (erro) {
    console.error(erro);
    mostrarErro("Não consegui confirmar o envio. Suas respostas continuam aqui: confira a internet e tente de novo.");
  } finally {
    botao.disabled = false;
    botao.textContent = "Enviar feedback";
  }
});
