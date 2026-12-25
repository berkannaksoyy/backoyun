   const SUPABASE_CONFIG = {
      url: "",      // Örn: "https://xxxx.supabase.co"
      anonKey: ""  // Örn: "eyJhbGciOi..."
    };

    const STORAGE_KEYS = {
      username: "backoyun_logo_username",
      leaderboard: "backoyun_logo_leaderboard_v1"
    };

    // Başlangıç %7; 1..5 yanlış tahmin sonrası maske yüzdeleri
    const MASK_STEPS = [7, 15, 25, 32, 45, 100];
    // 1. tahminde 100, 2. de 80, 3. de 70, 4. de 60, 5. de 50
    const SCORE_TABLE = [100, 80, 70, 60, 50];
    const MAX_ATTEMPTS = 5;

    let clubs = [];
    let targetTeam = "GAZİANTEP FK";
    let wrongGuesses = [];
    let attemptsUsed = 0;
    let gameOver = false;
    let blinkTimer = null;

    const els = {
      logoImg: document.getElementById("logoImg"),
      statusBanner: document.getElementById("statusBanner"),
      teamInput: document.getElementById("teamInput"),
      guessBtn: document.getElementById("guessBtn"),
      dropdown: document.getElementById("dropdown"),
      historyChips: document.getElementById("historyChips"),
      restartRow: document.getElementById("restartRow"),
      restartBtn: document.getElementById("restartBtn"),
      playerBadge: document.getElementById("playerBadge"),
      attemptsBadge: document.getElementById("attemptsBadge"),
      leaderboardBody: document.getElementById("leaderboardBody"),
      usernameModal: document.getElementById("usernameModal"),
      usernameInput: document.getElementById("usernameInput"),
      saveUsernameBtn: document.getElementById("saveUsernameBtn")
    };

    function trLower(str) {
      return String(str || "").toLocaleLowerCase("tr-TR").trim();
    }

    function normalizeClubs(raw) {
      let list = [];
      if (Array.isArray(raw)) {
        list = raw.map((item) =>
          typeof item === "string" ? item : item?.takimLabel?.value || item?.label || item?.name || ""
        );
      } else if (raw?.results?.bindings && Array.isArray(raw.results.bindings)) {
        list = raw.results.bindings.map((b) => b?.takimLabel?.value || "");
      }
      const unique = [...new Set(list.map((s) => String(s).trim()).filter(Boolean))];
      return unique;
    }

    function setClipPercent(percent) {
      els.logoImg.style.clipPath = `circle(${percent}% at 50% 50%)`;
    }

    function showBlinkWarning(text) {
      clearTimeout(blinkTimer);
      els.statusBanner.className = "banner blink";
      els.statusBanner.textContent = text;
      blinkTimer = setTimeout(() => {
        if (!gameOver) {
          els.statusBanner.className = "banner";
          els.statusBanner.textContent = "";
        }
      }, 3000);
    }

    function renderHistory() {
      els.historyChips.innerHTML = wrongGuesses
        .map((g) => `<span class="chip">${escapeHtml(g)}</span>`)
        .join("");
    }

    function escapeHtml(str) {
      return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
    }

    function updateBadges() {
      const user = localStorage.getItem(STORAGE_KEYS.username) || "-";
      const remaining = Math.max(0, MAX_ATTEMPTS - wrongGuesses.length);
      els.playerBadge.textContent = `Oyuncu: ${user}`;
      els.attemptsBadge.textContent = `Hak: ${remaining}`;
    }

    function getLocalLeaderboard() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.leaderboard) || "[]");
      } catch {
        return [];
      }
    }

    function renderLeaderboard(rows) {
      const sorted = [...rows]
        .sort((a, b) => b.score - a.score || a.attempts_used - b.attempts_used)
        .slice(0, 10);

      if (!sorted.length) {
        els.leaderboardBody.innerHTML = `<tr><td colspan="4" style="color:var(--muted);">Henüz kayıt yok.</td></tr>`;
        return;
      }

      els.leaderboardBody.innerHTML = sorted
        .map(
          (r, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${escapeHtml(r.username)}</td>
            <td>${Number(r.score)}</td>
            <td>${Number(r.attempts_used)}</td>
          </tr>`
        )
        .join("");
    }

    async function fetchSupabaseLeaderboard() {
      if (!SUPABASE_CONFIG.url || !SUPABASE_CONFIG.anonKey) return null;
      const endpoint = `${SUPABASE_CONFIG.url}/rest/v1/logo_leaderboard?select=username,score,attempts_used,created_at&order=score.desc,attempts_used.asc&limit=10`;
      const res = await fetch(endpoint, {
        headers: {
          apikey: SUPABASE_CONFIG.anonKey,
          Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`
        }
      });
      if (!res.ok) return null;
      return res.json();
    }

    async function saveScore(score, attempts) {
      const username = (localStorage.getItem(STORAGE_KEYS.username) || "Misafir").trim();
      const entry = {
        username,
        team_target: targetTeam,
        score,
        attempts_used: attempts,
        created_at: new Date().toISOString()
      };

      const localRows = getLocalLeaderboard();
      localRows.push(entry);
      localStorage.setItem(STORAGE_KEYS.leaderboard, JSON.stringify(localRows));
      renderLeaderboard(localRows);

      if (SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
        try {
          await fetch(`${SUPABASE_CONFIG.url}/rest/v1/logo_leaderboard`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              apikey: SUPABASE_CONFIG.anonKey,
              Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
              Prefer: "return=minimal"
            },
            body: JSON.stringify(entry)
          });
          const remote = await fetchSupabaseLeaderboard();
          if (remote) renderLeaderboard(remote);
        } catch (err) {
          console.warn("Supabase kayıt hatası:", err);
        }
      }
    }

    function filterClubs(query) {
      const q = trLower(query);
      if (q.length < 3) return [];
      const prefix3 = q.slice(0, 3);
      return clubs
        .filter((name) => {
          const low = trLower(name);
          return low.slice(0, 3) === prefix3 && low.includes(q);
        })
        .slice(0, 25);
    }

    function renderDropdown(matches) {
      if (!matches.length || gameOver) {
        els.dropdown.classList.remove("open");
        els.dropdown.innerHTML = "";
        return;
      }
      els.dropdown.innerHTML = matches
        .map((m) => `<div class="dropdown-item" data-team="${escapeHtml(m)}">${escapeHtml(m)}</div>`)
        .join("");
      els.dropdown.classList.add("open");
    }

    async function submitGuess(rawGuess) {
      if (gameOver) return;
      const guess = String(rawGuess || "").trim();
      if (!guess) return;

      els.dropdown.classList.remove("open");
      attemptsUsed += 1;

      const isCorrect = trLower(guess) === trLower(targetTeam);
      if (isCorrect) {
        gameOver = true;
        setClipPercent(100);
        clearTimeout(blinkTimer);
        els.statusBanner.className = "banner win";
        els.statusBanner.textContent = `TEBRİKLER ! Doğru cevap : ${targetTeam}`;
        els.teamInput.disabled = true;
        els.guessBtn.disabled = true;
        els.restartRow.classList.add("show");
        updateBadges();

        const score = SCORE_TABLE[attemptsUsed - 1] ?? 0;
        await saveScore(score, attemptsUsed);
        return;
      }

      const alreadyTried = wrongGuesses.some((g) => trLower(g) === trLower(guess));
      if (alreadyTried) {
        showBlinkWarning("DAHA ÖNCE DENEDİNİZ HATALI TAHMİN !");
      } else {
        wrongGuesses.push(guess);
        renderHistory();
      }

      const wrongCount = wrongGuesses.length;
      if (wrongCount >= MAX_ATTEMPTS) {
        // 5 yanlış hak doldu (6. deneme / oyun sonu)
        gameOver = true;
        setClipPercent(100);
        clearTimeout(blinkTimer);
        els.statusBanner.className = "banner lose";
        els.statusBanner.textContent = `0 Puan — Doğru cevap: ${targetTeam}`;
        els.teamInput.disabled = true;
        els.guessBtn.disabled = true;
        els.restartRow.classList.add("show");
        updateBadges();
        await saveScore(0, attemptsUsed);
        return;
      }

      const nextMask = MASK_STEPS[wrongCount] ?? 100;
      setClipPercent(nextMask);
      updateBadges();
      els.teamInput.value = "";
    }

    function resetGame() {
      wrongGuesses = [];
      attemptsUsed = 0;
      gameOver = false;
      clearTimeout(blinkTimer);
      els.statusBanner.className = "banner";
      els.statusBanner.textContent = "";
      els.historyChips.innerHTML = "";
      els.restartRow.classList.remove("show");
      els.teamInput.disabled = false;
      els.guessBtn.disabled = false;
      els.teamInput.value = "";
      setClipPercent(MASK_STEPS[0]);
      updateBadges();
    }

    async function init() {
      const savedUser = localStorage.getItem(STORAGE_KEYS.username);
      if (!savedUser) {
        els.usernameModal.classList.remove("hidden");
      } else {
        els.usernameModal.classList.add("hidden");
      }

      renderLeaderboard(getLocalLeaderboard());
      const remoteRows = await fetchSupabaseLeaderboard();
      if (remoteRows) renderLeaderboard(remoteRows);

      try {
        const res = await fetch("query1.json", { cache: "no-store" });
        const raw = await res.json();
        clubs = normalizeClubs(raw);
      } catch (err) {
        console.warn("query1.json okunamadı, yedek liste kullanılıyor.", err);
        clubs = ["GAZİANTEP FK", "Galatasaray", "Fenerbahçe", "Beşiktaş", "Trabzonspor"];
      }

      const foundTarget = clubs.find((c) => trLower(c) === trLower("GAZİANTEP FK"));
      targetTeam = foundTarget || "GAZİANTEP FK";
      if (!foundTarget) clubs.unshift(targetTeam);

      resetGame();
    }

    els.saveUsernameBtn.addEventListener("click", () => {
      const val = els.usernameInput.value.trim();
      if (val.length < 2) return;
      localStorage.setItem(STORAGE_KEYS.username, val);
      els.usernameModal.classList.add("hidden");
      updateBadges();
    });

    els.teamInput.addEventListener("input", (e) => {
      renderDropdown(filterClubs(e.target.value));
    });

    els.dropdown.addEventListener("click", (e) => {
      const item = e.target.closest(".dropdown-item");
      if (!item || gameOver) return;
      const selected = item.getAttribute("data-team");
      els.teamInput.value = selected;
      els.dropdown.classList.remove("open");
      submitGuess(selected);
    });

    els.guessBtn.addEventListener("click", () => submitGuess(els.teamInput.value));
    els.teamInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        submitGuess(els.teamInput.value);
      }
    });

    els.restartBtn.addEventListener("click", resetGame);

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrap")) {
        els.dropdown.classList.remove("open");
      }
    });

    init();
window.startLogoGame = init;
