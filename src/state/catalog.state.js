(function (App) {
  'use strict';

  const FAVORITES_KEY = 'crumb_and_co_favorites';
  const TRAY_KEY = 'crumb_and_co_tray';

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors in restricted contexts
    }
  }

  function createCatalogState(items) {
    const listeners = new Set();

    const state = {
      items,
      activeCategory: 'all',
      searchQuery: '',
      selectedItemId: null,
      isTrayOpen: false,
      favorites: new Set(loadJson(FAVORITES_KEY, [])),
      tray: loadJson(TRAY_KEY, {}), // { [itemId]: quantity }
    };

    function notify() {
      for (const listener of listeners) {
        listener(state);
      }
    }

    return {
      getState: () => state,

      subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },

      setCategory(categoryId) {
        if (state.activeCategory === categoryId) return;
        state.activeCategory = categoryId;
        notify();
      },

      setSearchQuery(query) {
        state.searchQuery = query.trim().toLowerCase();
        notify();
      },

      openModal(itemId) {
        state.selectedItemId = itemId;
        notify();
      },

      closeModal() {
        if (!state.selectedItemId) return;
        state.selectedItemId = null;
        notify();
      },

      setTrayOpen(isOpen) {
        state.isTrayOpen = isOpen;
        notify();
      },

      toggleFavorite(itemId) {
        if (state.favorites.has(itemId)) {
          state.favorites.delete(itemId);
        } else {
          state.favorites.add(itemId);
        }
        saveJson(FAVORITES_KEY, Array.from(state.favorites));
        notify();
      },

      addToTray(itemId, delta = 1) {
        const current = state.tray[itemId] || 0;
        const next = current + delta;
        if (next <= 0) {
          delete state.tray[itemId];
        } else {
          state.tray[itemId] = next;
        }
        saveJson(TRAY_KEY, state.tray);
        notify();
      },

      clearTray() {
        state.tray = {};
        saveJson(TRAY_KEY, state.tray);
        notify();
      },

      getFilteredItems() {
        return state.items.filter((item) => {
          const matchesCategory =
            state.activeCategory === 'all' || item.category === state.activeCategory;
          const matchesSearch =
            !state.searchQuery ||
            item.name.toLowerCase().includes(state.searchQuery) ||
            item.description.toLowerCase().includes(state.searchQuery) ||
            item.ingredients.some((ing) => ing.toLowerCase().includes(state.searchQuery));
          return matchesCategory && matchesSearch;
        });
      },

      getCategoryCounts() {
        const counts = { all: state.items.length };
        for (const item of state.items) {
          counts[item.category] = (counts[item.category] || 0) + 1;
        }
        return counts;
      },

      getTraySummary() {
        let count = 0;
        let total = 0;
        const entries = [];

        for (const [id, qty] of Object.entries(state.tray)) {
          const item = state.items.find((entry) => entry.id === id);
          if (!item || qty <= 0) continue;
          count += qty;
          total += item.price * qty;
          entries.push({ item, qty });
        }

        return { count, total, entries };
      },
    };
  }

  App.createCatalogState = createCatalogState;
})(window.CrumbApp = window.CrumbApp || {});
