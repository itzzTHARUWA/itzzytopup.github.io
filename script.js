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
  if (sessionStorage.getItem("introShown")) {
    document.getElementById("gameIntro")?.remove();
    return;
  }

  sessionStorage.setItem("introShown", "true");

  setTimeout(() => {
    const intro = document.getElementById("gameIntro");

    if (!intro) return;

    intro.style.opacity = "0";

    setTimeout(() => intro.remove(), 400);
  }, 1500);
});
