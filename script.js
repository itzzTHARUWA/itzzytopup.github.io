// Menu & Search Toggle
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => nav.classList.toggle("show"));

const searchToggle = document.getElementById("searchToggle");
const searchBar = document.getElementById("searchBar");
const searchInput = document.getElementById("searchInput");

searchToggle.addEventListener("click", () => {
  searchBar.classList.toggle("show");
  if (searchBar.classList.contains("show")) searchInput.focus();
});

// Search Filter
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase().trim();
  document.querySelectorAll(".app-card").forEach(card => {
    const name = card.dataset.name;
    card.style.display = name.includes(query) ? "flex" : "none";
  });
});

// Category Filter Tabs (POPULAR / TOPUPS / GIFTCARDS)
document.querySelectorAll(".tab-btn").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");

    const filter = tab.dataset.filter;
    document.querySelectorAll(".app-card").forEach(card => {
      if (filter === "all" || card.dataset.category === filter) {
        card.style.display = "flex";
      } else {
        card.style.display = "none";
      }
    });
  });
});

// Game Packages Data
const gamePackages = {
  "Free Fire": [
    "25 Diamonds — Rs. 95",
    "100 Diamonds — Rs. 350",
    "310 Diamonds — Rs. 1,040",
    "520 Diamonds — Rs. 1,720",
    "1060 Diamonds — Rs. 3,380",
    "5600 Diamonds — Rs. 16,850",
    "Weekly Membership — Rs. 590",
    "Monthly Membership — Rs. 2,920"
  ],
  "Blood Strike": [
    "100 Gold — Rs. 320",
    "300 Gold — Rs. 950",
    "500 Gold — Rs. 1,550",
    "1000 Gold — Rs. 3,050",
    "Strike Pass — Rs. 1,450"
  ],
  "Car Parking Multiplayer": [
    "1,000 Coins — Rs. 450",
    "5,000 Coins — Rs. 1,500",
    "15,000 Coins — Rs. 3,500",
    "W16 Engine / Police Lights — Rs. 850"
  ],
  "COD Mobile (Garena)": [
    "80 CP — Rs. 350",
    "420 CP — Rs. 1,750",
    "880 CP — Rs. 3,450",
    "Battle Pass — Rs. 1,650"
  ],
  "PUBG Mobile": [
    "60 UC — Rs. 380",
    "325 UC — Rs. 1,850",
    "660 UC — Rs. 3,650"
  ],
  "iTunes Gift Card": [
    "$2 US Gift Card — Rs. 750",
    "$5 US Gift Card — Rs. 1,850",
    "$10 US Gift Card — Rs. 3,600"
  ]
};

// Order Modal Logic
const modal = document.getElementById("orderModal");
const modalGame = document.getElementById("modalGame");
const closeModal = document.getElementById("closeModal");
const packageSelect = document.getElementById("package");

document.querySelectorAll(".topup-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const selectedGame = btn.dataset.game;
    modalGame.textContent = selectedGame;

    packageSelect.innerHTML = "";
    const packages = gamePackages[selectedGame] || gamePackages["Free Fire"];
    packages.forEach(pkgText => {
      const option = document.createElement("option");
      option.value = pkgText;
      option.textContent = pkgText;
      packageSelect.appendChild(option);
    });

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});

function hideModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

closeModal.addEventListener("click", hideModal);
modal.addEventListener("click", e => {
  if (e.target === modal) hideModal();
});

// WhatsApp Order Submit (Fixed for all mobile browsers)
document.getElementById("orderForm").addEventListener("submit", e => {
  e.preventDefault();
  const game = modalGame.textContent;
  const playerId = document.getElementById("playerId").value.trim();
  const pkg = packageSelect.value;

  const message = `🎮 *NEW ORDER - ITZZY TOPUP STORE* ⚡\n\n` +
                  `🕹️ *Game:* ${game}\n` +
                  `🆔 *Player ID:* ${playerId}\n` +
                  `💎 *Package:* ${pkg}\n\n` +
                  `Please send payment details to complete my order.`;

  const whatsappNumber = "94781510831";const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
window.location.href = whatsappUrl;
});
document.querySelectorAll(".app-card").forEach(card => {
  card.addEventListener("click", e => {
    if (e.target.closest(".topup-btn")) return;

    const gameButton = card.querySelector(".topup-btn");
    const game = gameButton.dataset.game;

    window.location.href =
      "product.html?game=" + encodeURIComponent(game);
  });
});

document.querySelectorAll(".topup-btn").forEach(btn => {
  btn.addEventListener("click", e => {
    e.stopPropagation();

    window.location.href =
      "product.html?game=" +
      encodeURIComponent(btn.dataset.game);
  });
});
