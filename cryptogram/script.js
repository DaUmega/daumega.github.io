/* Cryptogram: decode the hidden quote, one number at a time.
   Numbers are underneath the letters. The same number always means
   the same letter in a puzzle, and the numbers are re-randomized
   every puzzle, so the same quote plays differently next time.
   Tap a number, then tap a guess. A correct guess fills in every
   cell with that number. A wrong guess shows an X on that cell and
   uses one life for the round.
   Difficulty: Easy starts with 3 free letters, 5 lives, 5 hints.
   Medium starts with 2 free letters, 3 lives, 3 hints. Hard starts
   with no free letters, 2 lives, 1 hint. Extreme starts with no
   free letters, 1 life, no hints. A hint reveals one
   letter and does not use a life. When lives run out the round
   locks, and you can Reveal the quote or Retry the same
   quote with new numbers, or try a New puzzle instead. Reveal
   is a choice, not a preview: once you Reveal, Retry is blocked
   for that round. Every new round, including a retry, shuffles
   the numbers again.
   Phrases come from phrases.js (PHRASES, uppercase). To add more,
   add one line to phrases.js, no code change needed here. Falls back
   to a small inline list if PHRASES is missing, so the game still
   works standalone.
   No total score is tracked. Puzzles are dealt from a shuffled deck,
   so no quote repeats until the whole deck has been shown. The total
   number of phrases is never shown. */

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIFFS = {
  easy:    { freebies: 3, lives: 5, hints: 5 },
  medium:  { freebies: 2, lives: 3, hints: 3 },
  hard:    { freebies: 0, lives: 2, hints: 1 },
  extreme: { freebies: 0, lives: 1, hints: 0 },
};
const $ = id => document.getElementById(id);
var S = null;

const FALLBACK = [
  "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG.",
  "A JOURNEY OF A THOUSAND MILES BEGINS WITH A SINGLE STEP.",
  "TO BE OR NOT TO BE, THAT IS THE QUESTION.",
  "THE ONLY THING WE HAVE TO FEAR IS FEAR ITSELF.",
  "KNOWLEDGE IS POWER, AND POWER IS KNOWLEDGE.",
  "TIME IS MONEY, SO SPEND IT WISELY EVERY DAY.",
  "THE EARLY BIRD CATCHES THE WORM EVERY MORNING.",
  "ACTIONS SPEAK LOUDER THAN WORDS IN EVERY CASE.",
  "BETTER LATE THAN NEVER, BUT NEVER LATE IS BETTER.",
  "PRACTICE MAKES PERFECT WHEN YOU PRACTICE EVERY DAY.",
  "THE PEN IS MIGHTIER THAN THE SWORD IN PEACE.",
  "HONESTY IS THE BEST POLICY FOR EVERYONE TODAY.",
];

function getPhrases() {
  if (typeof PHRASES !== "undefined" && Array.isArray(PHRASES) && PHRASES.length) {
    return PHRASES.filter(p => typeof p === "string" && p.trim().length >= 10);
  }
  return FALLBACK;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

/* Random code, plain letter -> number 1 to 26, shuffled every puzzle. */
function makeCode() {
  const numbers = shuffle(Array.from({ length: 26 }, (_, i) => i + 1));
  const code = {};
  ALPHABET.split("").forEach((plain, i) => { code[plain] = numbers[i]; });
  return code;
}

function truePlain(num) {
  for (const plain of ALPHABET) {
    if (S.code[plain] === num) return plain;
  }
  return null;
}

function codeNumbers() {
  const out = [];
  for (const ch of S.phrase) {
    if (/[A-Z]/.test(ch) && !out.includes(S.code[ch])) out.push(S.code[ch]);
  }
  return out;
}

function newDeck(n) {
  return shuffle(Array.from({ length: n }, (_, i) => i));
}

function applyFreebies() {
  const n = DIFFS[S.difficulty].freebies;
  const picks = shuffle(codeNumbers()).slice(0, n);
  for (const num of picks) S.guess[num] = truePlain(num);
}

function loadCurrentPuzzle(keepCode) {
  const phrases = getPhrases();
  if (!S || !Array.isArray(S.deck) || S.deck.length !== phrases.length) {
    S = S || {};
    S.deck = newDeck(phrases.length);
    S.deckPos = 0;
  }
  S.phrase = phrases[S.deck[S.deckPos]];
  if (!keepCode) S.code = makeCode();
  S.guess = {};
  S.xNum = null;
  S.wrong = 0;
  S.maxWrong = DIFFS[S.difficulty].lives;
  S.hintsLeft = DIFFS[S.difficulty].hints;
  S.done = false;
  S.won = false;
  S.failed = false;
  S.revealed = false;
  applyFreebies();
  const numbers = codeNumbers();
  S.selected = numbers.length ? numbers[0] : null;
  renderAll();
  setStatus("");
}

function newPuzzle() {
  const phrases = getPhrases();
  S.deckPos++;
  let reshuffled = false;
  if (S.deckPos >= S.deck.length) {
    S.deck = newDeck(phrases.length);
    S.deckPos = 0;
    reshuffled = true;
  }
  loadCurrentPuzzle(false);
  setStatus(reshuffled ? "Deck reshuffled." : "", reshuffled ? "info" : undefined);
}

function retryPuzzle() {
  if (!S || !S.failed || S.revealed) return;
  loadCurrentPuzzle(false);
  setStatus("Same quote, new numbers. Lives and hints are full again.", "info");
}

function setStatus(m, kind) {
  const el = $("status");
  el.textContent = m;
  el.classList.remove("win", "info", "lose");
  if (kind) el.classList.add(kind);
  if (S && S.done && S.won) el.classList.add("win");
}

function checkWin() {
  if (codeNumbers().every(n => S.guess[n] === truePlain(n))) {
    S.done = true;
    S.won = true;
    renderAll();
    setStatus("Solved! The quote was: " + S.phrase, "win");
    return true;
  }
  return false;
}

function endRoundOutOfTries() {
  S.done = true;
  S.won = false;
  S.failed = true;
  S.xNum = null;
  renderAll();
  setStatus("Out of lives. Reveal the quote, retry this puzzle, or try a new one.", "lose");
}

/* --- input --- */
function guessLetter(ch) {
  if (!S || S.done) return;
  ch = (ch || "").toUpperCase();
  if (!/^[A-Z]$/.test(ch)) return;
  if (S.selected === null || S.selected === undefined) {
    setStatus("Tap a number in the puzzle first, then tap your guess.", "info");
    return;
  }
  const num = S.selected;
  if (S.guess[num] === ch) {
    setStatus(num + " is already " + ch + ". Use CLR to clear it.", "info");
    return;
  }
  for (const n of Object.keys(S.guess)) {
    if (Number(n) !== num && S.guess[n] === ch) {
      setStatus(ch + " is already used for " + n + ", so it cannot be " + num + ". No life used.", "info");
      return;
    }
  }
  if (ch === truePlain(num)) {
    S.guess[num] = ch;
    S.xNum = null;
    setStatus("");
    checkWin();
    renderAll();
    return;
  }
  S.wrong++;
  S.xNum = num;
  if (S.wrong >= S.maxWrong) {
    endRoundOutOfTries();
    return;
  }
  setStatus("Wrong. " + num + " is not " + ch + ". " + (S.maxWrong - S.wrong) + " lives left.", "info");
  renderAll();
}

function clearSelected() {
  if (!S || S.done || S.selected === null || S.selected === undefined) return;
  if (S.xNum === S.selected) {
    S.xNum = null;
    setStatus("Cleared the X on " + S.selected + ".");
    renderAll();
    return;
  }
  if (S.guess[S.selected]) {
    delete S.guess[S.selected];
    S.xNum = null;
    setStatus("Cleared " + S.selected + ".");
    renderAll();
  } else {
    setStatus(S.selected + " has no guess to clear.", "info");
  }
}

function moveSelection(dir) {
  if (!S || S.done) return;
  const numbers = codeNumbers();
  if (!numbers.length) return;
  let i = numbers.indexOf(S.selected);
  if (i < 0) i = 0;
  else i = (i + dir + numbers.length) % numbers.length;
  S.selected = numbers[i];
  S.xNum = null;
  renderAll();
}

function hint() {
  if (!S || S.done) return;
  if (S.hintsLeft <= 0) {
    setStatus("No hints left on this difficulty.", "info");
    return;
  }
  const unsolved = codeNumbers().filter(n => S.guess[n] !== truePlain(n));
  if (!unsolved.length) return;
  const num = unsolved[(Math.random() * unsolved.length) | 0];
  S.guess[num] = truePlain(num);
  S.xNum = null;
  S.hintsLeft--;
  if (!checkWin()) {
    setStatus("Hint: " + num + " is " + truePlain(num) + ". No life used.", "info");
    renderAll();
  }
}

function reveal() {
  if (!S || S.won || S.revealed) return;
  if (S.done && !S.failed) return;
  for (const n of codeNumbers()) S.guess[n] = truePlain(n);
  S.xNum = null;
  S.done = true;
  S.won = false;
  S.revealed = true;
  renderAll();
  setStatus("Revealed. This puzzle does not count as a win.");
}

/* --- rendering --- */
function renderPuzzle() {
  const p = $("puzzle");
  p.innerHTML = "";
  const words = S.phrase.split(" ");
  for (const word of words) {
    const w = document.createElement("span");
    w.className = "word";
    for (const ch of word) {
      if (/[A-Z]/.test(ch)) {
        const num = S.code[ch];
        const b = document.createElement("button");
        b.className = "cell";
        b.type = "button";
        b.setAttribute("aria-label", "number " + num);
        if (S.guess[num]) b.classList.add("filled");
        if (S.xNum === num) b.classList.add("x");
        if (!S.done && S.selected === num) b.classList.add("selected");
        else if (!S.done && S.selected !== null && S.selected !== undefined && S.guess[S.selected] && S.guess[num] === S.guess[S.selected]) b.classList.add("same");
        if (S.done && (S.won || S.revealed)) b.classList.add("done");
        const g = document.createElement("span");
        g.className = "guess";
        g.textContent = S.xNum === num ? "X" : (S.guess[num] || "");
        const c = document.createElement("span");
        c.className = "num";
        c.textContent = num;
        b.appendChild(g); b.appendChild(c);
        b.addEventListener("click", () => {
          if (S.done) return;
          S.selected = num;
          S.xNum = null;
          renderAll();
        });
        w.appendChild(b);
      } else {
        const s = document.createElement("span");
        s.className = "punct";
        s.textContent = ch;
        w.appendChild(s);
      }
    }
    p.appendChild(w);
  }
}

function renderKbd() {
  const kb = $("kbd");
  kb.innerHTML = "";
  const rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
  const used = {};
  for (const n of Object.keys(S.guess)) used[S.guess[n]] = true;
  rows.forEach((row, ri) => {
    const div = document.createElement("div");
    div.className = "krow";
    if (ri === 2) {
      const clr = document.createElement("button");
      clr.className = "kkey wide"; clr.textContent = "CLR";
      clr.disabled = S.done;
      clr.addEventListener("click", clearSelected);
      div.appendChild(clr);
    }
    for (const ch of row) {
      const b = document.createElement("button");
      b.className = "kkey";
      b.textContent = ch;
      b.disabled = S.done;
      if (used[ch]) b.classList.add("used");
      b.addEventListener("click", () => guessLetter(ch));
      div.appendChild(b);
    }
    if (ri === 2) {
      const del = document.createElement("button");
      del.className = "kkey wide"; del.textContent = "DEL";
      del.disabled = S.done;
      del.addEventListener("click", clearSelected);
      div.appendChild(del);
    }
    kb.appendChild(div);
  });
}

function renderAll() {
  renderPuzzle();
  renderKbd();
  $("tries").textContent = S.done
    ? (S.won ? "Solved!" : (S.revealed ? "Revealed." : (S.failed ? "Out of lives." : "Revealed.")))
    : "Lives: " + "❤️".repeat(S.maxWrong - S.wrong) + "  Hints: " + S.hintsLeft;
  $("hintBtn").disabled = S.done || S.hintsLeft <= 0;
  $("retryBtn").disabled = !S.failed || S.revealed;
  $("revealBtn").disabled = S.won || S.revealed || (S.done && !S.failed);
  document.querySelectorAll("#diffSeg button").forEach(b => {
    b.classList.toggle("on", b.dataset.diff === S.difficulty);
  });
  if (S.done) {
    setStatus(S.won
      ? "Solved! The quote was: " + S.phrase
      : (S.revealed
        ? "Revealed. This puzzle does not count as a win."
        : (S.failed
          ? "Out of lives. Reveal the quote, retry this puzzle, or try a new one."
          : "Revealed. This puzzle does not count as a win.")));
  }
}

/* --- wiring --- */
function setDifficulty(diff) {
  if (!DIFFS[diff] || !S) return;
  if (diff === S.difficulty) return;
  S.difficulty = diff;
  newPuzzle();
}

function init() {
  S = { difficulty: "medium", deck: null, deckPos: 0 };
  $("goBackBtn").addEventListener("click", () => {
    if (history.length > 1) history.back();
    else location.href = "../games.html";
  });
  $("newBtn").addEventListener("click", () => newPuzzle());
  $("retryBtn").addEventListener("click", retryPuzzle);
  $("hintBtn").addEventListener("click", hint);
  $("revealBtn").addEventListener("click", reveal);
  document.querySelectorAll("#diffSeg button").forEach(b => {
    b.addEventListener("click", () => setDifficulty(b.dataset.diff));
  });
  document.addEventListener("keydown", e => {
    if (/^[a-zA-Z]$/.test(e.key)) guessLetter(e.key);
    else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); clearSelected(); }
    else if (e.key === "ArrowRight") moveSelection(1);
    else if (e.key === "ArrowLeft") moveSelection(-1);
  });
  loadCurrentPuzzle(false);
}

document.addEventListener("DOMContentLoaded", init);
