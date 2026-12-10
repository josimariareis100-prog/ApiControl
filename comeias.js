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

function carregarApiarios() {
    const dados = carregarDados();
    const select = document.getElementById("apiario");

    select.innerHTML = '<option value="">Selecione um apiário</option>';

    (dados.apiaries || []).forEach(apiario => {
        select.innerHTML += `
            <option value="${escapar(apiario.id)}">
                ${escapar(apiario.name)}
            </option>
        `;
    });

    if (!dados.apiaries?.length) {
        select.innerHTML = `
            <option value="">Cadastre primeiro um apiário</option>
        `;
    }
}

function nomeApiario(id) {
    const dados = carregarDados();

    const apiario = (dados.apiaries || [])
        .find(item => item.id === id);

    return apiario ? apiario.name : "Apiário não encontrado";
}

function listarColmeias() {
    const dados = carregarDados();
    const colmeias = dados.hives || [];

    document.getElementById("totalColmeias").textContent =
        colmeias.length;

    document.getElementById("colmeiasObservacao").textContent =
        colmeias.filter(c => c.status === "Em observação").length;

    const lista = document.getElementById("listaColmeias");

    if (!colmeias.length) {
        lista.innerHTML = `
            <p class="mensagem-vazia">
                Nenhuma colmeia cadastrada.
            </p>`;
        return;
    }

    lista.innerHTML = colmeias.map(colmeia => {

        let classe = "";

        if (colmeia.status === "Em observação") {
            classe = "observacao";
        }

        if (colmeia.status === "Inativa") {
            classe = "inativa";
        }

        const data = colmeia.date
            ? new Date(colmeia.date + "T12:00:00")
                .toLocaleDateString("pt-BR")
            : "Não informada";

        return `
            <article class="colmeia-card">

                <h3>${escapar(colmeia.code)}</h3>

                <span class="status-colmeia ${classe}">
                    ${escapar(colmeia.status)}
                </span>

                <p><strong>Apiário:</strong>
                    ${escapar(nomeApiario(colmeia.apiaryId))}</p>

                <p><strong>Cadastro:</strong> ${data}</p>

                <p><strong>Rainha:</strong>
                    ${escapar(colmeia.queen)}</p>

                <p><strong>Condição:</strong>
                    ${escapar(colmeia.condition)}</p>

                <p><strong>Observações:</strong>
                    ${escapar(colmeia.notes || "Nenhuma")}</p>

                <div class="acoes-colmeia">

                    <button class="btn-inspecao"
                        data-inspecao="${escapar(colmeia.id)}">
                        Registrar inspeção
                    </button>

                    <button class="btn-excluir"
                        data-excluir="${escapar(colmeia.id)}">
                        Excluir
                    </button>

                </div>

            </article>
        `;
    }).join("");
}

function listarInspecoes() {
    const dados = carregarDados();
    const inspecoes = dados.inspections || [];
    const lista = document.getElementById("listaInspecoes");

    if (!inspecoes.length) {
        lista.innerHTML = `
            <p class="mensagem-vazia">
                Nenhuma inspeção registrada.
            </p>`;
        return;
    }

    lista.innerHTML = inspecoes.slice().reverse().map(inspecao => {

        const colmeia = (dados.hives || [])
            .find(c => c.id === inspecao.hiveId);

        const data = new Date(inspecao.date + "T12:00:00")
            .toLocaleDateString("pt-BR");

        return `
            <article class="inspecao-card">
                <h3>${escapar(colmeia?.code || "Colmeia")}</h3>
                <p><strong>Data:</strong> ${data}</p>
                <p><strong>Rainha:</strong>
                    ${escapar(inspecao.queen)}</p>
                <p><strong>Condição:</strong>
                    ${escapar(inspecao.condition)}</p>
                <p><strong>Observações:</strong>
                    ${escapar(inspecao.notes || "Nenhuma")}</p>
            </article>
        `;
    }).join("");
}

// CADASTRAR COLMEIA

document.getElementById("formColmeia")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const dados = carregarDados();

    dados.hives = dados.hives || [];

    const codigo = document.getElementById("codigo")
        .value.trim();

    const apiarioId = document.getElementById("apiario").value;

    if (!apiarioId) {
        alert("Cadastre um apiário primeiro!");
        return;
    }

    const codigoExiste = dados.hives.some(colmeia =>
        colmeia.code.toLowerCase() === codigo.toLowerCase()
    );

    if (codigoExiste) {
        alert("Este código já está cadastrado!");
        return;
    }

    const novaColmeia = {
        id: Date.now().toString(),
        code: codigo,
        apiaryId: apiarioId,
        date: document.getElementById("dataCadastro").value,
        status: document.getElementById("situacao").value,
        queen: document.getElementById("rainha").value,
        condition: document.getElementById("condicao").value,
        notes: document.getElementById("observacoes").value.trim()
    };

    dados.hives.push(novaColmeia);

    salvarDados(dados);

    this.reset();

    document.getElementById("dataCadastro").value =
        new Date().toISOString().slice(0, 10);

    carregarApiarios();
    listarColmeias();

    alert("Colmeia cadastrada com sucesso!");
});

// REGISTRAR INSPEÇÃO

document.getElementById("listaColmeias")
.addEventListener("click", function(event) {

    const inspecao = event.target.closest("[data-inspecao]");
    const excluir = event.target.closest("[data-excluir]");

    if (inspecao) {

        const dados = carregarDados();
        const colmeia = dados.hives.find(c =>
            c.id === inspecao.dataset.inspecao
        );

        if (!colmeia) return;

        const rainha = prompt(
            "Presença da rainha:\nPresente, Não confirmada ou Ausente",
            colmeia.queen
        );

        if (rainha === null) return;

        const condicao = prompt(
            "Condição da colônia:\nBoa, Regular ou Necessita acompanhamento",
            colmeia.condition
        );

        if (condicao === null) return;

        const observacoes = prompt(
            "Observações da inspeção:"
        );

        if (observacoes === null) return;

        const hoje = new Date().toISOString().slice(0, 10);

        dados.inspections = dados.inspections || [];

        dados.inspections.push({
            id: Date.now().toString(),
            hiveId: colmeia.id,
            date: hoje,
            queen: rainha,
            condition: condicao,
            notes: observacoes
        });

        colmeia.queen = rainha;
        colmeia.condition = condicao;

        salvarDados(dados);

        listarColmeias();
        listarInspecoes();

        alert("Inspeção registrada!");
    }

    if (excluir) {

        const dados = carregarDados();

        const id = excluir.dataset.excluir;

        const possuiHistorico = (dados.inspections || [])
            .some(item => item.hiveId === id);

        if (possuiHistorico) {
            alert("Esta colmeia possui histórico de inspeções e não pode ser excluída.");
            return;
        }

        if (!confirm("Deseja excluir esta colmeia?")) return;

        dados.hives = dados.hives.filter(c => c.id !== id);

        salvarDados(dados);

        listarColmeias();

        alert("Colmeia excluída!");
    }
});

// INICIALIZAÇÃO

document.getElementById("dataCadastro").value =
    new Date().toISOString().slice(0, 10);

carregarApiarios();
listarColmeias();
listarInspecoes();

