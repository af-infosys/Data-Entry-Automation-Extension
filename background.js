chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg === "OPEN_LOGIN_TAB") {
    chrome.tabs.create({ url: "https://gramsuvidha.gujarat.gov.in" }, (tab) => {
      chrome.storage.local.set({ login_tab_id: tab.id });
    });
  }

  if (msg === "OPEN_MILKAT_TAB") {
    chrome.tabs.create({
      url: "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListMasterMilkatPV.aspx",
    });
  }

  if (msg === "OPEN_RECIEPT_TAB") {
    chrome.tabs.create({
      url: "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListMasterMilkatPV.aspx",
    });
  }

  if (msg === "OPEN_ADD_TAB") {
    chrome.tabs.create({
      url: "https://gramsuvidha.gujarat.gov.in/PanchayatVero/MasterMilkatPV.aspx",
    });
  }

  if (msg === "OPEN_DASHBOARD") {
    chrome.tabs.create({
      url: "https://gramsuvidha.gujarat.gov.in",
    });
  }
});
