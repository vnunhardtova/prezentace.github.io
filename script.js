// ==========================================
// ZDE SI MŮŽEŠ PŘEPSAT SVÉ OTÁZKY A ODPOVĚDI
// ==========================================
// ==========================================
// ZDE SI MŮŽEŠ PŘEPSAT SVÉ OTÁZKY A ODPOVĚDI
// ==========================================
const milestones = [
  {
    id: 1,
    badge: "LEVEL 1 • ZAČÁTEK",
    shortTitle: "Start",
    question: "Jak vypadala moje cesta od začátku?",
    answer: `
      <ul>
        <li><strong>První kroky:</strong> Seznámení s procesy, týmem a firemní kulturou.</li>
        <li><strong>Rychlá adaptace:</strong> Převzetí prvních samostatných úkolů během prvních týdnů.</li>
        <li><strong>První milník:</strong> Zvládnutí klíčového projektu / agendy bez cizí pomoci.</li>
      </ul>
    `,
    xPercent: 14,
    yPercent: 86
  },
  {
    id: 2,
    badge: "LEVEL 2 • VÝVOJ",
    shortTitle: "Posun",
    question: "Jak jsem se posunula od začátku?",
    answer: `
      <ul>
        <li><strong>Od operativy ke strategii:</strong> Dnes už neřeším jen jednotlivé úkoly, ale vidím širší souvislosti.</li>
        <li><strong>Samostatnost a jistota:</strong> Rozhoduji se rychleji a dokážu navrhovat vlastní řešení.</li>
        <li><strong>Nové dovednosti:</strong> Zlepšila jsem se v [doplň nástroj / komunikaci / vedení].</li>
      </ul>
    `,
    xPercent: 28,
    yPercent: 80
  },
  {
    id: 3,
    badge: "LEVEL 3 • HODNOTA",
    shortTitle: "Přínos",
    question: "Jaký je můj hlavní přínos pro firmu?",
    answer: `
      <ul>
        <li><strong>Spolehlivost a dotahování:</strong> Co slíbím, to je hotové včas a v kvalitě.</li>
        <li><strong>Zefektivnění práce:</strong> Zavedla jsem [doplň konkrétní zlepšení / šablonu / postup], což šetří čas týmu.</li>
        <li><strong>Týmová podpora:</strong> Pomáhám kolegům a přináším klid do náročných situací.</li>
      </ul>
    `,
    xPercent: 45,
    yPercent: 74
  },
  {
    id: 4,
    badge: "LEVEL 4 • VÝZVY",
    shortTitle: "Zkušenosti",
    question: "Co mě nejvíce naučilo a posílilo?",
    answer: `
      <p>Největší školou pro mě byla situace kolem <strong>[doplň konkrétní situaci]</strong>. Naučilo mě to lépe prioritizovat, komunikovat očekávání a udržet si nadhled i pod tlakem.</p>
    `,
    xPercent: 60,
    yPercent: 69
  },
  {
    id: 5,
    badge: "LEVEL 5 • SPOLUPRÁCE",
    shortTitle: "Tým",
    question: "Co pro mě znamená práce v týmu / co potřebuji ke své práci?",
    answer: `
      <ul>
        <li><strong>Otevřená komunikace:</strong> Zpětná vazba a sdílení know-how mezi kolegy.</li>
        <li><strong>Podpora a prostor:</strong> Možnost přicházet s vlastními nápady a dotahovat je.</li>
      </ul>
    `,
    xPercent: 75,
    yPercent: 61
  },
  {
    id: 6,
    badge: "BOSS LEVEL • VIZE",
    shortTitle: "Za rok",
    question: "Kde se vidím za rok?",
    answer: `
      <ul>
        <li><strong>Odborný růst:</strong> Chci se stát klíčovým člověkem pro oblast [doplň oblast].</li>
        <li><strong>Větší zodpovědnost:</strong> Ráda bych vedla větší projekty nebo mentorovala nováčky.</li>
        <li><strong>Dlouhodobý dopad:</strong> Chci dál rozvíjet [doplň projekt/tým] a posouvat naše výsledky výš.</li>
      </ul>
    `,
    xPercent: 88,
    yPercent: 52
  }
];

// ==========================================
// HERNÍ LOGIKA (NENÍ NUTNÉ MĚNIT)
// ==========================================
const board = document.getElementById("gameBoard");
const storyModal = document.getElementById("storyModal");
const modalLevel = document.getElementById("modalLevel");
const modalQuestion = document.getElementById("modalQuestion");
const modalAnswer = document.getElementById("modalAnswer");
const closeModalButton = document.getElementById("closeModalButton");
const progressCount = document.getElementById("progressCount");
const progressFill = document.getElementById("progressFill");
const journalGrid = document.getElementById("journalGrid");
const resetButton = document.getElementById("resetButton");

let playerEl = null;
let visitedIds = new Set();
let activeMilestoneId = null;
let isModalOpen = false;
let autoWalkTarget = null;

const keysPressed = new Set();
const playerState = {
  x: 60,
  y: 380,
  speed: 4.2
};

function initGame() {
  visitedIds.clear();
  activeMilestoneId = null;
  isModalOpen = false;
  autoWalkTarget = null;
  storyModal.classList.add("hidden");

  // Odstranění starých prvků na mapě (kromě SVG a modálu)
  board.querySelectorAll(".checkpoint, .player").forEach(el => el.remove());

  // Vytvoření záchytných bodů (luceren)
  milestones.forEach((m) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "checkpoint";
    btn.dataset.id = String(m.id);
    btn.style.setProperty("--x", `${m.xPercent}%`);
    btn.style.setProperty("--y", `${m.yPercent}%`);
    btn.innerHTML = `
      <div class="lantern-icon">${m.id}</div>
      <span class="checkpoint-label">${m.shortTitle}</span>
    `;

    // Kliknutí na lucernu pošle postavičku automaticky k ní
    btn.addEventListener("click", () => {
      if (isModalOpen) return;
      const rect = board.getBoundingClientRect();
      autoWalkTarget = {
        x: (m.xPercent / 100) * rect.width,
        y: (m.yPercent / 100) * rect.height,
        milestone: m
      };
    });

    board.appendChild(btn);
  });

  // Vytvoření postavičky
  playerEl = document.createElement("div");
  playerEl.className = "player";
  playerEl.innerHTML = `<div class="player-sprite"></div>`;
  board.appendChild(playerEl);

  const rect = board.getBoundingClientRect();
  playerState.x = rect.width * 0.06;
  playerState.y = rect.height * 0.78;
  updatePlayerVisuals();

  renderJournal();
  updateProgress();
}

function updatePlayerVisuals() {
  if (!playerEl) return;
  playerEl.style.setProperty("--x", `${playerState.x}px`);
  playerEl.style.setProperty("--y", `${playerState.y}px`);
}

function openMilestone(milestone) {
  if (isModalOpen) return;
  isModalOpen = true;
  autoWalkTarget = null;
  keysPressed.clear();
  activeMilestoneId = milestone.id;

  modalLevel.textContent = milestone.badge;
  modalQuestion.textContent = milestone.question;
  modalAnswer.innerHTML = milestone.answer;
  storyModal.classList.remove("hidden");
  closeModalButton.focus();

  if (!visitedIds.has(milestone.id)) {
    visitedIds.add(milestone.id);
    const cpEl = board.querySelector(`.checkpoint[data-id="${milestone.id}"]`);
    if (cpEl) cpEl.classList.add("visited");
    updateProgress();
    renderJournal();
  }
}

function closeModal() {
  storyModal.classList.add("hidden");
  isModalOpen = false;
  // Posuneme postavičku lehce doprava od lucerny, aby se karta hned znovu neotevřela
  playerState.x += 28;
  updatePlayerVisuals();
}

function updateProgress() {
  progressCount.textContent = `${visitedIds.size} / ${milestones.length}`;
  progressFill.style.width = `${(visitedIds.size / milestones.length) * 100}%`;
}

function renderJournal() {
  journalGrid.innerHTML = "";
  if (visitedIds.size === 0) {
    journalGrid.innerHTML = `<p class="empty-journal">Zatím nebyl odemčen žádný milník. Vydej se po cestě!</p>`;
    return;
  }

  milestones.forEach((m) => {
    if (!visitedIds.has(m.id)) return;
    const card = document.createElement("article");
    card.className = "journal-card";
    card.innerHTML = `
      <span>${m.badge}</span>
      <h4>${m.question}</h4>
      <div>${m.answer}</div>
    `;
    journalGrid.appendChild(card);
  });
}

function gameLoop() {
  if (!isModalOpen && playerEl) {
    const rect = board.getBoundingClientRect();
    let dx = 0;
    let dy = 0;

    // Ruční ovládání klávesnicí zruší automatickou chůzi
    if (keysPressed.size > 0) {
      autoWalkTarget = null;
      if (keysPressed.has("w") || keysPressed.has("arrowup")) dy -= 1;
      if (keysPressed.has("s") || keysPressed.has("arrowdown")) dy += 1;
      if (keysPressed.has("a") || keysPressed.has("arrowleft")) dx -= 1;
      if (keysPressed.has("d") || keysPressed.has("arrowright")) dx += 1;
    } else if (autoWalkTarget) {
      const distX = autoWalkTarget.x - playerState.x;
      const distY = autoWalkTarget.y - playerState.y;
      const dist = Math.hypot(distX, distY);

      if (dist < 12) {
        const targetMilestone = autoWalkTarget.milestone;
        autoWalkTarget = null;
        openMilestone(targetMilestone);
      } else {
        dx = distX / dist;
        dy = distY / dist;
      }
    }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      playerState.x += (dx / len) * playerState.speed;
      playerState.y += (dy / len) * playerState.speed;

      // Omezení pohybu uvnitř lesní plochy
      playerState.x = Math.max(28, Math.min(rect.width - 28, playerState.x));
      playerState.y = Math.max(rect.height * 0.52, Math.min(rect.height - 24, playerState.y));

      if (dx < -0.1) playerEl.classList.add("facing-left");
      if (dx > 0.1) playerEl.classList.remove("facing-left");

      updatePlayerVisuals();

      // Kontrola kolize s lucernami při chůzi klávesnicí
      milestones.forEach((m) => {
        if (m.id === activeMilestoneId) return;
        const cpX = (m.xPercent / 100) * rect.width;
        const cpY = (m.yPercent / 100) * rect.height;
        if (Math.hypot(playerState.x - cpX, playerState.y - cpY) < 28) {
          openMilestone(m);
        }
      });
    }
  }

  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (isModalOpen && (key === "enter" || key === " " || key === "escape")) {
    e.preventDefault();
    closeModal();
    return;
  }
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    e.preventDefault();
    keysPressed.add(key);
  }
});

window.addEventListener("keyup", (e) => {
  keysPressed.delete(e.key.toLowerCase());
});

closeModalButton.addEventListener("click", closeModal);
resetButton.addEventListener("click", initGame);

initGame();
requestAnimationFrame(gameLoop);
