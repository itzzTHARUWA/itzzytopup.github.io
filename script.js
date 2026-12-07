// Menu
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");

if (menuBtn && nav) {
  menuBtn.addEventListener("click", () => {
    nav.classList.toggle("show");
  });
}

// Search
const searchToggle = document.getElementById("searchToggle");
const searchBar = document.getElementById("searchBar");
const searchInput = document.getElementById("searchInput");

if (searchToggle && searchBar && searchInput) {
  searchToggle.addEventListener("click", () => {
    searchBar.classList.toggle("show");

    if (searchBar.classList.contains("show")) {
      searchInput.focus();
    }
  });

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();

    document.querySelectorAll(".app-card").forEach(card => {
      const name = (card.dataset.name || "").toLowerCase();
      card.style.display = name.includes(query) ? "flex" : "none";
    });
  });
}

// Category filter
document.querySelectorAll(".tab-btn").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(button => {
      button.classList.remove("active");
    });

    tab.classList.add("active");

    const filter = tab.dataset.filter;

    document.querySelectorAll(".app-card").forEach(card => {
      const matchesCategory =
        filter === "all" || card.dataset.category === filter;

      card.style.display = matchesCategory ? "flex" : "none";
    });
  });
});

// Card හෝ Top Up button එක tap කළාම product page එකට යන්න
document.querySelectorAll(".app-card").forEach(card => {
  const gameButton = card.querySelector(".topup-btn");

  if (!gameButton) return;

  const game = gameButton.dataset.game;
  card.style.cursor = "pointer";

  card.addEventListener("click", () => {
    window.location.href =
      "product.html?game=" + encodeURIComponent(game);
  });
});

window.addEventListener("load", () => {
  const intro = document.getElementById("gameIntro");
  if (!intro) return;

  setTimeout(() => {
    intro.style.opacity = "0";
    setTimeout(() => intro.remove(), 400);
  }, 1100);
});

// Promotion banner image
const promoBanner = document.querySelector(".promo-banner");

if (promoBanner) {
  promoBanner.replaceChildren();

  const promoLink = document.createElement("a");
  promoLink.href = "#catalog";
  promoLink.setAttribute("aria-label", "Browse game top-ups");
  promoLink.style.cssText = "display:block;width:100%;height:100%;";

  const promoImage = document.createElement("img");
  promoImage.src = "IMG_3596.png?v=1";
  promoImage.alt = "ITZZY Topup promotion";
  promoImage.loading = "eager";
  promoImage.style.cssText = "display:block;width:100%;height:100%;object-fit:cover;object-position:center;border-radius:inherit;";

  promoLink.appendChild(promoImage);
  promoBanner.appendChild(promoLink);
}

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
    snowButton.textContent = on ? "❄: ON" : "❄: OFF";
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
