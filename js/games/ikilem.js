// ==========================================
// 12. OYUN: İKİLEM
// ==========================================
const IKILEM_QUESTIONS = [
  {
    players: [
      { name: "Cenk Tosun", goals: 21 },
      { name: "Nihat Kahveci", goals: 19 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Romelu Lukaku", goals: 94 },
      { name: "Harry Kane", goals: 93 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Ferenc Puskas", goals: 80 },
      { name: "Robert Lewandowski", goals: 92 }
    ],
    correctIndex: 1
  },
  {
    players: [
      { name: "Edin Dzeko", goals: 73 },
      { name: "Miroslav Klose", goals: 71 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Didier Drogba", goals: 65 },
      { name: "Ronaldo Nazario", goals: 62 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Zlatan Ibrahimovic", goals: 62 },
      { name: "Robbie Keane", goals: 68 }
    ],
    correctIndex: 1
  },
  {
    players: [
      { name: "Luis Suarez", goals: 69 },
      { name: "Mohammed Salah", goals: 70 }
    ],
    correctIndex: 1
  },
  {
    players: [
      { name: "Aleksandar Mitrovic", goals: 64 },
      { name: "David Villa", goals: 59 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Mehdi Taremi", goals: 60 },
      { name: "Serdar Azmoun", goals: 58 }
    ],
    correctIndex: 0
  },
  {
    players: [
      { name: "Heung-min Son", goals: 59 },
      { name: "Gerd Müller", goals: 68 }
    ],
    correctIndex: 1
  }
];

const IKILEM_STORAGE_KEY = "backoyun_ikilem_leaderboard_v2";
const IKILEM_POINTS_PER_QUESTION = 10;
const IKILEM_QUESTION_SECONDS = 10;

let ikilemActiveUser = "";
let ikilemIndex = 0;
let ikilemScore = 0;
let ikilemCorrectCount = 0;
let ikilemTimeLeft = IKILEM_QUESTION_SECONDS;
let ikilemTimerId = null;
let ikilemAdvanceTimeoutId = null;
let ikilemLocked = false;
let ikilemSubmitted = false;
let ikilemLeaderboardCache = [];

function cleanupIkilemGame() {
  clearInterval(ikilemTimerId);
  clearTimeout(ikilemAdvanceTimeoutId);
  ikilemTimerId = null;
  ikilemAdvanceTimeoutId = null;
}

function setIkilemOverlayVisible(visible) {
  const overlay = document.getElementById("ikilem-finished-overlay");
  if (!overlay) return;
  if (visible) {
    overlay.classList.remove("hidden");
    overlay.style.display = "flex";
  } else {
    overlay.classList.add("hidden");
    overlay.style.display = "none";
  }
}

function sortIkilemEntries(list) {
  return [...list].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if ((b.correctCount || 0) !== (a.correctCount || 0)) {
      return (b.correctCount || 0) - (a.correctCount || 0);
    }
    return (b.timestamp || 0) - (a.timestamp || 0);
  });
}

function readLocalIkilemLeaderboard() {
  try {
    const raw = localStorage.getItem(IKILEM_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function writeLocalIkilemLeaderboard(list) {
  localStorage.setItem(IKILEM_STORAGE_KEY, JSON.stringify(list));
}

async function fetchIkilemLeaderboard() {
  const localList = readLocalIkilemLeaderboard();
  if (!isCloudEnabled()) {
    ikilemLeaderboardCache = sortIkilemEntries(localList);
    return ikilemLeaderboardCache;
  }

  try {
    const table = CLOUD_CONFIG.ikilemTable || "ikilem_leaderboard";
    const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${table}?select=*&order=score.desc,correct_count.desc,created_at.desc`;
    const res = await fetch(endpoint, {
      headers: {
        "apikey": CLOUD_CONFIG.anonKey,
        "Authorization": `Bearer ${CLOUD_CONFIG.anonKey}`
      }
    });
    if (!res.ok) throw new Error("Ikilem read failed");
    const rows = await res.json();
    const normalized = rows.map(r => ({
      id: r.id,
      username: r.username,
      score: Number(r.score) || 0,
      correctCount: Number(r.correct_count) || 0,
      timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()
    }));
    ikilemLeaderboardCache = sortIkilemEntries(normalized);
    writeLocalIkilemLeaderboard(ikilemLeaderboardCache);
    return ikilemLeaderboardCache;
  } catch (e) {
    ikilemLeaderboardCache = sortIkilemEntries(localList);
    return ikilemLeaderboardCache;
  }
}

async function persistIkilemEntry(entry) {
  const updatedLocal = sortIkilemEntries([...readLocalIkilemLeaderboard(), entry]);
  writeLocalIkilemLeaderboard(updatedLocal);
  ikilemLeaderboardCache = updatedLocal;

  if (!isCloudEnabled()) return;

  try {
    const table = CLOUD_CONFIG.ikilemTable || "ikilem_leaderboard";
    const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${table}`;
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
    if (res.ok) {
      await fetchIkilemLeaderboard();
      renderIkilemLeaderboard();
    }
  } catch (e) {
    // Yerel liste zaten güncel
  }
}

function renderIkilemLeaderboard() {
  const tbody = document.getElementById("ikilem-leaderboard-body");
  if (!tbody) return;
  const board = ikilemLeaderboardCache.length > 0
    ? ikilemLeaderboardCache
    : sortIkilemEntries(readLocalIkilemLeaderboard());

  if (board.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="3" style="text-align:center; color:var(--text-muted); padding:20px;">
          Henüz kayıt yok.
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = board.map((entry, idx) => {
    const medal = idx === 0 ? "🥇 1" : idx === 1 ? "🥈 2" : idx === 2 ? "🥉 3" : `${idx + 1}`;
    return `
      <tr class="${idx === 0 ? "rank-1" : ""}">
        <td>${medal}</td>
        <td>${entry.username}</td>
        <td>${entry.score}</td>
      </tr>
    `;
  }).join("");
}

async function initIkilemGame() {
  cleanupIkilemGame();
  await fetchIkilemLeaderboard();
  renderIkilemLeaderboard();

  if (!ikilemActiveUser) {
    document.getElementById("ikilem-username-step").classList.remove("hidden");
    document.getElementById("ikilem-play-step").classList.add("hidden");
    setIkilemOverlayVisible(false);
  }
}

function startIkilemGame() {
  const input = document.getElementById("ikilem-username-input");
  const errEl = document.getElementById("ikilem-username-error");
  const username = input.value.trim();

  if (!username) {
    errEl.textContent = "Lütfen kullanıcı adınızı yazınız.";
    return;
  }

  cleanupIkilemGame();
  errEl.textContent = "";
  ikilemActiveUser = username;
  ikilemIndex = 0;
  ikilemScore = 0;
  ikilemCorrectCount = 0;
  ikilemSubmitted = false;

  document.getElementById("ikilem-username-step").classList.add("hidden");
  document.getElementById("ikilem-play-step").classList.remove("hidden");
  setIkilemOverlayVisible(false);
  document.getElementById("ikilem-active-user").textContent = ikilemActiveUser;

  loadIkilemQuestion();
}

function loadIkilemQuestion() {
  cleanupIkilemGame();
  ikilemLocked = false;

  const q = IKILEM_QUESTIONS[ikilemIndex];
  document.getElementById("ikilem-feedback").innerHTML = "";

  [0, 1].forEach(i => {
    const card = document.getElementById(`ikilem-card-${i}`);
    const nameEl = document.getElementById(`ikilem-name-${i}`);
    const goalsEl = document.getElementById(`ikilem-goals-${i}`);

    card.disabled = false;
    card.classList.remove("correct", "wrong");
    nameEl.innerHTML = q.players[i].name.replace(" ", "<br>");
    goalsEl.textContent = `${q.players[i].goals} Gol`;
    goalsEl.classList.add("hidden");
  });

  ikilemTimeLeft = IKILEM_QUESTION_SECONDS;
  updateIkilemTimerUI();

  ikilemTimerId = setInterval(() => {
    ikilemTimeLeft -= 1;
    updateIkilemTimerUI();
    if (ikilemTimeLeft <= 0) {
      clearInterval(ikilemTimerId);
      resolveIkilemQuestion(null);
    }
  }, 1000);
}

function updateIkilemTimerUI() {
  const badge = document.getElementById("ikilem-timer-badge");
  if (badge) badge.textContent = String(Math.max(0, ikilemTimeLeft));
}

function selectIkilemOption(choiceIndex) {
  if (ikilemLocked) return;
  clearInterval(ikilemTimerId);
  resolveIkilemQuestion(choiceIndex);
}

function resolveIkilemQuestion(choiceIndex) {
  if (ikilemLocked) return;
  ikilemLocked = true;

  const q = IKILEM_QUESTIONS[ikilemIndex];
  const card0 = document.getElementById("ikilem-card-0");
  const card1 = document.getElementById("ikilem-card-1");
  const goals0 = document.getElementById("ikilem-goals-0");
  const goals1 = document.getElementById("ikilem-goals-1");
  const feedbackEl = document.getElementById("ikilem-feedback");

  card0.disabled = true;
  card1.disabled = true;
  goals0.classList.remove("hidden");
  goals1.classList.remove("hidden");

  if (choiceIndex === q.correctIndex) {
    ikilemScore += IKILEM_POINTS_PER_QUESTION;
    ikilemCorrectCount += 1;
    document.getElementById(`ikilem-card-${choiceIndex}`).classList.add("correct");
    feedbackEl.innerHTML = `<div class="feedback-banner feedback-success" style="margin-top:0;">DOĞRU ✅ +10</div>`;
  } else {
    if (choiceIndex !== null) {
      document.getElementById(`ikilem-card-${choiceIndex}`).classList.add("wrong");
    }
    document.getElementById(`ikilem-card-${q.correctIndex}`).classList.add("correct");
    feedbackEl.innerHTML = `<div class="feedback-banner feedback-error" style="margin-top:0;">YANLIŞ ❌</div>`;
  }

  ikilemAdvanceTimeoutId = setTimeout(() => {
    ikilemIndex += 1;
    if (ikilemIndex < IKILEM_QUESTIONS.length) {
      loadIkilemQuestion();
    } else {
      finishIkilemGame();
    }
  }, 3000);
}

async function finishIkilemGame() {
  cleanupIkilemGame();
  document.getElementById("ikilem-feedback").innerHTML = "";

  document.getElementById("ikilem-final-text").innerHTML = `
    <div class="ikilem-finish-heading">Tebrikler! Oyun Bitti</div>
    <div class="ikilem-finish-score">${ikilemActiveUser} için Toplam Puan: <strong>${ikilemScore}</strong></div>
  `;
  setIkilemOverlayVisible(true);

  if (!ikilemSubmitted) {
    ikilemSubmitted = true;
    await persistIkilemEntry({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      username: ikilemActiveUser,
      score: ikilemScore,
      correctCount: ikilemCorrectCount,
      timestamp: Date.now()
    });
    renderIkilemLeaderboard();
  }
}

function resetIkilemForNewPlayer() {
  cleanupIkilemGame();
  ikilemActiveUser = "";
  ikilemIndex = 0;
  ikilemScore = 0;
  ikilemCorrectCount = 0;
  ikilemSubmitted = false;

  document.getElementById("ikilem-username-input").value = "";
  setIkilemOverlayVisible(false);
  document.getElementById("ikilem-play-step").classList.add("hidden");
  document.getElementById("ikilem-username-step").classList.remove("hidden");
  document.getElementById("ikilem-username-input").focus();
}

document.getElementById("ikilem-username-input")?.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    startIkilemGame();
  }
});
