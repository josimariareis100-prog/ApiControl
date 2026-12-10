const CHAVE = "apicontrol_v1";

function carregarDados() {
  const dados = JSON.parse(localStorage.getItem(CHAVE)) || {};

  dados.apiaries ||= [];
  dados.hives ||= [];
  dados.harvests ||= [];
  dados.finances ||= [];
  dados.events ||= [];
  dados.inspections ||= [];

  return dados;
}

function salvarDados(dados) {
  localStorage.setItem(CHAVE, JSON.stringify(dados));
}

const form = document.getElementById("formFinanceiro");

function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const dados = carregarDados();

  const valor = Number(
    document.getElementById("valor").value
  );

  if (!Number.isFinite(valor) || valor <= 0) {
    alert("Informe um valor válido.");
    return;
  }

  const lancamento = {
    id: Date.now().toString(),
    type: document.getElementById("tipo").value,
    description: document.getElementById("descricao").value.trim(),
    amount: valor,
    date: document.getElementById("data").value
  };

  dados.finances.push(lancamento);

  salvarDados(dados);

  form.reset();
  definirData();
  mostrarFinanceiro();

  alert("Lançamento salvo com sucesso!");
});

function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, caractere => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caractere]);
}

function mostrarFinanceiro() {
  const dados = carregarDados();
  const lancamentos = dados.finances;

  const entradas = lancamentos
    .filter(item => item.type === "entrada")
    .reduce((soma, item) => soma + Number(item.amount || 0), 0);

  const despesas = lancamentos
    .filter(item => item.type === "despesa")
    .reduce((soma, item) => soma + Number(item.amount || 0), 0);

  const saldo = entradas - despesas;

  document.getElementById("saldoAtual").textContent =
    formatarMoeda(saldo);

  document.getElementById("totalEntradas").textContent =
    formatarMoeda(entradas);

  document.getElementById("totalDespesas").textContent =
    formatarMoeda(despesas);

  const lista = document.getElementById("listaFinanceiro");

  if (lancamentos.length === 0) {
    lista.innerHTML =
      '<p class="sem-registros">Nenhum lançamento registrado.</p>';
    return;
  }

  lista.innerHTML = [...lancamentos]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(item => {
      const entrada = item.type === "entrada";

      return `
        <article class="lancamento-card">
          <h3>${escaparHTML(item.description)}</h3>

          <p>
            <strong>Tipo:</strong>
            ${entrada ? "Entrada" : "Despesa"}
          </p>

          <p>
            <strong>Data:</strong>
            ${escaparHTML(item.date)}
          </p>

          <p class="${entrada ? "valor-entrada" : "valor-despesa"}">
            ${entrada ? "+" : "-"} ${formatarMoeda(item.amount)}
          </p>

          <button onclick="excluirLancamento('${item.id}')">
            Excluir lançamento
          </button>
        </article>
      `;
    }).join("");
}

function excluirLancamento(id) {
  if (!confirm("Deseja excluir este lançamento?")) return;

  const dados = carregarDados();

  dados.finances = dados.finances.filter(
    item => item.id !== id
  );

  salvarDados(dados);
  mostrarFinanceiro();
}

function definirData() {
  document.getElementById("data").value =
    new Date().toISOString().slice(0, 10);
}

definirData();
mostrarFinanceiro();

