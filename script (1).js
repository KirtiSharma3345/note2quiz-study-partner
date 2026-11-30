const STOP = new Set(("the a an and or but if of to in on at by for with from as is are was were be been being this that these those it its into than then so such not no can will would should could may might have has had do does did which who whom what when where why how their there they them you your our we he she his her more most some any each other also about over under between during").split(" "));

let questions = [];
let index = 0;
let score = 0;

const $ = (id) => document.getElementById(id);

function show(view) {
  ["input-view", "quiz-view", "result-view"].forEach((v) => ($(v).hidden = v !== view));
}

function normalize(s) {
  return s.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
}

// Turn each sentence into a fill-in-the-blank by hiding its longest key word.
function buildQuestions(text) {
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 5);

  const list = [];
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/);
    let best = -1;
    let bestLen = 3;
    words.forEach((w, i) => {
      const clean = w.replace(/[^A-Za-z0-9]/g, "");
      if (clean.length > bestLen && !STOP.has(clean.toLowerCase())) {
        best = i;
        bestLen = clean.length;
      }
    });
    if (best === -1) continue;
    const answer = words[best].replace(/[^A-Za-z0-9]/g, "");
    words[best] = words[best].replace(answer, "_____");
    list.push({ question: words.join(" "), answer });
  }
  return list.sort(() => Math.random() - 0.5);
}

function showQuestion() {
  const q = questions[index];
  $("progress").textContent = `Question ${index + 1} of ${questions.length}`;
  $("question").textContent = q.question;
  $("answer").value = "";
  $("answer").disabled = false;
  $("feedback").textContent = "";
  $("feedback").className = "";
  $("check").hidden = false;
  $("next").hidden = true;
  $("answer").focus();
}

function checkAnswer() {
  const q = questions[index];
  const correct = normalize($("answer").value) === normalize(q.answer);
  if (correct) score++;
  $("feedback").textContent = correct ? "Correct!" : `Not quite. The answer is "${q.answer}".`;
  $("feedback").className = correct ? "good" : "bad";
  $("answer").disabled = true;
  $("check").hidden = true;
  $("next").hidden = false;
  $("next").textContent = index === questions.length - 1 ? "See score" : "Next";
  $("next").focus();
}

function nextStep() {
  index++;
  if (index >= questions.length) {
    $("score").textContent = `You scored ${score} out of ${questions.length}.`;
    show("result-view");
  } else {
    showQuestion();
  }
}

function start() {
  questions = buildQuestions($("notes").value);
  if (questions.length === 0) {
    $("error").textContent = "Add at least one sentence of 5 or more words.";
    $("error").hidden = false;
    return;
  }
  $("error").hidden = true;
  index = 0;
  score = 0;
  show("quiz-view");
  showQuestion();
}

$("make").addEventListener("click", start);
$("check").addEventListener("click", checkAnswer);
$("next").addEventListener("click", nextStep);
$("again").addEventListener("click", start);
$("edit").addEventListener("click", () => show("input-view"));
$("answer").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  if (!$("check").hidden) checkAnswer();
  else nextStep();
});
