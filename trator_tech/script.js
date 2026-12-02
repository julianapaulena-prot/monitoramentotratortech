
/* =========================================
   TRACTORTECH 4.0
   Simulador de monitoramento agrícola
========================================= */

let temperatura = 82;
let horimetro = 1248;
let combustivel = 68;
let rpm = 1800;

let grafico;
let simulacaoAtiva = false;
let intervaloSimulacao = null;

const CHAVE_HISTORICO = "tractortech_historico";


// =========================================
// 1. HISTÓRICO
// =========================================

function dataAnterior(dias) {
    const data = new Date();
    data.setDate(data.getDate() - dias);
    return data.toLocaleDateString("pt-BR");
}

function carregarHistorico() {
    try {
        const salvo = localStorage.getItem(CHAVE_HISTORICO);

        if (salvo) return JSON.parse(salvo);
    } catch (erro) {
        console.warn("Não foi possível carregar o histórico.");
    }

    return [
        {
            icone: "🔧",
            titulo: "Troca de óleo",
            descricao: "Manutenção preventiva realizada.",
            data: dataAnterior(1),
            horas: 1200
        },
        {
            icone: "🔍",
            titulo: "Inspeção geral",
            descricao: "Verificação dos componentes do trator.",
            data: dataAnterior(5),
            horas: 1190
        },
        {
            icone: "🔧",
            titulo: "Troca do filtro de ar",
            descricao: "Filtro substituído durante revisão.",
            data: dataAnterior(12),
            horas: 1150
        },
        {
            icone: "🛢️",
            titulo: "Revisão do óleo",
            descricao: "Verificação do sistema de lubrificação.",
            data: dataAnterior(20),
            horas: 1100
        },
        {
            icone: "🚜",
            titulo: "Inspeção operacional",
            descricao: "Verificação das condições de operação.",
            data: dataAnterior(30),
            horas: 1050
        }
    ];
}

let historico = carregarHistorico();

function salvarHistorico() {
    localStorage.setItem(
        CHAVE_HISTORICO,
        JSON.stringify(historico)
    );
}

function adicionarHistorico(titulo, descricao, icone = "📌") {
    historico.unshift({
        icone,
        titulo,
        descricao,
        data: new Date().toLocaleDateString("pt-BR"),
        horas: horimetro
    });

    historico = historico.slice(0, 100);

    salvarHistorico();
    mostrarHistorico();
}

function mostrarHistorico() {
    const timeline = document.querySelector(".timeline");

    if (!timeline) return;

    timeline.innerHTML = "";

    historico.forEach(item => {
        const registro = document.createElement("div");

        registro.className = "timeline-item";

        const icone = document.createElement("span");
        icone.textContent = item.icone;

        const conteudo = document.createElement("div");

        const titulo = document.createElement("h3");
        titulo.textContent = item.titulo;

        const descricao = document.createElement("p");
        descricao.textContent = item.descricao;

        const data = document.createElement("small");
        data.textContent =
            `${item.data} • ${item.horas} horas`;

        conteudo.append(titulo, descricao, data);
        registro.append(icone, conteudo);

        timeline.appendChild(registro);
    });
}


// =========================================
// 2. MANUTENÇÃO
// =========================================

let manutencoes = [
    {
        nome: "Troca de óleo",
        ultima: 1000,
        intervalo: 250
    },
    {
        nome: "Filtro de óleo",
        ultima: 900,
        intervalo: 250
    },
    {
        nome: "Filtro de ar",
        ultima: 1050,
        intervalo: 300
    },
    {
        nome: "Revisão geral",
        ultima: 800,
        intervalo: 500
    }
];

function atualizarManutencao() {
    const tabela = document.querySelector(".table-box tbody");

    if (!tabela) return;

    tabela.innerHTML = "";

    let emDia = 0;
    let proxima = 0;
    let atrasada = 0;

    let menorRestante = Infinity;
    let proximaRevisao = 0;

    manutencoes.forEach(item => {
        const proximaHora = item.ultima + item.intervalo;
        const restante = proximaHora - horimetro;

        let status;
        let classe;

        if (restante < 0) {
            status = "Atrasada";
            classe = "red-status";
            atrasada++;
        } else if (restante <= 50) {
            status = "Próxima revisão";
            classe = "yellow-status";
            proxima++;
        } else {
            status = "Em dia";
            classe = "green-status";
            emDia++;
        }

        if (restante < menorRestante) {
            menorRestante = restante;
            proximaRevisao = proximaHora;
        }

        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${item.nome}</td>
            <td>${item.ultima.toLocaleString("pt-BR")} h</td>
            <td>${proximaHora.toLocaleString("pt-BR")} h</td>
            <td>
                <span class="status ${classe}">
                    ${status}
                </span>
            </td>
        `;

        tabela.appendChild(linha);
    });

    const cards = document.querySelectorAll(".maintenance-card");

    if (cards.length >= 3) {
        cards[0].querySelector("strong").textContent =
            `${emDia} serviços em dia`;

        cards[1].querySelector("strong").textContent =
            `${proxima + atrasada} serviços precisam de atenção`;

        cards[2].querySelector("strong").textContent =
            menorRestante < 0
                ? `${Math.abs(menorRestante)} horas de atraso`
                : `${menorRestante} horas`;
    }

    const horasRestantes = document.getElementById("horasRestantes");

    if (horasRestantes) {
        horasRestantes.textContent =
            menorRestante < 0
                ? `${Math.abs(menorRestante)} horas de atraso`
                : `${menorRestante} horas`;
    }
}

function registrarManutencao() {
    const escolha = prompt(
        "Qual manutenção foi realizada?\n\n" +
        "1 - Troca de óleo\n" +
        "2 - Filtro de óleo\n" +
        "3 - Filtro de ar\n" +
        "4 - Revisão geral"
    );

    if (escolha === null) return;

    const indice = Number(escolha) - 1;

    if (!Number.isInteger(Number(escolha)) ||
        indice < 0 ||
        indice >= manutencoes.length) {
        alert("Escolha uma opção válida.");
        return;
    }

    const item = manutencoes[indice];

    item.ultima = horimetro;

    adicionarHistorico(
        item.nome,
        `Serviço registrado no horímetro de ${horimetro} horas.`,
        "🔧"
    );

    atualizarManutencao();

    alert("Manutenção registrada com sucesso!");
}


// =========================================
// 3. GRÁFICO
// INICIA SEM MOVIMENTAÇÃO
// =========================================

const canvas = document.getElementById("graficoTemperatura");
const contexto = canvas.getContext("2d");

grafico = new Chart(contexto, {
    type: "line",

    data: {
        labels: [],

        datasets: [{
            label: "Temperatura do motor (°C)",
            data: [],
            borderColor: "#34834b",
            backgroundColor: "rgba(52,131,75,0.10)",
            borderWidth: 3,
            tension: 0.4,
            fill: true
        }]
    },

    options: {
        responsive: true,
        animation: false,

        plugins: {
            legend: {
                display: true
            }
        },

        scales: {
            y: {
                beginAtZero: false,
                min: 60,
                max: 110
            }
        }
    }
});


// =========================================
// 4. ATUALIZAR INDICADORES
// =========================================

function atualizarTela() {
    document.getElementById("temperatura").textContent =
        temperatura;

    document.getElementById("sensorTemperatura").textContent =
        temperatura + " °C";

    document.getElementById("horimetro").textContent =
        horimetro;

    document.getElementById("combustivel").textContent =
        Math.round(combustivel);

    document.getElementById("rpm").textContent =
        rpm;

    document.getElementById("sensorRPM").textContent =
        rpm + " RPM";

    atualizarSensores();
}

function atualizarSensores() {
    const sensores = document.querySelectorAll(".sensor");

    if (sensores.length >= 5) {
        sensores[1].querySelector("strong").textContent =
            (4.0 + Math.random() * 0.5).toFixed(1) + " bar";

        sensores[2].querySelector("strong").textContent =
            (0.6 + Math.random() * 0.5).toFixed(1) + " mm/s";

        sensores[3].querySelector("strong").textContent =
            (12.3 + Math.random() * 0.5).toFixed(1) + " V";
    }
}


// =========================================
// 5. ATUALIZAR GRÁFICO
// =========================================

function atualizarGrafico() {
    const agora = new Date();

    const hora =
        agora.getHours() + ":" +
        String(agora.getMinutes()).padStart(2, "0") +
        ":" +
        String(agora.getSeconds()).padStart(2, "0");

    grafico.data.labels.push(hora);
    grafico.data.datasets[0].data.push(temperatura);

    if (grafico.data.labels.length > 15) {
        grafico.data.labels.shift();
        grafico.data.datasets[0].data.shift();
    }

    grafico.update();
}


// =========================================
// 6. VERIFICAR TEMPERATURA
// =========================================

function verificarTemperatura() {
    const alerta = document.getElementById("alerta");
    const tempStatus = document.getElementById("tempStatus");
    const statusTexto = document.getElementById("statusTexto");
    const statusBolinha = document.getElementById("statusBolinha");

    if (temperatura >= 100) {
        alerta.className = "alerta perigo";

        alerta.innerHTML = `
            <strong>⚠️ ALERTA DE TEMPERATURA</strong>
            <p>
                Temperatura do motor em ${temperatura} °C.
                Verifique o sistema de arrefecimento.
            </p>
        `;

        tempStatus.textContent = "Temperatura alta";
        tempStatus.style.color = "#c93636";

        statusTexto.textContent = "Atenção necessária";
        statusBolinha.style.color = "#c93636";

    } else {
        alerta.className = "alerta normal";

        alerta.innerHTML = `
            <strong>✓ Sistema normal</strong>
            <p>
                Nenhuma irregularidade detectada no momento.
            </p>
        `;

        tempStatus.textContent = "Normal";
        tempStatus.style.color = "#4e9b57";

        statusTexto.textContent = "Operando normalmente";
        statusBolinha.style.color = "#39a852";
    }
}


// =========================================
// 7. SIMULAÇÃO DO MONITORAMENTO
// SÓ RODA AO CLICAR
// =========================================

function executarSimulacao() {
    temperatura += Math.floor(Math.random() * 7) - 3;

    temperatura = Math.max(75, Math.min(108, temperatura));

    horimetro += Math.random() > 0.7 ? 1 : 0;

    combustivel = Math.max(0, combustivel - 0.2);

    rpm = 1700 + Math.floor(Math.random() * 400);

    atualizarTela();
    atualizarGrafico();
    verificarTemperatura();
    atualizarManutencao();
}

function simularMonitoramento() {
    const botao = document.querySelector(".btn-primary");

    if (simulacaoAtiva) {
        clearInterval(intervaloSimulacao);

        simulacaoAtiva = false;

        botao.textContent = "▶ Retomar monitoramento";

        adicionarHistorico(
            "Monitoramento pausado",
            "Simulação interrompida pelo usuário.",
            "⏸️"
        );

        return;
    }

    simulacaoAtiva = true;

    botao.textContent = "Ⅱ Pausar monitoramento";

    adicionarHistorico(
        "Monitoramento iniciado",
        "Simulação dos indicadores e sensores iniciada.",
        "📡"
    );

    executarSimulacao();

    intervaloSimulacao = setInterval(
        executarSimulacao,
        3000
    );
}


// =========================================
// 8. SEGURANÇA AUTOMÁTICA
// INDEPENDENTE DA SIMULAÇÃO
// =========================================

function verificarSeguranca() {
    const cards = document.querySelectorAll(".security-card");

    if (cards.length < 4) return;

    const estados = [
        {
            titulo: "Normal",
            detalhe: "Chave autorizada"
        },
        {
            titulo: "Área autorizada",
            detalhe: "GPS ativo (demonstrativo)"
        },
        {
            titulo: "Detectado",
            detalhe: "Trator em operação (simulado)"
        },
        {
            titulo: "Normal",
            detalhe: "Sem irregularidades"
        }
    ];

    cards.forEach((card, indice) => {
        card.querySelector("strong").textContent =
            estados[indice].titulo;

        card.querySelector("small").textContent =
            estados[indice].detalhe;
    });

    // A temperatura elevada também é considerada
    // pelo controle de segurança.

    if (temperatura >= 100) {
        cards[3].querySelector("strong").textContent =
            "Atenção";

        cards[3].querySelector("small").textContent =
            "Verificar condição do motor";
    }
}


// =========================================
// 9. TESTE MANUAL DE SEGURANÇA
// =========================================

function simularAlerta() {
    alert(
        "🚨 ALERTA DE SEGURANÇA\n\n" +
        "Foi detectada uma situação anormal no Trator TR-001.\n\n" +
        "Verifique a máquina imediatamente."
    );

    adicionarHistorico(
        "Teste de segurança",
        "Teste manual do alerta realizado.",
        "🚨"
    );
}


// =========================================
// 10. TROCAR PÁGINAS
// =========================================

function mostrarPagina(pagina, botao) {
    document.querySelectorAll(".pagina").forEach(item => {
        item.classList.add("escondida");
    });

    document.getElementById(pagina).classList.remove("escondida");

    document.querySelectorAll(".menu-btn").forEach(item => {
        item.classList.remove("active");
    });

    botao.classList.add("active");

    if (pagina === "historico") {
        mostrarHistorico();
    }

    if (pagina === "manutencao") {
        atualizarManutencao();
    }

    if (pagina === "dashboard") {
        setTimeout(() => grafico.resize(), 50);
    }
}


// =========================================
// 11. INICIALIZAÇÃO
// =========================================

// Indicadores começam com valores iniciais.
// Gráfico começa vazio.
// Simulação não começa automaticamente.

atualizarTela();
atualizarManutencao();
mostrarHistorico();
verificarTemperatura();

// SEGURANÇA AUTOMÁTICA
// Funciona sem botão e independentemente da simulação.

verificarSeguranca();

setInterval(() => {
    verificarSeguranca();
}, 200 );
