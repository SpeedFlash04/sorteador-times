// ======================================================
// CARREGAR JOGADORES
// ======================================================

let players = JSON.parse(localStorage.getItem("players")) || [];


// Compatibilidade com jogadores antigos
players = players.map(player => {

    if (typeof player === "string") {

        return {
            nome: player,
            genero: "masculino",
            nivel: 3,
            presente: true
        };

    }

    return {
        nome: player.nome,
        genero: player.genero || "masculino",
        nivel: Number(player.nivel) || 3,
        presente: player.presente !== false
    };

});


// ======================================================
// SALVAR
// ======================================================

function savePlayers() {

    localStorage.setItem(
        "players",
        JSON.stringify(players)
    );

}


// ======================================================
// MOSTRAR JOGADORES
// ======================================================

function renderPlayers() {

    const list = document.getElementById("playerList");

    const emptyMessage =
        document.getElementById("emptyMessage");

    const counter =
        document.getElementById("playerCounter");


    list.innerHTML = "";


    counter.textContent =
        `${players.length} jogador${players.length === 1 ? "" : "es"}`;


    if (players.length === 0) {

        emptyMessage.style.display = "block";

        return;

    }


    emptyMessage.style.display = "none";


    players.forEach((player, index) => {

        const estrelas =
            "⭐".repeat(player.nivel);


        const generoTexto =
            player.genero === "feminino"
                ? "♀ Feminino"
                : "♂ Masculino";


        const generoClasse =
            player.genero === "feminino"
                ? "gender-female"
                : "gender-male";


        list.innerHTML += `

            <div class="player">

                <span class="player-name">
                    ${escapeHTML(player.nome)}
                </span>


                <div class="player-info">

                    <span class="gender ${generoClasse}">
                        ${generoTexto}
                    </span>

                    <span class="level">
                        ${estrelas}
                    </span>

                </div>


                <label class="presence">

                    <input
                        type="checkbox"
                        ${player.presente ? "checked" : ""}
                        onchange="togglePresence(${index})"
                    >

                    ${player.presente ? "Presente" : "Ausente"}

                </label>


                <span
                    class="remove"
                    onclick="removePlayer(${index})"
                    title="Remover jogador"
                >
                    ❌
                </span>

            </div>

        `;

    });

}


// ======================================================
// EVITAR HTML INJETADO NOS NOMES
// ======================================================

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


// ======================================================
// ADICIONAR JOGADOR
// ======================================================

function addPlayer() {

    const input =
        document.getElementById("playerName");

    const gender =
        document.getElementById("playerGender").value;

    const level =
        Number(
            document.getElementById("playerLevel").value
        );


    const name = input.value.trim();


    if (name === "") {

        alert("Digite o nome do jogador.");

        input.focus();

        return;

    }


    const alreadyExists = players.some(
        player =>
            player.nome.toLowerCase() ===
            name.toLowerCase()
    );


    if (alreadyExists) {

        alert("Esse jogador já está cadastrado.");

        input.focus();

        return;

    }


    players.push({

        nome: name,

        genero: gender,

        nivel: level,

        presente: true

    });


    savePlayers();

    renderPlayers();


    input.value = "";

    input.focus();


    // Limpa o resultado anterior
    document.getElementById(
        "teamsContainer"
    ).innerHTML = `

        <div class="no-teams">

            🎲

            <p>
                Clique em "Sortear times" para começar.
            </p>

        </div>

    `;

}


// ======================================================
// PRESENÇA
// ======================================================

function togglePresence(index) {

    players[index].presente =
        !players[index].presente;


    savePlayers();

    renderPlayers();

}


// ======================================================
// REMOVER JOGADOR
// ======================================================

function removePlayer(index) {

    const nome =
        players[index].nome;


    if (
        !confirm(
            `Remover ${nome} da lista?`
        )
    ) {

        return;

    }


    players.splice(index, 1);

    savePlayers();

    renderPlayers();

}


// ======================================================
// LIMPAR TODOS
// ======================================================

function clearPlayers() {

    if (players.length === 0) {

        return;

    }


    if (
        confirm(
            "Deseja realmente apagar todos os jogadores?"
        )
    ) {

        players = [];

        savePlayers();

        renderPlayers();


        document.getElementById(
            "teamsContainer"
        ).innerHTML = `

            <div class="no-teams">

                🎲

                <p>
                    Clique em "Sortear times" para começar.
                </p>

            </div>

        `;

    }

}


// ======================================================
// EMBARALHAR
// ======================================================

function shuffle(array) {

    for (
        let i = array.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() * (i + 1)
            );


        [
            array[i],
            array[j]
        ] =
            [
                array[j],
                array[i]
            ];

    }


    return array;

}


// ======================================================
// SORTEIO BALANCEADO
// ======================================================

function drawTeams() {

    const presentes =
        players.filter(
            player => player.presente
        );


    const qtdTimes =
        Number(
            document.getElementById("teamCount").value
        );


    // Verifica quantidade mínima

    if (presentes.length < qtdTimes) {

        alert(
            `Você precisa de pelo menos ${qtdTimes} jogadores presentes.`
        );

        return;

    }


    // ==================================================
    // CRIA OS TIMES
    // ==================================================

    const teams = [];


    for (let i = 0; i < qtdTimes; i++) {

        teams.push({

            jogadores: [],

            nivelTotal: 0,

            mulheres: 0,

            homens: 0

        });

    }


    // ==================================================
    // EMBARALHA PARA VARIAR OS RESULTADOS
    // ==================================================

    const jogadores =
        shuffle([...presentes]);


    // ==================================================
    // ORDENA POR NÍVEL
    // ==================================================

    jogadores.sort(
        (a, b) => b.nivel - a.nivel
    );


    // ==================================================
    // DISTRIBUIÇÃO
    // ==================================================

    jogadores.forEach(player => {


        // Descobre o menor número de jogadores

        const menorQuantidade =
            Math.min(
                ...teams.map(
                    team =>
                        team.jogadores.length
                )
            );


        // Times com menor quantidade

        let candidatos =
            teams.filter(
                team =>
                    team.jogadores.length ===
                    menorQuantidade
            );


        // ==================================================
        // TENTA EQUILIBRAR GÊNERO
        // ==================================================

        const mulheresTotal =
            presentes.filter(
                player =>
                    player.genero === "feminino"
            ).length;


        const homensTotal =
            presentes.filter(
                player =>
                    player.genero === "masculino"
            ).length;


        if (player.genero === "feminino") {

            const menorMulheres =
                Math.min(
                    ...candidatos.map(
                        team =>
                            team.mulheres
                    )
                );


            candidatos =
                candidatos.filter(
                    team =>
                        team.mulheres ===
                        menorMulheres
                );

        }


        if (player.genero === "masculino") {

            const menorHomens =
                Math.min(
                    ...candidatos.map(
                        team =>
                            team.homens
                    )
                );


            candidatos =
                candidatos.filter(
                    team =>
                        team.homens ===
                        menorHomens
                );

        }


        // ==================================================
        // ENTRE OS CANDIDATOS,
        // ESCOLHE O MENOR NÍVEL TOTAL
        // ==================================================

        const menorNivel =
            Math.min(
                ...candidatos.map(
                    team =>
                        team.nivelTotal
                )
            );


        candidatos =
            candidatos.filter(
                team =>
                    team.nivelTotal ===
                    menorNivel
            );


        // ==================================================
        // ESCOLHA ALEATÓRIA ENTRE EMPATES
        // ==================================================

        const escolhido =
            candidatos[
            Math.floor(
                Math.random() *
                candidatos.length
            )
            ];


        // ==================================================
        // ADICIONA JOGADOR
        // ==================================================

        escolhido.jogadores.push(player);

        escolhido.nivelTotal +=
            player.nivel;


        if (
            player.genero === "feminino"
        ) {

            escolhido.mulheres++;

        } else {

            escolhido.homens++;

        }

    });


    // ==================================================
    // MOSTRAR RESULTADO
    // ==================================================

    renderTeams(teams);

}


// ======================================================
// MOSTRAR TIMES
// ======================================================

function renderTeams(teams) {

    const container =
        document.getElementById(
            "teamsContainer"
        );


    container.innerHTML = "";


    teams.forEach((team, index) => {


        const estrelas =
            "⭐".repeat(
                Math.round(
                    team.nivelTotal /
                    team.jogadores.length
                )
            );


        let html = `

            <div class="team">

                <div class="team-header">

                    <h3>
                        🏐 Time ${index + 1}
                    </h3>

                    <div class="team-stats">

                        ${team.jogadores.length}
                        jogadores

                        •
                        ${team.mulheres}
                        ${team.mulheres === 1 ? "mulher" : "mulheres"}

                        •
                        ${team.homens}
                        ${team.homens === 1 ? "homem" : "homens"}

                        <br>

                        Nível médio:
                        ${estrelas}

                    </div>

                </div>


                <ul>

        `;


        // Ordena os jogadores do time

        const jogadoresOrdenados =
            [...team.jogadores].sort(
                (a, b) =>
                    b.nivel - a.nivel
            );


        jogadoresOrdenados.forEach(
            player => {

                html += `

                    <li class="team-player">

                        <span>

                            ${escapeHTML(
                    player.nome
                )}

                            ${player.genero === "feminino"
                        ? "♀"
                        : "♂"
                    }

                        </span>


                        <span class="player-level">

                            ${"⭐".repeat(
                        player.nivel
                    )}

                        </span>

                    </li>

                `;

            }
        );


        html += `

                </ul>

            </div>

        `;


        container.innerHTML += html;

    });


    // Guarda os times para o botão copiar

    window.lastTeams = teams;

}


// ======================================================
// COPIAR TIMES
// ======================================================

function copyTeams() {

    if (
        !window.lastTeams ||
        window.lastTeams.length === 0
    ) {

        alert("Faça um sorteio primeiro.");

        return;

    }


    let texto =
        "🏐 TIMES DE VÔLEI\n\n";


    window.lastTeams.forEach(
        (team, index) => {

            texto +=
                `🏐 TIME ${index + 1}\n`;


            team.jogadores.forEach(
                player => {

                    texto +=
                        `• ${player.nome}\n`;

                }
            );


            texto +=
                `Nível total: ${team.nivelTotal}\n`;

            texto +=
                `Mulheres: ${team.mulheres} | Homens: ${team.homens}\n\n`;

        }
    );


    navigator.clipboard
        .writeText(texto)
        .then(() => {

            alert(
                "Times copiados! Agora você pode colar no WhatsApp."
            );

        })
        .catch(() => {

            alert(
                "Não foi possível copiar automaticamente."
            );

        });

}


// ======================================================
// ENTER PARA ADICIONAR
// ======================================================

document
    .getElementById("playerName")
    .addEventListener(
        "keydown",
        function (event) {

            if (event.key === "Enter") {

                addPlayer();

            }

        }
    );


// ======================================================
// INICIALIZAÇÃO
// ======================================================

renderPlayers();