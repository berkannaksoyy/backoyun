// 6. OYUN 4: 10'U BUL (5 YANLIŞ HAKKI)

// ==========================================

const top10Players = [

{ rank: 1, points: 1, name: "Edin Visca", aliases: ["edin visca", "visca"] },

{ rank: 2, points: 2, name: "Mbaye Diagne", aliases: ["mbaye diagne", "diagne"] },

{ rank: 3, points: 3, name: "Adis Jahovic", aliases: ["adis jahovic", "jahovic"] },

{ rank: 4, points: 4, name: "Mauro Icardi", aliases: ["mauro icardi", "icardi"] },

{ rank: 5, points: 5, name: "Hugo Rodallega", aliases: ["hugo rodallega", "rodallega"] },

{ rank: 6, points: 6, name: "Cenk Tosun", aliases: ["cenk tosun", "cenk"] },

{ rank: 7, points: 7, name: "Bafetimbi Gomis", aliases: ["bafetimbi gomis", "gomis"] },

{ rank: 8, points: 8, name: "Enner Valencia", aliases: ["enner valencia", "valencia"] },

{ rank: 9, points: 9, name: "Mame Thiam", aliases: ["mame thiam", "thiam"] },

{ rank: 10, points: 10, name: "Victor Osimhen", aliases: ["victor osimhen", "osimhen"] }

];



const TOP10_STORAGE_KEY = "backoyun_top10_leaderboard_v1";

let top10ActiveUsername = "";

let top10WrongsLeft = 5;

let top10FoundRanks = new Set();

let top10RevealedAll = false;

let top10Score = 0;

let top10Submitted = false;

let top10LeaderboardCache = [];



function sortTop10Entries(list) {

return [...list].sort((a, b) => {

if (b.score !== a.score) return b.score - a.score;

if (b.foundCount !== a.foundCount) return b.foundCount - a.foundCount;

return b.timestamp - a.timestamp;

});

}



function readLocalTop10Leaderboard() {

try {

const raw = localStorage.getItem(TOP10_STORAGE_KEY);

const parsed = raw ? JSON.parse(raw) : [];

return Array.isArray(parsed) ? parsed : [];

} catch (e) {

return [];

}

}



function writeLocalTop10Leaderboard(list) {

localStorage.setItem(TOP10_STORAGE_KEY, JSON.stringify(list));

}



async function fetchTop10Leaderboard() {

const localList = readLocalTop10Leaderboard();

if (!isCloudEnabled()) {

top10LeaderboardCache = sortTop10Entries(localList);

return top10LeaderboardCache;

}



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.top10Table}?select=*&order=score.desc,found_count.desc,created_at.desc`;

const res = await fetch(endpoint, {

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`

}

});

if (!res.ok) throw new Error("Top10 read failed");

const rows = await res.json();

const normalized = rows.map(r => ({

id: r.id,

username: r.username,

score: Number(r.score),

foundCount: Number(r.found_count),

timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()

}));

top10LeaderboardCache = sortTop10Entries(normalized);

writeLocalTop10Leaderboard(top10LeaderboardCache);

return top10LeaderboardCache;

} catch (e) {

top10LeaderboardCache = sortTop10Entries(localList);

return top10LeaderboardCache;

}

}



async function persistTop10Entry(entry) {

const updatedLocal = sortTop10Entries([...readLocalTop10Leaderboard(), entry]);

writeLocalTop10Leaderboard(updatedLocal);

top10LeaderboardCache = updatedLocal;



if (!isCloudEnabled()) return;



const summaryEl = document.getElementById("top10-summary");

try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.top10Table}`;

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

found_count: entry.foundCount

})

});

const responseText = await res.text();

if (!res.ok) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Supabase Kayıt Hatası (${res.status}): ${responseText}</span>`;

}

return;

}

await fetchTop10Leaderboard();

renderTop10Leaderboard();

} catch (e) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Ağ/İstek Hatası: ${e.message}</span>`;

}

}

}



async function initTop10Game() {

const badge = document.getElementById("top10-storage-badge");

badge.textContent = isCloudEnabled()

? "Ortak Veritabanı Aktif (Herkes Görür)"

: "Yerel Mod (Ortak Liste İçin CLOUD_CONFIG Gir)";



await fetchTop10Leaderboard();

renderTop10Leaderboard();



if (!top10ActiveUsername) {

document.getElementById("top10-username-step").classList.remove("hidden");

document.getElementById("top10-play-step").classList.add("hidden");

document.getElementById("top10-score").textContent = "0";

document.getElementById("top10-attempts").textContent = "5";

}

}



function startTop10Game() {

const input = document.getElementById("top10-username-input");

const errEl = document.getElementById("top10-username-error");

const username = input.value.trim();



if (!username) {

errEl.textContent = "Lütfen bir kullanıcı adı yaz.";

return;

}



errEl.textContent = "";

top10ActiveUsername = username;

top10WrongsLeft = 5;

top10FoundRanks = new Set();

top10RevealedAll = false;

top10Score = 0;

top10Submitted = false;



document.getElementById("top10-username-step").classList.add("hidden");

document.getElementById("top10-play-step").classList.remove("hidden");

document.getElementById("top10-active-user").textContent = top10ActiveUsername;

document.getElementById("top10-feedback").innerHTML = "";

document.getElementById("top10-finished-actions").classList.add("hidden");

document.getElementById("top10-reveal-btn").classList.add("hidden");

document.getElementById("top10-guess-input").disabled = false;

document.getElementById("top10-guess-btn").disabled = false;

document.getElementById("top10-guess-input").value = "";

document.getElementById("top10-guess-input").focus();



renderTop10Board();

}



function renderTop10Board() {

document.getElementById("top10-score").textContent = top10Score;

document.getElementById("top10-attempts").textContent = top10WrongsLeft;

document.getElementById("top10-found-count").textContent = top10FoundRanks.size;



document.getElementById("top10-slots").innerHTML = top10Players.map(p => {

const isFound = top10FoundRanks.has(p.rank);

const slotClass = isFound ? "found" : (top10RevealedAll ? "revealed" : "");

const displayName = (isFound || top10RevealedAll) ? p.name : "???";

return `

<div class="top10-slot ${slotClass}">

<span class="top10-rank">#${p.rank}</span>

<span class="top10-name">${displayName}</span>

<span class="top10-pts">${p.points}P</span>

</div>

`;

}).join("");

}



async function submitTop10Guess() {

if (top10WrongsLeft <= 0 || top10Submitted) return;



const input = document.getElementById("top10-guess-input");

const feedbackEl = document.getElementById("top10-feedback");

const normGuess = normalizeText(input.value);



if (!normGuess) {

feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">Lütfen bir futbolcu adı yaz.</div>`;

return;

}



const matched = top10Players.find(p => {

const valid = [normalizeText(p.name), ...p.aliases.map(normalizeText)];

return valid.includes(normGuess);

});



input.value = "";



if (matched && !top10FoundRanks.has(matched.rank)) {

top10FoundRanks.add(matched.rank);

top10Score += matched.points;

feedbackEl.innerHTML = `<div class="feedback-banner feedback-success">✅ Bildin! ${matched.rank}. sıradaki <strong>${matched.name}</strong> (+${matched.points} Puan) — Yanlış hakkın düşmedi!</div>`;

} else if (matched && top10FoundRanks.has(matched.rank)) {

top10WrongsLeft--;

feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">⚠️ ${matched.name} zaten bulundu! 1 yanlış hakkı gitti.</div>`;

} else {

top10WrongsLeft--;

feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">❌ Listede yok! 1 yanlış hakkı gitti.</div>`;

}



renderTop10Board();



if (top10WrongsLeft <= 0 || top10FoundRanks.size === top10Players.length) {

input.disabled = true;

document.getElementById("top10-guess-btn").disabled = true;

document.getElementById("top10-reveal-btn").classList.remove("hidden");

await finalizeTop10Player();

} else {

input.focus();

}

}



async function finalizeTop10Player() {

if (top10Submitted) return;

top10Submitted = true;



const entry = {

id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),

username: top10ActiveUsername,

score: top10Score,

foundCount: top10FoundRanks.size,

timestamp: Date.now()

};



await persistTop10Entry(entry);

renderTop10Leaderboard();



document.getElementById("top10-finished-actions").classList.remove("hidden");

document.getElementById("top10-summary").innerHTML =

`<strong>${top10ActiveUsername}</strong> için oyun bitti. Toplam Puanın: <strong>${top10Score}</strong> (Bulunan: <strong>${top10FoundRanks.size} / 10</strong>).`;

}



function revealAllTop10Answers() {

top10RevealedAll = true;

renderTop10Board();

document.getElementById("top10-reveal-btn").disabled = true;

}



function resetTop10ForNewPlayer() {

top10ActiveUsername = "";

top10WrongsLeft = 5;

top10FoundRanks = new Set();

top10RevealedAll = false;

top10Score = 0;

top10Submitted = false;

document.getElementById("top10-username-input").value = "";

document.getElementById("top10-reveal-btn").disabled = false;

document.getElementById("top10-play-step").classList.add("hidden");

document.getElementById("top10-username-step").classList.remove("hidden");

document.getElementById("top10-username-input").focus();

}



function renderTop10Leaderboard() {

const tbody = document.getElementById("top10-leaderboard-body");

const board = top10LeaderboardCache.length > 0 ? top10LeaderboardCache : sortTop10Entries(readLocalTop10Leaderboard());



if (board.length === 0) {

tbody.innerHTML = `

<tr>

<td colspan="4" style="text-align:center; color:var(--text-muted); padding:20px;">

Henüz hiçbir kullanıcı giriş yapmadı. İlk kullanıcı adını yazıp zirveye yerleş!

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

<td>${entry.foundCount} / ${top10Players.length}</td>

</tr>

`;

}).join("");

}



document.getElementById("top10-username-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

startTop10Game();

}

});



document.getElementById("top10-guess-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

submitTop10Guess();

}

});



// ==========================================
