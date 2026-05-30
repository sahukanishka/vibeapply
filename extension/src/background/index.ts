chrome.runtime.onInstalled.addListener(() => {
  console.log("[VibeApply] Extension installed");
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "GET_TAB_INFO") {
    chrome.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
      sendResponse({ tab: tabs[0] });
    });
    return true;
  }
  return false;
});

chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, { type: "PING" }).catch(() => {
      console.log("[VibeApply] Content script not ready on this page");
    });
  }
});

export {};
