const gamePackages = {
  "Free Fire": [
    ["25 Diamonds", "Rs. 95"],
    ["100 Diamonds", "Rs. 350"],
    ["310 Diamonds", "Rs. 1,040"],
    ["520 Diamonds", "Rs. 1,720"],
    ["1060 Diamonds", "Rs. 3,380"],
    ["5600 Diamonds", "Rs. 16,850"],
    ["Weekly Membership", "Rs. 590"],
    ["Monthly Membership", "Rs. 2,920"]
  ],
  "Blood Strike": [
    ["100 Gold", "Rs. 320"],
    ["300 Gold", "Rs. 950"],
    ["500 Gold", "Rs. 1,550"],
    ["1000 Gold", "Rs. 3,050"],
    ["Strike Pass", "Rs. 1,450"]
  ],
  "Car Parking Multiplayer": [
    ["1,000 Coins", "Rs. 450"],
    ["5,000 Coins", "Rs. 1,500"],
    ["15,000 Coins", "Rs. 3,500"],
    ["W16 Engine / Police Lights", "Rs. 850"]
  ],
  "COD Mobile (Garena)": [
    ["80 CP", "Rs. 350"],
    ["420 CP", "Rs. 1,750"],
    ["880 CP", "Rs. 3,450"],
    ["Battle Pass", "Rs. 1,650"]
  ],
  "PUBG Mobile": [
    ["60 UC", "Rs. 380"],
    ["325 UC", "Rs. 1,850"],
    ["660 UC", "Rs. 3,650"]
  ],
  "iTunes Gift Card": [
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
const snowCanvas = document.getElementById("snowCanvas");
const snowButton = document.getElementById("snowToggle");

if (snowCanvas && snowButton) {
  const ctx = snowCanvas.getContext("2d");
  let flakes = [];
  let animationId;
  let snowOn = localStorage.getItem("homeSnow") !== "off";

  function resizeSnow() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    snowCanvas.width = window.innerWidth * dpr;
    snowCanvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    flakes = Array.from({ length: 75 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 2.5 + 1,
      speed: Math.random() * 1.2 + 0.4,
      drift: (Math.random() - 0.5) * 0.7
    }));
  }

  function drawSnow() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.fillStyle = "rgba(255, 255, 255, 0.8)";

    flakes.forEach(flake => {
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();

      flake.y += flake.speed;
      flake.x += flake.drift;

      if (flake.y > window.innerHeight) {
        flake.y = -5;
        flake.x = Math.random() * window.innerWidth;
      }
      if (flake.x < 0) flake.x = window.innerWidth;
      if (flake.x > window.innerWidth) flake.x = 0;
    });

    animationId = requestAnimationFrame(drawSnow);
  }

  function setSnow(on) {
    snowOn = on;
    snowButton.textContent = on ? "❄ Hima: ON" : "❄ Hima: OFF";
    snowButton.setAttribute("aria-pressed", String(on));
    localStorage.setItem("homeSnow", on ? "on" : "off");

    if (on) {
      cancelAnimationFrame(animationId);
      drawSnow();
    } else {
      cancelAnimationFrame(animationId);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  resizeSnow();
  window.addEventListener("resize", resizeSnow);
  snowButton.addEventListener("click", () => setSnow(!snowOn));
  setSnow(snowOn);
}
