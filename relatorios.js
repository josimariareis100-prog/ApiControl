const CHAVE = "apicontrol_v1";

function carregarDados() {
  const dados = JSON.parse(localStorage.getItem(CHAVE)) || {};

  dados.apiaries ||= [];
  dados.hives ||= [];
  dados.harvests ||= [];
  dados.finances ||= [];
  dados.events ||= [];

  return dados;
}

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function atualizarRelatorios() {
  const dados = carregarDados();

  // Quantidade de apiários e colmeias
  document.getElementById("totalApiarios").textContent =
    dados.apiaries.length;

  document.getElementById("totalColmeias").textContent =
    dados.hives.length;

  // Produção de mel
  const totalMel = dados.harvests.reduce(
    (soma, item) => soma + Number(item.quantity || 0),
    0
  );

  document.getElementById("totalMel").textContent =
    totalMel.toFixed(2) + " kg";

  document.getElementById("quantidadeMel").textContent =
    totalMel.toFixed(2) + " kg";

  const quantidadeColheitas = dados.harvests.length;

  const media = quantidadeColheitas > 0
    ? totalMel / quantidadeColheitas
    : 0;

  document.getElementById("mediaProducao").textContent =
    quantidadeColheitas > 0
      ? `Média por colheita: ${media.toFixed(2)} kg`
      : "Nenhuma colheita registrada.";

  // Barra ilustrativa: indica se existe produção registrada
  document.getElementById("barraProducao").style.width =
    totalMel > 0 ? "100%" : "0%";

  // Financeiro
  const entradas = dados.finances
    .filter(item => item.type === "entrada")
    .reduce((soma, item) => soma + Number(item.amount || 0), 0);

  const despesas = dados.finances
    .filter(item => item.type === "despesa")
    .reduce((soma, item) => soma + Number(item.amount || 0), 0);

  document.getElementById("entradas").textContent =
    formatarMoeda(entradas);

  document.getElementById("despesas").textContent =
    formatarMoeda(despesas);

  document.getElementById("saldo").textContent =
    formatarMoeda(entradas - despesas);

  // Situação das colmeias
  const ativas = dados.hives.filter(
    item => item.status === "Ativa"
  ).length;

  const observacao = dados.hives.filter(
    item => item.status === "Em observação"
  ).length;

  const inativas = dados.hives.filter(
    item => item.status === "Inativa"
  ).length;

  document.getElementById("colmeiasAtivas").textContent =
    ativas;

  document.getElementById("colmeiasObservacao").textContent =
    observacao;

  document.getElementById("colmeiasInativas").textContent =
    inativas;

  // Atividades
  const concluidas = dados.events.filter(
    item => item.completed
  ).length;

  const pendentes = dados.events.filter(
    item => !item.completed
  ).length;

  document.getElementById("totalAtividades").textContent =
    dados.events.length;

  document.getElementById("atividadesConcluidas").textContent =
    concluidas;

  document.getElementById("atividadesPendentes").textContent =
    pendentes;
}

atualizarRelatorios();

function imprimirRelatorio() {
    atualizarRelatorios();
    window.print();
}