const tools = [
  { name: "QR Code Generator",   desc: "Generate QR codes for anything and download. No ads, no bloat, all frontend.",                                        link: "qrMaker/index.html" },
  { name: "Period Tracker",       desc: "Track your cycle with full import/export. All data stays locally on your device.",                                   link: "ptracker/index.html" },
  { name: "Loan Calculator",      desc: "Calculate payments, interest, and amortization schedules with optional extra payments.",                             link: "loanCalculator/index.html" },
  { name: "Travel Tracker",       desc: "Mark countries, states, provinces, and cities visited on an interactive world map.",                              link: "travelTracker/index.html" },
  { name: "P2PChat",             desc: "Encrypted peer-to-peer chatroom, file sharing, video streaming. No data saved anywhere.",                             link: "https://peerlive.duckdns.org" },
];

const games = [
  { name: "Dice Roller", desc: "Roll any combo of d4-d100 dice. Tap to add/remove, Space to roll. Pool saves locally.", link: "dice/index.html"},
  { name: "Crosswords & Fill-ins", desc: "In-browser crossword and fill-in puzzles with difficulty levels and license-plate fill-ins. Progress saves locally.", link: "crosswords/index.html" },
  { name: "Sudoku", desc: "In-browser Sudoku with 4 difficulty levels, guaranteed unique solutions, and hint/check tools. Progress saves locally.", link: "sudoku/index.html"},
  { name: "Wordle", desc: "Guess the hidden word in 6 tries. 4 difficulty levels by word length, keyboard included. Progress saves locally.", link: "wordle/index.html"},
  { name: "Snake", desc: "Classic Snake. 20x20 by default, custom size and speed, arrows, WASD, swipe, and D-pad. Best score saves locally.", link: "snake/index.html"},
  { name: "Memory Match", desc: "Flip pairs to match. 4x4 by default, custom grids, moves and timer, best moves per grid size saves locally.", link: "memory/index.html"},
  { name: "Hangman", desc: "Guess the word in 6 wrong guesses. The word can be any length, on-screen keyboard. Wins and losses save locally.", link: "hangman/index.html"},
  { name: "Cryptogram", desc: "Decode the hidden quote. Numbers 1-26 under the letters, same number always means the same letter. 4 difficulties, lives and hints.", link: "cryptogram/index.html" },
  { name: "2048", desc: "Slide tiles as long as you can. Arrow keys, WASD, and swipe. Score and best save locally.", link: "2048/index.html"},
  { name: "Minesweeper", desc: "Classic Minesweeper. Beginner, Intermediate, and Expert, first click always safe. Best times save locally.", link: "minesweeper/index.html"},
];

function renderCards(items, listId) {
  const list = document.getElementById(listId);
  if (!list) return;
  items.forEach(({ name, desc, link }) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `<h2>${name}</h2><p>${desc}</p><button>Open</button>`;
    card.querySelector("button").addEventListener("click", () => window.location.href = link);
    list.appendChild(card);
  });
}

// Each page has only its own list; render whichever exists.
renderCards(tools, "toolList");
renderCards(games, "gameList");

document.getElementById("year").textContent = new Date().getFullYear();

function makeCopyBtn(btnId, displayId, feedbackId) {
  document.getElementById(btnId).addEventListener("click", () => {
    const addr = document.getElementById(displayId).textContent.trim();
    const btn  = document.getElementById(btnId);
    const fb   = document.getElementById(feedbackId);
    navigator.clipboard.writeText(addr).then(() => {
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = btnId === "copyBTC" ? "Copy BTC" : "Copy XMR"; }, 3000);
    }).catch(() => { fb.textContent = "Copy failed - please copy manually."; });
  });
}

makeCopyBtn("copyBTC", "btcDisplay", "copyBTCFeedback");
makeCopyBtn("copyXMR", "xmrDisplay", "copyXMRFeedback");
