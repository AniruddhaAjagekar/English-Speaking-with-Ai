let correct = 0, errors = 0, total = 0, voices = [], intervalId;

const prompts = [
  "What did you do today?",
  "Tell me about your favorite book.",
  "How do you spend your weekends?",
  "Describe a place you visited recently.",
  "What are your goals for this year?"
];

window.speechSynthesis.onvoiceschanged = () => {
  voices = speechSynthesis.getVoices();
  const select = document.getElementById("voiceSelect");
  select.innerHTML = "";
  voices.forEach((voice, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = `${voice.name} (${voice.lang})`;
    select.appendChild(opt);
  });
};

function speakText(text, callback) {
  const utterance = new SpeechSynthesisUtterance(text);
  const index = document.getElementById("voiceSelect").value;
  if (voices[index]) utterance.voice = voices[index];
  utterance.lang = "en-US";
  utterance.pitch = 1;
  utterance.rate = 1;
  if (callback) utterance.onend = callback;
  speechSynthesis.speak(utterance);
}

function startScheduledInteraction() {
  const interval = parseInt(document.getElementById("intervalTime").value) * 1000;
  clearInterval(intervalId);

  intervalId = setInterval(() => {
    const prompt = prompts[Math.floor(Math.random() * prompts.length)];
    document.getElementById("ai-question").textContent = prompt;
    speakText(prompt, () => startListening());
  }, interval);

  const firstPrompt = prompts[Math.floor(Math.random() * prompts.length)];
  document.getElementById("ai-question").textContent = firstPrompt;
  speakText(firstPrompt, () => startListening());
}

function startListening() {
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.lang = "en-US";
  recognition.start();

  recognition.onresult = function (event) {
    const spokenText = event.results[0][0].transcript.trim();
    document.getElementById("spoken-text").textContent = spokenText;
    fetchCorrection(spokenText);
  };
}

function fetchCorrection(sentence) {
  total++;
  fetch("https://api.languagetool.org/v2/check", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      text: sentence,
      language: "en-US"
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.matches.length > 0) {
        errors++;
        const firstMatch = data.matches[0];
        const replacement = firstMatch.replacements[0]?.value || "No suggestion available.";
        document.getElementById("grammar-feedback").textContent = "❌ Incorrect sentence detected.";
        document.getElementById("grammar-feedback").style.color = "red";
        document.getElementById("corrected-sentence").textContent = `✔️ Suggested correction: ${replacement}`;
        speakText(`Incorrect. Try saying: ${replacement}`);
      } else {
        correct++;
        document.getElementById("grammar-feedback").textContent = "✅ Correct sentence!";
        document.getElementById("grammar-feedback").style.color = "green";
        document.getElementById("corrected-sentence").textContent = "";
        speakText("Great job! Your sentence is correct.");
      }

      document.getElementById("correct-count").textContent = correct;
      document.getElementById("error-count").textContent = errors;
      document.getElementById("total-count").textContent = total;
    });
}