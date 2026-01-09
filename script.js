// --- 1. SESSION & RESET LOGIC ---
function initializeUserSession() {
    // If no session flag exists, treat as a new user and reset progress
    if (!localStorage.getItem('nexoraActiveSession')) {
        localStorage.removeItem('nexoraProgress'); 
        localStorage.setItem('nexoraActiveSession', 'true');
    }
}

// --- 2. DARK MODE & THEME MEMORY ---
function applyTheme() {
    const toggleBtn = document.getElementById("toggleMode");
    const savedTheme = localStorage.getItem('theme');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark');
        if (toggleBtn) toggleBtn.textContent = "☀️";
    }

    if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark");
            const isDark = document.body.classList.contains("dark");
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
            toggleBtn.textContent = isDark ? "☀️" : "🌙";
        });
    }
}

// --- 3. USER PERSONALIZATION ---
function updateAllNames() {
    const savedName = localStorage.getItem('nexoraUserName') || "Explorer";
    const display = document.getElementById('userDisplay');
    const headerTitle = document.querySelector('.levels-header h2');
    
    if (display) display.textContent = `Hello, ${savedName}!`;
    if (headerTitle) headerTitle.textContent = `Welcome back, ${savedName}!`;
}

// --- 4. THE IMPROVED VOICE SYSTEM ---
let preferredVoice = null;
function setBetterVoice() {
    const voices = window.speechSynthesis.getVoices();
    preferredVoice = voices.find(v => v.name.includes('Google UK English Female')) ||
                     voices.find(v => v.name.includes('Google US English')) ||
                     voices.find(v => v.lang.includes('en-GB')) || 
                     voices[0];
}
window.speechSynthesis.onvoiceschanged = setBetterVoice;

function speakText(text, rate = 0.8) {
    window.speechSynthesis.cancel(); 
    const msg = new SpeechSynthesisUtterance(text);
    if (preferredVoice) msg.voice = preferredVoice;
    msg.rate = rate; 
    msg.pitch = 1.1; 
    window.speechSynthesis.speak(msg);
}

// --- 5. PROGRESS SAVING ---
function saveLevelProgress(levelName, score) {
    let progressData = JSON.parse(localStorage.getItem('nexoraProgress')) || {};
    if (score > (progressData[levelName] || 0)) {
        progressData[levelName] = score;
        localStorage.setItem('nexoraProgress', JSON.stringify(progressData));
    }
}

// --- 6. DASHBOARD UPDATE (LEVELS PAGE) ---
const LEVEL_ORDER = [
    "Letter Friends", 
    "Sound Awareness", 
    "Letter Rush", 
    "Memory Game", 
    "Word Building", 
    "Story"
];

function updateLevelsDashboard() {
    const progressData = JSON.parse(localStorage.getItem('nexoraProgress')) || {};
    const cards = document.querySelectorAll('.card');
    
    cards.forEach((card) => {
        const titleElement = card.querySelector('h3');
        if (!titleElement) return;

        const levelName = titleElement.textContent.trim();
        const currentIndex = LEVEL_ORDER.indexOf(levelName);
        const score = progressData[levelName] || 0;
        
        const bar = card.querySelector('.progress span');
        const badge = card.querySelector('.lock-badge');

        if (bar) bar.style.width = `${score}%`;

        // Logic: Unlocked if it's the first level OR the previous level score is >= 50%
        let isUnlocked = (currentIndex === 0) || (progressData[LEVEL_ORDER[currentIndex - 1]] >= 50);

        if (isUnlocked) {
            card.classList.add('clickable');
            card.style.opacity = '1';
            card.style.pointerEvents = 'auto';
            if (badge) {
                badge.textContent = score >= 100 ? "✅ COMPLETED" : "OPEN ✨";
                badge.style.background = "#5fa9a0";
            }
        } else {
            card.classList.remove('clickable');
            card.style.opacity = '0.6';
            card.style.pointerEvents = 'none';
            if (badge) {
                badge.textContent = "LOCKED 🔒";
                badge.style.background = "#ccc";
            }
        }
    });
}

// --- 7. INITIALIZE ---
document.addEventListener('DOMContentLoaded', () => {
    initializeUserSession();
    applyTheme();
    updateAllNames();
    if (document.querySelector('.cards-container')) updateLevelsDashboard();

    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('mouseenter', () => {
            const text = link.innerText.replace(/[🏠📚🏆⚙️]/g, '').trim();
            speakText(text, 1.2);
        });
    });
});