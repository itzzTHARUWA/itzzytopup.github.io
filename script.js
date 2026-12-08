// Swap the Car Parking Multiplayer and PUBG Mobile card positions.
const gamesGrid = document.getElementById("gamesGrid");
if (gamesGrid) {
  const carParkingCard = gamesGrid.querySelector('[data-name="car parking multiplayer"]');
  const pubgCard = gamesGrid.querySelector('[data-name="pubg mobile"]');

  if (carParkingCard && pubgCard) {
    const marker = document.createComment("card position");
    carParkingCard.replaceWith(marker);
    pubgCard.replaceWith(carParkingCard);
    marker.replaceWith(pubgCard);
  }
}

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

// Card හෝ Top Up button එක tap කළාම product page ��කට යන්න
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

// Auto-sliding promotion images; remove the old text promo and leave more space before category tabs.
const promoTextBanner = document.querySelector(".promo-banner");

if (promoTextBanner) {
  const promoImages = [
    { src: "IMG_3604.png", alt: "Promotion banner 1" },
    { src: "IMG_3601.png", alt: "Promotion banner 2" },
    { src: "IMG_3603.png", alt: "Promotion banner 3" },
    { src: "IMG_3602.png", alt: "Promotion banner 4" }
  ];

  const slider = document.createElement("section");
  slider.className = "promo-image-slider";
  slider.setAttribute("aria-label", "Promotions");
  slider.style.cssText = "position:relative;display:block;width:100%;aspect-ratio:3/1;min-height:110px;margin:0 0 34px;padding:0;overflow:hidden;border:1px solid rgba(245,158,11,.4);border-radius:20px;";

  const track = document.createElement("div");
  track.style.cssText = "display:flex;width:100%;height:100%;transition:transform 450ms ease;";
  slider.appendChild(track);

  promoImages.forEach((item, index) => {
    const link = document.createElement("a");
    link.href = "#catalog";
    link.setAttribute("aria-label", `Promotion ${index + 1}: browse top-ups`);
    link.style.cssText = "display:block;flex:0 0 100%;width:100%;height:100%;";

    const image = document.createElement("img");
    image.src = `${item.src}?v=3`;
    image.alt = item.alt;
    image.loading = index === 0 ? "eager" : "lazy";
    image.style.cssText = "display:block;width:100%;height:100%;object-fit:cover;object-position:center;";
    link.appendChild(image);
    track.appendChild(link);
  });

  const dots = document.createElement("div");
  dots.setAttribute("aria-label", "Choose a promotion");
  dots.style.cssText = "position:absolute;left:0;right:0;bottom:9px;display:flex;justify-content:center;gap:8px;z-index:2;";
  slider.appendChild(dots);

  let activeSlide = 0;
  let autoSlide;
  const dotButtons = promoImages.map((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show promotion ${index + 1}`);
    dot.style.cssText = "width:9px;height:9px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.55);cursor:pointer;";
    dot.addEventListener("click", () => {
      showSlide(index);
      startAutoSlide();
    });
    dots.appendChild(dot);
    return dot;
  });

  function showSlide(index) {
    activeSlide = (index + promoImages.length) % promoImages.length;
    track.style.transform = `translateX(-${activeSlide * 100}%)`;
    dotButtons.forEach((dot, dotIndex) => {
      dot.style.background = dotIndex === activeSlide ? "#f59e0b" : "rgba(255,255,255,.55)";
      dot.setAttribute("aria-current", String(dotIndex === activeSlide));
    });
  }

  function startAutoSlide() {
    window.clearInterval(autoSlide);
    autoSlide = window.setInterval(() => showSlide(activeSlide + 1), 4000);
  }

  let touchStartX = 0;
  slider.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });
  slider.addEventListener("touchend", event => {
    const deltaX = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) > 40) {
      showSlide(activeSlide + (deltaX < 0 ? 1 : -1));
      startAutoSlide();
    }
  }, { passive: true });

  // Insert the carousel where the old text banner was, then remove that text banner.
  promoTextBanner.parentNode.insertBefore(slider, promoTextBanner);
  promoTextBanner.remove();
  showSlide(0);
  startAutoSlide();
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
