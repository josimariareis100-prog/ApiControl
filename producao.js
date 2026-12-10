const CHAVE = "apicontrol_v1";

function carregarDados() {
  return JSON.parse(localStorage.getItem(CHAVE)) || {
    apiaries: [],
    hives: [],
    harvests: [],
    finances: [],
    events: [],
    inspections: []
  };
}

function salvarDados(dados) {
  localStorage.setItem(CHAVE, JSON.stringify(dados));
}

const form = document.getElementById("formProducao");
const apiarioSelect = document.getElementById("apiario");
const colmeiaSelect = document.getElementById("colmeia");

function carregarApiarios() {
  const dados = carregarDados();

  apiarioSelect.innerHTML =
    '<option value="">Selecione o apiário</option>';

  dados.apiaries.forEach(apiario => {
    apiarioSelect.innerHTML += `
      <option value="${apiario.id}">
        ${apiario.name}
      </option>
    `;
  });
}

function carregarColmeias() {
  const dados = carregarDados();
  const apiarioId = apiarioSelect.value;

  colmeiaSelect.innerHTML =
    '<option value="">Selecione a colmeia</option>';

  dados.hives
    .filter(colmeia => colmeia.apiaryId === apiarioId)
    .forEach(colmeia => {
      colmeiaSelect.innerHTML += `
        <option value="${colmeia.id}">
          ${colmeia.code}
        </option>
      `;
    });
}

apiarioSelect.addEventListener("change", carregarColmeias);

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const dados = carregarDados();

  const quantidade = Number(
    document.getElementById("quantidade").value
  );

  const valor = Number(
    document.getElementById("valor").value || 0
  );

  if (!Number.isFinite(quantidade) || quantidade <= 0 ||
      !Number.isFinite(valor) || valor < 0) {
    alert("Informe uma quantidade e um valor válidos.");
    return;
  }

  const colheita = {
    id: Date.now().toString(),
    apiaryId: apiarioSelect.value,
    hiveId: colmeiaSelect.value,
    date: document.getElementById("data").value,
    quantity: quantidade,
    honeyType: document.getElementById("tipo").value,
    value: valor,
    notes: document.getElementById("observacoes").value
  };

  dados.harvests.push(colheita);
  salvarDados(dados);

  form.reset();
  carregarColmeias();
  mostrarProducao();

  alert("Colheita registrada com sucesso!");
});

function mostrarProducao() {
  const dados = carregarDados();
  const lista = document.getElementById("listaProducao");

  const total = dados.harvests.reduce(
    (soma, item) => soma + Number(item.quantity || 0),
    0
  );

  document.getElementById("totalKg").textContent =
    total.toFixed(2) + " kg";

  document.getElementById("totalColheitas").textContent =
    dados.harvests.length;

  if (dados.harvests.length === 0) {
    lista.innerHTML =
      '<p class="sem-registros">Nenhuma colheita registrada.</p>';
    return;
  }

  lista.innerHTML = [...dados.harvests]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(item => {
      const apiario = dados.apiaries.find(
        a => a.id === item.apiaryId
      );

      const colmeia = dados.hives.find(
        h => h.id === item.hiveId
      );

      return `
        <article class="colheita-card">
          <h3>${item.honeyType || "Colheita de mel"}</h3>
          <p><strong>Apiário:</strong> ${apiario?.name || "Não encontrado"}</p>
          <p><strong>Colmeia:</strong> ${colmeia?.code || "Não encontrada"}</p>
          <p><strong>Data:</strong> ${item.date}</p>
          <p><strong>Quantidade:</strong> ${Number(item.quantity).toFixed(2)} kg</p>
          <p><strong>Valor:</strong> R$ ${Number(item.value || 0).toFixed(2)}</p>
          <p><strong>Observações:</strong> ${item.notes || "Nenhuma"}</p>
          <button onclick="excluirColheita('${item.id}')">
            Excluir registro
          </button>
        </article>
      `;
    }).join("");
}

function excluirColheita(id) {
  if (!confirm("Deseja excluir esta colheita?")) return;

  const dados = carregarDados();

  dados.harvests = dados.harvests.filter(
    item => item.id !== id
  );

  salvarDados(dados);
  mostrarProducao();
}

carregarApiarios();
carregarColmeias();
mostrarProducao();

document.getElementById("data").value =
  new Date().toISOString().slice(0, 10);

