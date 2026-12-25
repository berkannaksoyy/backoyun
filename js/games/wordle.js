// 10. OYUN 8: HARF-SPACE (BERKAN KUTLU)

// ==========================================

const WORDLE_TARGET_DISPLAY = "BERKAN KUTLU";

const WORDLE_WORDS = WORDLE_TARGET_DISPLAY.split(" ");

const WORDLE_TOTAL_LETTERS = WORDLE_WORDS.reduce((sum, w) => sum + w.length, 0);

const WORDLE_MAX_GUESSES = 6;

const WORDLE_POINTS_BY_ATTEMPT = [100, 90, 80, 70, 60, 50];

const WORDLE_STORAGE_KEY = "backoyun_wordle_leaderboard_v1";



const WORDLE_KEYBOARD_ROWS = [

["E", "R", "T", "Y", "U", "I", "O", "P", "Ğ", "Ü"],

["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ş", "İ"],

["ENTER", "Z", "C", "V", "B", "N", "M", "Ö", "Ç", "DEL"]

];



let wordleActiveUser = "";

let wordleGuesses = [];

let wordleCurrentInput = "";

let wordleKeyStates = {};

let wordleGameOver = false;

let wordleScore = 0;

let wordleLeaderboardCache = [];



function toTrUpper(ch) {

return ch.toLocaleUpperCase("tr-TR");

}



function isValidWordleLetter(ch) {

const upper = toTrUpper(ch);

return WORDLE_KEYBOARD_ROWS.flat().includes(upper) && upper !== "ENTER" && upper !== "DEL";

}



function getWordleTargetLetters() {

return WORDLE_WORDS.join("").split("").map(toTrUpper);

}



function evaluateWordleGuess(guessLetters) {

const target = getWordleTargetLetters();

const states = Array(target.length).fill("absent");

const remainingCounts = {};



for (let i = 0; i < target.length; i++) {

if (guessLetters[i] === target[i]) {

states[i] = "correct";

} else {

const ch = target[i];

remainingCounts[ch] = (remainingCounts[ch] || 0) + 1;

}

}



for (let i = 0; i < target.length; i++) {

if (states[i] === "correct") continue;

const ch = guessLetters[i];

if (remainingCounts[ch] > 0) {

states[i] = "present";

remainingCounts[ch]--;

}

}



return states;

}



function updateWordleKeyboardStates(guessLetters, states) {

const priority = { absent: 1, present: 2, correct: 3 };

for (let i = 0; i < guessLetters.length; i++) {

const ch = guessLetters[i];

const nextState = states[i];

const prevState = wordleKeyStates[ch];

if (!prevState || priority[nextState] > priority[prevState]) {

wordleKeyStates[ch] = nextState;

}

}

}



function sortWordleEntries(list) {

return [...list].sort((a, b) => {

if (b.score !== a.score) return b.score - a.score;

if (a.attempts !== b.attempts) return a.attempts - b.attempts;

return b.timestamp - a.timestamp;

});

}



function readLocalWordleLeaderboard() {

try {

const raw = localStorage.getItem(WORDLE_STORAGE_KEY);

const parsed = raw ? JSON.parse(raw) : [];

return Array.isArray(parsed) ? parsed : [];

} catch (e) {

return [];

}

}



function writeLocalWordleLeaderboard(list) {

localStorage.setItem(WORDLE_STORAGE_KEY, JSON.stringify(list));

}



async function fetchWordleLeaderboard() {

const localList = readLocalWordleLeaderboard();

if (!isCloudEnabled()) {

wordleLeaderboardCache = sortWordleEntries(localList);

return wordleLeaderboardCache;

}



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.wordleTable}?select=*&order=score.desc,attempts.asc,created_at.desc`;

const res = await fetch(endpoint, {

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`

}

});

if (!res.ok) throw new Error("Wordle read failed");

const rows = await res.json();

const normalized = rows.map(r => ({

id: r.id,

username: r.username,

score: Number(r.score),

attempts: Number(r.attempts),

timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()

}));

wordleLeaderboardCache = sortWordleEntries(normalized);

writeLocalWordleLeaderboard(wordleLeaderboardCache);

return wordleLeaderboardCache;

} catch (e) {

wordleLeaderboardCache = sortWordleEntries(localList);

return wordleLeaderboardCache;

}

}



async function persistWordleEntry(entry) {

const updatedLocal = sortWordleEntries([...readLocalWordleLeaderboard(), entry]);

writeLocalWordleLeaderboard(updatedLocal);

wordleLeaderboardCache = updatedLocal;



if (!isCloudEnabled()) return;



const summaryEl = document.getElementById("wordle-reveal-summary");

try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.wordleTable}`;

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

attempts: entry.attempts

})

});

const responseText = await res.text();

if (!res.ok) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Supabase Kayıt Hatası (${res.status}): ${responseText}</span>`;

}

return;

}

await fetchWordleLeaderboard();

renderWordleLeaderboard();

} catch (e) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Ağ/İstek Hatası: ${e.message}</span>`;

}

}

}



async function initWordleGame() {

await fetchWordleLeaderboard();

renderWordleLeaderboard();



if (!wordleActiveUser) {

document.getElementById("wordle-username-step").classList.remove("hidden");

document.getElementById("wordle-play-step").classList.add("hidden");

document.getElementById("wordle-attempt-num").textContent = "0";

document.getElementById("wordle-score").textContent = "0";

}

}



function startWordleGame() {

const input = document.getElementById("wordle-username-input");

const errEl = document.getElementById("wordle-username-error");

const username = input.value.trim();



if (!username) {

errEl.textContent = "Lütfen bir kullanıcı adı yaz.";

return;

}



errEl.textContent = "";

wordleActiveUser = username;

wordleGuesses = [];

wordleCurrentInput = "";

wordleKeyStates = {};

wordleGameOver = false;

wordleScore = 0;



document.getElementById("wordle-username-step").classList.add("hidden");

document.getElementById("wordle-play-step").classList.remove("hidden");

document.getElementById("wordle-reveal-screen").classList.add("hidden");

document.getElementById("wordle-answer-wrap").classList.add("hidden");

document.getElementById("wordle-reveal-btn").classList.remove("hidden");

document.getElementById("wordle-active-user").textContent = wordleActiveUser;

document.getElementById("wordle-feedback").innerHTML = "";

document.getElementById("wordle-score").textContent = "0";



renderWordleBoard();

renderWordleKeyboard();

}



function renderWordleBoard() {

const boardEl = document.getElementById("wordle-board");

document.getElementById("wordle-attempt-num").textContent = wordleGuesses.length;



let html = "";

for (let rowIdx = 0; rowIdx < WORDLE_MAX_GUESSES; rowIdx++) {

const isSubmittedRow = rowIdx < wordleGuesses.length;

const isActiveRow = rowIdx === wordleGuesses.length && !wordleGameOver;

const submitted = isSubmittedRow ? wordleGuesses[rowIdx] : null;



let cursor = 0;

let groupsHtml = "";



for (const word of WORDLE_WORDS) {

let tilesHtml = "";

for (let i = 0; i < word.length; i++) {

const flatIdx = cursor + i;

let letter = "";

let cls = "wordle-tile";



if (isSubmittedRow) {

letter = submitted.letters[flatIdx] || "";

cls += ` ${submitted.states[flatIdx]}`;

} else if (isActiveRow && flatIdx < wordleCurrentInput.length) {

letter = wordleCurrentInput[flatIdx];

cls += " filled";

}

tilesHtml += `<div class="${cls}">${letter}</div>`;

}

cursor += word.length;

groupsHtml += `<div class="wordle-word-group">${tilesHtml}</div>`;

}



html += `<div class="wordle-row">${groupsHtml}</div>`;

}



boardEl.innerHTML = html;

}



function renderWordleKeyboard() {

const kbEl = document.getElementById("wordle-keyboard");

kbEl.innerHTML = WORDLE_KEYBOARD_ROWS.map(row => `

<div class="wordle-key-row">

${row.map(key => {

const isWide = key === "ENTER" || key === "DEL";

const stateCls = !isWide && wordleKeyStates[key] ? ` ${wordleKeyStates[key]}` : "";

const label = key === "DEL" ? "⌫" : key === "ENTER" ? "GÖNDER" : key;

const disabledAttr = wordleGameOver ? "disabled" : "";

return `<button type="button" class="wordle-key${isWide ? " wide" : ""}${stateCls}" ${disabledAttr} onclick="handleWordleKey('${key}')">${label}</button>`;

}).join("")}

</div>

`).join("");

}



function handleWordleKey(key) {

if (wordleGameOver) return;



const feedbackEl = document.getElementById("wordle-feedback");

feedbackEl.innerHTML = "";



if (key === "DEL") {

wordleCurrentInput = wordleCurrentInput.slice(0, -1);

renderWordleBoard();

return;

}



if (key === "ENTER") {

submitWordleGuess();

return;

}



const upper = toTrUpper(key);

if (isValidWordleLetter(upper) && wordleCurrentInput.length < WORDLE_TOTAL_LETTERS) {

wordleCurrentInput += upper;

renderWordleBoard();

}

}



async function submitWordleGuess() {

if (wordleGameOver) return;



const feedbackEl = document.getElementById("wordle-feedback");

if (wordleCurrentInput.length < WORDLE_TOTAL_LETTERS) {

feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">Eksik harf var! ${WORDLE_TOTAL_LETTERS} harfi tamamla.</div>`;

return;

}



const guessLetters = wordleCurrentInput.split("");

const states = evaluateWordleGuess(guessLetters);

const attemptIndex = wordleGuesses.length;



wordleGuesses.push({ letters: guessLetters, states });

updateWordleKeyboardStates(guessLetters, states);

wordleCurrentInput = "";



const isWin = states.every(s => s === "correct");

const isLastAttempt = wordleGuesses.length >= WORDLE_MAX_GUESSES;



if (isWin) {

wordleGameOver = true;

wordleScore = WORDLE_POINTS_BY_ATTEMPT[attemptIndex] || 50;

document.getElementById("wordle-score").textContent = wordleScore;

renderWordleBoard();

renderWordleKeyboard();

feedbackEl.innerHTML = `<div class="feedback-banner feedback-success">✅ Tebrikler! ${attemptIndex + 1}. tahminde bildin (+${wordleScore} Puan)</div>`;



await persistWordleEntry({

id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),

username: wordleActiveUser,

score: wordleScore,

attempts: attemptIndex + 1,

timestamp: Date.now()

});

renderWordleLeaderboard();



document.getElementById("wordle-reveal-summary").innerHTML =

`🎉 <strong>${wordleActiveUser}</strong>, ${attemptIndex + 1}. tahminde doğru cevabı buldun! <strong>${wordleScore} puan</strong> kazandın.`;

document.getElementById("wordle-reveal-btn").classList.add("hidden");

document.getElementById("wordle-answer-wrap").classList.remove("hidden");

document.getElementById("wordle-reveal-name").textContent = WORDLE_TARGET_DISPLAY;

document.getElementById("wordle-reveal-screen").classList.remove("hidden");

return;

}



if (isLastAttempt) {

wordleGameOver = true;

wordleScore = 0;

document.getElementById("wordle-score").textContent = "0";

renderWordleBoard();

renderWordleKeyboard();

feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">⛔ 6. tahminde bilinemedi! 0 Puan.</div>`;



await persistWordleEntry({

id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),

username: wordleActiveUser,

score: 0,

attempts: WORDLE_MAX_GUESSES,

timestamp: Date.now()

});

renderWordleLeaderboard();



document.getElementById("wordle-reveal-summary").innerHTML =

`⛔ <strong>${wordleActiveUser}</strong>, 6 tahmin hakkın doldu. Cevabı görmek için butona bas.`;

document.getElementById("wordle-answer-wrap").classList.add("hidden");

document.getElementById("wordle-reveal-btn").classList.remove("hidden");

document.getElementById("wordle-reveal-screen").classList.remove("hidden");

return;

}



renderWordleBoard();

renderWordleKeyboard();

}



function revealWordleAnswer() {

document.getElementById("wordle-reveal-btn").classList.add("hidden");

document.getElementById("wordle-reveal-name").textContent = WORDLE_TARGET_DISPLAY;

document.getElementById("wordle-answer-wrap").classList.remove("hidden");

}



function resetWordleForNewPlayer() {

wordleActiveUser = "";

wordleGuesses = [];

wordleCurrentInput = "";

wordleKeyStates = {};

wordleGameOver = false;

wordleScore = 0;

document.getElementById("wordle-username-input").value = "";

document.getElementById("wordle-reveal-screen").classList.add("hidden");

document.getElementById("wordle-answer-wrap").classList.add("hidden");

document.getElementById("wordle-reveal-btn").classList.remove("hidden");

document.getElementById("wordle-play-step").classList.add("hidden");

document.getElementById("wordle-username-step").classList.remove("hidden");

document.getElementById("wordle-username-input").focus();

}



function renderWordleLeaderboard() {

const tbody = document.getElementById("wordle-leaderboard-body");

const board = wordleLeaderboardCache.length > 0 ? wordleLeaderboardCache : sortWordleEntries(readLocalWordleLeaderboard());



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

<td>${entry.attempts} / ${WORDLE_MAX_GUESSES}</td>

</tr>

`;

}).join("");

}



document.getElementById("wordle-username-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

startWordleGame();

}

});



document.addEventListener("keydown", (e) => {

const wordlePanel = document.getElementById("game-wordle");

if (!wordlePanel || wordlePanel.classList.contains("hidden")) return;

if (document.getElementById("wordle-play-step").classList.contains("hidden")) return;

if (wordleGameOver) return;

if (document.activeElement && document.activeElement.tagName === "INPUT") return;



if (e.key === "Backspace") {

e.preventDefault();

handleWordleKey("DEL");

} else if (e.key === "Enter") {

e.preventDefault();

handleWordleKey("ENTER");

} else if (e.key.length === 1) {

const upper = toTrUpper(e.key);

if (isValidWordleLetter(upper)) {

e.preventDefault();

handleWordleKey(upper);

}

}

});



// ==========================================
