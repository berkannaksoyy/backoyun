// 7. OYUN 5: EKSİKİM ? (GÜNCEL KOORDİNATLAR)

// ==========================================

const eksikimMatches = [

{

id: "gs_bjk",

title: "Galatasaray 0 - 1 Beşiktaş",

subtitle: "MS (İY 0-0) • Beşiktaş Kadrosu",

image: "assets/gs-bjk.jpg",

slots: [

{ id: "bjk_cb", role: "Stoper", top: 49.6, left: 65.5, answer: "Atınç Nukan", aliases: ["atinc", "atinc nukan", "atınç", "atınç nukan"] },

{ id: "bjk_lb", role: "Sol Bek", top: 59.0, left: 89.0, answer: "Adriano", aliases: ["adriano", "adriano correia"] },

{ id: "bjk_st", role: "Forvet", top: 98.1, left: 51.4, answer: "Cenk Tosun", aliases: ["cenk tosun", "cenk"] }

]

},

{

id: "karabuk_gs",

title: "Karabükspor 0 - 7 Galatasaray",

subtitle: "MS (İY 0-6) • Galatasaray Kadrosu",

image: "assets/karabuk-gs.jpg",

slots: [

{ id: "gs_rcb", role: "Sağ Stoper", top: 50.0, left: 36.0, answer: "Maicon", aliases: ["maicon", "maicon pereira"] },

{ id: "gs_lcb", role: "Sol Stoper", top: 50.0, left: 61.0, answer: "Serdar Aziz", aliases: ["serdar aziz", "serdar"] },

{ id: "gs_lb", role: "Sol Bek", top: 52.0, left: 83.3, answer: "Nagatomo", aliases: ["nagatomo", "yuto nagatomo"] },

{ id: "gs_cm", role: "Orta Saha", top: 72.0, left: 50.0, answer: "Donk", aliases: ["donk", "ryan donk"] }

]

},

{

id: "bjk_fb",

title: "Beşiktaş 3 - 2 Fenerbahçe",

subtitle: "MS (İY 2-1) • Fenerbahçe Kadrosu",

image: "assets/bjk-fb.jpg",

slots: [

{ id: "fb_rb", role: "Sağ Bek", top: 56.3, left: 15.2, answer: "Şener", aliases: ["sener", "sener ozbayrakli", "şener özbayraklı"] },

{ id: "fb_cm", role: "Orta Saha", top: 74.0, left: 28.3, answer: "Ozan Tufan", aliases: ["ozan tufan", "ozan"] },

{ id: "fb_rw", role: "Sağ Kanat", top: 98.3, left: 25.5, answer: "Lazar Markovic", aliases: ["markovic", "lazar markovic"] }

]

}

];



const EKSIKIM_STORAGE_KEY = "backoyun_eksikim_leaderboard_v1";

let eksikimActiveUser = "";

let eksikimMatchIdx = 0;

let eksikimScore = 0;

let eksikimCorrectTotal = 0;

let eksikimWrongsLeft = 3;

let eksikimSelectedSlotId = null;

let eksikimSolvedIds = new Set();

let eksikimMissedIds = new Set();

let eksikimLockedMatches = new Set();

let eksikimCompletedMatches = new Set();

let eksikimSubmitted = false;

let eksikimLeaderboardCache = [];



function getEksikimTotalMysteries() {

return eksikimMatches.reduce((sum, m) => sum + m.slots.length, 0);

}



function sortEksikimEntries(list) {

return [...list].sort((a, b) => {

if (b.score !== a.score) return b.score - a.score;

if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;

return b.timestamp - a.timestamp;

});

}



function readLocalEksikimLeaderboard() {

try {

const raw = localStorage.getItem(EKSIKIM_STORAGE_KEY);

const parsed = raw ? JSON.parse(raw) : [];

return Array.isArray(parsed) ? parsed : [];

} catch (e) {

return [];

}

}



function writeLocalEksikimLeaderboard(list) {

localStorage.setItem(EKSIKIM_STORAGE_KEY, JSON.stringify(list));

}



async function fetchEksikimLeaderboard() {

const localList = readLocalEksikimLeaderboard();

if (!isCloudEnabled()) {

eksikimLeaderboardCache = sortEksikimEntries(localList);

return eksikimLeaderboardCache;

}



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.eksikimTable}?select=*&order=score.desc,correct_count.desc,created_at.desc`;

const res = await fetch(endpoint, {

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`

}

});

if (!res.ok) throw new Error("Eksikim read failed");

const rows = await res.json();

const normalized = rows.map(r => ({

id: r.id,

username: r.username,

score: Number(r.score),

correctCount: Number(r.correct_count),

timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()

}));

eksikimLeaderboardCache = sortEksikimEntries(normalized);

writeLocalEksikimLeaderboard(eksikimLeaderboardCache);

return eksikimLeaderboardCache;

} catch (e) {

eksikimLeaderboardCache = sortEksikimEntries(localList);

return eksikimLeaderboardCache;

}

}



async function persistEksikimEntry(entry) {

const updatedLocal = sortEksikimEntries([...readLocalEksikimLeaderboard(), entry]);

writeLocalEksikimLeaderboard(updatedLocal);

eksikimLeaderboardCache = updatedLocal;



if (!isCloudEnabled()) return;



const summaryEl = document.getElementById("eksikim-summary");

try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.eksikimTable}`;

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

const responseText = await res.text();

if (!res.ok) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Supabase Kayıt Hatası (${res.status}): ${responseText}</span>`;

}

return;

}

await fetchEksikimLeaderboard();

renderEksikimLeaderboard();

} catch (e) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Ağ/İstek Hatası: ${e.message}</span>`;

}

}

}



async function initEksikimGame() {

const badge = document.getElementById("eksikim-storage-badge");

badge.textContent = isCloudEnabled()

? "Ortak Veritabanı Aktif (Herkes Görür)"

: "Yerel Mod";



await fetchEksikimLeaderboard();

renderEksikimLeaderboard();



if (!eksikimActiveUser) {

document.getElementById("eksikim-username-step").classList.remove("hidden");

document.getElementById("eksikim-play-step").classList.add("hidden");

}

}



function startEksikimGame() {

const input = document.getElementById("eksikim-username-input");

const errEl = document.getElementById("eksikim-username-error");

const username = input.value.trim();



if (!username) {

errEl.textContent = "Lütfen bir kullanıcı adı yaz.";

return;

}



errEl.textContent = "";

eksikimActiveUser = username;

eksikimMatchIdx = 0;

eksikimScore = 0;

eksikimCorrectTotal = 0;

eksikimWrongsLeft = 3;

eksikimSelectedSlotId = null;

eksikimSolvedIds = new Set();

eksikimMissedIds = new Set();

eksikimLockedMatches = new Set();

eksikimCompletedMatches = new Set();

eksikimSubmitted = false;



document.getElementById("eksikim-username-step").classList.add("hidden");

document.getElementById("eksikim-play-step").classList.remove("hidden");

document.getElementById("eksikim-finished-box").classList.add("hidden");

document.getElementById("eksikim-feedback").innerHTML = "";



selectFirstMysterySlot();

renderEksikimBoard();

}



function selectFirstMysterySlot() {

const match = eksikimMatches[eksikimMatchIdx];

const next = match.slots.find(p => !eksikimSolvedIds.has(p.id) && !eksikimMissedIds.has(p.id));

eksikimSelectedSlotId = next ? next.id : null;

}



function selectEksikimSlot(slotId) {

if (eksikimSubmitted || eksikimLockedMatches.has(eksikimMatchIdx) || eksikimWrongsLeft <= 0) return;

if (eksikimSolvedIds.has(slotId) || eksikimMissedIds.has(slotId)) return;



eksikimSelectedSlotId = slotId;

renderEksikimBoard();

const guessInput = document.getElementById("eksikim-guess-input");

guessInput.disabled = false;

guessInput.focus();

document.getElementById("eksikim-guess-btn").disabled = false;

document.getElementById("eksikim-guess-dock").scrollIntoView({ behavior: "smooth", block: "nearest" });

}



function renderEksikimBoard() {

const match = eksikimMatches[eksikimMatchIdx];

const isCurrentLocked = eksikimLockedMatches.has(eksikimMatchIdx) || eksikimWrongsLeft <= 0 || eksikimSubmitted;



document.getElementById("eksikim-score").textContent = eksikimScore;

document.getElementById("eksikim-match-num").textContent = eksikimMatchIdx + 1;

document.getElementById("eksikim-wrongs").textContent = eksikimWrongsLeft;



document.getElementById("eksikim-tabs").innerHTML = eksikimMatches.map((m, idx) => {

let cls = "eksikim-tab";

let suffix = "";

if (idx === eksikimMatchIdx) cls += " active";

if (eksikimLockedMatches.has(idx)) {

cls += " locked";

suffix = " (Kilitli)";

} else if (eksikimCompletedMatches.has(idx)) {

cls += " completed";

suffix = " (Tamam)";

}

return `<div class="${cls}">Kadro ${idx + 1}: ${m.title}${suffix}</div>`;

}).join("");



document.getElementById("eksikim-pitch-title").textContent = match.title;

document.getElementById("eksikim-pitch-sub").textContent = `${match.subtitle} • Oyuncu: ${eksikimActiveUser}`;



const stageEl = document.getElementById("eksikim-board-stage");

const imgEl = document.getElementById("eksikim-board-img");

stageEl.classList.remove("fallback-mode");

imgEl.classList.remove("hidden");

imgEl.onerror = () => {

imgEl.classList.add("hidden");

stageEl.classList.add("fallback-mode");

};

imgEl.src = match.image;

imgEl.alt = `${match.title} kadro görseli`;



document.getElementById("eksikim-pins-layer").innerHTML = match.slots.map(slot => {

const isSolved = eksikimSolvedIds.has(slot.id);

const isMissed = eksikimMissedIds.has(slot.id);

const isSelected = eksikimSelectedSlotId === slot.id && !isCurrentLocked;



let cls = "overlay-pin";

let label = "?";

let disabledAttr = "";



if (isSolved) {

cls += " solved";

label = slot.answer;

disabledAttr = "disabled";

} else if (isMissed) {

cls += " missed";

label = slot.answer;

disabledAttr = "disabled";

} else if (isCurrentLocked) {

disabledAttr = "disabled";

} else if (isSelected) {

cls += " selected";

}



return `

<button

type="button"

class="${cls}"

style="top:${slot.top}%; left:${slot.left}%;"

${disabledAttr}

onclick="selectEksikimSlot('${slot.id}')"

title="Tahmin etmek için tıkla"

>${label}</button>

`;

}).join("");



const selectedSlot = match.slots.find(p => p.id === eksikimSelectedSlotId);

const inputEl = document.getElementById("eksikim-guess-input");

const btnEl = document.getElementById("eksikim-guess-btn");

const statusEl = document.getElementById("eksikim-slot-status");

const nextBtn = document.getElementById("eksikim-next-btn");



if (eksikimSubmitted) {

statusEl.textContent = "Tüm kadrolar tamamlandı!";

inputEl.disabled = true;

btnEl.disabled = true;

nextBtn.disabled = true;

} else if (eksikimLockedMatches.has(eksikimMatchIdx)) {

statusEl.textContent = "Bu kadro kilitlendi (geri dönüş yok). Sıradaki kadroya geç.";

inputEl.disabled = true;

btnEl.disabled = true;

nextBtn.disabled = false;

} else if (selectedSlot) {

statusEl.textContent = "Seçili kutu: ? — Oyuncu adını yaz ve tahmin et.";

inputEl.disabled = false;

btnEl.disabled = false;

nextBtn.disabled = false;

} else {

statusEl.textContent = "Bu kadrodaki tüm oyuncular tamamlandı! Sıradaki kadroya geçebilirsin.";

inputEl.disabled = true;

btnEl.disabled = true;

nextBtn.disabled = false;

}



nextBtn.textContent = eksikimMatchIdx === eksikimMatches.length - 1

? "Oyunu Bitir ve Kaydet"

: "Sıradakine Geç →";

}



function submitEksikimGuess() {

if (eksikimSubmitted || eksikimLockedMatches.has(eksikimMatchIdx)) return;



const match = eksikimMatches[eksikimMatchIdx];

const slot = match.slots.find(p => p.id === eksikimSelectedSlotId);

const inputEl = document.getElementById("eksikim-guess-input");

const feedbackEl = document.getElementById("eksikim-feedback");

const normGuess = normalizeText(inputEl.value);



if (!slot || !normGuess) return;



const valid = [normalizeText(slot.answer), ...slot.aliases.map(normalizeText)];

const isCorrect = valid.includes(normGuess);

inputEl.value = "";



if (isCorrect) {

eksikimSolvedIds.add(slot.id);

eksikimScore += 10;

eksikimCorrectTotal++;

feedbackEl.innerHTML = `<div class="feedback-banner feedback-success">✅ Doğru! <strong>${slot.answer}</strong> (+10 Puan)</div>`;

selectFirstMysterySlot();

} else {

eksikimWrongsLeft--;

feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">❌ Yanlış tahmin! Kalan yanlış hakkı: <strong>${eksikimWrongsLeft}</strong></div>`;



if (eksikimWrongsLeft <= 0) {

const revealedAnswers = [];

match.slots.forEach(p => {

if (!eksikimSolvedIds.has(p.id)) {

eksikimMissedIds.add(p.id);

revealedAnswers.push(p.answer);

}

});

eksikimLockedMatches.add(eksikimMatchIdx);

eksikimSelectedSlotId = null;

const answerText = revealedAnswers.length > 0 ? ` Doğru cevaplar: <strong>${revealedAnswers.join(", ")}</strong>.` : "";

feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">⛔ 3 yanlış hakkın doldu! Kadro kilitlendi.${answerText}</div>`;

}

}



renderEksikimBoard();

if (!inputEl.disabled) inputEl.focus();

}



async function advanceEksikimMatch() {

if (eksikimSubmitted) return;



const match = eksikimMatches[eksikimMatchIdx];

const allSolved = match.slots.every(p => eksikimSolvedIds.has(p.id));

if (allSolved) {

eksikimCompletedMatches.add(eksikimMatchIdx);

}

eksikimLockedMatches.add(eksikimMatchIdx);



document.getElementById("eksikim-feedback").innerHTML = "";



if (eksikimMatchIdx < eksikimMatches.length - 1) {

eksikimMatchIdx++;

eksikimWrongsLeft = 3;

selectFirstMysterySlot();

renderEksikimBoard();

} else {

eksikimSubmitted = true;

renderEksikimBoard();



const totalMysteries = getEksikimTotalMysteries();

const entry = {

id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),

username: eksikimActiveUser,

score: eksikimScore,

correctCount: eksikimCorrectTotal,

timestamp: Date.now()

};



await persistEksikimEntry(entry);

renderEksikimLeaderboard();



document.getElementById("eksikim-finished-box").classList.remove("hidden");

document.getElementById("eksikim-summary").innerHTML =

`<strong>${eksikimActiveUser}</strong> için EKSİKİM ? bitti. Toplam Puan: <strong>${eksikimScore}</strong> (Doğru: <strong>${eksikimCorrectTotal} / ${totalMysteries}</strong>).`;

}

}



function resetEksikimForNewPlayer() {

eksikimActiveUser = "";

document.getElementById("eksikim-username-input").value = "";

document.getElementById("eksikim-play-step").classList.add("hidden");

document.getElementById("eksikim-username-step").classList.remove("hidden");

document.getElementById("eksikim-username-input").focus();

}



function renderEksikimLeaderboard() {

const tbody = document.getElementById("eksikim-leaderboard-body");

const board = eksikimLeaderboardCache.length > 0 ? eksikimLeaderboardCache : sortEksikimEntries(readLocalEksikimLeaderboard());

const totalMysteries = getEksikimTotalMysteries();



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

<td>${entry.correctCount} / ${totalMysteries}</td>

</tr>

`;

}).join("");

}



document.getElementById("eksikim-username-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

startEksikimGame();

}

});



document.getElementById("eksikim-guess-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

submitEksikimGuess();

}

});



// ==========================================
