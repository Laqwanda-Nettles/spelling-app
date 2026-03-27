const wordInput = document.getElementById("wordInput");
const loadWordsButton = document.getElementById("loadWordsButton");
const demoWordsButton = document.getElementById("demoWordsButton");
const wordList = document.getElementById("wordList");
const wordCountPill = document.getElementById("wordCountPill");
const listenButton = document.getElementById("listenButton");
const hintButton = document.getElementById("hintButton");
const answerInput = document.getElementById("answerInput");
const checkButton = document.getElementById("checkButton");
const nextButton = document.getElementById("nextButton");
const feedback = document.getElementById("feedback");
const hint = document.getElementById("hint");
const encouragement = document.getElementById("encouragement");
const plant = document.getElementById("plant");
const starCount = document.getElementById("starCount");
const roundCount = document.getElementById("roundCount");
const streakCount = document.getElementById("streakCount");

const demoWords = [
  "because",
  "friend",
  "beautiful",
  "school",
  "animal",
  "purple",
  "rainbow",
  "laughter"
];

const praiseMessages = [
  "Fantastic spelling. Your garden is glowing.",
  "You did it. Another happy sprout is growing.",
  "Super job. That word was spelled just right.",
  "Amazing work. You earned a bright new star."
];

const encouragementMessages = [
  "Take your time and listen again if you need to.",
  "You are learning one sound at a time.",
  "Every try helps your spelling get stronger.",
  "A careful guess is a brave guess."
];

const state = {
  words: [],
  results: [],
  currentIndex: 0,
  stars: 0,
  rounds: 0,
  streak: 0,
  currentWordSpoken: false
};

function normalizeWords(text) {
  return text
    .split(/[\n,]+/)
    .map((word) => word.trim())
    .filter(Boolean)
    .map((word) => word.replace(/[^a-zA-Z'-]/g, ""))
    .filter(Boolean);
}

function shuffle(items) {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }

  return copy;
}

function updateScoreboard() {
  starCount.textContent = state.stars;
  roundCount.textContent = state.rounds;
  streakCount.textContent = state.streak;
}

function renderWordBank() {
  wordList.innerHTML = "";
  wordCountPill.textContent = `${state.words.length} word${state.words.length === 1 ? "" : "s"}`;

  state.words.forEach((word, index) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    const status = document.createElement("span");
    const result = state.results[index];

    label.textContent = word;
    status.className = "word-status";

    if (result === "correct") {
      status.textContent = "Bloomed";
      status.dataset.status = "correct";
    } else if (result === "retry") {
      status.textContent = "Try again";
      status.dataset.status = "retry";
    } else if (index === state.currentIndex) {
      status.textContent = "Up next";
      status.dataset.status = "current";
    } else {
      status.textContent = "Ready";
      status.dataset.status = "ready";
    }

    item.append(label, status);
    wordList.append(item);
  });
}

function getCurrentWord() {
  return state.words[state.currentIndex];
}

function showFeedback(message, tone) {
  feedback.textContent = message;
  feedback.className = `feedback ${tone}`;
}

function updatePlant() {
  if (state.stars >= 5) {
    plant.className = "plant plant-bloom";
    encouragement.textContent = "Your flower garden is blooming. Keep going, spelling star.";
    return;
  }

  if (state.stars >= 1) {
    plant.className = "plant plant-sprout";
    encouragement.textContent = "Your sprout is growing. Correct words help it stretch taller.";
    return;
  }

  plant.className = "plant plant-seed";
  encouragement.textContent = "Every great garden starts with one tiny seed.";
}

function speakWord(word, withPrompt = true) {
  if (!word) {
    showFeedback("Load some study words first, then listen to one.", "neutral");
    return;
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.rate = 0.85;
    utterance.pitch = 1.15;
    utterance.lang = "en-US";
    window.speechSynthesis.speak(utterance);
  } else {
    showFeedback(`Spell this word: "${word}".`, "neutral");
  }

  state.currentWordSpoken = true;

  if (withPrompt) {
    showFeedback("Listen carefully, then type the word you heard.", "neutral");
  }
}

function showCurrentWordPrompt() {
  const word = getCurrentWord();

  answerInput.value = "";
  hint.hidden = true;
  hint.textContent = "";

  if (!word) {
    showFeedback("Add some words or try the demo list to begin playing.", "neutral");
    encouragement.textContent = "Load some words to start your garden adventure.";
    return;
  }

  showFeedback("Press listen to hear the next spelling word.", "neutral");
}

function setWords(words) {
  state.words = shuffle(words);
  state.results = state.words.map(() => "ready");
  state.currentIndex = 0;
  state.stars = 0;
  state.rounds = 0;
  state.streak = 0;
  state.currentWordSpoken = false;
  updateScoreboard();
  updatePlant();
  renderWordBank();
  showCurrentWordPrompt();
}

function buildHint(word) {
  if (word.length <= 2) {
    return `Hint: the word starts with "${word[0] || ""}".`;
  }

  return `Hint: it starts with "${word[0]}" and ends with "${word[word.length - 1]}".`;
}

function moveToNextWord() {
  if (!state.words.length) {
    showFeedback("Add some study words before moving to the next word.", "neutral");
    return;
  }

  hint.hidden = true;
  hint.textContent = "";
  state.currentIndex = (state.currentIndex + 1) % state.words.length;
  state.currentWordSpoken = false;
  renderWordBank();
  showCurrentWordPrompt();
}

loadWordsButton.addEventListener("click", () => {
  const words = normalizeWords(wordInput.value);

  if (!words.length) {
    showFeedback("Please type at least one study word to get started.", "error");
    return;
  }

  setWords(words);
});

demoWordsButton.addEventListener("click", () => {
  wordInput.value = demoWords.join("\n");
  setWords(demoWords);
});

listenButton.addEventListener("click", () => {
  speakWord(getCurrentWord());
});

hintButton.addEventListener("click", () => {
  const word = getCurrentWord();

  if (!word) {
    showFeedback("Load words first so I can give you a hint.", "neutral");
    return;
  }

  hint.hidden = false;
  hint.textContent = buildHint(word);
});

checkButton.addEventListener("click", () => {
  const currentWord = getCurrentWord();
  const answer = answerInput.value.trim();

  if (!currentWord) {
    showFeedback("Load some study words before checking an answer.", "error");
    return;
  }

  if (!state.currentWordSpoken) {
    speakWord(currentWord, false);
  }

  if (!answer) {
    showFeedback("Type your spelling guess in the box first.", "error");
    return;
  }

  state.rounds += 1;

  if (answer.toLowerCase() === currentWord.toLowerCase()) {
    state.stars += 1;
    state.streak += 1;
    state.results[state.currentIndex] = "correct";
    updateScoreboard();
    updatePlant();
    renderWordBank();
    showFeedback(praiseMessages[(state.stars - 1) % praiseMessages.length], "success");
    window.setTimeout(() => {
      if (answerInput.value.trim().toLowerCase() === currentWord.toLowerCase()) {
        moveToNextWord();
      }
    }, 1200);
  } else {
    state.streak = 0;
    state.results[state.currentIndex] = "retry";
    updateScoreboard();
    renderWordBank();
    showFeedback(`Nice try. The correct spelling is "${currentWord}".`, "error");
    encouragement.textContent = encouragementMessages[state.rounds % encouragementMessages.length];
  }
});

nextButton.addEventListener("click", () => {
  moveToNextWord();
});

answerInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    checkButton.click();
  }
});

updateScoreboard();
updatePlant();
renderWordBank();
showCurrentWordPrompt();
