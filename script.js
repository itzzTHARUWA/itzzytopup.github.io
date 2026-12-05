const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => nav.classList.toggle("show"));

const modal = document.getElementById("orderModal");
const modalGame = document.getElementById("modalGame");
const closeModal = document.getElementById("closeModal");
const packageSelect = document.getElementById("package");

// එක් එක් Game එකට අදාළ Packages ලැයිස්තුව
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
    "2000 Gold — Rs. 6,000",
    "Strike Pass — Rs. 1,450"
  ],
  "Car Parking Multiplayer": [
    "1,000 Coins — Rs. 450",
    "5,000 Coins — Rs. 1,500",
    "15,000 Coins — Rs. 3,500",
    "Police Lights / W16 Engine — Rs. 850",
    "King Rank Account — Rs. 2,500"
  ]
};

// Top Up බොත්තම ක්ලික් කළ විට අදාළ Packages පෙන්වීම
document.querySelectorAll(".topup-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const selectedGame = btn.dataset.game;
    modalGame.textContent = selectedGame;

    // පැරණි Packages ඉවත් කර අලුත් Game එකේ Packages දැමීම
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

// Continue Order එබූ විට WhatsApp වෙත Order විස්තර යැවීම
document.getElementById("orderForm").addEventListener("submit", e => {
  e.preventDefault();
  
  const game = modalGame.textContent;
  const playerId = document.getElementById("playerId").value.trim();
  const pkg = packageSelect.value;

  if (!playerId) {
    alert("Please enter your Player ID!");
    return;
  }

  // WhatsApp Message එක සැකසීම
  const message = `🎮 *NEW ORDER - ITZZY TOPUP STORE* ⚡\n\n` +
                  `🕹️ *Game:* ${game}\n` +
                  `🆔 *Player ID:* ${playerId}\n` +
                  `💎 *Package:* ${pkg}\n\n` +
                  `Please send payment details to complete my order.`;

  const whatsappNumber = "94781510831";
  const whatsappUrl = `https://wa.me{whatsappNumber}?text=${encodeURIComponent(message)}`;

  // WhatsApp Open කිරීම
  window.open(whatsappUrl, "_blank");
  hideModal();
});
