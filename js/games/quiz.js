// 9. OYUN 7: QUİZBALL (LİDERLİKLİ)

// ==========================================

const quizQuestions = [

{

q: "Galatasaray formasıyla 2012-2013 sezonunda 11 sarı kart görüp takımın en çok sarı kart gören oyuncusu kimdir?",

options: ["Felipe Melo", "Dany Nounkeu", "Selçuk İnan", "Engin Baytar"],

answer: 2

},

{

q: "2010'da Barcelona'nın 5-0 galibiyetiyle sonuçlanan El Clasico'da Messi'nin maç istatistikleri nedir?",

options: ["1 gol", "1 gol 2 asist", "2 asist", "1 gol 1 asist"],

answer: 2

},

{

q: "2010 Şampiyonlar Ligi şampiyonu Inter'de aşağıdakilerden hangisi daha fazla maçta forma giymiştir?",

options: ["Javier Zanetti", "Maicon", "Diego Milito", "Lucio"],

answer: 0

},

{

q: "Jose Mourinho'nun \"Manchester United'la yaşadığım ikincilik kariyerimin en büyük başarısı\" sözlerini söylediği 2017-2018 sezonunda takımda en çok gol atan oyuncu kimdir?",

options: ["Anthony Martial", "Marcus Rashford", "Romelu Lukaku", "Wayne Rooney"],

answer: 2

},

{

q: "2020 Şampiyonlar Ligi finalinde Bayern Münih PSG karşısında 1-0 kazandığında golü atan oyuncu kimdir?",

options: ["Choupo-Moting", "Kingsley Coman", "Robert Lewandowski", "Gnabry"],

answer: 1

},

{

q: "2023 Türkiye Kupası Finalinde Fenerbahçe Başakşehir'i 2-0 yenip kupayı kazandığında ikinci golü kim atmıştır?",

options: ["Michy Batshuayi", "Arda Güler", "Enner Valencia", "Serdar Dursun"],

answer: 0

},

{

q: "Beşiktaş'ın Galatasaray'a karşı 5-0 kazandığı Süper Kupa finalinde 1. golün asistini kim yapmıştır?",

options: ["J. Svensson", "Rafa Silva", "Semih Kılıçsoy", "Immobile"],

answer: 0

},

{

q: "Borussia Dortmund'un son şampiyonluğu olan 2011-2012 şampiyonluğunda takımın Lewandowski'den sonra en skorer oyuncusu kimdir?",

options: ["Mario Götze", "Shinji Kagawa", "Ivan Perisic", "Kevin Großkreutz"],

answer: 1

},

{

q: "2015 Şampiyonlar Ligi finalinde Juventus Barcelona'ya 3-1 kaybettiğinde tek golünü kim atmıştır?",

options: ["Kingsley Coman", "Carlos Tevez", "Arturo Vidal", "Alvaro Morata"],

answer: 3

},

{

q: "Gaziosmanpaşa temsilcilerinden Albayrakspor mücadelesine hangi ligde devam etmektedir?",

options: ["Süper Amatör Lig", "Bölgesel Amatör Lig", "1. Amatör Lig", "2. Amatör Lig"],

answer: 2

}

];



const QUIZ_STORAGE_KEY = "backoyun_quiz_leaderboard_v1";

let quizActiveUsername = "";

let quizIdx = 0;

let quizScore = 0;

let quizCorrectCount = 0;

let quizLeaderboardCache = [];



function sortQuizEntries(list) {

return [...list].sort((a, b) => {

if (b.score !== a.score) return b.score - a.score;

if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;

return b.timestamp - a.timestamp;

});

}



function readLocalQuizLeaderboard() {

try {

const raw = localStorage.getItem(QUIZ_STORAGE_KEY);

const parsed = raw ? JSON.parse(raw) : [];

return Array.isArray(parsed) ? parsed : [];

} catch (e) {

return [];

}

}



function writeLocalQuizLeaderboard(list) {

localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(list));

}



async function fetchQuizLeaderboard() {

const localList = readLocalQuizLeaderboard();

if (!isCloudEnabled()) {

quizLeaderboardCache = sortQuizEntries(localList);

return quizLeaderboardCache;

}



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.quizTable}?select=*&order=score.desc,correct_count.desc,created_at.desc`;

const res = await fetch(endpoint, {

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`

}

});

if (!res.ok) throw new Error("Quiz read failed");

const rows = await res.json();

const normalized = rows.map(r => ({

id: r.id,

username: r.username,

score: Number(r.score),

correctCount: Number(r.correct_count),

timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()

}));

quizLeaderboardCache = sortQuizEntries(normalized);

writeLocalQuizLeaderboard(quizLeaderboardCache);

return quizLeaderboardCache;

} catch (e) {

quizLeaderboardCache = sortQuizEntries(localList);

return quizLeaderboardCache;

}

}



async function persistQuizEntry(entry) {

const updatedLocal = sortQuizEntries([...readLocalQuizLeaderboard(), entry]);

writeLocalQuizLeaderboard(updatedLocal);

quizLeaderboardCache = updatedLocal;



if (!isCloudEnabled()) return;



const summaryEl = document.getElementById("quiz-user-summary");

try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.quizTable}`;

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

await fetchQuizLeaderboard();

renderQuizLeaderboard();

} catch (e) {

if (summaryEl) {

summaryEl.innerHTML += `<br><span style="color:#FCA5A5; font-weight:700;">Ağ/İstek Hatası: ${e.message}</span>`;

}

}

}



async function initQuizGame() {

const badge = document.getElementById("quiz-storage-badge");

badge.textContent = isCloudEnabled()

? "Ortak Veritabanı Aktif (Herkes Görür)"

: "Yerel Mod (Ortak Liste İçin CLOUD_CONFIG Gir)";



await fetchQuizLeaderboard();

renderQuizLeaderboard();



if (!quizActiveUsername && quizIdx === 0) {

document.getElementById("quiz-username-step").classList.remove("hidden");

document.getElementById("quiz-body").classList.add("hidden");

document.getElementById("quiz-finished-step").classList.add("hidden");

document.getElementById("quiz-progress").textContent = `0/${quizQuestions.length}`;

document.getElementById("quiz-score").textContent = "0";

}

}



function startQuizGame() {

const input = document.getElementById("quiz-username-input");

const errEl = document.getElementById("quiz-username-error");

const username = input.value.trim();



if (!username) {

errEl.textContent = "Lütfen bir kullanıcı adı yaz.";

return;

}



errEl.textContent = "";

quizActiveUsername = username;

quizIdx = 0;

quizScore = 0;

quizCorrectCount = 0;



document.getElementById("quiz-username-step").classList.add("hidden");

document.getElementById("quiz-finished-step").classList.add("hidden");

document.getElementById("quiz-body").classList.remove("hidden");



renderQuizQuestion();

}



function renderQuizQuestion() {

const body = document.getElementById("quiz-body");

document.getElementById("quiz-score").textContent = quizScore;



if (quizIdx >= quizQuestions.length) {

finalizeQuizPlayer();

return;

}



const item = quizQuestions[quizIdx];

document.getElementById("quiz-progress").textContent = `${quizIdx + 1}/${quizQuestions.length}`;



body.innerHTML = `

<div class="match-meta" style="margin-bottom:10px;">

<span>OYUNCU: <strong>${quizActiveUsername}</strong></span>

<span>10 PUANLIK SORU</span>

</div>

<div class="quiz-question">${quizIdx + 1}. ${item.q}</div>

<div class="quiz-options">

${item.options.map((opt, idx) => `

<button class="quiz-opt-btn" onclick="answerQuiz(${idx}, this)">${String.fromCharCode(65 + idx)}) ${opt}</button>

`).join("")}

</div>

`;

}



function answerQuiz(selectedIdx, btnEl) {

const item = quizQuestions[quizIdx];

const allBtns = document.querySelectorAll(".quiz-opt-btn");

allBtns.forEach(b => b.disabled = true);



if (selectedIdx === item.answer) {

btnEl.classList.add("correct");

quizScore += 10;

quizCorrectCount++;

document.getElementById("quiz-score").textContent = quizScore;

} else {

btnEl.classList.add("wrong");

allBtns[item.answer].classList.add("correct");

}



setTimeout(() => {

quizIdx++;

renderQuizQuestion();

}, 1150);

}



async function finalizeQuizPlayer() {

const entry = {

id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),

username: quizActiveUsername,

score: quizScore,

correctCount: quizCorrectCount,

timestamp: Date.now()

};



await persistQuizEntry(entry);

renderQuizLeaderboard();



document.getElementById("quiz-body").classList.add("hidden");

document.getElementById("quiz-finished-step").classList.remove("hidden");

document.getElementById("quiz-progress").textContent = "Bitti";

document.getElementById("quiz-user-summary").innerHTML =

`<strong>${quizActiveUsername}</strong> için 10 soru tamamlandı. Puanın: <strong>${quizScore}</strong> (Doğru: <strong>${quizCorrectCount} / ${quizQuestions.length}</strong>).`;

}



function resetQuizForNewPlayer() {

quizActiveUsername = "";

quizIdx = 0;

quizScore = 0;

quizCorrectCount = 0;

document.getElementById("quiz-username-input").value = "";

document.getElementById("quiz-finished-step").classList.add("hidden");

document.getElementById("quiz-body").classList.add("hidden");

document.getElementById("quiz-username-step").classList.remove("hidden");

document.getElementById("quiz-progress").textContent = `0/${quizQuestions.length}`;

document.getElementById("quiz-score").textContent = "0";

document.getElementById("quiz-username-input").focus();

}



function renderQuizLeaderboard() {

const tbody = document.getElementById("quiz-leaderboard-body");

const board = quizLeaderboardCache.length > 0 ? quizLeaderboardCache : sortQuizEntries(readLocalQuizLeaderboard());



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

<td>${entry.correctCount} / ${quizQuestions.length}</td>

</tr>

`;

}).join("");

}



document.getElementById("quiz-username-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

startQuizGame();

}

});



// ==========================================
