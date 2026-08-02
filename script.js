const players = [];

function addPlayer() {

    const input = document.getElementById("playerName");

    const name = input.value.trim();

    if (name === "") return;

    players.push(name);

    input.value = "";

    renderPlayers();

}

function renderPlayers() {

    const list = document.getElementById("playerList");

    list.innerHTML = "";

    players.forEach((player, index) => {

        list.innerHTML += `

        <li>

            ${player}

            <span class="remove" onclick="removePlayer(${index})">
                ❌
            </span>

        </li>

        `;

    });

}

function removePlayer(index) {

    players.splice(index, 1);

    renderPlayers();

}

function shuffle(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];

    }

}

function drawTeams() {

    if (players.length < 2) {

        alert("Cadastre jogadores.");

        return;

    }

    const qtdTimes = parseInt(document.getElementById("teamCount").value);

    const shuffled = [...players];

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