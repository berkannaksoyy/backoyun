// ==========================================

// 1. ŞİFRE VE ORTAK VERİTABANI AYARI

// ==========================================

const SITE_PASSWORD = "backoyun2026";



const CLOUD_CONFIG = {

url: "https://uwavcqrppkzcdrxdspqs.supabase.co",

anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3YXZjcXJwcGt6Y2RyeGRzcHFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc0NjE3NjAsImV4cCI6MjExMzAzNzc2MH0.YLzGr4KnkNpQ5idZjlw0b_8ElNZADTlkXm_3XnrFeyE",

table: "closest_leaderboard",

quizTable: "quiz_leaderboard",

top10Table: "top10_leaderboard",

eksikimTable: "eksikim_leaderboard",

fastTable: "fast_attack_leaderboard",

wordleTable: "wordle_leaderboard",

enlerTable: "enler_leaderboard",

penaltyTable: "ters_kose_leaderboard",

logomotifTable: "logomotif_leaderboard",

ikilemTable: "ikilem_leaderboard"

};



function isCloudEnabled() {

return Boolean(CLOUD_CONFIG.url && CLOUD_CONFIG.anonKey);

}



const lockScreen = document.getElementById("lock-screen");

const appContainer = document.getElementById("app-container");

const loginForm = document.getElementById("login-form");

const passwordInput = document.getElementById("password-input");

const loginError = document.getElementById("login-error");

const lockBox = document.getElementById("lock-box");



function checkAuth() {

if (sessionStorage.getItem("backoyun_auth") === "true") {

lockScreen.classList.add("hidden");

appContainer.classList.remove("hidden");

}

}



loginForm.addEventListener("submit", (e) => {

e.preventDefault();

if (passwordInput.value.trim() === SITE_PASSWORD) {

sessionStorage.setItem("backoyun_auth", "true");

loginError.textContent = "";

lockScreen.classList.add("hidden");

appContainer.classList.remove("hidden");

} else {

loginError.textContent = "Hatalı şifre! Tekrar dene.";

lockBox.classList.remove("shake");

void lockBox.offsetWidth;

lockBox.classList.add("shake");

passwordInput.value = "";

}

});



function logout() {

sessionStorage.removeItem("backoyun_auth");

location.reload();

}



checkAuth();



// ==========================================
