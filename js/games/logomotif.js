// ==========================================
// 11. OYUN: LOGOMOTİF
// ==========================================

const LM_STORAGE_KEY = "backoyun_logomotif_leaderboard_v1";
const LM_DEFAULT_ANSWER = "GAZİANTEP FK";
const LM_MAX_ATTEMPTS = 5;
const LM_MASK_LEVELS = [7, 15, 25, 32, 45, 100];
const LM_POINTS_TABLE = [100, 80, 70, 60, 50];

let lmClubs = [];
let lmClubsLoaded = false;
let lmActiveUsername = "";
let lmWrongCount = 0;
let lmTriedNormalized = new Set();
let lmGameOver = false;
let lmLeaderboardCache = [];
let lmBlinkTimer = null;

function lmNormalizeTurkish(str) {
  return String(str || "")
    .toLocaleLowerCase("tr-TR")
    .trim();
}

function lmSortEntries(list) {
  return [...list].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.attempts !== b.attempts) return a.attempts - b.attempts;
    return b.timestamp - a.timestamp;
  });
}

function lmReadLocalLeaderboard() {
  try {
    const raw = localStorage.getItem(LM_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function lmWriteLocalLeaderboard(list) {
  localStorage.setItem(LM_STORAGE_KEY, JSON.stringify(list));
}

async function fetchLogomotifClubs() {
  if (lmClubsLoaded && lmClubs.length > 0) return lmClubs;
  try {
    const res = await fetch("./query1.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`query1.json yüklenemedi (${res.status})`);
    const data = await res.json();

    let extracted = [];
    if (Array.isArray(data)) {
      extracted = data.map(item =>
        typeof item === "string"
          ? item
          : (item?.clubLabel?.value || item?.takimLabel?.value || item?.teamLabel?.value || item?.name || item?.label || "")
      );
    } else if (Array.isArray(data?.results?.bindings)) {
      extracted = data.results.bindings.map(b =>
        b?.clubLabel?.value ||
        b?.takimLabel?.value ||
        b?.teamLabel?.value ||
        b?.label?.value ||
        ""
      );
    }

    // Benzersizleştir ve boşları temizle
    const seen = new Set();
    lmClubs = extracted
      .map(s => String(s || "").trim())
      .filter(s => {
        if (!s) return false;
        const key = lmNormalizeTurkish(s);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

    // Varsayılan cevabın listede olduğundan emin ol
    const hasDefault = lmClubs.some(c => lmNormalizeTurkish(c) === lmNormalizeTurkish(LM_DEFAULT_ANSWER));
    if (!hasDefault) lmClubs.push(LM_DEFAULT_ANSWER);

    lmClubsLoaded = lmClubs.length > 1;
    return lmClubs;
  } catch (e) {
    console.error("query1.json okuma hatası:", e);
    lmClubs = [LM_DEFAULT_ANSWER];
    return lmClubs;
  }
}

async function fetchLogomotifLeaderboard() {
  const localList = lmReadLocalLeaderboard();
  if (!isCloudEnabled() || !CLOUD_CONFIG.logomotifTable) {
    lmLeaderboardCache = lmSortEntries(localList);
    return lmLeaderboardCache;
  }

  try {
    const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.logomotifTable}?select=*&order=score.desc,attempts.asc,created_at.desc`;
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
      score: Number(r.score),
      attempts: Number(r.attempts),
      won: Boolean(r.won),
      timestamp: r.created_at ? new Date(r.created_at).getTime() : Date.now()
    }));
    lmLeaderboardCache = lmSortEntries(normalized);
    lmWriteLocalLeaderboard(lmLeaderboardCache);
    return lmLeaderboardCache;
  } catch (e) {
    lmLeaderboardCache = lmSortEntries(localList);
    return lmLeaderboardCache;
  }
}

async function persistLogomotifEntry(entry) {
  const updatedLocal = lmSortEntries([...lmReadLocalLeaderboard(), entry]);
  lmWriteLocalLeaderboard(updatedLocal);
  lmLeaderboardCache = updatedLocal;

  if (!isCloudEnabled() || !CLOUD_CONFIG.logomotifTable) return;

  try {
    const endpoint = `${CLOUD_CONFIG.url.replace(/\/+$/, "")}/rest/v1/${CLOUD_CONFIG.logomotifTable}`;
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
        attempts: entry.attempts,
        won: entry.won
      })
    });
    if (res.ok) {
      await fetchLogomotifLeaderboard();
      renderLogomotifLeaderboard();
    }
  } catch (e) {
    console.error("Supabase kayıt hatası:", e);
  }
}

async function initLogomotifGame() {
  const badge = document.getElementById("lm-storage-badge");
  if (badge) {
    badge.textContent = isCloudEnabled()
      ? "Ortak Veritabanı Aktif"
      : "Yerel Mod";
  }

  await fetchLogomotifClubs();
  await fetchLogomotifLeaderboard();
  renderLogomotifLeaderboard();

  if (!lmActiveUsername) {
    document.getElementById("lm-username-step").classList.remove("hidden");
    document.getElementById("lm-play-step").classList.add("hidden");
    document.getElementById("lm-attempts-left").textContent = String(LM_MAX_ATTEMPTS);
    document.getElementById("lm-score").textContent = "0";
  }
}

function startLogomotifGame() {
  const input = document.getElementById("lm-username-input");
  const errEl = document.getElementById("lm-username-error");
  const username = input.value.trim();

  if (!username) {
    errEl.textContent = "Lütfen bir kullanıcı adı yaz.";
    return;
  }

  errEl.textContent = "";
  lmActiveUsername = username;
  lmWrongCount = 0;
  lmTriedNormalized = new Set();
  lmGameOver = false;

  document.getElementById("lm-active-user").textContent = lmActiveUsername;
  document.getElementById("lm-username-step").classList.add("hidden");
  document.getElementById("lm-play-step").classList.remove("hidden");
  document.getElementById("lm-finished-actions").classList.add("hidden");
  document.getElementById("lm-guesses-history").innerHTML = "";
  document.getElementById("lm-attempts-left").textContent = String(LM_MAX_ATTEMPTS);
  document.getElementById("lm-score").textContent = "0";

  const banner = document.getElementById("lm-status-banner");
  banner.className = "lm-status-banner hidden";
  banner.textContent = "";

  const searchInput = document.getElementById("lm-search-input");
  searchInput.value = "";
  searchInput.disabled = false;
  searchInput.focus();

  document.getElementById("lm-dropdown").classList.add("hidden");
  lmApplyMask(LM_MASK_LEVELS[0]);
}

function lmApplyMask(percent) {
  const img = document.getElementById("lm-logo-img");
  const zoomText = document.getElementById("lm-zoom-text");
  if (img) img.style.clipPath = `circle(${percent}% at 50% 50%)`;
  if (zoomText) zoomText.textContent = `%${percent}`;
}

function lmShowBanner(text, type, blink = false) {
  const banner = document.getElementById("lm-status-banner");
  if (lmBlinkTimer) {
    clearTimeout(lmBlinkTimer);
    lmBlinkTimer = null;
  }
  banner.textContent = text;
  banner.className = `lm-status-banner ${type}${blink ? " blink" : ""}`;
  if (blink) {
    lmBlinkTimer = setTimeout(() => {
      if (!lmGameOver) {
        banner.className = "lm-status-banner hidden";
        banner.textContent = "";
      }
    }, 3000);
  }
}

function handleLogomotifSearchInput() {
  const input = document.getElementById("lm-search-input");
  const dropdown = document.getElementById("lm-dropdown");
  if (lmGameOver) {
    dropdown.classList.add("hidden");
    return;
  }

  const query = lmNormalizeTurkish(input.value);
  if (query.length < 3) {
    dropdown.classList.add("hidden");
    dropdown.innerHTML = "";
    return;
  }

  // İlk 3 harfi eşleşen veya girilen metni içeren kulüpler (önce ilk 3 harfi aynı olanlar üstte)
  const startsWithMatches = lmClubs.filter(c => lmNormalizeTurkish(c).startsWith(query));
  const includesMatches = lmClubs.filter(c => {
    const norm = lmNormalizeTurkish(c);
    return !norm.startsWith(query) && norm.includes(query);
  });

  const combined = [...startsWithMatches, ...includesMatches].slice(0, 40);

  if (combined.length === 0) {
    dropdown.innerHTML = `<div class="lm-dropdown-item" style="cursor:default; color:var(--text-muted);">Eşleşen kulüp bulunamadı</div>`;
    dropdown.classList.remove("hidden");
    return;
  }

  dropdown.innerHTML = "";
  combined.forEach(clubName => {
    const item = document.createElement("div");
    item.className = "lm-dropdown-item";
    item.textContent = clubName;
    item.addEventListener("click", () => {
      input.value = clubName;
      dropdown.classList.add("hidden");
      submitLogomotifGuess(clubName);
    });
    dropdown.appendChild(item);
  });
  dropdown.classList.remove("hidden");
}

async function submitLogomotifGuess(clubName) {
  if (lmGameOver) return;

  const normGuess = lmNormalizeTurkish(clubName);
  const normAnswer = lmNormalizeTurkish(LM_DEFAULT_ANSWER);

  // Aynı yanlış tahmin tekrar yapılırsa
  if (lmTriedNormalized.has(normGuess)) {
    lmShowBanner("DAHA ÖNCE DENEDİNİZ HATALI TAHMİN !", "error", true);
    document.getElementById("lm-search-input").value = "";
    return;
  }

  const historyEl = document.getElementById("lm-guesses-history");
  const chip = document.createElement("span");
  chip.textContent = clubName;

  if (normGuess === normAnswer) {
    // DOĞRU CEVAP
    const attemptNumber = lmWrongCount + 1;
    const earnedScore = LM_POINTS_TABLE[attemptNumber - 1] ?? 50;
    lmGameOver = true;

    chip.className = "lm-guess-chip correct";
    historyEl.appendChild(chip);

    lmApplyMask(100);
    lmShowBanner(`TEBRİKLER ! Doğru cevap : ${LM_DEFAULT_ANSWER}`, "success", false);

    document.getElementById("lm-score").textContent = String(earnedScore);
    document.getElementById("lm-search-input").disabled = true;
    document.getElementById("lm-finished-actions").classList.remove("hidden");

    await persistLogomotifEntry({
      id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),
      username: lmActiveUsername,
      score: earnedScore,
      attempts: attemptNumber,
      won: true,
      timestamp: Date.now()
    });
    renderLogomotifLeaderboard();
    return;
  }

  // YANLIŞ TAHMİN
  lmTriedNormalized.add(normGuess);
  lmWrongCount += 1;

  chip.className = "lm-guess-chip";
  historyEl.appendChild(chip);

  const remaining = Math.max(0, LM_MAX_ATTEMPTS - lmWrongCount);
  document.getElementById("lm-attempts-left").textContent = String(remaining);
  document.getElementById("lm-search-input").value = "";

  const nextMask = LM_MASK_LEVELS[Math.min(lmWrongCount, LM_MASK_LEVELS.length - 1)];
  lmApplyMask(nextMask);

  if (lmWrongCount >= LM_MAX_ATTEMPTS) {
    lmGameOver = true;
    lmApplyMask(100);
    lmShowBanner(`OYUN BİTTİ ! Doğru cevap : ${LM_DEFAULT_ANSWER}`, "error", false);
    document.getElementById("lm-search-input").disabled = true;
    document.getElementById("lm-finished-actions").classList.remove("hidden");

    await persistLogomotifEntry({
      id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),
      username: lmActiveUsername,
      score: 0,
      attempts: LM_MAX_ATTEMPTS,
      won: false,
      timestamp: Date.now()
    });
    renderLogomotifLeaderboard();
  }
}

function resetLogomotifForNewPlayer() {
  lmActiveUsername = "";
  lmWrongCount = 0;
  lmTriedNormalized = new Set();
  lmGameOver = false;
  document.getElementById("lm-username-input").value = "";
  document.getElementById("lm-play-step").classList.add("hidden");
  document.getElementById("lm-username-step").classList.remove("hidden");
  document.getElementById("lm-attempts-left").textContent = String(LM_MAX_ATTEMPTS);
  document.getElementById("lm-score").textContent = "0";
  document.getElementById("lm-username-input").focus();
}

function renderLogomotifLeaderboard() {
  const tbody = document.getElementById("lm-leaderboard-body");
  if (!tbody) return;
  const board = lmLeaderboardCache.length > 0 ? lmLeaderboardCache : lmSortEntries(lmReadLocalLeaderboard());

  if (board.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center; color:var(--text-muted); padding:20px;">
          Henüz kayıt yok. İlk tahmini yapıp zirveye yerleş!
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
        <td>${entry.won ? `${entry.attempts}. tahmin` : "Bilemedi"}</td>
      </tr>
    `;
  }).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const userInput = document.getElementById("lm-username-input");
  if (userInput) {
    userInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        startLogomotifGame();
      }
    });
  }

  const searchInput = document.getElementById("lm-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", handleLogomotifSearchInput);
  }

  // Dropdown dışına tıklayınca kapat
  document.addEventListener("click", (e) => {
    const wrap = document.querySelector(".lm-autocomplete-wrap");
    const dropdown = document.getElementById("lm-dropdown");
    if (wrap && dropdown && !wrap.contains(e.target)) {
      dropdown.classList.add("hidden");
    }
  });
});
