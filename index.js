let players = [];

function loadWins(){
    const savedWins=localStorage.getItem('proWins');
    return savedWins ? JSON.parse(savedWins) : {};
}
function addWin(proID){
    const winTotal=loadWins();
    winTotal[proID]=(winTotal[proID]||0)+1;
    localStorage.setItem('proWins', JSON.stringify(winTotal));
}

async function init(){
    const response = await fetch('data/players.JSON');
    players = await response.json();
    showSelectScreen();
}
function showSelectScreen(){
    const app=document.getElementById('wrapper');
    const winTotal=loadWins();

    const totalWins=Object.values(winTotal).reduce((sum,count) =>sum+count,0);

    app.innerHTML=`
<div id="headers">
<h1>Choose Your Player</h1>
<p>Wins Across All Pros: ${totalWins}</p>
</div>

    
    <div id="allCards" class="allCards"></div>`;
    
    const allCards=document.getElementById('allCards');
    players.forEach(p=>{
    const card= document.createElement("div")
    card.classList.add('playerCard');
    card.classList.add(p.team)
    
    const proWins= winTotal[p.id]|| 0;
     
     card.innerHTML=`
        
        <h2>${p.name}</h2>
        <img src="${p.img}" width="150" height="75"/>
        <h3>Team: ${p.team}</h3>
        <p>HP: ${p.hp}</p>
        <p><strong>Wins: ${proWins}</strong></p>
`;
        
        card.addEventListener('click', ()=>{
        startThatBattle(p.id)
        });
        allCards.appendChild(card);
     
    });


}

function startThatBattle(id){
    const wrapper=document.getElementById('wrapper');
    const chosenPro=players.find(player=>player.id === id);
    const otherPros=players.filter(player=>player.id !== id);
    const opponent= otherPros[Math.floor(Math.random()*otherPros.length)];

    const playerMultiplier=typeChart[chosenPro.team][opponent.team]||1;
    const oppMultiplier=typeChart[opponent.team][chosenPro.team]||1;

    let playerHP=Number(chosenPro.hp);
    let opponentHP=Number(opponent.hp);
    let gameOver=false;


    wrapper.innerHTML=`
    <div class="course">
<div class="fighter">
<h2>${chosenPro.name} (${chosenPro.team})</h2>
<img src="${chosenPro.img}" width="150" height = "75"/>
<p id="playerHP">HP: ${playerHP}</p>

<p>Team Multiplier vs ${opponent.team}: <strong>${playerMultiplier}x</strong> </p>

</div>
<div class="fighter">
<h2>${opponent.name} (${opponent.team})</h2>
<img src="${opponent.img}" width="150" height = "75"/>
<p id="opponentHP">HP: ${opponentHP}</p>
<p>Team Multiplier vs ${chosenPro.team}: <strong>${oppMultiplier}x</strong> </p>
</div>
</div>
<div id="moves">   </div>
<div id="chosenMoves"><p>Select your shot!</p></div>
`;


    const moves=document.getElementById(`moves`)

const chosenMoves=document.getElementById(`chosenMoves`)
    chosenPro.moves.forEach((move)=>{
        const btn=document.createElement('button');

        btn.textContent=`${move.name} (Power: ${move.power} | Accuracy: ${move.accuracy}%)`;

        btn.addEventListener('click',()=>{
            if(gameOver) return;
            let logText= '';



            if(Math.random()*100<=move.accuracy) {
                const multiplier = typeChart[move.type][opponent.team] || 1;
                const damage = Math.round(move.power * multiplier);
                opponentHP = Math.max(0, opponentHP - damage);
                document.getElementById('opponentHP').textContent = `HP: ${opponentHP}`;

                const effectText = multiplier === 2 ? ` Absolutely Laced it!` : multiplier === 0.5 ? ' Solid shot!' : ``;
                logText += `<p>${chosenPro.name} used <strong>${move.name}</strong> and hit the gap, dealing ${damage} damage!${effectText}</p>`;

            } else {
                logText += `<p>${chosenPro.name} used <strong>${move.name}</strong> but hit a tree and kicked out of bounds</p>`;


            }
            if (opponentHP <= 0) {
                gameOver = true;
                addWin(chosenPro.id);
                logText += `<h3>${chosenPro.name} takes down the round!</h3>`;
                chosenMoves.innerHTML = logText;
                showPlayAgain();
                return;
            }

            let oppMove;
            const windRead=10;
            if (playerHP <=Number(chosenPro.hp)*0.25){
                oppMove= [...opponent.moves].sort((a,b) => b.accuracy -a.accuracy) [0];
            }
            if (playerHP >=Number(chosenPro.hp)*0.50){
                oppMove= [...opponent.moves].sort((a,b) => b.power -a.power) [0];
            }
            else {
                oppMove= opponent.moves[Math.floor(Math.random()*opponent.moves.length)];
            }
            if (Math.random()*100<=oppMove.accuracy) {
                const oppMultiplier =typeChart[oppMove.type][chosenPro.team] || 1;
                const oppDamage = Math.round(oppMove.power * oppMultiplier)+windRead;
                playerHP = Math.max(0, playerHP - oppDamage);
                document.getElementById('playerHP').textContent = `HP: ${playerHP}`;

                const effectText = oppMultiplier === 2 ? ` Park job!` : oppMultiplier === 0.5 ? ' A little weak, but still a good shot' : ``;
logText +=`<p>${opponent.name} responded by throwing <strong>${oppMove.name}</strong>, dealing ${oppDamage} damage! Since you gave him a wind read by throwing first, he deals an additional ${windRead} damage. ${effectText}</p>`;

            } else {
                logText += `<p> ${opponent.name} thought he was being saucy by using <strong>${oppMove.name}</strong>, but his disc rolled straight out of bounds.`;
            }

            if(playerHP<=0){
                gameOver = true;
                addWin(opponent.id)
                logText += `<h3>${opponent.name} outclassed you out there! Better luck next round.</h3>`
                chosenMoves.innerHTML =logText;
                showPlayAgain();
                return;
            }
chosenMoves.innerHTML = logText;
        })
       moves.appendChild(btn);
    });
}
function showPlayAgain() {
    moves.innerHTML = '';
    const resetBtn = document.createElement('button');
    resetBtn.textContent = 'Run it Back!';
    resetBtn.addEventListener('click', showSelectScreen);
    moves.appendChild(resetBtn);
}

const typeChart={
    TSA:{
        TSA:1,
        Discraft:2,
        Innova:2,
        MVP:1,
        Discmania:0.5
    },
    Discraft:{
        TSA:0.5,
        Discraft:1,
        Innova:1,
        MVP:0.5,
        Discmania:0.5
    },
    Innova:{
        TSA:0.5,
        Discraft:1,
        Innova:1,
        MVP:2,
        Discmania:2
    },
    MVP:{
        TSA:1,
        Discraft:2,
        Innova:1,
        MVP:1,
        Discmania:0.5
    },
    Discmania:{
        TSA:2,
        Discraft:2,
        Innova:0.5,
        MVP:2,
        Discmania:1
    },
    All: {TSA:1, Discraft:1, Innova:1, MVP:1, Discmania:1},
    Calvin: {TSA:1, Discraft:1, Innova:1, MVP:1, Discmania:1},
    Paul: {TSA:1, Discraft:1, Innova:1, MVP:1, Discmania:1.25},
    Ricky: {TSA:1, Discraft:1, Innova:1, MVP:1, Discmania:1},
    Simon: {TSA:1, Discraft:1, Innova:1, MVP:1, Discmania:1},
    Tyler: {TSA:1, Discraft:1, Innova:1, MVP:1, Discmania:1},


}

init()
