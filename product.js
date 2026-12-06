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

const params = new URLSearchParams(window.location.search);
const game = params.get("game") || "Free Fire";

document.getElementById("productName").textContent = game;

const packageSelect = document.getElementById("package");

gamePackages[game].forEach(packageText => {
  const option = document.createElement("option");
  option.value = packageText;
  option.textContent = packageText;
  packageSelect.appendChild(option);
});

document.getElementById("productForm").addEventListener("submit", e => {
  e.preventDefault();

  const playerId = document.getElementById("playerId").value.trim();
  const packageText = packageSelect.value;
  const whatsappNumber = "947XXXXXXXX";

  const message =
    "NEW ORDER - ITZZY TOPUP STORE\n\n" +
    "Game: " + game + "\n" +
    "Player ID: " + playerId + "\n" +
    "Package: " + packageText;

  window.location.href =
    "https://wa.me/" +
    whatsappNumber +
    "?text=" +
    encodeURIComponent(message);
});
