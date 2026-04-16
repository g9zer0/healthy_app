(function () {
  const app = document.body;
  const telegram = window.Telegram && window.Telegram.WebApp;
  const storageKey = "health-dashboard-layout";

  if (telegram) {
    telegram.ready();
    telegram.expand();
    telegram.setHeaderColor("#f2f1ed");
    telegram.setBackgroundColor("#f2f1ed");
  }

  const sections = [...document.querySelectorAll("[data-section]")];
  const navItems = [...document.querySelectorAll(".nav-item")];
  const themeButtons = [...document.querySelectorAll(".theme-option")];
  const densityToggle = document.getElementById("density-toggle");
  const addWidgetButton = document.getElementById("add-widget-button");
  const widgetLibrary = document.getElementById("widget-library");
  const closeLibrary = document.getElementById("close-library");
  const metricsGrid = document.querySelector(".metrics-grid");
  const widgetGrid = document.querySelector(".widget-grid");
  const widgetToggles = [...document.querySelectorAll("[data-widget-toggle]")];
  const moveButtons = [...document.querySelectorAll("[data-widget-move]")];

  const state = {
    order: ["pulse", "stress", "oxygen", "activity"],
    visibility: {
      pulse: true,
      stress: true,
      oxygen: true,
      activity: true
    }
  };

  function readStorage() {
    try {
      const saved = window.localStorage.getItem(storageKey);

      if (!saved) {
        return;
      }

      const parsed = JSON.parse(saved);
      const availableKeys = state.order.slice();

      if (Array.isArray(parsed.order)) {
        const filtered = parsed.order.filter((key) => availableKeys.includes(key));
        if (filtered.length === availableKeys.length) {
          state.order = filtered;
        }
      }

      if (parsed.visibility && typeof parsed.visibility === "object") {
        availableKeys.forEach((key) => {
          if (typeof parsed.visibility[key] === "boolean") {
            state.visibility[key] = parsed.visibility[key];
          }
        });
      }
    } catch (error) {
      console.warn("Cannot read widget layout", error);
    }
  }

  function saveStorage() {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (error) {
      console.warn("Cannot save widget layout", error);
    }
  }

  function applyTheme(theme) {
    if (theme === "light") {
      app.removeAttribute("data-theme");
    } else {
      app.dataset.theme = theme;
    }

    if (telegram) {
      telegram.setHeaderColor("#f2f1ed");
      telegram.setBackgroundColor("#f2f1ed");
    }
  }

  function getMetricCard(key) {
    return metricsGrid.querySelector(`[data-widget="${key}"]`);
  }

  function getWidgetCard(key) {
    return widgetGrid.querySelector(`[data-widget="${key}"]`);
  }

  function syncVisibility() {
    state.order.forEach((key) => {
      const visible = state.visibility[key];
      const metricCard = getMetricCard(key);
      const widgetCard = getWidgetCard(key);
      const toggle = document.querySelector(`[data-widget-toggle="${key}"]`);

      if (metricCard) {
        metricCard.classList.toggle("hidden", !visible);
      }

      if (widgetCard) {
        widgetCard.classList.toggle("active", visible);
      }

      if (toggle) {
        toggle.checked = visible;
      }
    });
  }

  function syncOrder() {
    state.order.forEach((key) => {
      const metricCard = getMetricCard(key);
      const widgetCard = getWidgetCard(key);

      if (metricCard) {
        metricsGrid.appendChild(metricCard);
      }

      if (widgetCard) {
        widgetGrid.appendChild(widgetCard);
      }
    });

    state.order.forEach((key, index) => {
      const upButton = document.querySelector(`[data-widget-move="${key}"][data-move="up"]`);
      const downButton = document.querySelector(`[data-widget-move="${key}"][data-move="down"]`);

      if (upButton) {
        upButton.disabled = index === 0;
      }

      if (downButton) {
        downButton.disabled = index === state.order.length - 1;
      }
    });
  }

  function moveWidget(key, direction) {
    const currentIndex = state.order.indexOf(key);

    if (currentIndex === -1) {
      return;
    }

    const nextIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (nextIndex < 0 || nextIndex >= state.order.length) {
      return;
    }

    [state.order[currentIndex], state.order[nextIndex]] = [state.order[nextIndex], state.order[currentIndex]];
    syncOrder();
    saveStorage();
  }

  function showSection(target) {
    sections.forEach((section) => {
      section.classList.toggle("hidden", section.dataset.section !== target);
    });

    navItems.forEach((item) => {
      item.classList.toggle("active", item.dataset.target === target);
    });
  }

  navItems.forEach((item) => {
    item.addEventListener("click", () => showSection(item.dataset.target));
  });

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      themeButtons.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      applyTheme(button.dataset.theme);
    });
  });

  densityToggle.addEventListener("change", () => {
    app.classList.toggle("compact", densityToggle.checked);
  });

  addWidgetButton.addEventListener("click", () => {
    widgetLibrary.classList.toggle("hidden");
  });

  closeLibrary.addEventListener("click", () => {
    widgetLibrary.classList.add("hidden");
  });

  widgetToggles.forEach((toggle) => {
    toggle.addEventListener("change", () => {
      const key = toggle.dataset.widgetToggle;
      state.visibility[key] = toggle.checked;
      syncVisibility();
      saveStorage();
    });
  });

  moveButtons.forEach((button) => {
    button.addEventListener("click", () => {
      moveWidget(button.dataset.widgetMove, button.dataset.move);
    });
  });

  readStorage();
  syncOrder();
  syncVisibility();
})();
