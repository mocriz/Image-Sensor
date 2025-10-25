chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(["keywords", "speedMode"], (res) => {
    if (!res.keywords) chrome.storage.sync.set({ keywords: ["bahlil"] });
    if (!res.speedMode) chrome.storage.sync.set({ speedMode: "normal" });
  });
});
