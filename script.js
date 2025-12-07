// script.js

// Keys used for storage
const SESSION_KEY = "progress";
const LOCAL_KEY = "score";

const questionsElement = document.getElementById("questions");
const submitBtn = document.getElementById("submit");
const scoreEl = document.getElementById("score");

// Load any saved progress from sessionStorage (object mapping index -> selectedValue)
function loadProgress() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return {}; // no saved progress
    const parsed = JSON.parse(raw);
    // ensure it's an object
    if (typeof parsed === "object" && parsed !== null) return parsed;
    return {};
  } catch (e) {
    return {};
  }
}

// Save progress object to sessionStorage
function saveProgress(progressObj) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(progressObj));
  } catch (e) {
    // ignore storage errors
  }
}

// Load saved score from localStorage (if any) and display
function loadSavedScore() {
  const s = localStorage.getItem(LOCAL_KEY);
  if (s !== null) {
    // show in required format
    scoreEl.textContent = `Your score is ${s} out of ${questions.length}.`;
  }
}

// Display final score and save in localStorage
function displayAndSaveScore(score) {
  scoreEl.textContent = `Your score is ${score} out of ${questions.length}.`;
  try {
    localStorage.setItem(LOCAL_KEY, String(score));
  } catch (e) {
    // ignore
  }
}

// Render questions and choices, checking saved answers if present
function renderQuestions() {
  // Clear container
  questionsElement.innerHTML = "";

  // Load progress (mapping index->choice)
  const progress = loadProgress();

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];

    // question wrapper
    const wrapper = document.createElement("div");
    wrapper.className = "question-block";

    // question text
    const qText = document.createElement("div");
    qText.className = "question-text";
    qText.textContent = q.question;
    wrapper.appendChild(qText);

    // choices container
    const choicesWrap = document.createElement("div");
    choicesWrap.className = "choices";

    for (let j = 0; j < q.choices.length; j++) {
      const choice = q.choices[j];

      const label = document.createElement("label");
      label.style.display = "block";
      label.style.cursor = "pointer";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = `question-${i}`;
      input.value = choice;
      input.dataset.qIndex = String(i);

      // If saved progress has this choice for this question, mark checked
      if (progress.hasOwnProperty(String(i)) && progress[String(i)] === choice) {
        input.checked = true;
      }

      // When user selects, save to sessionStorage
      input.addEventListener("change", function (e) {
        const idx = this.dataset.qIndex;
        const val = this.value;

        const cur = loadProgress();
        cur[idx] = val;
        saveProgress(cur);
      });

      // label text node and append
      const text = document.createTextNode(" " + choice);
      label.appendChild(input);
      label.appendChild(text);

      choicesWrap.appendChild(label);
    }

    wrapper.appendChild(choicesWrap);
    questionsElement.appendChild(wrapper);
  }
}

// Calculate score from current saved progress (or current radios if session empty)
function calculateScore() {
  const progress = loadProgress(); // mapping index->choice
  let score = 0;
  for (let i = 0; i < questions.length; i++) {
    const userChoice = progress.hasOwnProperty(String(i))
      ? progress[String(i)]
      : null;
    if (userChoice !== null && userChoice === questions[i].answer) {
      score += 1;
    }
  }
  return score;
}

// Submit handler
submitBtn.addEventListener("click", function () {
  const score = calculateScore();
  displayAndSaveScore(score);
});

// On page load: render questions, restore saved score if any
(function init() {
  renderQuestions();
  // If localStorage already has a score, display it
  loadSavedScore();
})();
