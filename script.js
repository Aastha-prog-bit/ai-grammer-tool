// ------------------- DOM ELEMENTS -------------------
const input = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const chatBox = document.getElementById("chatBox");
const stopVoiceBtn = document.getElementById("stopVoiceBtn");
const copyChatBtn = document.getElementById("copyChatBtn");
const langSelect = document.querySelector(".lang-select");
const themeToggle = document.getElementById("themeToggle");
const voiceBtn = document.getElementById("voiceBtn");

// ------------------- DARK/LIGHT MODE -------------------
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// ------------------- ADD MESSAGE -------------------
function addMessage(text, type) {
  const msg = document.createElement("div");
  msg.classList.add("message", type);
  msg.textContent = text.replace(/\*/g, ""); // remove all *
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ------------------- AI SPEECH -------------------
function speak(text) {
  if (!window.speechSynthesis) return;

  if (speechSynthesis.speaking) speechSynthesis.cancel();

  const utter = new SpeechSynthesisUtterance(text.replace(/\*/g, ""));
  const lang = langSelect.value;

  if (lang === "English") utter.lang = "en-US";
  else if (lang === "Hindi") utter.lang = "hi-IN";
  else if (lang === "French") utter.lang = "fr-FR";
  else if (lang === "Spanish") utter.lang = "es-ES";
  else utter.lang = "en-US";

  speechSynthesis.speak(utter);
}

// ------------------- SEND MESSAGE -------------------
async function sendMessage() {
  const text = input.value.trim();
  if (!text) return;

  addMessage(text, "user");
  input.value = "";

  try {
    const res = await fetch("http://localhost:5000/improve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    const data = await res.json();
    const aiText = data.result || "AI error";
    addMessage(aiText, "ai");
    speak(aiText);

  } catch (err) {
    addMessage("Server error. Please try again.", "ai");
    console.error(err);
  }
}

// ------------------- BUTTON EVENTS -------------------
sendBtn.addEventListener("click", sendMessage);
input.addEventListener("keydown", (e) => { if (e.key === "Enter") sendMessage(); });

stopVoiceBtn.addEventListener("click", () => { if (speechSynthesis.speaking) speechSynthesis.cancel(); });

// Copy chat button
copyChatBtn.addEventListener("click", () => {
  let chatText = "";
  document.querySelectorAll(".chat-box .message").forEach(msg => {
    chatText += msg.textContent + "\n";
  });
  navigator.clipboard.writeText(chatText).then(() => {
    alert("Chat copied to clipboard!");
  });
});

// Optional: Voice input button (requires browser support for SpeechRecognition)
voiceBtn.addEventListener("click", () => {
  if (!("webkitSpeechRecognition" in window)) {
    alert("Your browser does not support voice input.");
    return;
  }
  const recognition = new webkitSpeechRecognition();
  recognition.lang = langSelect.value === "Hindi" ? "hi-IN" : "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.start();

  recognition.onresult = (event) => {
    const voiceText = event.results[0][0].transcript;
    input.value = voiceText;
  };
});
