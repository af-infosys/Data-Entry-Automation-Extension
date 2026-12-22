const CACHE_KEY = "projectsCache";

projects.innerHTML = `<option value="" disabled selected>Select</option>`;

function getCachedProjects() {
  const cache = localStorage.getItem(CACHE_KEY);
  return cache ? JSON.parse(cache) : null;
}

function setCachedProjects(data) {
  localStorage.setItem(CACHE_KEY, JSON.stringify(data));
}

function renderProjects(data, selectedId) {
  const options = data.map((project) => {
    const selected = selectedId === project?.sheetId ? "selected" : "";
    return `<option value="${project?.sheetId}" ${selected}>
      ${project?.spot?.gaam}, ${project?.spot?.taluka}, ${project?.spot?.district} - ${project?.sheetId}
    </option>`;
  });

  projects.innerHTML =
    `<option value="" disabled>Select</option>` + options.join("");
}

async function fetchProjects() {
  const res = await fetch(
    "https://a-f-infosys-smart-management-plxw.onrender.com/api/work/extension",
  );
  //  const res = await fetch("http://localhost:4000/api/work/extension");
  const { data } = await res.json();
  return data;
}

async function loadProjects() {
  try {
    // localStorage for selection too (since you're committing to it now)
    const { projectId } = await chrome.storage.local.get(["projectId"]);

    // 1. Instant render from cache
    const cached = getCachedProjects();
    if (cached) {
      renderProjects(cached, projectId);
    }

    // 2. Always fetch fresh
    const fresh = await fetchProjects();
    if (!fresh) return;

    // 3. Update if changed
    renderProjects(fresh, projectId);
    setCachedProjects(fresh);
  } catch (err) {
    console.error(err);
  }
}

loadProjects();

projects.addEventListener("change", async () => {
  const projectId = projects.value;

  await chrome.storage.local.set({
    projectId,
  });

  const cachedProject = getCachedProjects().find(
    (project) => project.sheetId === projectId,
  );
  if (!cachedProject) return;

  // loginId.value = cachedProject.loginId;
  loginId.value = cachedProject.loginId;
  password.value = cachedProject.password;

  chrome.storage.local.set({
    login_id: cachedProject.loginId,
    password: cachedProject.password,

    extDate: cachedProject.date,
    resolutionNumber: cachedProject.resolutionNumber,
    extYear: cachedProject.extYear,
    extPanchayat: cachedProject.extPanchayat,
  });
});

// Updating the Local Storage
const inputFields = ["loginId", "password", "from", "to"];

inputFields.forEach((id) => {
  const el = document.getElementById(id);
  if (!el) return;

  const updateStorage = () => {
    const login = document.getElementById("loginId").value.trim() || "";
    const pass = document.getElementById("password").value.trim() || "";
    const from = parseFloat(document.getElementById("from").value) || "";
    const to = parseFloat(document.getElementById("to").value) || "";

    chrome.storage.local.set({
      login_id: login,
      password: pass,
      intial_from: from,
      milkat_from: from,
      milkat_to: to,
    });
  };

  el.addEventListener("input", updateStorage);
  el.addEventListener("change", updateStorage);
});

// Start Automation
function startAutomation(mode) {
  const login = document.getElementById("loginId").value.trim();
  const pass = document.getElementById("password").value.trim();
  const from = parseFloat(document.getElementById("from").value);
  const to = parseFloat(document.getElementById("to").value);

  if (!login || !pass || isNaN(from) || isNaN(to)) {
    alert("⚠️ Fill in all fields correctly!");
    return;
  }

  const settings = {
    login_id: login,
    password: pass,
    milkat_from: from,
    intial_from: from,
    milkat_to: to,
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
    updateUI();
  });
}

document.getElementById("open-dashboard")?.addEventListener("click", () => {
  chrome.runtime.sendMessage("OPEN_DASHBOARD");
});

document.getElementById("start-delete")?.addEventListener("click", () => {
  startAutomation("delete");
});

document
  .getElementById("start-reciept-delete")
  ?.addEventListener("click", () => {
    startAutomation("reciept");
  });

document.getElementById("start-add")?.addEventListener("click", () => {
  startAutomation("add");
});

document.getElementById("edit-records")?.addEventListener("click", () => {
  startAutomation("edit");
});

document.getElementById("stop")?.addEventListener("click", () => {
  chrome.storage.local.set(
    {
      milkat_started: false,
      record_started: false,
      add_started: false,
      edit_started: false,
    },
    updateUI,
  );
});

function updateUI() {
  chrome.storage.local.get(
    [
      "login_id",
      "password",
      "milkat_from",
      "intial_from",
      "milkat_to",
      "currentMilkatId",
      "milkat_started",
      "record_started",
      "add_started",
      "edit_started",
      "form_index",
      "form_data_array",
      "selected_state",
      "selected_district",
      "selected_panchayat",
      "ddYear",
    ],
    (d) => {
      // Inputs
      document.getElementById("loginId").value = d.login_id || "";
      document.getElementById("password").value = d.password || "";
      document.getElementById("from").value = d.intial_from || "";
      document.getElementById("to").value = d.milkat_to || "";

      // Status
      document.getElementById("state").innerText = d.selected_state || "-";
      document.getElementById("district").innerText =
        d.selected_district || "-";
      document.getElementById("panchayat").innerText =
        d.selected_panchayat || "-";
      document.getElementById("year").innerText = d.ddYear || "-";

      // Progress
      const total = d.milkat_to - d.intial_from;
      const done = d.milkat_from - d.intial_from;
      const delProgress =
        d.milkat_started || d.edit_started
          ? Math.min(100, Math.round((done / total) * 100))
          : 0;

      document.getElementById("bar-delete").style.width = delProgress + "%";
      document.getElementById("delete-percent").innerHTML =
        `<span class="loader">
            <svg
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              viewBox="0 0 24 24"
              class="spinner"
            >
              <path d="M4.93 4.93a10 10 0 0 1 14.14 0" />
              <path d="M4.93 19.07a10 10 0 0 0 14.14 0" opacity="0.3" />
            </svg>
          </span>` +
        d.milkat_from +
        "/" +
        d.milkat_to +
        " - " +
        delProgress +
        "%";

      // Reciept Delete
      const recieptDone = d.currentMilkatId - d.intial_from;
      const recieptProgress = d.record_started
        ? Math.min(100, Math.round((recieptDone / total) * 100))
        : 0;

      document.getElementById("bar-reciept").style.width =
        recieptProgress + "%";
      document.getElementById("reciept-percent").innerHTML =
        `<span class="loader">
            <svg
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              viewBox="0 0 24 24"
              class="spinner"
            >
              <path d="M4.93 4.93a10 10 0 0 1 14.14 0" />
              <path d="M4.93 19.07a10 10 0 0 0 14.14 0" opacity="0.3" />
            </svg>
          </span>` +
        (d.currentMilkatId ? d.currentMilkatId : "0") +
        "/" +
        d.milkat_to +
        " - " +
        recieptProgress +
        "%";

      // Add
      const addDone = d.milkat_from - d.intial_from;
      const addProgress = d.add_started
        ? Math.min(100, Math.round((addDone / total) * 100))
        : 0;

      document.getElementById("bar-add").style.width = addProgress + "%";
      document.getElementById("add-percent").innerHTML =
        `<span class="loader">
            <svg
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              viewBox="0 0 24 24"
              class="spinner"
            >
              <path d="M4.93 4.93a10 10 0 0 1 14.14 0" />
              <path d="M4.93 19.07a10 10 0 0 0 14.14 0" opacity="0.3" />
            </svg>
          </span>` +
        d.milkat_from +
        "/" +
        d.milkat_to +
        " - " +
        addProgress +
        "%";

      if (!d.milkat_started || !d.edit_started) {
        document.getElementById("delete-percent").innerHTML = "0%";
        document.getElementById("del-progress").classList.add("hide");
      } else {
        document.getElementById("del-progress").classList.remove("hide");
      }

      if (!d.record_started) {
        document.getElementById("reciept-percent").innerHTML = "0%";
        document.getElementById("reciept-progress").classList.add("hide");
      } else {
        document.getElementById("reciept-progress").classList.remove("hide");
      }

      if (!d.add_started) {
        document.getElementById("add-progress").classList.add("hide");
      } else {
        document.getElementById("add-progress").classList.remove("hide");
      }

      // Button Disable Logic
      const disable =
        d.milkat_started || d.add_started || d.record_started || d.edit_started;
      document.getElementById("start-delete").disabled = disable;
      document.getElementById("start-reciept-delete").disabled = disable;
      document.getElementById("start-add").disabled = disable;
      document.getElementById("edit-nav").style.display = disable
        ? "none"
        : "block";

      if (document.getElementById("edit-records")) {
        document.getElementById("edit-records").disabled = disable;
      }
      document.getElementById("stop").disabled = !disable;
    },
  );
}

updateUI();
setInterval(() => {
  chrome.storage.local.get(
    ["milkat_started", "record_started", "add_started", "edit_started"],
    (d) => {
      if (
        !d.milkat_started &&
        !d.record_started &&
        !d.add_started &&
        !d.edit_started
      ) {
        return;
      }

      setTimeout(() => {
        updateUI();
      }, 1000);
    },
  );
}, 1000);
