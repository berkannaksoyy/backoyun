// 3. OYUN 1: KİMİN KARİYERİ ?

// ==========================================

const careerPlayers = [

{

name: "Arda Güler",

aliases: ["arda guler", "arda"],

clubs: [

{ year: "2021-2023", club: "Fenerbahçe" },

{ year: "2023-Günümüz", club: "Real Madrid" }

],

hints: ["Uyruk: Türkiye 🇹🇷", "Mevki: On Numara / Sağ Kanat", "Sol ayaklı genç yıldız"]

},

{

name: "Hakan Çalhanoğlu",

aliases: ["hakan calhanoglu", "calhanoglu"],

clubs: [

{ year: "2011-2013", club: "Karlsruher SC" },

{ year: "2013-2014", club: "Hamburger SV" },

{ year: "2014-2017", club: "Bayer Leverkusen" },

{ year: "2017-2021", club: "AC Milan" },

{ year: "2021-Günümüz", club: "Inter" }

],

hints: ["Uyruk: Türkiye 🇹🇷", "Mevki: Merkez Orta Saha / Regista", "Frikik ve penaltı ustası"]

},

{

name: "Mauro Icardi",

aliases: ["icardi", "mauro icardi"],

clubs: [

{ year: "2011-2013", club: "Sampdoria" },

{ year: "2013-2020", club: "Inter" },

{ year: "2019-2022", club: "Paris Saint-Germain" },

{ year: "2022-Günümüz", club: "Galatasaray" }

],

hints: ["Uyruk: Arjantin 🇦🇷", "Mevki: Santrfor", "Gol sevinciyle özdeşleşen şarkı: Aşkın Olayım"]

},

{

name: "Wesley Sneijder",

aliases: ["sneijder", "wesley sneijder"],

clubs: [

{ year: "2002-2007", club: "Ajax" },

{ year: "2007-2009", club: "Real Madrid" },

{ year: "2009-2013", club: "Inter" },

{ year: "2013-2017", club: "Galatasaray" },

{ year: "2017-2018", club: "Nice" }

],

hints: ["Uyruk: Hollanda 🇳🇱", "Mevki: On Numara", "2010'da Inter ile üçleme yaptı"]

},

{

name: "Alex de Souza",

aliases: ["alex", "alex de souza"],

clubs: [

{ year: "1995-1997", club: "Coritiba" },

{ year: "1997-2000", club: "Palmeiras" },

{ year: "2002-2004", club: "Cruzeiro" },

{ year: "2004-2012", club: "Fenerbahçe" },

{ year: "2013-2014", club: "Coritiba" }

],

hints: ["Uyruk: Brezilya 🇧🇷", "Mevki: On Numara", "Kadıköy Yoğurtçu Parkı'nda heykeli var"]

},

{

name: "Ricardo Quaresma",

aliases: ["quaresma", "ricardo quaresma", "q7"],

clubs: [

{ year: "2001-2003", club: "Sporting CP" },

{ year: "2003-2004", club: "Barcelona" },

{ year: "2004-2008", club: "Porto" },

{ year: "2008-2010", club: "Inter" },

{ year: "2010-2012", club: "Beşiktaş" },

{ year: "2015-2019", club: "Beşiktaş" }

],

hints: ["Uyruk: Portekiz 🇵🇹", "Mevki: Sağ Kanat", "Trivela vuruşlarının mucidi"]

},

{

name: "Edin Dzeko",

aliases: ["dzeko", "edin dzeko"],

clubs: [

{ year: "2007-2011", club: "VfL Wolfsburg" },

{ year: "2011-2016", club: "Manchester City" },

{ year: "2015-2021", club: "AS Roma" },

{ year: "2021-2023", club: "Inter" },

{ year: "2023-2025", club: "Fenerbahçe" }

],

hints: ["Uyruk: Bosna-Hersek 🇧🇦", "Mevki: Santrfor", "Lakabı: Bosnalı Elmas"]

},

{

name: "Neymar Jr",

aliases: ["neymar", "neymar jr"],

clubs: [

{ year: "2009-2013", club: "Santos" },

{ year: "2013-2017", club: "Barcelona" },

{ year: "2017-2023", club: "Paris Saint-Germain" },

{ year: "2023-2025", club: "Al-Hilal" }

],

hints: ["Uyruk: Brezilya 🇧🇷", "Mevki: Sol Kanat / On Numara", "222 milyon Euro ile rekor transfer"]

},

{

name: "Burak Yılmaz",

aliases: ["burak yilmaz", "burak"],

clubs: [

{ year: "2006-2008", club: "Beşiktaş" },

{ year: "2010-2012", club: "Trabzonspor" },

{ year: "2012-2016", club: "Galatasaray" },

{ year: "2019-2020", club: "Beşiktaş" },

{ year: "2020-2022", club: "Lille" }

],

hints: ["Uyruk: Türkiye 🇹🇷", "Mevki: Santrfor", "Dört büyüklerin hepsinde forma giydi"]

},

{

name: "Kevin De Bruyne",

aliases: ["de bruyne", "kevin de bruyne", "kdb"],

clubs: [

{ year: "2008-2012", club: "Genk" },

{ year: "2012-2014", club: "Chelsea" },

{ year: "2014-2015", club: "VfL Wolfsburg" },

{ year: "2015-2025", club: "Manchester City" }

],

hints: ["Uyruk: Belçika 🇧🇪", "Mevki: Ofansif Orta Saha", "Premier League asist kralı"]

},

{

name: "Sinan Gümüş",

aliases: ["sinan gumus", "sinan"],

clubs: [

{ year: "2012-2014", club: "VfB Stuttgart II" },

{ year: "2014-2019", club: "Galatasaray" },

{ year: "2019-2020", club: "Genoa" },

{ year: "2020-2022", club: "Fenerbahçe" },

{ year: "2022-2023", club: "Antalyaspor" }

],

hints: ["Uyruk: Türkiye / Almanya 🇹🇷🇩🇪", "Mevki: Sağ Kanat / Santrfor", "Türkiye Kupası yarı finalindeki iki golüyle akıllarda kaldı"]

},

{

name: "Nazım Sangaré",

aliases: ["nazim sangare", "nazim"],

clubs: [

{ year: "2015-2017", club: "Fortuna Düsseldorf II" },

{ year: "2017-2020", club: "Antalyaspor" },

{ year: "2020-2023", club: "Fenerbahçe" },

{ year: "2023-2024", club: "Fatih Karagümrük" },

{ year: "2024-Günümüz", club: "Göztepe" }

],

hints: ["Uyruk: Türkiye / Almanya 🇹🇷🇩🇪", "Mevki: Sağ Bek", "Antalyaspor'daki çıkışının ardından Fenerbahçe'ye transfer oldu"]

},

{

name: "Yekta Kurtuluş",

aliases: ["yekta kurtulus", "yekta"],

clubs: [

{ year: "2004-2007", club: "İzmirspor" },

{ year: "2007-2011", club: "Kasımpaşa" },

{ year: "2011-2015", club: "Galatasaray" },

{ year: "2015-2016", club: "Sivasspor" },

{ year: "2016-2020", club: "Antalyaspor" }

],

hints: ["Uyruk: Türkiye 🇹🇷", "Mevki: Merkez Orta Saha", "Galatasaray ile üç Süper Lig şampiyonluğu yaşadı"]

}

];



let shuffledPlayers = [];

let currentCareerIdx = 0;

let careerScore = 0;

let revealedHintsCount = 0;



function initCareerGame() {

shuffledPlayers = [...careerPlayers].sort(() => Math.random() - 0.5);

currentCareerIdx = 0;

careerScore = 0;

document.getElementById("career-total").textContent = shuffledPlayers.length;

loadCareerRound();

}



function loadCareerRound() {

if (currentCareerIdx >= shuffledPlayers.length) {

document.getElementById("career-timeline").innerHTML = `

<div style="width:100%; text-align:center; padding: 20px;">

<h3>🎉 Tüm Futbolcular Tamamlandı!</h3>

<p style="margin:10px 0; color:var(--text-muted);">Toplam Skorun: <strong>${careerScore}</strong></p>

<button class="btn-primary" onclick="initCareerGame()">Tekrar Oyna</button>

</div>

`;

document.getElementById("career-hints").innerHTML = "";

document.getElementById("career-feedback").innerHTML = "";

return;

}



const player = shuffledPlayers[currentCareerIdx];

revealedHintsCount = 0;

document.getElementById("career-score").textContent = careerScore;

document.getElementById("career-round").textContent = currentCareerIdx + 1;

document.getElementById("career-input").value = "";

document.getElementById("career-feedback").innerHTML = "";

document.getElementById("career-hints").innerHTML = "";

document.getElementById("hint-btn").disabled = false;



document.getElementById("career-timeline").innerHTML = player.clubs

.map((c, idx) => `

<div class="club-step">

<span class="club-years">${c.year}</span>

<span class="club-name">${c.club}</span>

</div>

${idx < player.clubs.length - 1 ? '<span class="timeline-arrow">→</span>' : ''}

`)

.join("");

}



function revealCareerHint() {

const player = shuffledPlayers[currentCareerIdx];

if (!player || revealedHintsCount >= player.hints.length) return;



const hintText = player.hints[revealedHintsCount];

revealedHintsCount++;

document.getElementById("career-hints").innerHTML += `<span class="hint-tag">💡 ${hintText}</span>`;



if (revealedHintsCount >= player.hints.length) {

document.getElementById("hint-btn").disabled = true;

}

}



function checkCareerGuess() {

const player = shuffledPlayers[currentCareerIdx];

if (!player) return;



const userGuess = normalizeText(document.getElementById("career-input").value);

if (!userGuess) return;



const validAnswers = [normalizeText(player.name), ...player.aliases.map(normalizeText)];

const isCorrect = validAnswers.some(ans => ans === userGuess);



const feedbackEl = document.getElementById("career-feedback");

if (isCorrect) {

const earned = Math.max(4, 10 - revealedHintsCount * 2);

careerScore += earned;

document.getElementById("career-score").textContent = careerScore;

feedbackEl.innerHTML = `<div class="feedback-banner feedback-success">✅ Doğru! Cevap: ${player.name} (+${earned} Puan)</div>`;

setTimeout(() => {

currentCareerIdx++;

loadCareerRound();

}, 1400);

} else {

feedbackEl.innerHTML = `<div class="feedback-banner feedback-error">❌ Yanlış tahmin, tekrar dene veya ipucu al!</div>`;

}

}



function skipCareerPlayer() {

const player = shuffledPlayers[currentCareerIdx];

if (!player) return;

document.getElementById("career-feedback").innerHTML = `<div class="feedback-banner feedback-error">⏭️ Pas geçildi! Doğru cevap: <strong>${player.name}</strong></div>`;

setTimeout(() => {

currentCareerIdx++;

loadCareerRound();

}, 1500);

}



document.getElementById("career-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") checkCareerGuess();

});



// ==========================================
