// 11. OYUN 9: FUTBOLUN ENLERİ 🔝

// ==========================================

const ENLER_TOPIC = "2000 sonrası Türkiyede oynamış oyunculardan en kısa takımı oluşturun";

const ENLER_MODE = "shortest";

const ENLER_STORAGE_KEY = "backoyun_enler_leaderboard_v2";

const ENLER_JSON_URL = "query.json";



const ENLER_SLOTS = [

{ id: "st", label: "ST", group: "FWD", top: 15.2, left: 50.0 },

{ id: "ml", label: "OS/SLA", group: "MID_WING", top: 37.2, left: 22.4 },

{ id: "mr", label: "OS/SĞA", group: "MID_WING", top: 37.2, left: 77.6 },

{ id: "dl", label: "STP/SLB", group: "DEF_BACK", top: 65.8, left: 31.2 },

{ id: "dr", label: "STP/SĞB", group: "DEF_BACK", top: 65.8, left: 68.8 },

{ id: "gk", label: "GK", group: "GK", top: 91.5, left: 50.0 }

];



const ENLER_TURKEY_PLAYERS = [

{ name: "Alanzinho", height: 164, groups: ["MID_WING"] },

{ name: "Recep Niyaz", height: 165, groups: ["MID_WING"] },

{ name: "Tita", height: 165, groups: ["MID_WING", "FWD"] },

{ name: "Sergio Zijler", height: 165, groups: ["MID_WING"] },

{ name: "Jebrin", height: 165, groups: ["MID_WING"] },

{ name: "Efecan Karaca", height: 166, groups: ["MID_WING"] },

{ name: "Şenol Akın", height: 167, groups: ["MID_WING"] },

{ name: "Miroslav Stoch", height: 168, groups: ["MID_WING"] },

{ name: "Burak Kaplan", height: 168, groups: ["MID_WING"] },

{ name: "Murat Ceylan", height: 168, groups: ["MID_WING"] },

{ name: "Erman Kılıç", height: 168, groups: ["MID_WING"] },

{ name: "Abdülkadir Ömür", height: 168, groups: ["MID_WING"] },

{ name: "Yusuf Sarı", height: 168, groups: ["MID_WING"] },

{ name: "Lucas Torreira", height: 168, groups: ["MID_WING"] },

{ name: "Emre Çolak", height: 169, groups: ["MID_WING"] },

{ name: "Gökdeniz Karadeniz", height: 169, groups: ["MID_WING", "FWD"] },

{ name: "Emre Mor", height: 169, groups: ["MID_WING"] },

{ name: "Okan Buruk", height: 169, groups: ["MID_WING"] },

{ name: "Pablo Batalla", height: 170, groups: ["MID_WING"] },

{ name: "Furkan Özçal", height: 170, groups: ["MID_WING"] },

{ name: "Okan Alkan", height: 170, groups: ["DEF_BACK"] },

{ name: "Mikail Albayrak", height: 170, groups: ["MID_WING"] },

{ name: "Nizamettin Çalışkan", height: 170, groups: ["MID_WING"] },

{ name: "Kenan Özer", height: 170, groups: ["MID_WING", "FWD"] },

{ name: "Sabri Sarıoğlu", height: 170, groups: ["DEF_BACK"] },

{ name: "Rızvan Şahin", height: 171, groups: ["DEF_BACK"] },

{ name: "Murat Yıldırım", height: 171, groups: ["MID_WING"] },

{ name: "Hurşut Meriç", height: 173, groups: ["MID_WING"] },

{ name: "Emre Aygün", height: 173, groups: ["FWD"] },

{ name: "Nurullah Kaya", height: 173, groups: ["MID_WING"] },

{ name: "Fatih Şen", height: 173, groups: ["MID_WING"] },

{ name: "Cengiz Ünder", height: 173, groups: ["MID_WING"] },

{ name: "Kerem Aktürkoğlu", height: 173, groups: ["MID_WING"] },

{ name: "Tümer Metin", height: 174, groups: ["MID_WING"] },

{ name: "Gökhan Gönül", height: 174, groups: ["DEF_BACK"] },

{ name: "Volkan Şen", height: 174, groups: ["MID_WING"] },

{ name: "Ferdi Kadıoğlu", height: 174, groups: ["DEF_BACK", "MID_WING"] },

{ name: "Arda Turan", height: 175, groups: ["MID_WING"] },

{ name: "İrfan Can Kahveci", height: 175, groups: ["MID_WING"] },

{ name: "Nihat Kahveci", height: 175, groups: ["FWD", "MID_WING"] },

{ name: "Eren Albayrak", height: 175, groups: ["DEF_BACK"] },

{ name: "Gökhan Töre", height: 176, groups: ["MID_WING"] },

{ name: "Hakan Çalhanoğlu", height: 176, groups: ["MID_WING"] },

{ name: "Tugay Kerimoğlu", height: 176, groups: ["MID_WING"] },

{ name: "Hasan Şaş", height: 177, groups: ["MID_WING"] },

{ name: "Arif Erdem", height: 178, groups: ["FWD"] },

{ name: "Tolgay Arslan", height: 179, groups: ["MID_WING"] },

{ name: "Nuri Şahin", height: 180, groups: ["MID_WING"] },

{ name: "Salih Özcan", height: 180, groups: ["MID_WING"] },

{ name: "Caner Erkin", height: 181, groups: ["DEF_BACK"] },

{ name: "Mathieu Valbuena", height: 167, groups: ["MID_WING"] },

{ name: "Dries Mertens", height: 169, groups: ["FWD", "MID_WING"] },

{ name: "Wesley Sneijder", height: 170, groups: ["MID_WING"] },

{ name: "Emre Belözoğlu", height: 170, groups: ["MID_WING"] },

{ name: "Yunus Akgün", height: 173, groups: ["MID_WING"] },

{ name: "Yusuf Demir", height: 173, groups: ["MID_WING"] },

{ name: "Emre Demir", height: 175, groups: ["MID_WING"] },

{ name: "Alex de Souza", height: 175, groups: ["MID_WING"] },

{ name: "Ricardo Quaresma", height: 175, groups: ["MID_WING"] },

{ name: "Melih İbrahimoğlu", height: 175, groups: ["MID_WING"] },

{ name: "Sinan Alkaş", height: 175, groups: ["FWD"] },

{ name: "Ali Yavuz Kol", height: 175, groups: ["FWD", "MID_WING"] },

{ name: "Aatif Chahechouhe", height: 176, groups: ["FWD", "MID_WING"] },

{ name: "Sergen Yalçın", height: 176, groups: ["MID_WING"] },

{ name: "Özer Hurmacı", height: 176, groups: ["MID_WING"] },

{ name: "Mehmet Topuz", height: 177, groups: ["MID_WING"] },

{ name: "Gökhan İnler", height: 183, groups: ["MID_WING"] },

{ name: "Diego Ribas", height: 173, groups: ["MID_WING"] },

{ name: "Diego Biseswar", height: 173, groups: ["MID_WING"] },

{ name: "Tuncay Şanlı", height: 182, groups: ["MID_WING", "FWD"] },

{ name: "Olcan Adın", height: 175, groups: ["MID_WING", "DEF_BACK"] },

{ name: "Mehmet Ekici", height: 180, groups: ["MID_WING"] },

{ name: "Alper Potuk", height: 177, groups: ["MID_WING"] },

{ name: "Ömer Ali Şahiner", height: 175, groups: ["DEF_BACK", "MID_WING"] },

{ name: "Sinan Gümüş", height: 179, groups: ["MID_WING", "FWD"] },

{ name: "Bruma", height: 173, groups: ["MID_WING"] },

{ name: "Garry Rodrigues", height: 173, groups: ["MID_WING"] },

{ name: "Nani", height: 177, groups: ["MID_WING"] },

{ name: "Gheorghe Hagi", height: 174, groups: ["MID_WING"] },

{ name: "Daniel Pancu", height: 178, groups: ["FWD"] },

{ name: "Sebastian Pinto", height: 176, groups: ["FWD"] },

{ name: "Jaja Coelho", height: 175, groups: ["MID_WING"] },

{ name: "Djalma Campos", height: 175, groups: ["MID_WING"] },

{ name: "Cristian Baroni", height: 178, groups: ["MID_WING"] },

{ name: "Diego Lugano", height: 188, groups: ["DEF_BACK"] },

{ name: "Gökhan Ünal", height: 183, groups: ["FWD"] },

{ name: "Mustafa Pektemek", height: 182, groups: ["FWD"] },

{ name: "İbrahim Akın", height: 178, groups: ["MID_WING"] },

{ name: "Mehmet Yıldız", height: 180, groups: ["FWD"] },

{ name: "Ertuğrul Sağlam", height: 180, groups: ["FWD"] },

{ name: "Serdar Özkan", height: 176, groups: ["MID_WING"] },

{ name: "Erkan Zengin", height: 178, groups: ["MID_WING"] },

{ name: "Ömer Erdoğan", height: 185, groups: ["DEF_BACK"] },

{ name: "Turgay Bahadır", height: 181, groups: ["FWD"] },

{ name: "Selçuk Şahin", height: 188, groups: ["MID_WING"] },

{ name: "Bülent Korkmaz", height: 181, groups: ["DEF_BACK"] },

{ name: "Erce Kardeşler", height: 186, groups: ["GK"] },

{ name: "Mustafa Sarp", height: 183, groups: ["MID_WING"] },

{ name: "Mehmet Güven", height: 178, groups: ["MID_WING"] },

{ name: "Gökhan Emreciksin", height: 175, groups: ["MID_WING"] },

{ name: "Beto", height: 182, groups: ["GK"] },

{ name: "Ömer Çatkıç", height: 183, groups: ["GK"] },

{ name: "Orkun Uşak", height: 183, groups: ["GK"] },

{ name: "Oğuz Dağlaroğlu", height: 183, groups: ["GK"] },

{ name: "Scott Carson", height: 183, groups: ["GK"] },

{ name: "Muhammet Taha Tepe", height: 184, groups: ["GK"] },

{ name: "Murat Şahin", height: 184, groups: ["GK"] },

{ name: "Haluk Güngör", height: 184, groups: ["GK"] },

{ name: "Emre Selen", height: 183, groups: ["GK"] },

{ name: "Oscar Cordoba", height: 185, groups: ["GK"] },

{ name: "Tolgahan Acar", height: 185, groups: ["GK"] },

{ name: "Ramazan Kurşunlu", height: 185, groups: ["GK"] },

{ name: "Fevzi Tuncay", height: 185, groups: ["GK"] },

{ name: "Serdar Kulbilge", height: 185, groups: ["GK"] },

{ name: "Tony Sylva", height: 185, groups: ["GK"] },

{ name: "Oğuzhan Bahadır", height: 185, groups: ["GK"] },

{ name: "Fatih Öztürk", height: 190, groups: ["GK"] },

{ name: "Sinan Bolat", height: 186, groups: ["GK"] },

{ name: "Dimitar Ivankov", height: 186, groups: ["GK"] }

];



let enlerQueryPlayersMap = new Map();

let enlerQueryLoaded = false;

let enlerQueryCount = 0;



let enlerActiveUser = "";

let enlerSelectedSlotId = "st";

let enlerSquad = {};

let enlerDraftName = "";

let enlerLeaderboardCache = [];

let enlerSubmitted = false;

let enlerChecking = false;



function readBindingValue(binding, keys) {

if (!binding || typeof binding !== "object") return "";

for (const k of keys) {

const cell = binding[k];

if (cell && typeof cell === "object" && typeof cell.value === "string" && cell.value.trim()) {

return cell.value.trim();

}

if (typeof cell === "string" && cell.trim()) {

return cell.trim();

}

}

return "";

}



function parseHeightToCm(val) {

if (typeof val === "number" && Number.isFinite(val)) {

if (val > 0 && val < 3) return Math.round(val * 100);

if (val >= 120 && val <= 230) return Math.round(val);

return 0;

}

if (typeof val === "string") {

const match = val.replace(",", ".").match(/\d+(?:\.\d+)?/);

if (!match) return 0;

const num = parseFloat(match[0]);

if (!Number.isFinite(num) || num <= 0) return 0;

if (num < 3) return Math.round(num * 100);

if (num >= 120 && num <= 230) return Math.round(num);

}

return 0;

}



function mapPositionLabelToGroups(posText) {

const p = normalizeText(posText);

const groups = new Set();

if (!p) return [];

if (p.includes("goalkeeper") || p.includes("kaleci") || p === "gk") groups.add("GK");

if (p.includes("forward") || p.includes("striker") || p.includes("forvet") || p.includes("santrfor") || p === "st" || p === "sf") groups.add("FWD");

if (p.includes("midfield") || p.includes("winger") || p.includes("orta") || p.includes("kanat") || p.includes("wing") || p === "os" || p === "sla" || p === "sga") groups.add("MID_WING");

if (p.includes("back") || p.includes("defender") || p.includes("defans") || p.includes("stoper") || p.includes("bek") || p === "stp" || p === "slb" || p === "sgb") groups.add("DEF_BACK");

return Array.from(groups);

}



function extractPlayerNameFromRecord(rec) {

if (!rec || typeof rec !== "object") return "";

const raw = rec.name || rec.playerName || rec.player_name || rec.fullName || rec.full_name || rec.displayName || "";

if (typeof raw === "string" && raw.trim()) return raw.trim();

const first = rec.firstName || rec.first_name || "";

const last = rec.lastName || rec.last_name || "";

return `${first} ${last}`.trim();

}



function extractHeightFromRecord(rec) {

if (!rec || typeof rec !== "object") return 0;

const candidates = [rec.heightCm, rec.height_cm, rec.height, rec.cm, rec.boy];

for (const c of candidates) {

const cm = parseHeightToCm(c);

if (cm > 0) return cm;

}

return 0;

}



function extractGroupsFromRecord(rec) {

if (!rec || typeof rec !== "object") return [];

const set = new Set();

if (Array.isArray(rec.groups)) {

rec.groups.forEach(g => set.add(String(g)));

}

const labelCandidates = [

rec.positionLabel,

rec.position_label,

rec.position,

rec.pos,

rec.role,

rec.mevki

];

labelCandidates.forEach(lbl => {

if (typeof lbl === "string") {

mapPositionLabelToGroups(lbl).forEach(g => set.add(g));

}

});

return Array.from(set);

}



async function loadQueryJsonDatabase() {

if (enlerQueryLoaded) return enlerQueryPlayersMap;



const urls = [`./${ENLER_JSON_URL}?v=${Date.now()}`, `${ENLER_JSON_URL}?v=${Date.now()}`];

let data = null;



for (const url of urls) {

try {

const res = await fetch(url, { cache: "no-store" });

if (!res.ok) continue;

data = await res.json();

break;

} catch (e) {}

}



if (!data) {

enlerQueryLoaded = false;

enlerQueryCount = 0;

return enlerQueryPlayersMap;

}



const map = new Map();



const bindings = Array.isArray(data?.results?.bindings) ? data.results.bindings : null;

if (bindings) {

for (const b of bindings) {

const name = readBindingValue(b, ["playerLabel", "name", "label", "player"]);

const norm = normalizeText(name);

if (!norm) continue;



const heightRaw = readBindingValue(b, ["height", "heightCm", "cm", "boy"]);

const height = parseHeightToCm(heightRaw);

const posRaw = readBindingValue(b, ["positionLabel", "position", "pos", "role"]);

const groups = mapPositionLabelToGroups(posRaw);



const existing = map.get(norm);

if (!existing) {

map.set(norm, { name, height, groups });

} else {

if (!existing.height && height) existing.height = height;

if (height && existing.height && height < existing.height) existing.height = height;

groups.forEach(g => {

if (!existing.groups.includes(g)) existing.groups.push(g);

});

}

}

} else {

const records = Array.isArray(data)

? data

: Array.isArray(data?.players)

? data.players

: Array.isArray(data?.data)

? data.data

: Array.isArray(data?.items)

? data.items

: [];



for (const rec of records) {

const name = extractPlayerNameFromRecord(rec);

const norm = normalizeText(name);

if (!norm) continue;



const height = extractHeightFromRecord(rec);

const groups = extractGroupsFromRecord(rec);



const existing = map.get(norm);

if (!existing) {

map.set(norm, { name, height, groups });

} else {

if (!existing.height && height) existing.height = height;

if (height && existing.height && height < existing.height) existing.height = height;

groups.forEach(g => {

if (!existing.groups.includes(g)) existing.groups.push(g);

});

}

}

}



enlerQueryPlayersMap = map;

enlerQueryCount = map.size;

enlerQueryLoaded = true;



return enlerQueryPlayersMap;

}



function findLocalTurkeyPlayer(rawName) {

const q = normalizeText(rawName);

if (!q) return null;



if (enlerQueryPlayersMap.size > 0) {

const qExact = enlerQueryPlayersMap.get(q);

if (qExact) {

const localFallback = ENLER_TURKEY_PLAYERS.find(p => normalizeText(p.name) === q);

const mergedGroups = qExact.groups.length > 0

? qExact.groups

: (localFallback ? localFallback.groups : []);

const mergedHeight = qExact.height || (localFallback ? localFallback.height : 0);

return {

name: qExact.name,

height: mergedHeight,

groups: mergedGroups,

source: "query.json"

};

}



for (const [norm, entry] of enlerQueryPlayersMap.entries()) {

const parts = norm.split(" ");

if (parts.includes(q) || (q.length >= 4 && norm.includes(q))) {

const localFallback = ENLER_TURKEY_PLAYERS.find(p => normalizeText(p.name) === norm);

const mergedGroups = entry.groups.length > 0

? entry.groups

: (localFallback ? localFallback.groups : []);

const mergedHeight = entry.height || (localFallback ? localFallback.height : 0);

return {

name: entry.name,

height: mergedHeight,

groups: mergedGroups,

source: "query.json"

};

}

}

}



const exact = ENLER_TURKEY_PLAYERS.find(p => normalizeText(p.name) === q);

if (exact) return { ...exact, source: "local-120" };



const partial = ENLER_TURKEY_PLAYERS.find(p => {

const norm = normalizeText(p.name);

const parts = norm.split(" ");

return parts.includes(q) || (q.length >= 4 && norm.includes(q));

});

return partial ? { ...partial, source: "local-120" } : null;

}



async function verifyPlayerLocalOnly(playerName, slot) {

await loadQueryJsonDatabase();

const hit = findLocalTurkeyPlayer(playerName);



if (!hit) {

return {

ok: false,

name: playerName,

height: 0,

playedInTurkey: false,

positionOk: false,

source: "none",

reason: ""

};

}



const hasGroupInfo = Array.isArray(hit.groups) && hit.groups.length > 0;

const positionOk = hasGroupInfo ? hit.groups.includes(slot.group) : true;

const hasHeight = Number(hit.height) > 0;



if (!hasHeight) {

return {

ok: false,

name: hit.name,

height: 0,

playedInTurkey: true,

positionOk,

source: hit.source || "local",

reason: ""

};

}



return {

ok: positionOk,

name: hit.name,

height: Number(hit.height),

playedInTurkey: true,

positionOk,

source: hit.source || "local",

reason: positionOk

? "Doğrulandı"

: `Mevki uyuşmuyor (${slot.label}). Tekrar dene.`

};

}



function sortEnlerEntries(list) {

return [...list].sort((a, b) => {

if (a.totalCm !== b.totalCm) return a.totalCm - b.totalCm;

return b.timestamp - a.timestamp;

});

}



function readLocalEnlerLeaderboard() {

try {

const raw = localStorage.getItem(ENLER_STORAGE_KEY);

const parsed = raw ? JSON.parse(raw) : [];

return Array.isArray(parsed) ? parsed : [];

} catch (e) {

return [];

}

}



function writeLocalEnlerLeaderboard(list) {

localStorage.setItem(ENLER_STORAGE_KEY, JSON.stringify(list));

}



async function fetchEnlerLeaderboard() {

const localList = readLocalEnlerLeaderboard();

if (!isCloudEnabled()) {

enlerLeaderboardCache = sortEnlerEntries(localList);

return enlerLeaderboardCache;

}



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.enlerTable}?select=*&order=total_cm.asc,created_at.desc`;

const res = await fetch(endpoint, {

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`

}

});

if (!res.ok) throw new Error("Enler read failed");

const rows = await res.json();

const localByKey = new Map(

localList.map(item => [`${normalizeText(item.username)}|${item.totalCm}`, item.squad])

);



const normalized = rows.map(r => {

let squadData = null;

if (Array.isArray(r.squad)) squadData = r.squad;

else if (typeof r.squad === "string") {

try { squadData = JSON.parse(r.squad); } catch (e) { squadData = null; }

}

if (!squadData) {

squadData = localByKey.get(`${normalizeText(r.username)}|${Number(r.total_cm)}`) || null;

}

return {

id: r.id,

username: r.username,

totalCm: Number(r.total_cm),

squad: squadData,

timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()

};

});

enlerLeaderboardCache = sortEnlerEntries(normalized);

writeLocalEnlerLeaderboard(enlerLeaderboardCache);

return enlerLeaderboardCache;

} catch (e) {

enlerLeaderboardCache = sortEnlerEntries(localList);

return enlerLeaderboardCache;

}

}



async function persistEnlerEntry(entry) {

const updatedLocal = sortEnlerEntries([...readLocalEnlerLeaderboard(), entry]);

writeLocalEnlerLeaderboard(updatedLocal);

enlerLeaderboardCache = updatedLocal;



if (!isCloudEnabled()) return;



try {

const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.enlerTable}`;

let res = await fetch(endpoint, {

method: "POST",

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`,

"Content-Type": "application/json",

"Prefer": "return=representation"

},

body: JSON.stringify({

username: entry.username,

total_cm: entry.totalCm,

topic: ENLER_TOPIC,

squad: entry.squad

})

});



if (!res.ok) {

res = await fetch(endpoint, {

method: "POST",

headers: {

"apikey": CLOUD_CONFIG.anonKey,

"Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`,

"Content-Type": "application/json",

"Prefer": "return=representation"

},

body: JSON.stringify({

username: entry.username,

total_cm: entry.totalCm,

topic: ENLER_TOPIC

})

});

}



if (!res.ok) return;

await fetchEnlerLeaderboard();

renderEnlerLeaderboard();

} catch (e) {}

}



async function initEnlerGame() {

await Promise.all([loadQueryJsonDatabase(), fetchEnlerLeaderboard()]);

renderEnlerLeaderboard();



if (!enlerActiveUser) {

document.getElementById("enler-username-step").classList.remove("hidden");

document.getElementById("enler-play-step").classList.add("hidden");

document.getElementById("enler-total-cm").textContent = "0";

}

}



function startEnlerGame() {

const input = document.getElementById("enler-username-input");

const errEl = document.getElementById("enler-username-error");

const username = input.value.trim();



if (!username) {

errEl.textContent = "Lütfen bir kullanıcı adı yaz.";

return;

}



errEl.textContent = "";

enlerActiveUser = username;

enlerSquad = {};

enlerSelectedSlotId = "st";

enlerDraftName = "";

enlerSubmitted = false;

enlerChecking = false;



document.getElementById("enler-username-step").classList.add("hidden");

document.getElementById("enler-play-step").classList.remove("hidden");

document.getElementById("enler-active-user").textContent = enlerActiveUser;

document.getElementById("enler-topic-text").textContent = ENLER_TOPIC;

document.getElementById("enler-feedback").innerHTML = "";

document.getElementById("enler-pitch-overlay").classList.add("hidden");

document.getElementById("enler-new-player-btn").disabled = true;

document.getElementById("enler-total-cm").textContent = "0";



loadQueryJsonDatabase();

renderEnlerCircles();

renderEnlerLeaderboard();

focusEnlerSlot("st");

}



function focusEnlerSlot(slotId) {

if (enlerSubmitted) return;

const entry = enlerSquad[slotId];

if (entry && entry.valid && entry.locked) return;



enlerSelectedSlotId = slotId;

enlerDraftName = "";

renderEnlerCircles();



const ghost = document.getElementById("enler-ghost-input");

ghost.value = "";

ghost.focus();

}



function renderEnlerCircles() {

const layer = document.getElementById("enler-circles-layer");

layer.innerHTML = ENLER_SLOTS.map(slot => {

const entry = enlerSquad[slot.id];

const isLockedValid = Boolean(entry && entry.valid && entry.locked);

const isActive = enlerSelectedSlotId === slot.id && !enlerSubmitted && !isLockedValid;

let cls = "enler-circle-btn";

if (isActive) cls += " active";

if (entry) {

cls += " filled";

if (isLockedValid) {

cls += " valid";

} else if (entry.invalid) {

cls += " invalid";

}

}



let nameText = slot.label;

let heightText = "";



if (isActive && enlerDraftName) {

nameText = enlerDraftName;

} else if (isLockedValid) {

nameText = entry.name;

heightText = entry.height ? `${entry.height} cm` : "";

} else if (entry && entry.invalid) {

nameText = entry.name;

}



const disabledAttr = (enlerSubmitted || isLockedValid) ? "disabled" : "";



return `

<button

type="button"

class="${cls}"

style="top:${slot.top}%; left:${slot.left}%;"

${disabledAttr}

onclick="focusEnlerSlot('${slot.id}')"

title="${slot.label}"

>

<span class="enler-circle-name">${nameText}</span>

${heightText ? `<span class="enler-circle-height">${heightText}</span>` : ""}

</button>

`;

}).join("");

}



function updateEnlerTotalScore() {

const totalCm = Object.values(enlerSquad)

.filter(v => v && v.locked && v.valid && v.height)

.reduce((sum, v) => sum + Number(v.height), 0);

document.getElementById("enler-total-cm").textContent = `${totalCm}`;

return totalCm;

}



async function finalizeEnlerSquadAuto() {

if (enlerSubmitted) return;

const totalCm = updateEnlerTotalScore();

enlerSubmitted = true;

enlerSelectedSlotId = null;

document.getElementById("enler-new-player-btn").disabled = false;



const squadSummary = ENLER_SLOTS.map(slot => {

const item = enlerSquad[slot.id];

return {

slot: slot.label,

name: item.name,

height: Number(item.height)

};

});



document.getElementById("enler-feedback").innerHTML = "";



const overlayEl = document.getElementById("enler-pitch-overlay");

overlayEl.innerHTML = `Kadro Tamamlandı<br>Skor : ${totalCm}`;

overlayEl.classList.remove("hidden");



renderEnlerCircles();

renderEnlerLeaderboard();



await persistEnlerEntry({

id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),

username: enlerActiveUser,

totalCm,

squad: squadSummary,

timestamp: Date.now()

});

renderEnlerLeaderboard();

}



const enlerGhostInput = document.getElementById("enler-ghost-input");

enlerGhostInput.addEventListener("input", () => {

if (enlerSubmitted || enlerChecking || !enlerSelectedSlotId) return;

const currentEntry = enlerSquad[enlerSelectedSlotId];

if (currentEntry && currentEntry.valid && currentEntry.locked) return;

enlerDraftName = enlerGhostInput.value;

renderEnlerCircles();

});



enlerGhostInput.addEventListener("keydown", async (e) => {

if (e.key !== "Enter") return;

e.preventDefault();

if (enlerSubmitted || enlerChecking || !enlerSelectedSlotId) return;



const currentEntry = enlerSquad[enlerSelectedSlotId];

if (currentEntry && currentEntry.valid && currentEntry.locked) return;



const rawName = enlerGhostInput.value.trim();

if (!rawName) return;



const slot = ENLER_SLOTS.find(s => s.id === enlerSelectedSlotId);

if (!slot) return;



const normName = normalizeText(rawName);

const isDuplicate = Object.entries(enlerSquad).some(

([id, item]) => id !== slot.id && item && item.valid && item.locked && normalizeText(item.name) === normName

);



if (isDuplicate) {

document.getElementById("enler-feedback").innerHTML = "";

enlerGhostInput.value = "";

enlerDraftName = "";

renderEnlerCircles();

return;

}



enlerChecking = true;

const result = await verifyPlayerLocalOnly(rawName, slot);

enlerChecking = false;



const isOk = Boolean(result.ok ?? (result.playedInTurkey && result.positionOk));



if (isOk) {

const dupCanonical = Object.entries(enlerSquad).some(

([id, item]) => id !== slot.id && item && item.valid && item.locked && normalizeText(item.name) === normalizeText(result.name)

);

if (dupCanonical) {

document.getElementById("enler-feedback").innerHTML = "";

enlerGhostInput.value = "";

enlerDraftName = "";

renderEnlerCircles();

return;

}



enlerSquad[slot.id] = {

rawName,

name: result.name,

height: Number(result.height),

source: result.source || "local",

locked: true,

valid: true,

invalid: false,

reason: result.reason

};



document.getElementById("enler-feedback").innerHTML = "";

} else {

enlerSquad[slot.id] = {

rawName,

name: rawName,

height: 0,

source: result.source || "none",

locked: false,

valid: false,

invalid: true,

reason: result.reason

};



if (result.reason) {

document.getElementById("enler-feedback").innerHTML = `<div class="feedback-banner feedback-error">${result.reason}</div>`;

} else {

document.getElementById("enler-feedback").innerHTML = "";

}

}



enlerGhostInput.value = "";

enlerDraftName = "";

updateEnlerTotalScore();

renderEnlerCircles();



const allValid = ENLER_SLOTS.every(s => enlerSquad[s.id] && enlerSquad[s.id].valid && enlerSquad[s.id].locked);

if (allValid) {

await finalizeEnlerSquadAuto();

return;

}



if (isOk) {

const nextUnlocked = ENLER_SLOTS.find(s => !enlerSquad[s.id] || !enlerSquad[s.id].valid);

if (nextUnlocked) {

focusEnlerSlot(nextUnlocked.id);

}

} else {

enlerGhostInput.focus();

}

});



function resetEnlerForNewPlayer() {

if (!enlerSubmitted) return;

enlerActiveUser = "";

enlerSquad = {};

enlerDraftName = "";

enlerSubmitted = false;

enlerChecking = false;

document.getElementById("enler-username-input").value = "";

document.getElementById("enler-pitch-overlay").classList.add("hidden");

document.getElementById("enler-play-step").classList.add("hidden");

document.getElementById("enler-username-step").classList.remove("hidden");

document.getElementById("enler-total-cm").textContent = "0";

renderEnlerLeaderboard();

document.getElementById("enler-username-input").focus();

}



function openEnlerSquadModal(index) {

if (!enlerSubmitted) return;

const board = enlerLeaderboardCache.length > 0 ? enlerLeaderboardCache : sortEnlerEntries(readLocalEnlerLeaderboard());

const entry = board[index];

if (!entry) return;



document.getElementById("enler-modal-title").textContent = `${entry.username} (${entry.totalCm} cm)`;

const bodyEl = document.getElementById("enler-modal-body");



if (Array.isArray(entry.squad) && entry.squad.length > 0) {

bodyEl.innerHTML = entry.squad.map(item => `

<div class="enler-report-item ok">

<strong>${item.slot}:</strong> ${item.name} (${item.height} cm)

</div>

`).join("");

} else {

bodyEl.innerHTML = `

<div class="enler-report-item" style="grid-column:1 / -1; text-align:center; color:var(--text-muted);">

Bu kayıt için detaylı kadro bilgisi bulunamadı.

</div>

`;

}



document.getElementById("enler-squad-modal").classList.remove("hidden");

}



function closeEnlerSquadModal(event) {

if (event && event.target && event.target.id !== "enler-squad-modal") return;

document.getElementById("enler-squad-modal").classList.add("hidden");

}



function renderEnlerLeaderboard() {

const tbody = document.getElementById("enler-leaderboard-body");

const board = enlerLeaderboardCache.length > 0 ? enlerLeaderboardCache : sortEnlerEntries(readLocalEnlerLeaderboard());



if (board.length === 0) {

tbody.innerHTML = `

<tr>

<td colspan="3" style="text-align:center; color:var(--text-muted); padding:20px;">

Henüz kayıt yok. İlk kullanıcı adını yazıp zirveye yerleş!

</td>

</tr>

`;

return;

}



tbody.innerHTML = board.map((entry, idx) => {

const medal = idx === 0 ? "🥇 1" : idx === 1 ? "🥈 2" : idx === 2 ? "🥉 3" : `${idx + 1}`;

const nameCell = enlerSubmitted

? `<button type="button" class="enler-user-link" onclick="openEnlerSquadModal(${idx})" title="Kadroyu gör">${entry.username}</button>`

: `<span>${entry.username}</span>`;

return `

<tr class="${idx === 0 ? 'rank-1' : ''}">

<td>${medal}</td>

<td>${nameCell}</td>

<td>${entry.totalCm}</td>

</tr>

`;

}).join("");

}



document.getElementById("enler-username-input").addEventListener("keypress", (e) => {

if (e.key === "Enter") {

e.preventDefault();

startEnlerGame();

}

});



// ==========================================
