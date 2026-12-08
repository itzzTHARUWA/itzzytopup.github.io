const gamePackages = {
  "Free Fire(SG)": [
    ["25 Diamonds", "Rs. 95"],
    ["100 Diamonds", "Rs. 350"],
    ["310 Diamonds", "Rs. 1,040"],
    ["520 Diamonds", "Rs. 1,720"],
    ["1060 Diamonds", "Rs. 3,380"],
    ["5600 Diamonds", "Rs. 16,850"],
    ["Weekly Membership", "Rs. 590"],
    ["Monthly Membership", "Rs. 2,920"]
  ],
  "Blood Strike(Gold)": [
    ["100+5 Gold", "Rs. 275"],
    ["300+20 Gold", "Rs. 335"],
    ["500+40 Gold", "Rs. 1,390"],
    ["1000+100 Gold", "Rs. 2,780"],
    ["2000+260 Gold", "Rs. 5,580"],
    ["5000+800 Gold", "Rs. 13,900"]
  ],
  "Car Parking Multiplayer(Coin)": [
    ["5K Coins", "Rs. 300"],
    ["100K Coins", "Rs. 640"],
    ["500K Coins", "Rs. 950"],
    ["W16 Engine / Police Lights", "Rs. 400"]
  ],
  "COD Mobile (Garena)": [
    ["115 CP", "Rs. 435"],
    ["253 CP", "Rs. 1,750"],
    ["529 CP", "Rs. 1,730"],
    ["794 CP", "Rs. 2,590"],
    ["1053 CP", "Rs. 3,450"],
    ["1323 CP", "Rs. 4,315"],
    ["2760 CP", "Rs. 8,625"],
    ["6440 CP", "Rs. 17,245"],
    ["9200 CP", "Rs. 25,860"]
  ],
  "PUBG Mobile(UC)": [
    ["60 UC", "Rs. 345"],
    ["325 (300+25) UC", "Rs. 1,765"],
    ["660 (600+60) UC", "Rs. 3,500"],
    ["1800 (1500+300) UC","Rs. 8,550"],
    ["3850 (3000+850) UC","Rs. 16,500"],
    ["8100 (6000+2100) UC","Rs. 35,200"]
  ],
  "Apple USA": [
    ["$2 US Gift Card", "Rs. 750"],
    ["$5 US Gift Card", "Rs. 1,850"],
    ["$10 US Gift Card", "Rs. 3,600"]
  ]
};

const params = new URLSearchParams(window.location.search);
const game = params.get("game") || "Free Fire";

document.getElementById("productName").textContent = game;

const grid = document.getElementById("packageGrid");
const orderButton = document.getElementById("orderButton");
const playerIdInput = document.getElementById("playerId");

let selectedPackage = "";

const packages = gamePackages[game] || [];

packages.forEach(([name, price]) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "package-card";
  card.innerHTML = `<strong>${name}</strong><span>${price}</span>`;

  card.addEventListener("click", () => {
    document.querySelectorAll(".package-card").forEach(item => {
      item.classList.remove("selected");
    });

    card.classList.add("selected");
    selectedPackage = `${name} — ${price}`;
    orderButton.disabled = false;
  });

  grid.appendChild(card);
});

orderButton.addEventListener("click", () => {
  const playerId = playerIdInput.value.trim();

  if (!playerId) {
    alert("Please enter your Player ID");
    playerIdInput.focus();
    return;
  }

  if (!selectedPackage) {
    alert("Please select a package");
    return;
  }

  const whatsappNumber = "94781510831";
  const message =
    "NEW ORDER - ITZZY TOPUP STORE\n\n" +
    "Game: " + game + "\n" +
    "Player ID: " + playerId + "\n" +
    "Package: " + selectedPackage;

  window.location.href =
    "https://wa.me/" + whatsappNumber +
    "?text=" + encodeURIComponent(message);
});
