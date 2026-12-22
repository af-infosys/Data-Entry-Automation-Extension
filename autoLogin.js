async function autoLogin() {
  const { login_id, password } = await chrome.storage.local.get([
    "login_id",
    "password",
  ]);

  if (!login_id || !password) {
    console.warn("❌ Login ID or Password missing.");
    return;
  }

  // Open login page
  if (window.location.href !== "https://gramsuvidha.gujarat.gov.in/") {
    window.location.href = "https://gramsuvidha.gujarat.gov.in/";
    return; // Reloads, wait for next cycle to continue
  }

  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  // Wait until DOM is ready
  while (!document.querySelector('input[name="txtSiteID"]')) {
    await wait(300);
  }

  console.log("🧾 Filling login ID...");
  const loginInput = document.querySelector('input[name="txtSiteID"]');
  loginInput.value = login_id;
  loginInput.dispatchEvent(new Event("input"));
  document.body.click(); // Trigger loading of village & state

  await wait(1500); // wait for modules & users to load

  // Select PanchayatVero
  const moduleSelect = document.querySelector('select[name="DDLModule"]');
  if (moduleSelect) {
    moduleSelect.value = "PanchayatVero";
    moduleSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // Select Talati user
  const userSelect = document.querySelector('select[name="DDLUser"]');
  if (userSelect) {
    userSelect.value = "220E8302-1B69-4D00-8A4F-BEF8224D305D";
    userSelect.dispatchEvent(new Event("change", { bubbles: true }));
  }

  await wait(1000); // Wait after selects

  // Fill password
  const passwordInput = document.querySelector('input[name="TxtPassword"]');
  passwordInput.value = password;
  passwordInput.dispatchEvent(new Event("input"));
  document.body.click(); // Trigger captcha

  await wait(1200); // Wait for captcha value to load

  // Get captcha and fill compare
  const captchaValue = document
    .querySelector('input[name="txtCaptcha"]')
    ?.value?.replace(/\s+/g, "");
  if (!captchaValue) {
    console.warn("⚠️ Captcha value not found.");
    return;
  }

  const compareInput = document.querySelector('input[name="txtCompare"]');
  compareInput.value = captchaValue;

  console.log("🔐 Submitting login...");

  // Submit login
  const loginBtn = document.querySelector('input[name="BtnLogin"]');
  if (loginBtn) {
    loginBtn.click();

    // Wait 3 seconds then open milkat tab
    setTimeout(() => {
      chrome.runtime.sendMessage("OPEN_MILKAT_TAB");
    }, 3000);
  }

  setInterval(() => {
    console.log("Working...!");
  }, 1000);

  // Don't continue here, page reloads
}

export default autoLogin;
