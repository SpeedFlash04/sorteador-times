// Carrega jogadores salvos

let players = JSON.parse(localStorage.getItem("players")) || [];

// Atualiza jogadores antigos
players = players.map(player => {
    if (typeof player === "string") {
        return {
            nome: player,
            presente: true
        };
    }
    return player;
});

// Salva no navegador

function savePlayers() {
    localStorage.setItem("players", JSON.stringify(players));
}

// Atualiza lista

function renderPlayers() {

    const list = document.getElementById("playerList");

    list.innerHTML = "";

    players.forEach((player, index) => {

        list.innerHTML += `

        <li>

            <label>

                <input
                    type="checkbox"
                    ${player.presente ? "checked" : ""}
                    onchange="togglePresence(${index})"
                >

                ${player.nome}

            </label>

            <span class="remove" onclick="removePlayer(${index})">
                ❌
            </span>

        </li>

        `;

    });

}

function togglePresence(index) {

    players[index].presente = !players[index].presente;

    savePlayers();

}

// Adiciona jogador

function addPlayer() {

    const input = document.getElementById("playerName");

    const name = input.value.trim();

    if (name === "") return;

    if (players.some(p => p.nome.toLowerCase() === name.toLowerCase())) {

        alert("Esse jogador já existe.");

        return;

    }

    players.push({
        nome: name,
        presente: true
    });

    savePlayers();

    renderPlayers();

    input.value = "";

    input.focus();

}

// Remover jogador

function removePlayer(index) {

    players.splice(index, 1);

    savePlayers();

    renderPlayers();

}

// Limpar lista

function clearPlayers() {

    if (confirm("Deseja apagar todos os jogadores?")) {

        players = [];

        savePlayers();

        renderPlayers();

        document.getElementById("teamsContainer").innerHTML = "";

    }

}

// Embaralhar

function shuffle(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];

    }

}

// Sortear

function drawTeams() {

    if (players.length < 2) {

        alert("Cadastre pelo menos 2 jogadores.");

        return;

    }

    const qtdTimes = parseInt(document.getElementById("teamCount").value);

    const shuffled = players
        .filter(player => player.presente)
        .map(player => player.nome);

    shuffle(shuffled);

    const teams = [];

    for (let i = 0; i < qtdTimes; i++) {

        teams.push([]);

    }

    shuffled.forEach((player, index) => {

        teams[index % qtdTimes].push(player);

    });

    renderTeams(teams);

}

// Mostrar times

function renderTeams(teams) {

    const container = document.getElementById("teamsContainer");

    container.innerHTML = "";

    teams.forEach((team, index) => {

        let html = `

        <div class="team">

            <h3>🏐 Time ${index + 1}</h3>

            <ul>

        `;

        team.forEach(player => {

            html += `<li>${player}</li>`;

        });

        html += `

            </ul>

        </div>

        `;

        container.innerHTML += html;

    });

}

// Enter adiciona jogador

document.getElementById("playerName").addEventListener("keypress", function (e) {

    if (e.key === "Enter") {

        addPlayer();

    }

});

// Carrega automaticamente quando abrir o site

renderPlayers();