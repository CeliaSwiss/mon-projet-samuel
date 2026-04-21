const messageEl = document.getElementById("message");
const buttonsContainer = document.getElementById("buttonsContainer");
const screenTitle = document.getElementById("screenTitle");
const speakBtn = document.getElementById("speakBtn");
const keyboardToggleBtn = document.getElementById("keyboardToggleBtn");
const keyboardSection = document.getElementById("keyboardSection");
const keyboardContainer = document.getElementById("keyboardContainer");
const backBtn = document.getElementById("backBtn");
const clearBtn = document.getElementById("clearBtn");

const history = [];
let currentScreen = "home";
let lastTapTime = 0;
let keyboardVisible = false;

const keyboardKeys = [
  "Q", "W", "E", "R", "T", "Z",
  "U", "I", "O", "P",
  "A", "S", "D", "F", "G", "H",
  "J", "K", "L",
  "Y", "X", "C", "V", "B", "N", "M"
];

const screens = {
  home: {
    title: "Choisir une catégorie",
    buttons: [
      { label: "Besoins", action: () => goTo("needs") },
      { label: "Douleur / inconfort", action: () => goTo("pain") },
      { label: "Réponses", action: () => goTo("answers") },
      { label: "Personnes", action: () => goTo("people") },
      { label: "Actions", action: () => goTo("actions") },
      { label: "Phrase urgente", action: () => appendMessage("J’ai besoin d’aide maintenant") }
    ]
  },

  needs: {
    title: "Besoins",
    buttons: [
      { label: "J’ai soif", text: "J’ai soif" },
      { label: "J’ai faim", text: "J’ai faim" },
      { label: "Toilettes", text: "Je veux aller aux toilettes" },
      { label: "Je suis fatigué", text: "Je suis fatigué" },
      { label: "J’ai besoin d’aide", text: "J’ai besoin d’aide" },
      { label: "Retour accueil", action: () => goTo("home") }
    ]
  },

  pain: {
    title: "Douleur / inconfort",
    buttons: [
      { label: "J’ai mal", text: "J’ai mal" },
      { label: "Doucement", text: "Doucement" },
      { label: "Stop", text: "Stop" },
      { label: "Je ne me sens pas bien", text: "Je ne me sens pas bien" },
      { label: "Ça me gêne", text: "Ça me gêne" },
      { label: "Retour accueil", action: () => goTo("home") }
    ]
  },

  answers: {
    title: "Réponses",
    buttons: [
      { label: "Bonjour", text: "Bonjour" },
	  { label: "Oui", text: "Oui" },
      { label: "Non", text: "Non" },
      { label: "Merci", text: "Merci" },
      { label: "Encore", text: "Encore" },
      { label: "S’il te plaît", text: "S’il te plaît" },
      { label: "Retour accueil", action: () => goTo("home") }
    ]
  },

  people: {
    title: "Personnes",
    buttons: [
      { label: "Bruno", text: "Bruno" },
      { label: "Toi", text: "Toi" },
      { label: "Retour accueil", action: () => goTo("home") }
    ]
  },

  actions: {
    title: "Actions",
    buttons: [
      { label: "Ici", text: "Ici" },
      { label: "Maintenant", text: "Maintenant" },
      { label: "Viens", text: "Viens" },
      { label: "Attends", text: "Attends" },
      { label: "Aide-moi", text: "Aide-moi" },
      { label: "Retour accueil", action: () => goTo("home") }
    ]
  }
};

function getMessage() {
  return messageEl.textContent === "..." ? "" : messageEl.textContent;
}

function updateMessage(text) {
  messageEl.textContent = text && text.trim() !== "" ? text : "...";
}

function appendMessage(text) {
  history.push({
    screen: currentScreen,
    message: getMessage()
  });

  const current = getMessage();
  const newMessage = current ? `${current} ${text}` : text;
  updateMessage(newMessage);
}

function appendRaw(text) {
  history.push({
    screen: currentScreen,
    message: getMessage()
  });

  const current = getMessage();
  updateMessage(current + text);
}

function removeLastCharacter() {
  history.push({
    screen: currentScreen,
    message: getMessage()
  });

  const current = getMessage();
  if (!current) return;
  updateMessage(current.slice(0, -1));
}

function speakMessage() {
  const text = getMessage().trim();
  if (!text) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "fr-CH";
  utterance.rate = 0.95;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function safeTap(callback) {
  const now = Date.now();
  if (now - lastTapTime < 350) return;
  lastTapTime = now;
  callback();
}

function goTo(screenName) {
  currentScreen = screenName;
  renderScreen();
}

function renderScreen() {
  const screen = screens[currentScreen];
  screenTitle.textContent = screen.title;
  buttonsContainer.innerHTML = "";

  screen.buttons.forEach((item) => {
    const button = document.createElement("button");
    button.textContent = item.label;

    button.addEventListener("click", () => {
      safeTap(() => {
        if (item.action) {
          item.action();
        } else if (item.text) {
          appendMessage(item.text);
        }
      });
    });

    buttonsContainer.appendChild(button);
  });
}

function renderKeyboard() {
  keyboardContainer.innerHTML = "";

  keyboardKeys.forEach((key) => {
    const button = document.createElement("button");
    button.textContent = key;
    button.className = "keyboard-key";

    button.addEventListener("click", () => {
      safeTap(() => {
        appendRaw(key);
      });
    });

    keyboardContainer.appendChild(button);
  });

  const spaceBtn = document.createElement("button");
  spaceBtn.textContent = "Espace";
  spaceBtn.className = "keyboard-key wide";
  spaceBtn.addEventListener("click", () => {
    safeTap(() => {
      appendRaw(" ");
    });
  });
  keyboardContainer.appendChild(spaceBtn);

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "⌫";
  deleteBtn.className = "keyboard-key";
  deleteBtn.addEventListener("click", () => {
    safeTap(() => {
      removeLastCharacter();
    });
  });
  keyboardContainer.appendChild(deleteBtn);
}

function toggleKeyboard() {
  keyboardVisible = !keyboardVisible;

  if (keyboardVisible) {
    keyboardSection.classList.remove("hidden");
    keyboardToggleBtn.textContent = "⌨️ Masquer clavier";
    renderKeyboard();
  } else {
    keyboardSection.classList.add("hidden");
    keyboardToggleBtn.textContent = "⌨️ Clavier";
  }
}

speakBtn.addEventListener("click", speakMessage);
keyboardToggleBtn.addEventListener("click", toggleKeyboard);

clearBtn.addEventListener("click", () => {
  history.push({
    screen: currentScreen,
    message: getMessage()
  });
  updateMessage("");
});

backBtn.addEventListener("click", () => {
  if (history.length === 0) return;
  const previous = history.pop();
  currentScreen = previous.screen;
  updateMessage(previous.message);
  renderScreen();
});

renderScreen();