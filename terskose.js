// 12. OYUN 10: TERS KÖŞE (PENALTI OYUNU)

// ==========================================

const TK_TOTAL_SHOTS = 5;

const TK_POINTS_PER_GOAL = 100;

const TK_DIRS = ["sol", "orta", "sag"];

const TK_STORAGE_KEY = "backoyun_ters_kose_leaderboard_v1";



const TK_KEEPER_SPRITES = {

idle: "assets/kaleci-orta.png",

sol: "assets/kaleci-sol.png",

orta: "assets/kaleci-orta.png",

sag: "assets/kaleci-sag.png"

};



let tkActiveUser = "";

let tkShotIndex = 0;

let tkGoals = 0;

let tkScore = 0;

let tkResults = [];

let tkAnimating = false;

let tkFinished = false;

let tkSubmitted = false;

let tkLeaderboardCache = [];



function sortTersKoseEntries(list) {

return [...list].sort((a, b) => {

if (b.score !== a.score) return b.score - a.score;

if (b.goals !== a.goals) return b.goals - a.goals;

return a.timestamp - b.timestamp;

});

}



function readLocalTersKoseLeaderboard() {

try {

const raw = localStorage.getItem(TK_STORAGE_KEY);

const parsed = raw ? JSON.parse(raw) : [];

return Array.isArray(parsed) ? parsed : [];

} catch (e) {

return [];

}

}



function writeLocalTersKoseLeaderboard(list) {

localStorage.setItem(TK_STORAGE_KEY, JSON.stringify(list));

}



async function fetchTersKoseLeaderboard() {

const localList = readLocalTersKoseLeaderboard();

if (!isCloudEnabled()) {

tkLeaderboardCache = sortTersKoseEntries(localList);

return tkLeaderboardCache;

}



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.penaltyTable}?select=*&order=score.desc,goals.desc,created_at.asc`;

const res = await fetch(endpoint, {

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`

}

});

if (!res.ok) throw new Error("Ters Kose read failed");

const rows = await res.json();

const normalized = rows.map(r => ({

id: r.id,

username: r.username,

score: Number(r.score),

goals: Number(r.goals),

totalShots: Number(r.total_shots || TK_TOTAL_SHOTS),

timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()

}));

tkLeaderboardCache = sortTersKoseEntries(normalized);

writeLocalTersKoseLeaderboard(tkLeaderboardCache);

return tkLeaderboardCache;

} catch (e) {

tkLeaderboardCache = sortTersKoseEntries(localList);

return tkLeaderboardCache;

}

}



async function persistTersKoseEntry(entry) {

const updatedLocal = sortTersKoseEntries([...readLocalTersKoseLeaderboard(), entry]);

writeLocalTersKoseLeaderboard(updatedLocal);

tkLeaderboardCache = updatedLocal;



if (!isCloudEnabled()) return;



const summaryEl = document.getElementById("tk-summary");

try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.penaltyTable}`;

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

goals: entry.goals,

total_shots: TK_TOTAL_SHOTS

})

});

const responseText = await res.text();

if (!res.ok) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Supabase Kayıt Hatası (${res.status}): ${responseText}</span>`;

}

return;

}

await fetchTersKoseLeaderboard();

renderTersKoseLeaderboard();

} catch (e) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Ağ/İstek Hatası: ${e.message}</span>`;

}

}

}



async function initTersKoseGame() {

await fetchTersKoseLeaderboard();

renderTersKoseLeaderboard();



if (!tkActiveUser) {

document.getElementById("tk-username-step").classList.remove("hidden");

document.getElementById("tk-play-step").classList.add("hidden");

document.getElementById("tk-score").textContent = "0";

document.getElementById("tk-shots-left").textContent = String(TK_TOTAL_SHOTS);

}

}



function startTersKoseGame() {

const input = document.getElementById("tk-username-input");

const errEl = document.getElementById("tk-username-error");

const username = input.value.trim();



if (!username) {

errEl.textContent = "Lütfen bir kullanıcı adı yaz.";

return;

}



errEl.textContent = "";

tkActiveUser = username;

tkShotIndex = 0;

tkGoals = 0;

tkScore = 0;

tkResults = [];

tkAnimating = false;

tkFinished = false;

tkSubmitted = false;



document.getElementById("tk-username-step").classList.add("hidden");

document.getElementById("tk-play-step").classList.remove("hidden");

document.getElementById("tk-finished-box").classList.add("hidden");

document.getElementById("tk-active-user").textContent = tkActiveUser;



resetTersKoseStage();

updateTersKoseHUD();

setTersKoseControlsDisabled(false);

}



function resetTersKoseStage() {

const stageEl = document.getElementById("tk-stage");

const keeperEl = document.getElementById("tk-keeper");

const ballEl = document.getElementById("tk-ball");

const playerEl = document.getElementById("tk-player");

const bannerEl = document.getElementById("tk-banner-text");



stageEl.classList.remove("is-animating");

keeperEl.className = "tk-keeper";

keeperEl.src = TK_KEEPER_SPRITES.idle;

ballEl.className = "tk-ball";

playerEl.className = "tk-player";

bannerEl.className = "tk-banner-text";

bannerEl.textContent = "GOOOL!";

}



function updateTersKoseHUD() {

document.getElementById("tk-score").textContent = String(tkScore);

document.getElementById("tk-goals-text").textContent = String(tkGoals);

document.getElementById("tk-shots-left").textContent = String(Math.max(0, TK_TOTAL_SHOTS - tkShotIndex));



const dotsEl = document.getElementById("tk-shots-dots");

dotsEl.innerHTML = Array.from({ length: TK_TOTAL_SHOTS }, (_, i) => {

let cls = "tk-shot-dot";

if (tkResults[i] === "goal") cls += " used-goal";

else if (tkResults[i] === "save") cls += " used-save";

return `<span class="${cls}"></span>`;

}).join("");

}



function setTersKoseControlsDisabled(disabled) {

document.querySelectorAll(".tk-btn-shoot").forEach(btn => {

btn.disabled = disabled;

});

}



function showTersKoseBanner(type, text) {

const bannerEl = document.getElementById("tk-banner-text");

bannerEl.textContent = text;

bannerEl.className = `tk-banner-text ${type}`;

void bannerEl.offsetWidth;

bannerEl.classList.add("show");

}



function shootTersKose(direction) {

if (tkAnimating || tkFinished || tkShotIndex >= TK_TOTAL_SHOTS) return;

if (!TK_DIRS.includes(direction)) return;



tkAnimating = true;

setTersKoseControlsDisabled(true);



const stageEl = document.getElementById("tk-stage");

const keeperEl = document.getElementById("tk-keeper");

const ballEl = document.getElementById("tk-ball");

const playerEl = document.getElementById("tk-player");



stageEl.classList.add("is-animating");



const keeperDir = TK_DIRS[Math.floor(Math.random() * TK_DIRS.length)];

const isGoal = direction !== keeperDir;



playerEl.classList.add("kicking");



requestAnimationFrame(() => {

ballEl.classList.add(`shoot-${direction}`);

keeperEl.src = TK_KEEPER_SPRITES[keeperDir];

keeperEl.classList.add(`dive-${keeperDir}`);

});



setTimeout(() => {

playerEl.classList.remove("kicking");



if (isGoal) {

tkGoals += 1;

tkScore += TK_POINTS_PER_GOAL;

tkResults.push("goal");

showTersKoseBanner("goal", "GOOOL!");

} else {

tkResults.push("save");

ballEl.classList.add("rebound");

showTersKoseBanner("save", "KURTARDI!");

}



tkShotIndex += 1;

updateTersKoseHUD();

}, 460);



setTimeout(async () => {

if (tkShotIndex >= TK_TOTAL_SHOTS) {

tkAnimating = false;

tkFinished = true;

await finalizeTersKoseSeries();

} else {

resetTersKoseStage();

tkAnimating = false;

setTersKoseControlsDisabled(false);

}

}, 1550);

}



async function finalizeTersKoseSeries() {

if (tkSubmitted) return;

tkSubmitted = true;



const entry = {

id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),

username: tkActiveUser,

score: tkScore,

goals: tkGoals,

totalShots: TK_TOTAL_SHOTS,

timestamp: Date.now()

};



await persistTersKoseEntry(entry);

renderTersKoseLeaderboard();



document.getElementById("tk-finished-box").classList.remove("hidden");

document.getElementById("tk-summary").innerHTML =

`<strong>${tkActiveUser}</strong> için 5 penaltı tamamlandı! Toplam Puan: <strong>${tkScore}</strong> (Gol: <strong>${tkGoals} / ${TK_TOTAL_SHOTS}</strong>).`;

}



function resetTersKoseForNewPlayer() {

tkActiveUser = "";

tkShotIndex = 0;

tkGoals = 0;

tkScore = 0;

tkResults = [];

tkAnimating = false;

tkFinished = false;

tkSubmitted = false;



resetTersKoseStage();

document.getElementById("tk-finished-box").classList.add("hidden");

document.getElementById("tk-play-step").classList.add("hidden");

document.getElementById("tk-username-step").classList.remove("hidden");

document.getElementById("tk-username-input").value = "";

document.getElementById("tk-username-input").focus();

}



function renderTersKoseLeaderboard() {

const tbody = document.getElementById("tk-leaderboard-body");

const board = tkLeaderboardCache.length > 0 ? tkLeaderboardCache : sortTersKoseEntries(readLocalTersKoseLeaderboard());



if (board.length === 0) {

tbody.innerHTML = `

<tr>

<td colspan="4" style="text-align:center; color:var(--text-muted); padding:20px;">

Henüz kayıt yok. İlk penaltıları çekip zirveye yerleş!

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

<td>${entry.goals} / ${TK_TOTAL_SHOTS}</td>

</tr>

`;

}).join("");

}



document.querySelectorAll(".tk-btn-shoot").forEach(btn => {

btn.addEventListener("click", () => shootTersKose(btn.dataset.dir));

});



document.querySelectorAll(".tk-target-zone").forEach(zone => {

zone.addEventListener("click", () => shootTersKose(zone.dataset.dir));

});



document.getElementById("tk-username-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

startTersKoseGame();

}

});
