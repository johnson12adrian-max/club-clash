const quizBanks = {
  'Pop Culture': [
    ['Which singer is known as the Queen of Pop?', ['Lady Gaga','Madonna','Taylor Swift','Beyoncé'], 1],
    ['What is the name of the coffee shop in Friends?', ['Central Perk','Daily Grind','The Coffee Bean','Monk Café'], 0],
    ['Which film features the quote “There’s no place like home”?','The Wizard of Oz','Gone with the Wind','Casablanca','Titanic',2],
  ],
  'Sports': [
    ['How many players from one team are on a soccer field?', ['9','10','11','12'], 2],
    ['In tennis, what follows 30 points?', ['40','Deuce','Game','Match'], 0],
    ['Which sport uses a puck?', ['Hockey','Cricket','Rugby','Golf'], 0]
  ],
  'Science': [
    ['Which planet has the most moons in our solar system?', ['Jupiter','Saturn','Neptune','Mars'], 1],
    ['What gas do plants absorb from the atmosphere?', ['Oxygen','Hydrogen','Carbon dioxide','Nitrogen'], 2],
    ['What is H₂O commonly known as?', ['Salt','Hydrogen','Water','Air'], 2]
  ],
  'Gaming': [
    ['What is the name of Mario’s brother?', ['Luigi','Wario','Yoshi','Waluigi'], 0],
    ['Which game features creepers and crafting?', ['Minecraft','Roblox','Fortnite','Terraria'], 0],
    ['Sonic the Hedgehog is best known for being extremely…?', ['Strong','Fast','Invisible','Tiny'], 1]
  ],
};

const extras = {
  'Pop Culture': [
    ['Which animated family lives in Springfield?', ['The Simpsons','The Griffins','The Browns','The Smiths'], 0],
    ['What object is fictional character Harry Potter known for carrying?', ['A wand','A shield','A hammer','A ring'], 0],
    ['Which streaming service uses the phrase “Who wants to watch”?', ['Netflix','Spotify','YouTube','Twitch'], 0]
  ],
  'Sports': [
    ['How many rings are on the Olympic flag?', ['Four','Five','Six','Seven'], 1],
    ['In basketball, how many points is a free throw worth?', ['1','2','3','4'], 0],
    ['Which country hosts the Tour de France?', ['Italy','Spain','France','Belgium'], 2]
  ],
  'Science': [
    ['What force keeps us on Earth?', ['Gravity','Magnetism','Friction','Pressure'], 0],
    ['What part of a cell contains DNA?', ['Membrane','Nucleus','Wall','Cytoplasm'], 1],
    ['Which is the largest organ in the human body?', ['Heart','Brain','Skin','Liver'], 2]
  ],
  'Gaming': [
    ['Which character is the main hero of Zelda?', ['Zelda','Link','Ganon','Impa'], 1],
    ['In Pokémon, Pikachu is which type?', ['Fire','Water','Electric','Grass'], 2],
    ['Which game has a battle royale island and a Storm?', ['Fortnite','Halo','Doom','Tetris'], 0]
  ]
};

let selectedPlayers = 1;
let selectedRounds = 5;
let questions = [];
let currentIndex = 0;
let scores = [];
let activePlayer = 0;
let timerId;
let timeLeft = 15;

const $ = (id) => document.getElementById(id);

$('players').addEventListener('click', (e) => {
  if (!e.target.dataset.count) return;
  document.querySelectorAll('#players button').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active'); selectedPlayers = Number(e.target.dataset.count);
});

$('roundCount').addEventListener('click', (e) => {
  if (!e.target.dataset.count) return;
  document.querySelectorAll('#roundCount button').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active'); selectedRounds = Number(e.target.dataset.count);
});

document.querySelectorAll('.quick-topics button').forEach(b => b.addEventListener('click', () => $('topic').value = b.dataset.topic));

$('randomTopic').addEventListener('click', () => {
  const topics = Object.keys(quizBanks); $('topic').value = topics[Math.floor(Math.random() * topics.length)];
});

$('startGame').addEventListener('click', startGame);
$('quitGame').addEventListener('click', showSetup);
$('playAgain').addEventListener('click', startGame);
$('changeTopic').addEventListener('click', showSetup);

function startGame() {
  const topicInput = $('topic').value.trim();
  const topic = quizBanks[topicInput] ? topicInput : 'Pop Culture';
  const bank = [...(quizBanks[topic] || quizBanks['Pop Culture']), ...(extras[topic] || [])];
  questions = shuffle(bank).slice(0, selectedRounds);
  while (questions.length < selectedRounds) questions.push(...bank);
  questions = questions.slice(0, selectedRounds);
  scores = Array.from({length: selectedPlayers}, (_, i) => ({name: selectedPlayers === 1 ? 'You' : `Player ${i+1}`, score: 0}));
  currentIndex = 0; activePlayer = 0;
  $('gameTopic').textContent = topic.toUpperCase();
  $('setupScreen').classList.add('hidden'); $('resultsScreen').classList.add('hidden'); $('gameScreen').classList.remove('hidden');
  renderPlayers(); renderQuestion();
}

function renderPlayers() {
  $('playerBar').innerHTML = scores.map((p, i) => `<div class="player-chip ${i === activePlayer ? 'active' : ''}"><span class="player-avatar">${i+1}</span><span>${p.name}</span><b>${p.score}</b></div>`).join('');
}

function renderQuestion() {
  clearInterval(timerId); timeLeft = 15;
  const q = normalizeQuestion(questions[currentIndex]);
  $('counter').textContent = `${currentIndex + 1} / ${selectedRounds}`;
  $('progress').style.width = `${((currentIndex + 1) / selectedRounds) * 100}%`;
  $('question').textContent = q.text;
  const colors = ['var(--violet)','var(--pink)','var(--lime)','#70c8ff'];
  $('answers').innerHTML = q.answers.map((answer, i) => `<button class="answer" data-index="${i}"><span class="letter">${String.fromCharCode(65+i)}</span><span>${answer}</span><span></span></button>`).join('');
  document.querySelectorAll('.answer').forEach(b => b.addEventListener('click', () => answerQuestion(Number(b.dataset.index))));
  renderPlayers(); startTimer();
}

function normalizeQuestion(q) {
  if (typeof q[0] === 'string' && typeof q[1] === 'string') {
    return { text: q[0], answers: q.slice(1,5), correct: q[5] ?? 0 };
  }
  return { text: q[0], answers: q[1], correct: q[2] };
}

function startTimer() {
  $('timer').style.width = '100%';
  timerId = setInterval(() => {
    timeLeft -= .1;
    $('timer').style.width = `${Math.max(0, timeLeft / 15 * 100)}%`;
    if (timeLeft <= 0) { clearInterval(timerId); answerQuestion(-1); }
  }, 100);
}

function answerQuestion(index) {
  clearInterval(timerId);
  const q = normalizeQuestion(questions[currentIndex]);
  document.querySelectorAll('.answer').forEach((b, i) => {
    b.disabled = true;
    if (i === q.correct) b.classList.add('correct');
    if (i === index && i !== q.correct) b.classList.add('wrong');
  });
  if (index === q.correct) scores[activePlayer].score += 100 + Math.ceil(timeLeft * 5);
  renderPlayers();
  setTimeout(() => {
    if (selectedPlayers > 1) activePlayer = (activePlayer + 1) % selectedPlayers;
    currentIndex++;
    if (currentIndex >= selectedRounds) showResults(); else renderQuestion();
  }, 900);
}

function showResults() {
  clearInterval(timerId);
  $('gameScreen').classList.add('hidden'); $('resultsScreen').classList.remove('hidden');
  const ranking = [...scores].sort((a,b) => b.score - a.score);
  $('winnerTitle').textContent = ranking.length === 1 ? 'You win!' : `${ranking[0].name} wins!`;
  $('winnerSubtitle').textContent = `${ranking[0].score} points — a legendary display of trivia.`;
  const order = [ranking[1] || ranking[0], ranking[0], ranking[2] || ranking[0]];
  const heights = [130, 180, 100];
  $('podium').innerHTML = order.map((p, i) => `<div class="podium-player" style="--height:${heights[i]}px"><div class="podium-name">${p.name}<br>${p.score}</div><div class="block">${i === 1 ? '1' : i === 0 ? '2' : '3'}</div></div>`).join('');
}

function showSetup() {
  clearInterval(timerId); $('gameScreen').classList.add('hidden'); $('resultsScreen').classList.add('hidden'); $('setupScreen').classList.remove('hidden');
}

function shuffle(arr) { return [...arr].sort(() => Math.random() - .5); }
