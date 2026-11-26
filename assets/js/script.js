// Fonte de verdade da seção de atividades.
const atividades = [
  { id: 1, titulo: "Lista de Cálculo", categoria: "Atividades / Exercícios", horas: 4, prazoDias: 2, prioridade: "alta", concluida: false },
  { id: 2, titulo: "Seminário de História", categoria: "Atividades / Exercícios", horas: 6, prazoDias: 10, prioridade: "media", concluida: false },
  { id: 3, titulo: "Prova de Física", categoria: "Calendário Acadêmico", horas: 8, prazoDias: 5, prioridade: "alta", concluida: false },
  { id: 4, titulo: "Revisão em ciclos", categoria: "Sessão Pomodoro", horas: 2, prazoDias: 1, prioridade: "alta", concluida: true },
  { id: 5, titulo: "Montar cronograma do mês", categoria: "Cronograma", horas: 1, prazoDias: 14, prioridade: "baixa", concluida: false },
  { id: 6, titulo: "Leitura de artigo", categoria: "Atividades / Exercícios", horas: 3, prazoDias: 7, prioridade: "media", concluida: false }
];

let proximoId = atividades.length + 1;
let ocultarConcluidas = false;

const lista = document.querySelector("#lista-atividades");
const resumo = document.querySelector("#resumo-atividades");
const campoBusca = document.querySelector("#buscar-atividade");
const filtroPrioridade = document.querySelector("#filtrar-prioridade");
const botaoConcluidas = document.querySelector("#alternar-concluidas");
const formulario = document.querySelector("#form-cadastro-atividade");

// Funções puras exigidas pela Aula 11.
function calcularCarga(horas = 0, fator = 1) {
  return horas * fator;
}

function classificarPrazo(prazoDias) {
  if (prazoDias <= 2) return "urgente";
  if (prazoDias <= 7) return "esta-semana";
  return "tranquila";
}

function calcularResumo(itens) {
  return itens.reduce((resultado, atividade) => {
    resultado.total += atividade.horas;
    resultado.concluidas += atividade.concluida ? 1 : 0;
    return resultado;
  }, { total: 0, concluidas: 0 });
}

// Map, filter e reduce têm propósitos independentes.
const cargasCalculadas = atividades.map((atividade) => ({
  ...atividade,
  carga: calcularCarga(atividade.horas)
}));

function normalizar(texto) {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function criarItemAtividade(atividade) {
  const item = document.createElement("li");
  item.className = "item-atividade";
  item.dataset.id = String(atividade.id);

  const faixa = classificarPrazo(atividade.prazoDias);
  item.classList.add(`faixa-${faixa}`);

  const titulo = document.createElement("h3");
  titulo.textContent = atividade.titulo;

  const detalhes = document.createElement("p");
  detalhes.textContent = `${atividade.categoria} • ${atividade.horas}h • prazo: ${atividade.prazoDias} dia(s) • prioridade: ${atividade.prioridade}`;

  const rotulo = document.createElement("span");
  rotulo.className = "rotulo-faixa";
  rotulo.textContent = faixa === "urgente" ? "Urgente" : faixa === "esta-semana" ? "Esta semana" : "Tranquila";

  const concluir = document.createElement("button");
  concluir.type = "button";
  concluir.dataset.acao = "concluir";
  concluir.className = "acao-atividade";
  concluir.textContent = atividade.concluida ? "Reabrir" : "Concluir";
  concluir.setAttribute("aria-pressed", String(atividade.concluida));

  const remover = document.createElement("button");
  remover.type = "button";
  remover.dataset.acao = "remover";
  remover.className = "acao-atividade acao-remover";
  remover.textContent = "Remover";

  if (atividade.concluida) {
    titulo.classList.add("atividade-concluida");
  }

  item.append(titulo, detalhes, rotulo, concluir, remover);
  return item;
}

function obterAtividadesFiltradas() {
  const termo = normalizar(campoBusca.value.trim());
  const prioridade = filtroPrioridade.value;

  return atividades
    .filter((atividade) => termo === "" || normalizar(atividade.titulo).includes(termo))
    .filter((atividade) => prioridade === "todas" || atividade.prioridade === prioridade)
    .filter((atividade) => !ocultarConcluidas || !atividade.concluida);
}

function desenhar() {
  if (!lista || !resumo) return;

  const visiveis = obterAtividadesFiltradas();
  lista.replaceChildren(...visiveis.map(criarItemAtividade));

  const resultado = calcularResumo(visiveis);
  resumo.textContent = visiveis.length === 0
    ? "Nenhuma atividade corresponde aos filtros."
    : `${visiveis.length} atividade(s) exibida(s) • ${resultado.total}h estimadas • ${resultado.concluidas} concluída(s).`;
}

function aoEnviarFormulario(evento) {
  evento.preventDefault();

  const titulo = formulario.querySelector("#titulo-atividade");
  const categoria = formulario.querySelector("#categoria-estudo");
  const dataEntrega = formulario.querySelector("#data-entrega");
  const horas = formulario.querySelector("#horas-estimadas");
  const prioridade = formulario.querySelector('input[name="prioridade"]:checked');

  if (!titulo || !categoria || !dataEntrega || !horas || !prioridade) return;
  if (!titulo.value.trim() || !categoria.value || !dataEntrega.value) return;

  const hoje = new Date();
  const prazo = new Date(`${dataEntrega.value}T12:00:00`);
  const prazoDias = Math.max(1, Math.ceil((prazo - hoje) / 86400000));
  const horasInformadas = Math.max(1, Number(horas.value) || 1);

  atividades.push({
    id: proximoId++,
    titulo: titulo.value.trim(),
    categoria: categoria.options[categoria.selectedIndex].text,
    horas: horasInformadas,
    prazoDias,
    prioridade: prioridade.value,
    concluida: false
  });

  formulario.reset();
  formulario.querySelector("#prioridade-media").checked = true;
  desenhar();
  campoBusca.focus();
}

function aoClicarNaLista(evento) {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao || !lista.contains(botao)) return;

  const item = botao.closest("li[data-id]");
  if (!item) return;

  const id = Number(item.dataset.id);
  const atividade = atividades.find((entrada) => entrada.id === id);
  if (!atividade) return;

  if (botao.dataset.acao === "concluir") {
    atividade.concluida = !atividade.concluida;
  } else if (botao.dataset.acao === "remover") {
    const indice = atividades.findIndex((entrada) => entrada.id === id);
    if (indice !== -1) atividades.splice(indice, 1);
  }

  desenhar();
}

function alternarOcultacao() {
  ocultarConcluidas = !ocultarConcluidas;
  botaoConcluidas.setAttribute("aria-pressed", String(ocultarConcluidas));
  botaoConcluidas.textContent = ocultarConcluidas ? "Mostrar concluídas" : "Ocultar concluídas";
  desenhar();
}

function iniciarMenu() {
  const botao = document.querySelector("#botao-menu");
  const menu = document.querySelector("#menu-principal");
  if (!botao || !menu) return;

  function alternarMenu() {
    const aberto = botao.getAttribute("aria-expanded") === "true";
    botao.setAttribute("aria-expanded", String(!aberto));
    botao.setAttribute("aria-label", aberto ? "Abrir menu de navegação" : "Fechar menu de navegação");
    menu.classList.toggle("aberto", !aberto);
  }

  function fecharMenuComEscape(evento) {
    if (evento.key === "Escape" && botao.getAttribute("aria-expanded") === "true") {
      botao.setAttribute("aria-expanded", "false");
      botao.setAttribute("aria-label", "Abrir menu de navegação");
      menu.classList.remove("aberto");
      botao.focus();
    }
  }

  botao.addEventListener("click", alternarMenu);
  document.addEventListener("keydown", fecharMenuComEscape);
}

function iniciarAtividades() {
  formulario.addEventListener("submit", aoEnviarFormulario);
  lista.addEventListener("click", aoClicarNaLista);
  campoBusca.addEventListener("input", desenhar);
  filtroPrioridade.addEventListener("change", desenhar);
  botaoConcluidas.addEventListener("click", alternarOcultacao);
  desenhar();
}

iniciarMenu();
iniciarAtividades();
