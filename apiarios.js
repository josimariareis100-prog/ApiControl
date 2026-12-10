
const CHAVE = "apicontrol_v1";

function carregarDados() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE)) || {};
    } catch {
        return {};
    }
}

function salvarDados(dados) {
    localStorage.setItem(CHAVE, JSON.stringify(dados));
}

function escapar(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, letra => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[letra]);
}

function listarApiarios() {
    const dados = carregarDados();
    const apiarios = dados.apiaries || [];
    const lista = document.getElementById("listaApiarios");

    if (apiarios.length === 0) {
        lista.innerHTML = `
            <p class="mensagem-vazia">
                Nenhum apiário cadastrado.
            </p>`;
        return;
    }

    lista.innerHTML = apiarios.map(apiario => `
        <article class="apiario-card">
            <h3>${escapar(apiario.name)}</h3>

            <p><strong>Código:</strong>
                ${escapar(apiario.code)}</p>

            <p><strong>Localização:</strong>
                ${escapar(apiario.location)}</p>

            <p><strong>Responsável:</strong>
                ${escapar(apiario.responsavel || "Não informado")}</p>

            <p><strong>Colmeias:</strong>
                ${escapar(apiario.colmeias ?? 0)}</p>

            <p><strong>Observações:</strong>
                ${escapar(apiario.notes || "Nenhuma")}</p>

            <button class="excluir-apiario"
                data-id="${escapar(apiario.id)}">
                Excluir cadastro
            </button>
        </article>
    `).join("");
}

document.getElementById("formApiario")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const dados = carregarDados();

    if (!Array.isArray(dados.apiaries)) {
        dados.apiaries = [];
    }

    const codigo = document.getElementById("codigo")
        .value.trim();

    const nome = document.getElementById("nome")
        .value.trim();

    const existente = dados.apiaries.some(apiario =>
        apiario.code?.toLowerCase() === codigo.toLowerCase()
    );

    if (existente) {
        alert("Já existe um apiário com esse código!");
        return;
    }

    const novoApiario = {
        id: Date.now().toString(),
        code: codigo,
        name: nome,
        location: document.getElementById("localizacao").value.trim(),
        responsavel: document.getElementById("responsavel").value.trim(),
        colmeias: Number(document.getElementById("colmeias").value),
        notes: document.getElementById("observacoes").value.trim()
    };

    dados.apiaries.push(novoApiario);

    salvarDados(dados);

    this.reset();

    listarApiarios();

    alert("Apiário cadastrado com sucesso!");
});

document.getElementById("listaApiarios")
.addEventListener("click", function(event) {

    const botao = event.target.closest(".excluir-apiario");

    if (!botao) return;

    if (!confirm("Deseja excluir este apiário?")) return;

    const dados = carregarDados();

    const possuiColmeias = (dados.hives || [])
        .some(hive => hive.apiaryId === botao.dataset.id);

    if (possuiColmeias) {
        alert("Este apiário possui colmeias vinculadas. Não pode ser excluído.");
        return;
    }

    dados.apiaries = (dados.apiaries || [])
        .filter(apiario => apiario.id !== botao.dataset.id);

    salvarDados(dados);
    listarApiarios();
});

listarApiarios();

