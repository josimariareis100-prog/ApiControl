const CHAVE = "apicontrol_v1";

function carregarDados() {
  const dados = JSON.parse(localStorage.getItem(CHAVE)) || {};

  dados.apiaries ||= [];
  dados.events ||= [];

  return dados;
}

function salvarDados(dados) {
  localStorage.setItem(CHAVE, JSON.stringify(dados));
}

const form = document.getElementById("formCalendario");
const apiarioSelect = document.getElementById("apiario");

function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, caractere => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caractere]);
}

// Carregar apiários cadastrados
function carregarApiarios() {
  const dados = carregarDados();

  apiarioSelect.innerHTML =
    '<option value="">Nenhum específico</option>';

  dados.apiaries.forEach(apiario => {
    apiarioSelect.innerHTML += `
      <option value="${escaparHTML(apiario.id)}">
        ${escaparHTML(apiario.name)}
      </option>
    `;
  });
}

// Salvar atividade
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const dados = carregarDados();

  const atividade = {
    id: Date.now().toString(),
    title: document.getElementById("titulo").value.trim(),
    type: document.getElementById("tipo").value,
    apiaryId: apiarioSelect.value,
    date: document.getElementById("data").value,
    description: document.getElementById("descricao").value.trim(),
    completed: false
  };

  dados.events.push(atividade);

  salvarDados(dados);

  form.reset();
  definirData();
  mostrarAtividades();

  alert("Atividade cadastrada com sucesso!");
});

// Mostrar atividades
function mostrarAtividades() {
  const dados = carregarDados();
  const lista = document.getElementById("atividades");

  const hoje = new Date().toLocaleDateString("en-CA");

  const proximas = dados.events.filter(item =>
    !item.completed && item.date >= hoje
  ).length;

  document.getElementById("totalAtividades").textContent =
    dados.events.length;

  document.getElementById("proximasAtividades").textContent =
    proximas;

  if (dados.events.length === 0) {
    lista.innerHTML =
      '<p class="sem-atividades">Nenhuma atividade cadastrada.</p>';
    return;
  }

  const ordenadas = [...dados.events].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  lista.innerHTML = ordenadas.map(item => {
    const apiario = dados.apiaries.find(
      a => a.id === item.apiaryId
    );

    const atrasada = !item.completed && item.date < hoje;

    let classe = "atividade-card";

    if (item.completed) {
      classe += " atividade-concluida";
    } else if (atrasada) {
      classe += " atividade-atrasada";
    }

    return `
      <article class="${classe}">
        <h3>${escaparHTML(item.title)}</h3>

        <p><strong>Tipo:</strong>
          ${escaparHTML(item.type)}
        </p>

        <p><strong>Data:</strong>
          ${escaparHTML(item.date)}
        </p>

        <p><strong>Apiário:</strong>
          ${escaparHTML(apiario?.name || "Não informado")}
        </p>

        <p><strong>Descrição:</strong>
          ${escaparHTML(item.description || "Nenhuma")}
        </p>

        <p><strong>Status:</strong>
          ${item.completed ? "Concluída" :
            atrasada ? "Atrasada" : "Pendente"}
        </p>

        ${!item.completed ? `
          <button class="concluir"
            onclick="concluirAtividade('${item.id}')">
            Concluir
          </button>
        ` : ""}

        <button onclick="excluirAtividade('${item.id}')">
          Excluir
        </button>
      </article>
    `;
  }).join("");
}

// Marcar atividade como concluída
function concluirAtividade(id) {
  const dados = carregarDados();

  const atividade = dados.events.find(
    item => item.id === id
  );

  if (!atividade) return;

  atividade.completed = true;

  salvarDados(dados);
  mostrarAtividades();
}

// Excluir atividade
function excluirAtividade(id) {
  if (!confirm("Deseja excluir esta atividade?")) return;

  const dados = carregarDados();

  dados.events = dados.events.filter(
    item => item.id !== id
  );

  salvarDados(dados);
  mostrarAtividades();
}

// Definir data atual
function definirData() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  document.getElementById("data").value =
    `${ano}-${mes}-${dia}`;
}

carregarApiarios();
definirData();
mostrarAtividades();

