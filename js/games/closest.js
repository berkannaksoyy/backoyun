// 5. OYUN 3: YAKLAŞAN KAZANIR

// ==========================================

const closestQuestions = [

{ q: "Real Madrid Şampiyonlar Ligi'ni kaç kez kazanmıştır?", answer: 15 },

{ q: "Paris Saint-Germain'in kuruluş yılı kaçtır?", answer: 1970 },

{ q: "Barcelona'nın kaç La Liga şampiyonluğu vardır?", answer: 29 },

{ q: "Fenerbahçe Süper Lig tarihinde toplam kaç puan toplamıştır?", answer: 4539 },

{ q: "Beşiktaş namağlup lider çıktığı UCL grubunda kaç gol atmıştır?", answer: 11 },

{ q: "Liverpool'un Premier Lig'de en uzun şampiyon olamama serisi kaç yıldır?", answer: 28 },

{ q: "Arsenal namağlup şampiyon olduğunda kaç beraberlik almıştır?", answer: 12 },

{ q: "Mohamed Salah'ın Premier Lig'de toplam kaç golü vardır?", answer: 193 },

{ q: "Okan Buruk Inter'de kaç maç oynamıştır?", answer: 42 },

{ q: "Emre Belözoğlu Newcastle'da kaç gol atmıştır?", answer: 6 },

{ q: "Vincenzo Italiano Konferans Ligi'nde Fiorentina ile iki kez ikinci olurken takımı bu iki turnuvada toplam kaç gol atmıştır?", answer: 66 }

];



const CLOSEST_STORAGE_KEY = "backoyun_closest_leaderboard_v2";

let closestActiveUsername = "";

let closestCurrentQIdx = 0;

let closestUserGuesses = [];

let closestLeaderboardCache = [];



function sortClosestEntries(list) {

return [...list].sort((a, b) => {

if (a.avgDiff !== b.avgDiff) return a.avgDiff - b.avgDiff;

if (b.exactHits !== a.exactHits) return b.exactHits - a.exactHits;

return b.timestamp - a.timestamp;

});

}



function readLocalClosestLeaderboard() {

try {

const raw = localStorage.getItem(CLOSEST_STORAGE_KEY);

const parsed = raw ? JSON.parse(raw) : [];

return Array.isArray(parsed) ? parsed : [];

} catch (e) {

return [];

}

}



function writeLocalClosestLeaderboard(list) {

localStorage.setItem(CLOSEST_STORAGE_KEY, JSON.stringify(list));

}



async function fetchClosestLeaderboard() {

const localList = readLocalClosestLeaderboard();

if (!isCloudEnabled()) {

closestLeaderboardCache = sortClosestEntries(localList);

return closestLeaderboardCache;

}



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.table}?select=*&order=avg_diff.asc,exact_hits.desc,created_at.desc`;

const res = await fetch(endpoint, {

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`

}

});

if (!res.ok) throw new Error("Cloud read failed");

const rows = await res.json();

const normalized = rows.map(r => ({

id: r.id,

username: r.username,

avgDiff: Number(r.avg_diff),

exactHits: Number(r.exact_hits),

timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()

}));

closestLeaderboardCache = sortClosestEntries(normalized);

writeLocalClosestLeaderboard(closestLeaderboardCache);

return closestLeaderboardCache;

} catch (e) {

closestLeaderboardCache = sortClosestEntries(localList);

return closestLeaderboardCache;

}

}



async function persistClosestEntry(entry) {

const updatedLocal = sortClosestEntries([...readLocalClosestLeaderboard(), entry]);

writeLocalClosestLeaderboard(updatedLocal);

closestLeaderboardCache = updatedLocal;



if (!isCloudEnabled()) return;



const summaryEl = document.getElementById("closest-user-summary");

try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.table}`;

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

avg_diff: entry.avgDiff,

exact_hits: entry.exactHits

})

});

const responseText = await res.text();

if (!res.ok) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Supabase Kayıt Hatası (${res.status}): ${responseText}</span>`;

}

return;

}

await fetchClosestLeaderboard();

renderClosestLeaderboard();

} catch (e) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Ağ/İstek Hatası: ${e.message}</span>`;

}

}

}



async function initClosestGame() {

const badge = document.getElementById("closest-storage-badge");

badge.textContent = isCloudEnabled()

? "Ortak Veritabanı Aktif (Herkes Görür)"

: "Yerel Mod (Ortak Liste İçin CLOUD_CONFIG Gir)";



await fetchClosestLeaderboard();

renderClosestLeaderboard();



if (!closestActiveUsername && closestUserGuesses.length === 0) {

document.getElementById("closest-username-step").classList.remove("hidden");

document.getElementById("closest-question-step").classList.add("hidden");

document.getElementById("closest-finished-step").classList.add("hidden");

document.getElementById("closest-q-num").textContent = "0";

}

}



function startClosestGame() {

const nameInput = document.getElementById("closest-username-input");

const errEl = document.getElementById("closest-username-error");

const username = nameInput.value.trim();



if (!username) {

errEl.textContent = "Lütfen bir kullanıcı adı yaz.";

return;

}



errEl.textContent = "";

closestActiveUsername = username;

closestCurrentQIdx = 0;

closestUserGuesses = [];



document.getElementById("closest-username-step").classList.add("hidden");

document.getElementById("closest-finished-step").classList.add("hidden");

document.getElementById("closest-question-step").classList.remove("hidden");

document.getElementById("closest-active-user").textContent = closestActiveUsername;



renderClosestQuestion();

}



function renderClosestQuestion() {

const qObj = closestQuestions[closestCurrentQIdx];

document.getElementById("closest-q-num").textContent = closestCurrentQIdx + 1;

document.getElementById("closest-current-index").textContent = closestCurrentQIdx + 1;

document.getElementById("closest-question-text").textContent = `${closestCurrentQIdx + 1}. ${qObj.q}`;

document.getElementById("closest-question-error").textContent = "";



const ansInput = document.getElementById("closest-answer-input");

ansInput.value = "";

ansInput.focus();



const nextBtn = document.getElementById("closest-next-btn");

nextBtn.textContent = closestCurrentQIdx === closestQuestions.length - 1

? "Tahminleri Bitir ve Sırala"

: "Tahmini Kaydet";

}



function submitClosestAnswer() {

const ansInput = document.getElementById("closest-answer-input");

const errEl = document.getElementById("closest-question-error");

const rawVal = ansInput.value.trim();



if (rawVal === "" || Number.isNaN(Number(rawVal))) {

errEl.textContent = "Lütfen geçerli bir sayı yaz.";

return;

}



errEl.textContent = "";

const guessNum = Number(rawVal);

const qObj = closestQuestions[closestCurrentQIdx];

const diff = Math.abs(guessNum - qObj.answer);



closestUserGuesses.push({

questionIndex: closestCurrentQIdx,

guess: guessNum,

diff: diff

});



closestCurrentQIdx++;

if (closestCurrentQIdx < closestQuestions.length) {

renderClosestQuestion();

} else {

finalizeClosestPlayer();

}

}



async function finalizeClosestPlayer() {

const totalDiff = closestUserGuesses.reduce((sum, item) => sum + item.diff, 0);

const avgDiff = totalDiff / closestQuestions.length;

const exactHits = closestUserGuesses.filter(item => item.diff === 0).length;



const entry = {

id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),

username: closestActiveUsername,

avgDiff: Number(avgDiff.toFixed(2)),

exactHits: exactHits,

timestamp: Date.now()

};



await persistClosestEntry(entry);

renderClosestLeaderboard();



document.getElementById("closest-question-step").classList.add("hidden");

document.getElementById("closest-finished-step").classList.remove("hidden");

document.getElementById("closest-q-num").textContent = "11";

document.getElementById("closest-user-summary").innerHTML =

`<strong>${closestActiveUsername}</strong> için 11 soru tamamlandı. Ortalama sapman: <strong>${avgDiff.toFixed(2)}</strong> (Tam isabet: <strong>${exactHits}</strong>).`;

}



function resetClosestForNewPlayer() {

closestActiveUsername = "";

closestCurrentQIdx = 0;

closestUserGuesses = [];

document.getElementById("closest-username-input").value = "";

document.getElementById("closest-finished-step").classList.add("hidden");

document.getElementById("closest-question-step").classList.add("hidden");

document.getElementById("closest-username-step").classList.remove("hidden");

document.getElementById("closest-q-num").textContent = "0";

document.getElementById("closest-username-input").focus();

}



function renderClosestLeaderboard() {

const tbody = document.getElementById("closest-leaderboard-body");

const board = closestLeaderboardCache.length > 0 ? closestLeaderboardCache : sortClosestEntries(readLocalClosestLeaderboard());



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

<td>${entry.avgDiff}</td>

<td>${entry.exactHits} / ${closestQuestions.length}</td>

</tr>

`;

}).join("");

}



document.getElementById("closest-username-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

startClosestGame();

}

});



document.getElementById("closest-answer-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

submitClosestAnswer();

}

});



// ==========================================
