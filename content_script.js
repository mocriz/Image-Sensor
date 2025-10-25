(async () => {
  const defaultSettings = {
    keywords: ["bahlil"],
    replacementText: "Image contained",
    speedMode: "normal",
  };

  const getSettings = () =>
    new Promise((res) =>
      chrome.storage.sync.get(defaultSettings, (s) => res(s)),
    );

  let settings = await getSettings();

  // === Utility ===
  function normalize(text) {
    return (text || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getMatchedKeywords(text) {
    if (!text) return [];
    const low = normalize(text);
    return (settings.keywords || []).filter((k) => low.includes(normalize(k)));
  }

  // === Censor logic ===
  function createUncensorButton(wrapper, img) {
    const btn = document.createElement("button");
    btn.textContent = "Uncensor";
    Object.assign(btn.style, {
      position: "absolute",
      bottom: "4px",
      right: "4px",
      padding: "3px 8px",
      fontSize: "10px",
      background: "rgba(255,255,255,0.15)",
      border: "1px solid rgba(255,255,255,0.3)",
      color: "#fff",
      borderRadius: "4px",
      cursor: "pointer",
      backdropFilter: "blur(2px)",
      zIndex: "10",
    });
    btn.addEventListener("click", () => {
      img.style.transition = "filter 0.4s ease";
      img.style.filter = "blur(0)";
      setTimeout(() => {
        btn.remove();
        wrapper.querySelector(".__sensor_overlay")?.remove();
        img.dataset.censoredByExt = "";
      }, 400);
    });
    wrapper.appendChild(btn);
  }

  function censorImage(img, matched) {
    if (img.dataset.censoredByExt) return;
    img.dataset.censoredByExt = "1";

    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.display = "inline-block";
    wrapper.style.maxWidth = img.width ? img.width + "px" : "100%";
    img.parentNode.insertBefore(wrapper, img);
    wrapper.appendChild(img);

    img.style.transition = "filter 0.35s cubic-bezier(0.25, 1, 0.5, 1)";
    img.style.filter = "blur(0px)";
    setTimeout(() => {
      img.style.filter = "blur(12px)";
    }, 50);

    const overlay = document.createElement("div");
    overlay.className = "__sensor_overlay";
    const keywordText = matched.length > 0 ? matched.join(", ") : "?";
    overlay.textContent = `${settings.replacementText} "${keywordText}"`;
    Object.assign(overlay.style, {
      position: "absolute",
      left: "50%",
      top: "50%",
      transform: "translate(-50%, -50%)",
      padding: "8px 14px",
      background: "rgba(0,0,0,0.6)",
      color: "#fff",
      fontSize: "13px",
      borderRadius: "8px",
      pointerEvents: "none",
      textAlign: "center",
      maxWidth: "90%",
    });
    wrapper.appendChild(overlay);

    createUncensorButton(wrapper, img);
  }

  function inspectImage(img) {
    if (!img || img.dataset.scannedByExt) return;

    // Handle lazy-loaded images
    if (img.loading === "lazy" || !img.complete || !img.naturalWidth) {
      if (!img.dataset.loadListenerAdded) {
        img.dataset.loadListenerAdded = "1";
        img.addEventListener(
          "load",
          () => {
            img.dataset.scannedByExt = "";
            img.dataset.loadListenerAdded = "";
            inspectImage(img);
          },
          { once: true },
        );
      }
      return;
    }

    img.dataset.scannedByExt = "1";

    const context = [
      img.alt,
      img.title,
      img.src,
      img.parentElement?.innerText,
      img.closest("figure,div,p,article,section")?.innerText,
    ].join(" ");

    const matched = getMatchedKeywords(context);
    if (matched.length > 0) censorImage(img, matched);
  }

  function scanAll() {
    document
      .querySelectorAll("img:not([data-censored-by-ext])")
      .forEach(inspectImage);
  }

  // === Speed map ===
  const speedMap = {
    "paling-cepat": 0,
    cepat: 300,
    normal: 800,
    lambat: 1500,
  };

  // === Scan loop ===
  let loopHandle;
  function startLoop() {
    const interval = speedMap[settings.speedMode] ?? 800;
    if (loopHandle) clearInterval(loopHandle);

    if (interval === 0) {
      const fastLoop = () => {
        scanAll();
        requestAnimationFrame(fastLoop);
      };
      requestAnimationFrame(fastLoop);
    } else {
      loopHandle = setInterval(scanAll, interval);
    }
  }

  // === MutationObserver for dynamic content ===
  const domObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeName === "IMG") {
          inspectImage(node);
        } else if (node.querySelectorAll) {
          node.querySelectorAll("img").forEach(inspectImage);
        }
      });
    });
  });

  domObserver.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  // === Initial scans ===
  startLoop();
  scanAll(); // Immediate
  setTimeout(scanAll, 300); // Catch early lazy loads
  setTimeout(scanAll, 1000); // Catch medium loads
  setTimeout(scanAll, 2500); // Catch slow loads

  document.addEventListener("DOMContentLoaded", scanAll);
  window.addEventListener("load", scanAll);

  // === Scan on user interactions ===
  let scrollTimeout;
  document.addEventListener(
    "scroll",
    () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(scanAll, 150);
    },
    { passive: true },
  );

  document.addEventListener(
    "click",
    () => {
      setTimeout(scanAll, 100);
    },
    { passive: true },
  );

  // === React to keyword/speed changes ===
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.keywords) {
      settings.keywords = changes.keywords.newValue;
      // Rescan semua dengan keyword baru
      document.querySelectorAll("img[data-scanned-by-ext]").forEach((img) => {
        img.dataset.scannedByExt = "";
      });
      scanAll();
    }
    if (changes.speedMode) {
      settings.speedMode = changes.speedMode.newValue;
      startLoop();
    }
  });
})();
