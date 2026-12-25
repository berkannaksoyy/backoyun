// 8. OYUN 6: HIZLI ATAK (KALICI SAYAÇ)

// ==========================================

const FAST_PLAYERS_LIST = [

{ display: "Ederson", aliases: ["ederson", "ederson moraes"] },

{ display: "Alex de Souza", aliases: ["alex", "alex de souza"] },

{ display: "Roberto Carlos", aliases: ["roberto carlos", "carlos"] },

{ display: "Edu Dracena", aliases: ["edu dracena", "dracena"] },

{ display: "Deivid de Souza", aliases: ["deivid", "deivid de souza"] },

{ display: "Gökçek Vederson", aliases: ["vederson", "wederson", "gokcek vederson"] },

{ display: "Fabio Bilica", aliases: ["bilica", "fabio bilica"] },

{ display: "André Santos", aliases: ["andre santos"] },

{ display: "Cristian Baroni", aliases: ["cristian", "cristian baroni", "baroni"] },

{ display: "Diego Ribas", aliases: ["diego ribas", "diego"] },

{ display: "Fabiano Ribeiro", aliases: ["fabiano ribeiro", "fabiano"] },

{ display: "Fernandão", aliases: ["fernandao"] },

{ display: "Josef de Souza", aliases: ["josef", "josef de souza", "souza"] },

{ display: "Giuliano", aliases: ["giuliano"] },

{ display: "Jailson", aliases: ["jailson"] },

{ display: "Luiz Gustavo", aliases: ["luiz gustavo"] },

{ display: "Mauricio Lemos", aliases: ["lemos", "mauricio lemos"] },

{ display: "Lincoln Henrique", aliases: ["lincoln henrique"] },

{ display: "Gustavo Henrique", aliases: ["gustavo henrique"] },

{ display: "Rodrigo Becão", aliases: ["becao", "rodrigo becao"] },

{ display: "Fred", aliases: ["fred"] },

{ display: "Diego Carlos", aliases: ["diego carlos"] },

{ display: "Anderson Talisca", aliases: ["talisca", "anderson talisca"] },

{ display: "Cassio Lincoln", aliases: ["cassio lincoln", "lincoln"] },

{ display: "Elano Blumer", aliases: ["elano", "elano blumer"] },

{ display: "Jô", aliases: ["jo"] },

{ display: "Felipe Melo", aliases: ["felipe melo", "melo"] },

{ display: "Cris", aliases: ["cris"] },

{ display: "Alex Telles", aliases: ["alex telles", "telles"] },

{ display: "Maicon Roque", aliases: ["maicon", "maicon roque"] },

{ display: "Mariano Filho", aliases: ["mariano", "mariano filho"] },

{ display: "Fernando Reges", aliases: ["fernando", "fernando reges"] },

{ display: "Marcão Teixeira", aliases: ["marcao", "marcao teixeira"] },

{ display: "Gustavo Assunção", aliases: ["gustavo assuncao", "assuncao"] },

{ display: "Tetê", aliases: ["tete"] },

{ display: "Carlos Vinícius", aliases: ["carlos vinicius"] },

{ display: "Gabriel Sara", aliases: ["gabriel sara", "sara"] },

{ display: "Bobô", aliases: ["bobo"] },

{ display: "Mert Nobre", aliases: ["mert nobre", "marcio nobre", "nobre"] },

{ display: "Ricardinho", aliases: ["ricardinho"] },

{ display: "Rodrigo Tabata", aliases: ["tabata", "rodrigo tabata"] },

{ display: "Sidnei", aliases: ["sidnei"] },

{ display: "Edú", aliases: ["edu"] },

{ display: "Dentinho", aliases: ["dentinho"] },

{ display: "Ramon Motta", aliases: ["ramon motta", "ramon"] },

{ display: "Rhodolfo", aliases: ["rhodolfo"] },

{ display: "Marcelo Guedes", aliases: ["marcelo", "marcelo guedes"] },

{ display: "Adriano Correia", aliases: ["adriano", "adriano correia"] },

{ display: "Vágner Love", aliases: ["vagner love", "love"] },

{ display: "Douglas", aliases: ["douglas"] },

{ display: "Victor Ruiz", aliases: ["victor ruiz", "ruiz"] },

{ display: "Welinton", aliases: ["welinton", "wellington"] },

{ display: "Alex Teixeira", aliases: ["alex teixeira", "teixeira"] },

{ display: "Gabriel Paulista", aliases: ["gabriel paulista", "paulista"] },

{ display: "Jefferson", aliases: ["jefferson"] },

{ display: "Fabiano Eller", aliases: ["fabiano eller", "eller"] },

{ display: "Marcelinho", aliases: ["marcelinho"] },

{ display: "Alanzinho", aliases: ["alanzinho"] },

{ display: "Henrique", aliases: ["henrique"] },

{ display: "Flávio", aliases: ["flavio"] },

{ display: "Marlon", aliases: ["marlon"] },

{ display: "Vitor Hugo", aliases: ["vitor hugo"] },

{ display: "Bruno Peres", aliases: ["bruno peres", "peres"] },

{ display: "Joaquim", aliases: ["joaquim"] },

{ display: "Felipe Augusto", aliases: ["felipe augusto"] },

{ display: "Fabinho", aliases: ["fabinho"] }

];



const FAST_STORAGE_KEY = "backoyun_fast_attack_leaderboard_v1";

const FAST_RING_CIRCUMFERENCE = 2 * Math.PI * 44;

const FAST_INITIAL_SECONDS = 100;



let fastActiveUser = "";

let fastEndTimestamp = 0;

let fastMaxTimeRef = FAST_INITIAL_SECONDS;

let fastGlobalInterval = null;

let fastScore = 0;

let fastCorrectCount = 0;

let fastWrongCount = 0;

let fastFoundNames = new Set();

let fastFeedItems = [];

let fastRunning = false;

let fastFinishedView = false;

let fastLeaderboardCache = [];



function getFastSecondsLeft() {

if (!fastRunning) return 0;

return Math.max(0, (fastEndTimestamp - Date.now()) / 1000);

}



function updateFastRingUI() {

const ringEl = document.getElementById("fast-ring-progress");

const timeText = document.getElementById("fast-time-text");

if (!ringEl || !timeText) return;



const leftSec = Math.ceil(getFastSecondsLeft());

timeText.textContent = leftSec;



const ratio = Math.max(0, Math.min(1, getFastSecondsLeft() / Math.max(fastMaxTimeRef, FAST_INITIAL_SECONDS)));

ringEl.style.strokeDasharray = `${FAST_RING_CIRCUMFERENCE}`;

ringEl.style.strokeDashoffset = `${FAST_RING_CIRCUMFERENCE * (1 - ratio)}`;



if (leftSec <= 15) {

ringEl.style.stroke = "#EF4444";

} else if (leftSec <= 35) {

ringEl.style.stroke = "#F59E0B";

} else {

ringEl.style.stroke = "#10B981";

}

}



function renderFastFeed() {

const feed = document.getElementById("fast-answers-feed");

feed.innerHTML = fastFeedItems.map(item =>

`<span class="fast-chip ${item.ok ? 'correct' : 'wrong'}" title="${item.label}">${item.label}</span>`

).join("");

}



function ensureFastGlobalTicker() {

if (fastGlobalInterval) return;

fastGlobalInterval = setInterval(() => {

if (!fastRunning) return;

updateFastRingUI();

if (Date.now() >= fastEndTimestamp) {

finishFastAttack();

}

}, 250);

}

ensureFastGlobalTicker();



function sortFastEntries(list) {

return [...list].sort((a, b) => {

if (b.score !== a.score) return b.score - a.score;

if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;

return b.timestamp - a.timestamp;

});

}



function readLocalFastLeaderboard() {

try {

const raw = localStorage.getItem(FAST_STORAGE_KEY);

const parsed = raw ? JSON.parse(raw) : [];

return Array.isArray(parsed) ? parsed : [];

} catch (e) {

return [];

}

}



function writeLocalFastLeaderboard(list) {

localStorage.setItem(FAST_STORAGE_KEY, JSON.stringify(list));

}



async function fetchFastLeaderboard() {

const localList = readLocalFastLeaderboard();

if (!isCloudEnabled()) {

fastLeaderboardCache = sortFastEntries(localList);

return fastLeaderboardCache;

}



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.fastTable}?select=*&order=score.desc,correct_count.desc,created_at.desc`;

const res = await fetch(endpoint, {

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`

}

});

if (!res.ok) throw new Error("Fast read failed");

const rows = await res.json();

const normalized = rows.map(r => ({

id: r.id,

username: r.username,

score: Number(r.score),

correctCount: Number(r.correct_count),

timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()

}));

fastLeaderboardCache = sortFastEntries(normalized);

writeLocalFastLeaderboard(fastLeaderboardCache);

return fastLeaderboardCache;

} catch (e) {

fastLeaderboardCache = sortFastEntries(localList);

return fastLeaderboardCache;

}

}



async function persistFastEntry(entry) {

const updatedLocal = sortFastEntries([...readLocalFastLeaderboard(), entry]);

writeLocalFastLeaderboard(updatedLocal);

fastLeaderboardCache = updatedLocal;



if (!isCloudEnabled()) return;



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.fastTable}`;

const res = await fetch(endpoint, {

method: "POST",

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`,

"Content-Type": "application/json",

"Prefer": "return=representation"

},

body: JSON.stringify({

username: entry.username,

score: entry.score,

correct_count: entry.correctCount

})

});

if (!res.ok) return;

await fetchFastLeaderboard();

renderFastLeaderboard();

} catch (e) {}

}



async function initFastAttackGame() {

await fetchFastLeaderboard();

renderFastLeaderboard();



const hudPill = document.getElementById("fast-hud-pill");

const loginStep = document.getElementById("fast-username-step");

const playStep = document.getElementById("fast-play-step");

const finishScreen = document.getElementById("fast-finish-screen");



if (fastRunning) {

hudPill.classList.remove("hidden");

loginStep.classList.add("hidden");

playStep.classList.remove("hidden");

finishScreen.classList.add("hidden");

document.getElementById("fast-active-user").textContent = fastActiveUser;

document.getElementById("fast-score").textContent = fastScore;

document.getElementById("fast-correct-count").textContent = fastCorrectCount;

renderFastFeed();

updateFastRingUI();

} else if (fastFinishedView) {

hudPill.classList.add("hidden");

loginStep.classList.add("hidden");

playStep.classList.add("hidden");

finishScreen.classList.remove("hidden");

} else {

hudPill.classList.add("hidden");

loginStep.classList.remove("hidden");

playStep.classList.add("hidden");

finishScreen.classList.add("hidden");

}

}



function startFastAttack() {

const input = document.getElementById("fast-username-input");

const errEl = document.getElementById("fast-username-error");

const username = input.value.trim();



if (!username) {

errEl.textContent = "Lütfen bir kullanıcı adı yaz.";

return;

}



errEl.textContent = "";

fastActiveUser = username;

fastEndTimestamp = Date.now() + FAST_INITIAL_SECONDS * 1000;

fastMaxTimeRef = FAST_INITIAL_SECONDS;

fastScore = 0;

fastCorrectCount = 0;

fastWrongCount = 0;

fastFoundNames = new Set();

fastFeedItems = [];

fastRunning = true;

fastFinishedView = false;



document.getElementById("fast-hud-pill").classList.remove("hidden");

document.getElementById("fast-username-step").classList.add("hidden");

document.getElementById("fast-finish-screen").classList.add("hidden");

document.getElementById("fast-play-step").classList.remove("hidden");

document.getElementById("fast-active-user").textContent = fastActiveUser;

document.getElementById("fast-score").textContent = "0";

document.getElementById("fast-correct-count").textContent = "0";

document.getElementById("fast-all-answers").classList.add("hidden");

document.getElementById("fast-reveal-btn").textContent = "Cevapları Göster";



const guessInput = document.getElementById("fast-guess-input");

guessInput.value = "";

guessInput.focus();



renderFastFeed();

updateFastRingUI();

}



function submitFastGuess() {

if (!fastRunning) return;

if (Date.now() >= fastEndTimestamp) {

finishFastAttack();

return;

}



const input = document.getElementById("fast-guess-input");

const rawText = input.value.trim();

const normGuess = normalizeText(rawText);

if (!normGuess) return;



input.value = "";



const matched = FAST_PLAYERS_LIST.find(p => {

const valid = [normalizeText(p.display), ...p.aliases.map(normalizeText)];

return valid.includes(normGuess);

});



if (matched && !fastFoundNames.has(matched.display)) {

fastFoundNames.add(matched.display);

fastScore += 10;

fastCorrectCount++;

fastEndTimestamp += 5000;

const currentLeft = getFastSecondsLeft();

if (currentLeft > fastMaxTimeRef) fastMaxTimeRef = currentLeft;



fastFeedItems.unshift({ ok: true, label: `✓ ${matched.display}` });

} else if (matched && fastFoundNames.has(matched.display)) {

fastWrongCount++;

fastFeedItems.unshift({ ok: false, label: `✕ ${matched.display}` });

} else {

fastWrongCount++;

fastFeedItems.unshift({ ok: false, label: `✕ ${rawText}` });

}



document.getElementById("fast-score").textContent = fastScore;

document.getElementById("fast-correct-count").textContent = fastCorrectCount;

renderFastFeed();

updateFastRingUI();

input.focus();

}



async function finishFastAttack() {

if (!fastRunning) return;

fastRunning = false;

fastFinishedView = true;

updateFastRingUI();



document.getElementById("fast-hud-pill").classList.add("hidden");

document.getElementById("fast-play-step").classList.add("hidden");

document.getElementById("fast-finish-screen").classList.remove("hidden");

document.getElementById("fast-finish-user").textContent = fastActiveUser;

document.getElementById("fast-final-score").textContent = fastScore;



const entry = {

id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),

username: fastActiveUser,

score: fastScore,

correctCount: fastCorrectCount,

timestamp: Date.now()

};



await persistFastEntry(entry);

renderFastLeaderboard();

}



function toggleFastAllAnswers() {

const box = document.getElementById("fast-all-answers");

const btn = document.getElementById("fast-reveal-btn");

const isHidden = box.classList.contains("hidden");



if (isHidden) {

document.getElementById("fast-total-answers-count").textContent = FAST_PLAYERS_LIST.length;

document.getElementById("fast-all-grid").innerHTML = FAST_PLAYERS_LIST.map(p => {

const isHit = fastFoundNames.has(p.display);

return `<span class="fast-answer-tag ${isHit ? 'hit' : ''}" title="${p.display}">${isHit ? '✓ ' : ''}${p.display}</span>`;

}).join("");

box.classList.remove("hidden");

btn.textContent = "Cevapları Gizle";

} else {

box.classList.add("hidden");

btn.textContent = "Cevapları Göster";

}

}



function resetFastAttack() {

fastRunning = false;

fastFinishedView = false;

fastActiveUser = "";

document.getElementById("fast-username-input").value = "";

document.getElementById("fast-hud-pill").classList.add("hidden");

document.getElementById("fast-finish-screen").classList.add("hidden");

document.getElementById("fast-play-step").classList.add("hidden");

document.getElementById("fast-username-step").classList.remove("hidden");

document.getElementById("fast-username-input").focus();

}



function renderFastLeaderboard() {

const tbody = document.getElementById("fast-leaderboard-body");

const board = fastLeaderboardCache.length > 0 ? fastLeaderboardCache : sortFastEntries(readLocalFastLeaderboard());



if (board.length === 0) {

tbody.innerHTML = `

<tr>

<td colspan="4" style="text-align:center; color:var(--text-muted); padding:20px;">

Henüz kayıt yok. İlk kullanıcı adını yazıp zirveye yerleş!

</td>

</tr>

`;

return;

}



tbody.innerHTML = board.map((entry, idx) => {

const medal = idx === 0 ? "🥇 1" : idx === 1 ? "🥈 2" : idx === 2 ? "🥉 3" : `${idx + 1}`;

return `

<tr class="${idx === 0 ? 'rank-1' : ''}">

<td>${medal}</td>

<td>${entry.username}</td>

<td>${entry.score}</td>

<td>${entry.correctCount}</td>

</tr>

`;

}).join("");

}



document.getElementById("fast-username-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

startFastAttack();

}

});



document.getElementById("fast-guess-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

submitFastGuess();

}

});



// ==========================================
