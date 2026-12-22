// == Edit Field Memorizer ==
document.addEventListener("DOMContentLoaded", async () => {
  const allCheckboxes = document.querySelectorAll("input[type='checkbox']");

  // Load stored checkbox states
  chrome.storage.local.get("editableFields", (result) => {
    const savedFields = result.editableFields || [];

    allCheckboxes.forEach((checkbox) => {
      if (savedFields.includes(checkbox.id)) {
        checkbox.checked = true;
      }
    });
  });

  // Listen for changes and update chrome storage
  allCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", async () => {
      const checkedFields = Array.from(allCheckboxes)
        .filter((c) => c.checked)
        .map((c) => c.id);

      chrome.storage.local.set({ editableFields: checkedFields }, () => {
        console.log("✅ Saved editable fields:", checkedFields);
      });
    });
  });
});

function startAutomation(mode) {
  const settings = {
    milkat_started: mode === "delete",
    record_started: mode === "reciept",
    add_started: mode === "add",
    edit_started: mode === "edit",
    form_index: 0,
  };

  chrome.storage.local.set(settings, () => {
    if (mode === "add") {
      chrome.runtime.sendMessage("OPEN_ADD_TAB");
    } else {
      chrome.runtime.sendMessage("OPEN_MILKAT_TAB");
    }
  });
}

document.getElementById("edit-records")?.addEventListener("click", () => {
  startAutomation("edit");
});
