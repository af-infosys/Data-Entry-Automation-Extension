const wait = (ms) => new Promise((res) => setTimeout(res, ms));

async function fillFormAndSearch(from, to) {
  document.querySelector(
    '[name="ctl00$ContentPlaceHolder1$txtnMilkatNo"]',
  ).value = from;
  document.querySelector(
    '[name="ctl00$ContentPlaceHolder1$txtnMilkatNoTo"]',
  ).value = to;
  document.querySelector('[name="ctl00$ContentPlaceHolder1$BtnSave"]').click();
  await wait(2000); // wait for table load3
  document.querySelector('[name="ctl00$ContentPlaceHolder1$BtnSave"]').click();
}

async function updateStorage(key, value) {
  await chrome.storage.local.set({ [key]: value });
}

async function getStorage(keys) {
  return await chrome.storage.local.get(keys);
}

const getRecords = async (milkat_from, projectId) => {
  try {
    const res = await fetch(
      `https://a-f-infosys-smart-management-plxw.onrender.com/api/sheet/${milkat_from}?workId=${projectId}`,
    );

    const data = await res.json();

    console.log(data); // full response
    console.log(data.data); // actual records array

    return data.data;
  } catch (e) {
    console.log(e);
  }
};

async function deletionLoop() {
  while (true) {
    const { milkat_started, milkat_from, milkat_to } = await getStorage([
      "milkat_started",
      "milkat_from",
      "milkat_to",
    ]);

    if (!milkat_started || milkat_from >= milkat_to) {
      console.log("🛑 Finished all records.");
      await updateStorage("milkat_started", false);
      break;
    }

    console.log("🔍 Searching for milkat:", milkat_from);
    await fillFormAndSearch(milkat_from, milkat_from + 1);
    await wait(500);

    const firstRow = document.querySelector(".odd");

    if (!firstRow) {
      console.warn("❌ Not found, skipping...");
      await updateStorage("milkat_from", milkat_from + 1);
      continue;
    }

    const deleteBtn = firstRow.querySelector('a[title="Delete"]');
    if (!deleteBtn) {
      console.warn("⚠️ Delete button not found.");
      await updateStorage("milkat_from", milkat_from + 1);
      continue;
    }

    console.log("🟡 Clicking delete...");
    deleteBtn.click();
    await wait(500);

    const confirmBtn = document.querySelector("#btnYes");
    if (confirmBtn) {
      console.log("🟢 Confirming...");
      confirmBtn.click();
      await wait(900);
    }

    await updateStorage("milkat_from", milkat_from + 1);
    console.log("➡️ Next:", milkat_from + 1);
  }
}

function injectNotifyOverride() {
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("override-notify.js");
  script.onload = () => script.remove(); // Clean up after injecting
  (document.head || document.documentElement).appendChild(script);
}

function injectNotifyOverrideReciept() {
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("override-notify-reciept.js");
  script.onload = () => script.remove(); // Clean up after injecting
  (document.head || document.documentElement).appendChild(script);
}

function injectNotifyOverrideAdd() {
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("override-add.js");
  script.onload = () => script.remove(); // Clean up after injecting
  (document.head || document.documentElement).appendChild(script);
}

function injectNotifyOverrideEdit() {
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("override-edit.js");
  script.onload = () => script.remove(); // Clean up after injecting
  (document.head || document.documentElement).appendChild(script);
}

function injectNotifyOverrideCalcTax() {
  const script = document.createElement("script");
  script.src = chrome.runtime.getURL("override_autoTax.js");
  script.onload = () => script.remove(); // Clean up after injecting
  (document.head || document.documentElement).appendChild(script);
}

async function injectPopupUI() {
  const response = await fetch(chrome.runtime.getURL("popup-fragment.html"));
  const html = await response.text();

  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;

  const menuBar = document.querySelector(".clearfix");

  if (menuBar) {
    menuBar.appendChild(wrapper);
    console.log("✅ Popup UI Injected!");
    injectPopupScript();
  } else {
    console.warn("❌ Couldn't find .clearfix to inject popup.");
  }
}

(async function () {
  const {
    milkat_started,
    record_started,
    add_started,
    edit_started,
    milkat_from,
  } = await getStorage([
    "milkat_started",
    "record_started",
    "add_started",
    "edit_started",
    "milkat_from",
  ]);

  console.log(milkat_started, record_started, add_started, edit_started);

  // if (!milkat_started) return;
  // if (!record_started) return;

  console.log("Continueing...");

  const currentUrl = window.location.href;

  // await injectPopupUI();

  // 🚪 If we're on the login page, do login only
  if (currentUrl === "https://gramsuvidha.gujarat.gov.in/") {
    console.log("🔁 AutoLogin triggered...");
    await autoLogin();
    return; // ✅ Prevent further logic (avoid going to deletion flow)
  } else {
    console.log("Not Trigering Login!", currentUrl);
  }

  if (
    currentUrl.includes("Error500.aspx") ||
    currentUrl.includes("login.aspx")
  ) {
    console.log("📌 Detected Login, Navigation Login...");
    window.location.href = "https://gramsuvidha.gujarat.gov.in";
    await autoLogin();
    return;
  }

  if (milkat_started && record_started && add_started && edit_started) {
    console.log("Exiting");
    return;
  }

  // Milkat Delete
  if (milkat_started && currentUrl.includes("DashBoardPV.aspx")) {
    console.log(
      "📌 Detected Dashboard page after login. Going to Delete page...",
    );
    window.location.href =
      "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListMasterMilkatPV.aspx";
    return;
  }

  // Record Delete
  if (record_started && currentUrl.includes("DashBoardPV.aspx")) {
    console.log(
      "📌 Detected Dashboard page after login. Going to Delete page...",
    );
    window.location.href =
      "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListMasterMilkatPV.aspx";
    return;
  }

  // Add Records
  if (add_started && currentUrl.includes("DashBoardPV.aspx")) {
    console.log(
      "📌 Detected Dashboard page after login. Going to MilkatMAster page...",
    );
    window.location.href =
      "https://gramsuvidha.gujarat.gov.in/PanchayatVero/MasterMilkatPV.aspx";
    return;
  }

  // Add Records
  if (edit_started && currentUrl.includes("DashBoardPV.aspx")) {
    console.log(
      "📌 Detected Dashboard page after login. Going to MilkatMAster page...",
    );
    window.location.href =
      "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListMasterMilkatPV.aspx";
    return;
  }

  // 🧹 If we're on the deletion page
  if (
    milkat_started &&
    currentUrl.includes("ListMasterMilkatPV.aspx") &&
    !currentUrl.includes("Login")
  ) {
    console.log("🚀 Starting deletion bot...");

    // 🧠 Inject override first to prevent alert
    console.log("🧠 Injecting override for notifyYes...");
    injectNotifyOverride();
    setTimeout(() => {
      injectNotifyOverride();
    }, 1000);

    // 🔁 Start deletion loop directly
    setTimeout(() => {
      deletionLoop();
    }, 900);
  }

  // Reciept Page automation
  if (
    record_started &&
    currentUrl.includes("ListMasterMilkatPV.aspx") &&
    !currentUrl.includes("Login")
  ) {
    console.log("🚀 Starting Reciept deletion bot...");

    await startRecieptLoop();
  }
  if (
    record_started &&
    currentUrl.includes("ListTranTaxReceiptPV.aspx") &&
    !currentUrl.includes("Login")
  ) {
    console.log("🚀 Starting Reciept deletion bot Stage 2...");

    await DeleteFirstReciept();
  }

  // 🧾 Milkat Add
  if (add_started && currentUrl.includes("/MasterMilkatPV.aspx")) {
    console.log("🧾 Detected Add mode...");

    await startAddLoop();
  }

  if (edit_started && currentUrl.includes("/ListMasterMilkatPV.aspx")) {
    console.log("🧾 Detected Edit mode, Redirecting...");

    await openEditPage();
  }

  if (edit_started && currentUrl.includes("/MasterMilkatPV.aspx")) {
    // console.log("Fetching Records for Sheets...", milkat_from);
    // const record = await fetchDataFromSheet(
    //   "1_bs5IQ0kDT_xVLwJdihe17yuyY_UfJRKCtwoGvO7T5Y",
    //   milkat_from + 1,
    // );

    console.log("🧾 Detected Edit mode, Editing...");
    await startEditForm();
  }
})();

// =====================
// Milkat Automation
// =====================
async function openEditPage() {
  const { milkat_from, milkat_to } = await chrome.storage.local.get([
    "milkat_from",
    "milkat_to",
  ]);

  if (milkat_from > milkat_to) {
    await chrome.storage.local.set({
      edit_started: false,
    });

    alert("🎉 All records Edited.");
    console.log("🛑 Finished Editing all records.");
    return;
  } else {
    console.log("milkat_from", milkat_from, milkat_to);
  }

  await fillFormAndSearch(milkat_from, milkat_from + 1);
  await wait(2000); // wait for table load

  if (document.querySelector("tr .btn-default")) {
    document.querySelector("tr .btn-default").click();
  } else {
    console.log("Not found");

    await wait(2000); // wait for 2s
    await fillFormAndSearch(milkat_from, milkat_from + 1);

    await openEditPage();
  }
}
async function startEditForm() {
  const {
    editableFields,
    edit_started,
    milkat_from,
    milkat_to,
    projectId,
    extDate,
    resolutionNumber,
    extYear,
    extPanchayat,
  } = await chrome.storage.local.get([
    "milkat_from",
    "edit_started",
    "editableFields",
    "milkat_to",
    "projectId",
    "extDate",
    "resolutionNumber",
    "extYear",
    "extPanchayat",
  ]);

  const tharavDate = new Date(extDate || "1-1-2026");

  if (milkat_from > milkat_to) {
    await chrome.storage.local.set({
      edit_started: false,
    });

    window.alert("🎉 All records Edited.");
    console.log("🛑 Finished Editing all records.");
    return;
  }

  if (!edit_started) {
    console.log("🎉 All records Edited.");
    return;
  } else {
    console.log("Else:", edit_started);
  }

  const record = await getRecords(milkat_from, projectId);

  if (
    Number(
      document.querySelector(
        "input[name='ctl00$ContentPlaceHolder1$TxtcMilkatNos']",
      ).value,
    ) !== milkat_from
  ) {
    window.location.href =
      "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListMasterMilkatPV.aspx";
    return;
  }
  console.log("editableFields", editableFields);

  const delay = 100; // 1 milliseconds
  injectNotifyOverrideEdit();
  console.log("MilkatMaster edit Inject!");
  injectNotifyOverrideCalcTax();

  // 1 ownerName
  if (editableFields.includes("mname")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$TxtCHouseOwnersName']",
    ).value = record[3] || "";
    await wait(delay);
  }

  // 2 valuationYear
  if (editableFields.includes("m_year")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$TxtCHouseKeepersName']",
    ).value = extYear || "";
    await wait(delay);
  }

  // 3 occupierName
  if (editableFields.includes("oname")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$TxtcHouseKabjedarName']",
    ).value = record[4] || "";

    await wait(delay);
  }

  // 4 societyName
  if (editableFields.includes("society")) {
    if (record[1]) {
      selectSociety(record[1]);
    }
    await wait(delay);
  }

  // 5 houseNo
  if (editableFields.includes("milkat_id")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$TxtCHouseNo']",
    ).value = record[2] || "";
    await wait(delay);
  }

  // 6 oldPropertyNo
  if (editableFields.includes("old_milkat_id")) {
    if (record[5]) {
      document.querySelector(
        "input[name='ctl00$ContentPlaceHolder1$TxtcBlockNo']",
      ).value = record[5] || "";
      await wait(delay);
    }
  }

  // 7 revolutionNo
  if (editableFields.includes("tharav_no")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$TxtcTharavNo']",
    ).value = resolutionNumber || "";
    await wait(delay);
  }

  // 8 aadhaarCard
  // if (editableFields.includes("addhar_card")) {
  //   if (record[8]) {
  //     document.querySelector(
  //       "input[name='ctl00$ContentPlaceHolder1$TxtAadharCardNoMask']",
  //     ).value = record[8] || "";
  //     await wait(delay);
  //   }
  // }

  // 9 rationCard
  // if (editableFields.includes("reshan_card")) {
  //   if (record[9]) {
  //     document.querySelector(
  //       "input[name='ctl00$ContentPlaceHolder1$TxtRationCardNo']",
  //     ).value = record[9] || "";
  //     await wait(delay);
  //   }
  // }

  // 10 houseType
  if (editableFields.includes("building_type")) {
    selectHouseType(record[8]);
    await wait(delay);
  }

  // 11 houseValue
  if (editableFields.includes("milkat_value")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$TxtNHouseValue']",
    ).value = record[19] || 0;
    await wait(delay);
  }

  // 12 houseArea
  // if (editableFields.includes("vistar")) {
  //   document.querySelector(
  //     "input[name='ctl00$ContentPlaceHolder1$TxtnHouseArea']",
  //   ).value = record[12] || "";
  //   await wait(delay);
  // }

  // 13 tapConnection
  if (editableFields.includes("tap_connection")) {
    selectTapConnection(record[12]);
    await wait(delay);
  }

  // 14 PropertyDescription
  if (editableFields.includes("description")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$TxtCDescription']",
    ).value =
      `${record[8]?.includes("પ્લોટ") ? record[8] : ""} ${record[16]} ${record[7] ? `, ${record[7]}` : ""}`?.trim();
    // ).value = `${record[16]}${record[7] ? `, ${record[7]}` : ""}`;

    await wait(delay);
  }

  // 15 resolutionDate
  if (editableFields.includes("tharav_date")) {
    setResolutionDate(
      `${String(tharavDate?.getDate()).padStart(2, "0")}/${String(tharavDate?.getMonth() + 1).padStart(2, "0")}/${tharavDate?.getFullYear()}`,
    );
    await wait(delay);
  }

  // 16 panCard
  // if (editableFields.includes("pancard")) {
  //   if (record[16]) {
  //     document.querySelector(
  //       "input[name='ctl00$ContentPlaceHolder1$TxtPanCardNo']",
  //     ).value = record[16] || "";
  //     await wait(delay);
  //   }
  // }

  // 17 mobileNumber
  if (editableFields.includes("mobile")) {
    if (record[6]) {
      document.querySelector(
        "input[name='ctl00$ContentPlaceHolder1$TxtMobileNo']",
      ).value = record[6] || "";
      await wait(delay);
    }
  }

  await wait(1000);
  // 18 surveyNo
  if (editableFields.includes("panchayat")) {
    selectSurveyNo(extPanchayat);
  }
  await wait(delay);

  // Taxes
  // 19 houseTax
  let houseTax = document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl02$TxtCurrAmt']",
  );

  await wait(delay);

  if (editableFields.includes("cur_gharTax")) {
    houseTax.value = record[20] || 0;
  }

  houseTax.dispatchEvent(new Event("change"));
  await wait(delay);

  // 20 saPaTax
  if (editableFields.includes("cur_sapaTax")) {
    let saPaTax = document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl03$TxtCurrAmt']",
    );
    saPaTax.value = JSON.parse(record[21] || "{}")?.normal_water?.curr || 0;
    saPaTax.dispatchEvent(new Event("change"));
    await wait(delay);
  }

  // 21 specialWaterTax
  if (editableFields.includes("cur_specTax")) {
    let specialWaterTax = document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl04$TxtCurrAmt']",
    );
    specialWaterTax.value =
      JSON.parse(record[21] || "{}")?.special_water?.curr || 0;
    specialWaterTax.dispatchEvent(new Event("change"));
    await wait(delay);
  }

  // 22 lightTax
  if (editableFields.includes("cur_lightTax")) {
    let lightTax = document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl05$TxtCurrAmt']",
    );
    lightTax.value = JSON.parse(record[21] || "{}")?.light?.curr || 0;
    lightTax.dispatchEvent(new Event("change"));
    await wait(delay);
  }

  // 23 cleaningTax
  if (editableFields.includes("cur_cleanTax")) {
    let cleaningTax = document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl06$TxtCurrAmt']",
    );
    cleaningTax.value = JSON.parse(record[21] || "{}")?.cleaning?.curr || 0;
    cleaningTax.dispatchEvent(new Event("change"));
    await wait(delay);
  }

  // 24 talukaTax
  // if (editableFields.includes("cur_ta_ptax")) {
  //   let talukaTax = document.querySelector(
  //     "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl11$TxtCurrAmt']",
  //   );
  //   talukaTax.value = record[24] || 0;
  //   talukaTax.dispatchEvent(new Event("change"));
  //   await wait(delay);
  // }

  // Previous Year Remaining Taxes
  // 25 houseTaxPrevYear
  if (editableFields.includes("pre_gharTax")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl02$TxtPreAmt']",
    ).value = record[22] || 0;
    await wait(delay);
  }

  // 26 saPaTaxPrevYear
  if (editableFields.includes("pre_sapaTax")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl03$TxtPreAmt']",
    ).value = JSON.parse(record[23] || "{}")?.normal_water?.prev || 0;
    await wait(delay);
  }

  // 27 specialWaterTaxPrevYear
  if (editableFields.includes("prev_specTax")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl04$TxtPreAmt']",
    ).value = JSON.parse(record[23] || "{}")?.special_water?.prev || 0;
    await wait(delay);
  }

  // 28 lightTaxPrevYear
  if (editableFields.includes("prev_lightTax")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl05$TxtPreAmt']",
    ).value = JSON.parse(record[23] || "{}")?.light?.prev || 0;
    await wait(delay);
  }

  // 29 cleaningTaxPrevYear
  if (editableFields.includes("prev_cleanTax")) {
    document.querySelector(
      "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl06$TxtPreAmt']",
    ).value = JSON.parse(record[23] || "{}")?.cleaning?.prev || 0;
    await wait(delay);
  }

  // 30 talukaTaxPrevYear
  // if (editableFields.includes("prev_ta_ptax")) {
  //   document.querySelector(
  //     "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl11$TxtPreAmt']",
  //   ).value = record[30] || 0;
  //   await wait(delay);
  // }

  await wait(1000);
  await chrome.storage.local.set({ milkat_from: milkat_from + 1 });
  console.log("Waitng for 3 m-seconds...");

  // Submit
  console.log("✅ Submitted");
  document
    .querySelector('input[name="ctl00$ContentPlaceHolder1$BtnSave"]')
    .click();
}

// =====================

// =====================
// Login Automation :

function setSelectValue(selectElement, textToMatch) {
  const optionToSelect = Array.from(selectElement.options).find(
    (opt) => opt.text.trim() === textToMatch.trim(),
  );

  if (optionToSelect) {
    selectElement.value = optionToSelect.value;
    selectElement.dispatchEvent(new Event("input", { bubbles: true }));
    selectElement.dispatchEvent(new Event("change", { bubbles: true }));
  } else {
    console.warn("❌ Option text not found:", textToMatch);
  }
}

async function waitForOption(selectSelector, value, timeout = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const select = document.querySelector(selectSelector);
    if (
      select &&
      Array.from(select.options).some((opt) => opt.value === value)
    ) {
      return true;
    }
    await new Promise((res) => setTimeout(res, 200));
  }
  return false;
}

async function autoLogin() {
  const { login_id, password } = await chrome.storage.local.get([
    "login_id",
    "password",
  ]);

  if (!login_id || !password) {
    console.warn("❌ Login ID or Password missing.");
    return;
  }

  // Redirect to login page if not already there
  if (window.location.href !== "https://gramsuvidha.gujarat.gov.in/") {
    window.location.href = "https://gramsuvidha.gujarat.gov.in/";
    return;
  }

  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  // Wait until login input is available
  while (!document.querySelector('input[name="txtSiteID"]')) {
    await wait(300);
  }

  console.log("🧾 Filling login ID...");
  const loginInput = document.querySelector('input[name="txtSiteID"]');
  loginInput.value = login_id;

  // Trigger backend AJAX via events
  loginInput.dispatchEvent(new Event("input", { bubbles: true }));
  loginInput.dispatchEvent(new Event("change", { bubbles: true }));
  loginInput.dispatchEvent(new Event("blur", { bubbles: true }));
  loginInput.focus();
  loginInput.blur();

  // Wait for selects to populate
  await wait(2000);

  // 🧠 Fetch State/District/Panchayat values
  const selected_state =
    document.querySelector('input[name="txtDistrict"]')?.value?.trim() || "";
  const selected_district =
    document.querySelector('input[name="txtTaluka"]')?.value?.trim() || "";
  const selected_panchayat =
    document.querySelector('input[name="txtPanchayat"]')?.value?.trim() || "";

  // 📦 Store in chrome.storage
  await chrome.storage.local.set({
    selected_state,
    selected_district,
    selected_panchayat,
  });

  console.log("✅ Saved location info:", {
    selected_state,
    selected_district,
    selected_panchayat,
  });

  // Debug: show select values
  console.log(
    "📌 Module Options:",
    [
      ...(document.querySelector("select[name='DDLModule']")?.options || []),
    ].map((o) => o.text),
  );

  console.log(
    "📌 User Options:",
    [...(document.querySelector("select[name='DDLUser']")?.options || [])].map(
      (o) => o.text,
    ),
  );

  // Wait for DDLModule and DDLUser options to load
  await waitForOption("select[name='DDLModule']", "", true); // Just waits for any options
  await waitForOption("select[name='DDLUser']", "", true);

  // Select "પંચાયત વેરો"
  setSelectValue(
    document.querySelector("select[name='DDLModule']"),
    "પંચાયત વેરો",
  );

  // Select "તલાટી"
  setSelectValue(document.querySelector("select[name='DDLUser']"), "તલાટી");

  await wait(1000);

  const ddYear = document.querySelector("#DDLYear")?.value?.trim() || "";

  await chrome.storage.local.set({
    ddYear,
  });

  // Fill password
  const passwordInput = document.querySelector('input[name="TxtPassword"]');
  if (passwordInput) {
    passwordInput.value = password;
    passwordInput.dispatchEvent(new Event("input", { bubbles: true }));
    document.body.click(); // Trigger captcha load
  }

  await wait(100); // Wait for captcha to appear

  const captchaValue = document
    .querySelector('input[name="txtCaptcha"]')
    ?.value?.replace(/\s+/g, "");

  if (!captchaValue) {
    console.warn("⚠️ Captcha not found.");
    return;
  }

  const compareInput = document.querySelector('input[name="txtCompare"]');
  if (compareInput) {
    compareInput.value = captchaValue;
  }

  console.log("🔐 Submitting login...");

  const loginBtn = document.querySelector('input[name="BtnLogin"]');
  if (loginBtn) {
    loginBtn.click();

    // Open target tab after login
    setTimeout(() => {
      const checkDashboard = setInterval(() => {
        if (window.location.href.includes("DashBoardPV.aspx")) {
          clearInterval(checkDashboard);
          console.log(
            "✅ Login successful. Redirecting to Milkat Delete Page...",
          );
          window.location.href =
            "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListMasterMilkatPV.aspx";
        }
      }, 1000);
    }, 3000);
  }
}

// Automation to Delete Reciepts
async function startRecieptLoop() {
  const { intial_from, milkat_to } = await chrome.storage.local.get([
    "intial_from",
    "milkat_to",
  ]);

  async function getMilkatID() {
    await fillFormAndSearch(intial_from, milkat_to);

    await wait(1000);

    return (
      parseFloat(document.querySelector("tr.odd td")?.innerHTML?.trim()) ||
      false
    );
  }

  let current = intial_from;
  console.log("🧾 Starting from:", current, current <= milkat_to);

  // 🧠 Inject override first to prevent alert
  console.log("🧠 Injecting override for notifyYes...");
  injectNotifyOverride();
  setTimeout(() => {
    injectNotifyOverride();
  }, 1000);

  await wait(1000);

  while (current <= milkat_to) {
    const delBtn1 = document.querySelector('a[title="Delete"]');
    if (delBtn1) {
      delBtn1.click();

      await wait(1000);

      console.log("Try Deleting First Record!");

      document.getElementById("btnYes").click();
    }

    await wait(1000);

    // Step 1: Save currentMilkatId
    let milkatId = await getMilkatID();
    console.log("🧾 Milkat ID found:", milkatId);

    await wait(1000);

    if (!milkatId) {
      milkatId = await getMilkatID();
    }

    await chrome.storage.local.set({
      currentMilkatId: milkatId,
    });

    // Step 2: Open new tab for tax report
    if (!milkatId) {
      console.log("All Records Deleted - no records found!");

      await chrome.storage.local.set({
        record_started: false,
      });

      window.location.href =
        "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListTranTaxReceiptPV.aspx";

      return;
    }

    await wait(500);

    window.location.href =
      "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListTranTaxReceiptPV.aspx";

    current++;
  }

  alert("🎉 All Receipts & Milkat Records Deleted!");
}

// Reciept Deleteion

async function DeleteFirstReciept() {
  // Wait for inputs to load
  while (
    !document.querySelector(
      'input[name="ctl00$ContentPlaceHolder1$txtnMilkatNo"]',
    )
  ) {
    await wait(300);
  }

  // 🧠 Inject override first to prevent alert
  console.log("🧠 Injecting override for notifyYes...");
  injectNotifyOverrideReciept();
  setTimeout(() => {
    injectNotifyOverrideReciept();
  }, 1000);

  await wait(1000);

  // Fill in ID and clear date

  const { currentMilkatId } = await chrome.storage.local.get([
    "currentMilkatId",
  ]);

  document.querySelector(
    'input[name="ctl00$ContentPlaceHolder1$txtnMilkatNo"]',
  ).value = currentMilkatId;
  document.querySelector(
    'input[name="ctl00$ContentPlaceHolder1$txtReciptDate"]',
  ).value = "";

  // Trigger search
  document
    .querySelector('input[name="ctl00$ContentPlaceHolder1$BtnSave"]')
    .click();

  console.log("Finded receipts for milkat ID:", currentMilkatId);
  await wait(2000);

  // Click delete if record exists
  const delBtn2 = document.querySelector('a[title="Delete"]');
  if (delBtn2) {
    delBtn2.click();

    await wait(1000);

    document.getElementById("btnYes").click();

    await wait(1000);
  }

  console.log("Continue to next record...");
}

// MilkatMaster Adding Records Automation
async function startAddLoop() {
  const { milkat_from, milkat_to, intial_from, projectId } =
    await chrome.storage.local.get([
      "milkat_from",
      "milkat_to",
      "intial_from",
      "projectId",
    ]);

  if (milkat_from > milkat_to) {
    await chrome.storage.local.set({
      add_started: false,
      milkat_from: intial_from,
    });

    window.location.href =
      "https://gramsuvidha.gujarat.gov.in/PanchayatVero/ListMasterMilkatPV.aspx";

    console.log("🛑 Finished Adding all records.");
    return;
  }

  console.log("Fetching Record: ", milkat_from);
  // const record = await fetchDataFromSheet(
  //   "1_bs5IQ0kDT_xVLwJdihe17yuyY_UfJRKCtwoGvO7T5Y",
  //   milkat_from + 1,
  // );

  const record = await getRecords(milkat_from, projectId);

  console.log("Record found for ", milkat_from, " : ", record);

  await startFillForm(record);

  console.log("Continue Next Record.");

  await wait(200);

  window.location.href =
    "https://gramsuvidha.gujarat.gov.in/PanchayatVero/MasterMilkatPV.aspx";
}

async function fetchDataFromSheet(sheetId, currentRecordIndex) {
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json`;
  const res = await fetch(url);
  const text = await res.text();

  const json = JSON.parse(text.substring(47).slice(0, -2));

  const rows = json.table.rows.map((row) =>
    row.c.map((cell) => (cell ? cell.v : "")),
  );

  console.log(rows, currentRecordIndex);
  return rows[currentRecordIndex - 1];
}

// const headerMap = {
//  0 "ક્રમ": "serialNo",
//  1 "મકાન માલીકનું નામ": "ownerName",
//  2 "મૂલ્યાંકન વર્ષ": "valuationYear",
//  3 "કબ્જેદારનું નામ": "occupierName",
//  4 "સોસાયટીનું નામ": "societyName",
//  5 "ઘર નંબર": "houseNo",
//  6 "જુનો મિલકત નંબર": "oldPropertyNo",
//  7 "ઠરાવ નં.": "resolutionNo",
//  8 "આધાર કાર્ડ": "aadhaarCard",
//  9 "રેશન કાર્ડ": "rationCard",
//  10 "મકાનની ટાઈપ": "houseType",
//  11 "મકાનની કીમત": "houseValue",
//  12 "મકાનનો વિસ્તાર": "houseArea",
//  13 "નળ કનેક્શન?": "tapConnection",
//  14 "મિલકતનું વર્ણન": "propertyDescription",
//  15 "ઠરાવ તારીખ": "resolutionDate",
//  16 "પાનકાર્ડ": "panCard",
//  17 "મોબાઈલ નંબર": "mobileNumber",
//  18 "સર્વે / સીટી સર્વે પંચાયત": "surveyNo",
//  19 "ઘરવેરો": "houseTax",
//  20 "સા.પા.વેરો": "saPaTax",
//  21 "ખાસ પાણી વેરો": "specialWaterTax",
//  22 "લાઈટવેરો": "lightTax",
//  23 "સફાઈ વેરો": "cleaningTax",
//  24 "તાલુકા પં. કર": "talukaTax",
//   // Duplicates for previous year (manually handle based on your data logic)
//  25 "ઘરવેરો ": "houseTaxPrevYear",
//  26 "સા.પા.વેરો ": "saPaTaxPrevYear",
//  27 "ખાસ પાણી વેરો ": "specialWaterTaxPrevYear",
//  28 "લાઈટવેરો ": "lightTaxPrevYear",
//  29 "સફાઈ વેરો ": "cleaningTaxPrevYear",
//  30 "તાલુકા પં. કર ": "talukaTaxPrevYear",
// };

async function startFillForm(record) {
  console.log("Here is the Fetched Record", record);

  const { milkat_from, extDate, resolutionNumber, extYear, extPanchayat } =
    await chrome.storage.local.get([
      "milkat_from",
      "extDate",
      "resolutionNumber",
      "extYear",
      "extPanchayat",
    ]);
  const tharavDate = new Date(extDate || "1-1-2026");

  // const tharavDate = new Date(date);

  const delay = 100; // 4 milliseconds
  injectNotifyOverrideAdd();

  // 1 ownerName
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$TxtCHouseOwnersName']",
  ).value = record[3] || "";
  await wait(delay);

  // 2 valuationYear
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$TxtCHouseKeepersName']",
  ).value = extYear;
  await wait(delay);

  // 3 occupierName
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$TxtcHouseKabjedarName']",
  ).value = record[4] || "";
  await wait(delay);

  // 4 societyName
  if (record[1]) {
    selectSociety(record[1]);
  }
  await wait(delay);

  // 5 houseNo
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$TxtCHouseNo']",
  ).value = record[2] || "";
  await wait(delay);

  // 6 oldPropertyNo
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$TxtcBlockNo']",
  ).value = record[5] || "";
  await wait(delay);

  // 7 revolutionNo
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$TxtcTharavNo']",
  ).value = resolutionNumber || "";
  await wait(delay);

  // 8 aadhaarCard
  // if (record[8]) {
  //   document.querySelector(
  //     "input[name='ctl00$ContentPlaceHolder1$TxtAadharCardNoMask']",
  //   ).value = record[8] || "";
  //   await wait(delay);
  // }

  // 9 rationCard
  // if (record[9]) {
  //   document.querySelector(
  //     "input[name='ctl00$ContentPlaceHolder1$TxtRationCardNo']",
  //   ).value = record[9] || "";
  //   await wait(delay);
  // }

  // 10 houseType
  selectHouseType(record[8]);
  await wait(delay);

  // 11 houseValue
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$TxtNHouseValue']",
  ).value = record[19] || 0;
  await wait(delay);

  // 12 houseArea
  // document.querySelector(
  //   "input[name='ctl00$ContentPlaceHolder1$TxtnHouseArea']",
  // ).value = record[12] || "";
  // await wait(delay);

  // 13 tapConnection
  selectTapConnection(record[12]);
  await wait(delay);

  // 14 PropertyDescription
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$TxtCDescription']",
  ).value =
    `${record[8]?.includes("પ્લોટ") ? record[8] : ""} ${record[16]} ${record[7] ? `, ${record[7]}` : ""}`?.trim();

  // ).value = `${record[16]}${record[7] ? `, ${record[7]}` : ""}`;
  await wait(delay);

  // 15 resolutionDate
  setResolutionDate(
    `${String(tharavDate?.getDate()).padStart(2, "0")}/${String(tharavDate?.getMonth() + 1).padStart(2, "0")}/${tharavDate?.getFullYear()}`,
  );
  // `${tharavDate.getDate()?.toFixed(2)}-${(tharavDate.getMonth() + 1)?.toFixed(2)}-${tharavDate.getFullYear()}`,
  await wait(delay);

  // 16 panCard
  // if (record[16]) {
  //   document.querySelector(
  //     "input[name='ctl00$ContentPlaceHolder1$TxtPanCardNo']",
  //   ).value = record[16] || "";
  //   await wait(delay);
  // }

  // 17 mobileNumber
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$TxtMobileNo']",
  ).value = record[6] || "";

  await wait(delay);

  await wait(1000);

  // 18 surveyNo
  selectSurveyNo(extPanchayat);
  await wait(delay);

  // Taxes
  // 19 houseTax
  let houseTax = document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl02$TxtCurrAmt']",
  );

  do {
    await wait(delay + 200);
    console.log("waiting!!");
  } while (!houseTax.value);

  await wait(delay + 1000);
  houseTax.value = record[20] || 0;
  houseTax.dispatchEvent(new Event("change"));

  await wait(delay);

  // 20 saPaTax
  let saPaTax = document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl03$TxtCurrAmt']",
  );
  saPaTax.value = JSON.parse(record[21] || "{}")?.normal_water?.curr || 0;
  saPaTax.dispatchEvent(new Event("change"));
  await wait(delay);

  // 21 specialWaterTax
  let specialWaterTax = document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl04$TxtCurrAmt']",
  );
  specialWaterTax.value =
    JSON.parse(record[21] || "{}")?.special_water?.curr || 0;
  specialWaterTax.dispatchEvent(new Event("change"));
  await wait(delay);

  // 22 lightTax
  let lightTax = document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl05$TxtCurrAmt']",
  );
  lightTax.value = JSON.parse(record[21] || "{}")?.light?.curr || 0;
  lightTax.dispatchEvent(new Event("change"));
  await wait(delay);

  // 23 cleaningTax
  let cleaningTax = document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl06$TxtCurrAmt']",
  );
  cleaningTax.value = JSON.parse(record[21] || "{}")?.cleaning?.curr || 0;
  cleaningTax.dispatchEvent(new Event("change"));
  await wait(delay);

  // 24 talukaTax
  // let talukaTax = document.querySelector(
  //   "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl11$TxtCurrAmt']",
  // );
  // talukaTax.value = record[24] || 0;
  // talukaTax.dispatchEvent(new Event("change"));
  // await wait(delay);

  // Previous Year Remaining Taxes
  // 25 houseTaxPrevYear
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl02$TxtPreAmt']",
  ).value = record[22] || 0;
  await wait(delay);

  // 26 saPaTaxPrevYear
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl03$TxtPreAmt']",
  ).value = JSON.parse(record[23] || "{}")?.normal_water?.prev || 0;
  await wait(delay);

  // 27 specialWaterTaxPrevYear
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl04$TxtPreAmt']",
  ).value = JSON.parse(record[23] || "{}")?.special_water?.prev || 0;
  await wait(delay);

  // 28 lightTaxPrevYear
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl05$TxtPreAmt']",
  ).value = JSON.parse(record[23] || "{}")?.light?.prev || 0;
  await wait(delay);

  // 29 cleaningTaxPrevYear
  document.querySelector(
    "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl06$TxtPreAmt']",
  ).value = JSON.parse(record[23] || "{}")?.cleaning?.prev || 0;
  await wait(delay);

  // 30 talukaTaxPrevYear
  // document.querySelector(
  //   "input[name='ctl00$ContentPlaceHolder1$GVTax$ctl11$TxtPreAmt']",
  // ).value = JSON.parse(record[23] ||"{}")?.normal_water?.prev  || 0;
  await wait(delay * 20);

  console.log("Waitng for 10 seconds...");

  // Submit
  console.log("✅ Submitted");
  await chrome.storage.local.set({ milkat_from: milkat_from + 1 });

  document
    .querySelector('input[name="ctl00$ContentPlaceHolder1$BtnSave"]')
    .click();

  await wait(200);
}

// function selectSociety(societyValueFromSheet) {
//   const selectElement = document.querySelector(
//     'select[name="ctl00$ContentPlaceHolder1$DDLSociety"]',
//   );
//   const options = Array.from(selectElement.options);

//   // Normalize Gujarati text for comparison
//   const normalize = (str) => str.replace(/\s/g, "").toLowerCase();

//   const matchedOption = options.find((option) => {
//     const normalizedOptionText = normalize(option.textContent);
//     const normalizedSheetValue = normalize(societyValueFromSheet);
//     return normalizedOptionText.includes(normalizedSheetValue);
//   });

//   if (matchedOption) {
//     selectElement.value = matchedOption.value;
//     // Trigger change if required
//     selectElement.dispatchEvent(new Event("change"));
//     console.log("✅ Matched and selected:", matchedOption.textContent);
//   } else {
//     console.warn("❌ No match found for:", societyValueFromSheet);
//   }
// }

function selectSociety(societyValueFromSheet) {
  const selectElement = document.querySelector(
    'select[name="ctl00$ContentPlaceHolder1$DDLSociety"]',
  );

  if (!selectElement) {
    console.error("❌ Society dropdown not found.");
    return;
  }

  const options = Array.from(selectElement.options);

  // Normalize Gujarati text for accurate matching
  const normalize = (str) =>
    String(str)
      .normalize("NFKC") // Unicode normalization
      .replace(/[\u200B-\u200D\uFEFF]/g, "") // Remove Zero Width chars
      .replace(/\u00A0/g, " ") // Replace Non-breaking space
      .replace(/\[\d+\]/g, "") // Remove [18], [25], etc.
      .replace(/\s+/g, "") // Remove all spaces
      .trim()
      .toLowerCase();

  const normalizedSheetValue = normalize(societyValueFromSheet);

  const matchedOption = options.find((option) => {
    const normalizedOptionText = normalize(option.textContent);

    // Uncomment these lines for debugging
    // console.log("Option :", normalizedOptionText);
    // console.log("Sheet  :", normalizedSheetValue);

    return normalizedOptionText.includes(normalizedSheetValue);
  });

  if (matchedOption) {
    selectElement.value = matchedOption.value;

    // Trigger change event
    selectElement.dispatchEvent(new Event("change", { bubbles: true }));

    console.log("✅ Matched and selected:", matchedOption.textContent);
  } else {
    console.warn("❌ No match found for:", societyValueFromSheet);

    // Helpful debugging
    console.log("Available Options:");
    options.forEach((option) => {
      console.log(
        `"${normalize(option.textContent)}" -> "${option.textContent}"`,
      );
    });
  }
}

function selectHouseType(textFromSheet) {
  const selectElement = document.querySelector(
    'select[name="ctl00$ContentPlaceHolder1$DDLNTypeOfBuilding"]',
  );
  const options = Array.from(selectElement.options);

  const normalize = (str) =>
    str?.toString().trim().replace(/\s/g, "").toLowerCase();

  // const normalizedInput = normalize(textFromSheet);

  // ✅ 1. Try exact match first
  let matchedOption = options.find((option) => {
    if (
      [
        "દુકાન",
        "ધાર્મિક સ્થળ",
        "પ્રાઈવેટ - સંસ્થાઓ",
        "કારખાના - ઇન્ડસ્ટ્રીજ઼",
        "ટ્રસ્ટ મિલ્કત / NGO",
        "મંડળી - સેવા સહકારી મંડળી",
        "બેંક - અર્ધ સરકારી બેંક",
        "બેંક - પ્રાઇટ બેંક",
        "કોમ્પપ્લેક્ષ",
        "હિરાના કારખાના નાના",
        "હિરાના કારખાના મોટા",
        "મોબાઈલ ટાવર",
        "પેટ્રોલ પંપ, ગેસ પંપ",
      ].some((item) => textFromSheet.includes(item))
    ) {
      return normalize(option.textContent) === normalize("બિન રહેઠાણ");
    } else if (
      ["પ્લોટ સરકારી - કોમનપ્લોટ", "પ્લોટ (ફરતી દિવાલ) સરકારી"].some((item) =>
        textFromSheet.includes(item),
      )
    ) {
      return normalize(option.textContent) === normalize("કોમન પ્લોટ");
    } else if (
      ["પ્લોટ ખાનગી - ખુલ્લી જગ્યા", "પ્લોટ (ફરતી દિવાલ) ખાનગી"].some((item) =>
        textFromSheet.includes(item),
      )
    ) {
      return normalize(option.textContent) === normalize("પ્લોટ");
    } else if (
      ["રહેણાંક - મકાન", "સરકારી સહાય આવાસ"].some((item) =>
        textFromSheet.includes(item),
      )
    ) {
      return normalize(option.textContent) === normalize("રહેઠાણ");
    } else if (
      ["સરકારી મિલ્ક્ત", "બેંક - સરકારી"].some((item) =>
        textFromSheet.includes(item),
      )
    ) {
      return normalize(option.textContent) === normalize("સરકારી મિલ્કત");
    }
  });

  // બિન રહેઠાણ
  // કોમન પ્લોટ
  // પ્લોટ
  // રહેઠાણ
  // સરકારી મિલ્કત

  // 🔁 2. If not found, try loose match (includes)
  // if (!matchedOption) {
  //   matchedOption = options.find((option) =>
  //     normalize(option.textContent).includes(normalize(textFromSheet)),
  //   );
  // }

  if (matchedOption) {
    selectElement.value = matchedOption.value;
    selectElement.dispatchEvent(new Event("change"));
    console.log("✅ Matched and selected:", matchedOption.textContent);
  } else {
    console.warn("❌ No exact or loose match found for:", textFromSheet);
  }
}

function selectTapConnection(textFromSheet) {
  const selectElement = document.querySelector(
    'select[name="ctl00$ContentPlaceHolder1$DDLnPipeLineID"]',
  );
  const options = Array.from(selectElement.options);

  const gujDigits = {
    0: "૦",
    1: "૧",
    2: "૨",
    3: "૩",
    4: "૪",
    5: "૫",
    6: "૬",
    7: "૭",
    8: "૮", // Confirm this is intentional (instead of '૮' for 8)
    9: "૯",
  };

  const normalize = (str) =>
    str
      ?.toString()
      .trim()
      .replace(/\s/g, "") // Remove spaces
      .replace(/[0-9]/g, (d) => gujDigits[d]) // Convert all digits
      .replace(/[ઈ]/g, "ઇ") // Normalize variant letters
      .replace(/[લાઈંલાઇન]/g, "લાઇન") // Handle variations like લાઈં vs લાઇન
      .replace(/ર/g, "૨") // Fix cases like 1/ર -> ૧/૨
      .toLowerCase() || str;

  const normalizedInput = normalize(textFromSheet === "" ? "0" : textFromSheet);

  // 1. Exact match
  let matchedOption = options.find((option) => {
    if (Number(textFromSheet || 0) === 0) {
      return normalize(option.textContent) === normalize("નથી");
    } else if (Number(textFromSheet) === 1) {
      return normalize(option.textContent) === normalize("૧ લાઇન");
    } else if (Number(textFromSheet) === 2) {
      return normalize(option.textContent) === normalize("૧/૨ લાઇન");
    } else if (Number(textFromSheet) === 2) {
      return normalize(option.textContent) === normalize("૩/૪ લાઇન");
    }
    // normalize(option.textContent) === normalizedInput,
  });

  // 2. Loose match
  if (!matchedOption) {
    matchedOption = options.find((option) =>
      normalize(option.textContent).includes(normalizedInput),
    );
  }

  // 3. None
  if (!matchedOption) {
    matchedOption = options.find((option) =>
      normalize(option.textContent).includes("નથી"),
    );
  }

  if (matchedOption) {
    selectElement.value = matchedOption.value;
    selectElement.dispatchEvent(new Event("change", { bubbles: true }));
    console.log("✅ Pipeline matched:", matchedOption.textContent);
  } else {
    console.warn("❌ Pipeline match not found for:", textFromSheet);

    selectElement.value = 50;
    selectElement.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function setResolutionDate(sheetDateStr) {
  const input = document.querySelector(
    'input[name="ctl00$ContentPlaceHolder1$TxtdTharavDate"]',
  );

  if (!input || !sheetDateStr) {
    console.warn("❌ Invalid date or input element not found");
    return;
  }

  // if (!input || !sheetDateStr || !sheetDateStr.startsWith("Date(")) {
  //   console.warn("❌ Invalid date or input element not found");
  //   return;
  // }

  // // Extract values: Date(2025,0,24) → [2025, 0, 24]
  // const dateParts = sheetDateStr
  //   .replace("Date(", "")
  //   .replace(")", "")
  //   .split(",")
  //   .map(Number);

  // const year = dateParts[0];
  // const month = String(dateParts[1] + 1).padStart(2, "0"); // 0-based → 1-based
  // const day = String(dateParts[2]).padStart(2, "0");

  // const formattedDate = `${day}/${month}/${year}`;

  input.value = sheetDateStr;
  input.dispatchEvent(new Event("change"));

  // console.log("📅 Final Tharav Date Set:", formattedDate);
  console.log("📅 Final Tharav Date Set:", sheetDateStr);
}

function selectSurveyNo(societyValueFromSheet) {
  const selectElement = document.querySelector(
    'select[name="ctl00$ContentPlaceHolder1$DDLPanchayat"]',
  );
  const options = Array.from(selectElement.options);

  // Normalize Gujarati text for comparison
  const normalize = (str) => str?.trim().toLowerCase();

  const matchedOption = options.find((option) => {
    const normalizedOptionText = normalize(option.textContent);
    const normalizedSheetValue = normalize(societyValueFromSheet);
    return normalizedOptionText.includes(normalizedSheetValue);
  });

  if (matchedOption) {
    selectElement.value = matchedOption.value;
    // Trigger change if required
    selectElement.dispatchEvent(new Event("change"));
    console.log("✅ Matched and selected:", matchedOption.textContent);
  } else {
    console.warn("❌ No match found for:", societyValueFromSheet);
  }
}
