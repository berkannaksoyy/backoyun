// 4. OYUN 2: KİM ATTI ? (ŞIKSIZ)

// ==========================================

const goalGuessMatches = [

{

matchTitle: "Galatasaray 3 - 1 Fenerbahçe",

competition: "Süper Lig • 7 Aralık 2011 (2011-2012 Sezonu)",

prompt: "Galatasaray'ın 3. golünü kim attı?",

answer: "Felipe Melo",

aliases: ["felipe melo", "melo"],

goals: [

{ label: "1. Gol (Galatasaray - 32')", scorer: "Emmanuel Eboué", mystery: false },

{ label: "2. Gol (Galatasaray - 40')", scorer: "Johan Elmander", mystery: false },

{ label: "3. Gol (Galatasaray - 65')", scorer: "???", mystery: true },

{ label: "4. Gol (Fenerbahçe - 90+2')", scorer: "Alex de Souza", mystery: false }

],

hints: [

"Selçuk İnan'ın korner ortasında fileleri havalandıran Brezilyalı orta saha",

"Galatasaray'ı maçta 3-0 öne geçiren golü kaydetti",

"Adı-soyadı: Felipe Melo"

]

},

{

matchTitle: "Beşiktaş 2 - 0 RB Leipzig",

competition: "UEFA Şampiyonlar Ligi • 26 Eylül 2017",

prompt: "Beşiktaş'ın 2. golünü kim attı?",

answer: "Talisca",

aliases: ["talisca", "anderson talisca"],

goals: [

{ label: "1. Gol (Beşiktaş - 11')", scorer: "Ryan Babel", mystery: false },

{ label: "2. Gol (Beşiktaş - 43')", scorer: "???", mystery: true }

],

hints: [

"Ricardo Quaresma'nın sağ kanattan dışa açtığı ortada kafa vuruşunu yaptı",

"İlk yarının skorunu 2-0 olarak belirleyen Brezilyalı hücumcu",

"Adı: Anderson Talisca (Talisca)"

]

},

{

matchTitle: "Manchester United 2 - 3 Galatasaray",

competition: "UEFA Şampiyonlar Ligi • 3 Ekim 2023",

prompt: "Galatasaray'ın 3. golünü (galibiyet golünü) kim attı?",

answer: "Mauro Icardi",

aliases: ["icardi", "mauro icardi"],

goals: [

{ label: "1. Gol (Manchester United - 17')", scorer: "Rasmus Højlund", mystery: false },

{ label: "2. Gol (Galatasaray - 23')", scorer: "Wilfried Zaha", mystery: false },

{ label: "3. Gol (Manchester United - 67')", scorer: "Rasmus Højlund", mystery: false },

{ label: "4. Gol (Galatasaray - 71')", scorer: "Kerem Aktürkoğlu", mystery: false },

{ label: "5. Gol (Galatasaray - 81')", scorer: "???", mystery: true }

],

hints: [

"Old Trafford'da aşırtma vuruşla skoru belirleyen Arjantinli golcü",

"81. dakikada galibiyeti getiren golü attı",

"Adı-soyadı: Mauro Icardi"

]

}

];



let goalRoundList = [];

let currentGoalIdx = 0;

let goalScore = 0;

let revealedGoalHintsCount = 0;



function initGoalGuessGame() {

const featured = goalGuessMatches.slice(0, 2);

const rest = goalGuessMatches.slice(2).sort(() => Math.random() - 0.5);

goalRoundList = [...featured, ...rest];

currentGoalIdx = 0;

goalScore = 0;

document.getElementById("goal-total").textContent = goalRoundList.length;

loadGoalRound();

}



function loadGoalRound() {

if (currentGoalIdx >= goalRoundList.length) {

document.getElementById("goal-scoreboard").innerHTML = `

<div style="text-align:center; padding: 18px;">

<h3>🎉 Tüm Goller Tahmin Edildi!</h3>

<p style="margin:10px 0; color:var(--text-muted);">Toplam Skorun: <strong>${goalScore}</strong></p>

<button class="btn-primary" onclick="initGoalGuessGame()">Tekrar Oyna</button>

</div>

`;

document.getElementById("goal-hints").innerHTML = "";

document.getElementById("goal-prompt").textContent = "";

document.getElementById("goal-feedback").innerHTML = "";

return;

}



const item = goalRoundList[currentGoalIdx];

revealedGoalHintsCount = 0;

document.getElementById("goal-score").textContent = goalScore;

document.getElementById("goal-round").textContent = currentGoalIdx + 1;

document.getElementById("goal-input").value = "";

document.getElementById("goal-hints").innerHTML = "";

document.getElementById("goal-feedback").innerHTML = "";

document.getElementById("goal-hint-btn").disabled = false;

document.getElementById("goal-prompt").textContent = `❓ ${item.prompt}`;



document.getElementById("goal-scoreboard").innerHTML = `

<div class="match-meta">

<span>${item.competition}</span>

<span>ŞIKSIZ DOĞRUDAN TAHMİN</span>

</div>

<div class="match-scoreline">${item.matchTitle}</div>

<div class="goals-board">

${item.goals.map(g => `

<div class="goal-row ${g.mystery ? 'target-goal' : ''}">

<span style="font-weight:700; color:var(--text-muted);">${g.label}</span>

<span class="${g.mystery ? 'goal-scorer-mystery' : 'goal-scorer-known'}">

${g.mystery ? '❓ KİM ATTI? (Tahmin Et)' : `⚽ ${g.scorer}`}

</span>

</div>

`).join("")}

</div>

`;

}



function revealGoalHint() {

const item = goalRoundList[currentGoalIdx];

if (!item || revealedGoalHintsCount >= item.hints.length) return;



const hintText = item.hints[revealedGoalHintsCount];

revealedGoalHintsCount++;

document.getElementById("goal-hints").innerHTML += `<span class="hint-tag">💡 ${hintText}</span>`;



if (revealedGoalHintsCount >= item.hints.length) {

document.getElementById("goal-hint-btn").disabled = true;

}

}



function checkGoalGuess() {

const item = goalRoundList[currentGoalIdx];

if (!item) return;



const userGuess = normalizeText(document.getElementById("goal-input").value);

if (!userGuess) return;



const validAnswers = [normalizeText(item.answer), ...item.aliases.map(normalizeText)];

const isCorrect = validAnswers.some(ans => ans === userGuess);



const feedbackEl = document.getElementById("goal-feedback");

if (isCorrect) {

const earned = Math.max(4, 10 - revealedGoalHintsCount * 2);

goalScore += earned;

document.getElementById("goal-score").textContent = goalScore;

feedbackEl.innerHTML = `<div class="feedback-banner feedback-success">✅ Helal! Golü atan: ${item.answer} (+${earned} Puan)</div>`;

setTimeout(() => {

currentGoalIdx++;

loadGoalRound();

}, 1450);

} else {

feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">❌ Yanlış isim! İpucu alabilir veya tekrar deneyebilirsin.</div>`;

}

}



function skipGoalMatch() {

const item = goalRoundList[currentGoalIdx];

if (!item) return;

document.getElementById("goal-feedback").innerHTML =

`<div class="feedback-banner feedback-error">⏭️ Pas geçildi! Doğru cevap: <strong>${item.answer}</strong></div>`;

setTimeout(() => {

currentGoalIdx++;

loadGoalRound();

}, 1500);

}



document.getElementById("goal-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") checkGoalGuess();

});



// ==========================================
