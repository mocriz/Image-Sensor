document.addEventListener("DOMContentLoaded", () => {
  const newKw = document.getElementById("newKw");
  const addBtn = document.getElementById("addBtn");
  const kwList = document.getElementById("kwList");
  const saveBtn = document.getElementById("saveBtn");
  const speedSelect = document.getElementById("speedMode");

  let keywords = [];
  let speedMode = "normal";

  function renderList() {
    kwList.innerHTML = "";
    keywords.forEach((kw, i) => {
      const div = document.createElement("div");
      div.className = "kw-item";
      div.innerHTML = `<span>${kw}</span><button data-i="${i}">x</button>`;
      kwList.appendChild(div);
    });
    kwList.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const i = +e.target.dataset.i;
        keywords.splice(i, 1);
        renderList();
      });
    });
  }

  addBtn.addEventListener("click", () => {
    const val = newKw.value.trim().toLowerCase();
    if (val && !keywords.includes(val)) {
      keywords.push(val);
      newKw.value = "";
      renderList();
    }
  });

  newKw.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      addBtn.click();
    }
  });

  saveBtn.addEventListener("click", () => {
    chrome.storage.sync.set({ keywords, speedMode }, () => {
      saveBtn.textContent = "Saved!";
      setTimeout(() => (saveBtn.textContent = "Save Settings"), 1500);
    });
  });

  speedSelect.addEventListener("change", (e) => {
    speedMode = e.target.value;
  });

  chrome.storage.sync.get(["keywords", "speedMode"], (s) => {
    keywords = s.keywords || ["bahlil"];
    speedMode = s.speedMode || "normal";
    renderList();
    speedSelect.value = speedMode;
  });
});
