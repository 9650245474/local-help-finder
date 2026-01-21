// ui.js
// -------------------------
// UI Controller
// -------------------------

import { t, setLanguage, getCurrentLanguage } from "./i18n.js";
import {
  addContact,
  getContacts,
  deleteContact,
  exportContacts,
  importContacts
} from "./data.js";
import { triggerEmergency } from "./emergency.js";

const CATEGORY_META = {
  doctor: { icon: "🩺", color: "cat-doctor" },
  ambulance: { icon: "🚑", color: "cat-ambulance" },
  police: { icon: "🚓", color: "cat-police" },
  fire: { icon: "🔥", color: "cat-fire" },
  plumber: { icon: "🔧", color: "cat-plumber" },
  electrician: { icon: "⚡", color: "cat-electrician" },
  default: { icon: "📌", color: "cat-default" }
};

/**
 * Cache DOM elements
 * Root cause fix: repeated DOM queries avoided
 */
const DOM = {};

/**
 * Initialize UI
 * Called only once from app.js
 */
export function initUI() {
  cacheDOM();
  bindEvents();
  renderText();
  renderContactList();

  console.log("🖥️ UI initialized");
}

/**
 * Cache required DOM elements safely
 */
function cacheDOM() {
  DOM.title = document.getElementById("app-title");
  DOM.langToggle = document.getElementById("lang-toggle");
  DOM.addBtn = document.getElementById("add-contact-btn");
  DOM.emergencyBtn = document.getElementById("emergency-btn");
  DOM.modal = document.getElementById("contact-modal");
  DOM.form = document.getElementById("contact-form");
  DOM.nameInput = document.getElementById("contact-name");
  DOM.phoneInput = document.getElementById("contact-phone");
  DOM.categorySelect = document.getElementById("contact-category");
  DOM.contactList = document.getElementById("contact-list");
  DOM.cancelBtn = document.getElementById("cancel-btn");
  DOM.formError = document.getElementById("form-error");
  DOM.backupBtn = document.getElementById("backup-btn");
  DOM.restoreBtn = document.getElementById("restore-btn");
  DOM.restoreFile = document.getElementById("restore-file");

  // Safety check (root cause protection)
  for (const key in DOM) {
    if (!DOM[key]) {
      console.warn(`⚠️ Missing DOM element: ${key}`);
    }
  }
}

/**
 * Bind UI events
 * Root cause fix: no inline onclick handlers
 */
function bindEvents() {
  if (DOM.langToggle) {
    DOM.langToggle.addEventListener("click", toggleLanguage);
  }

  if (DOM.addBtn) {
    DOM.addBtn.addEventListener("click", onAddContact);
  }

  if (DOM.emergencyBtn) {
    DOM.emergencyBtn.addEventListener("click", onEmergency);
  }
  if (DOM.form) {
    DOM.form.addEventListener("submit", onFormSubmit);
  }
  
  if (DOM.cancelBtn) {
    DOM.cancelBtn.addEventListener("click", closeModal);
  }
  if (DOM.backupBtn) {
    DOM.backupBtn.addEventListener("click", onBackup);
  }
  
  if (DOM.restoreBtn && DOM.restoreFile) {
    DOM.restoreBtn.addEventListener("click", () =>
      DOM.restoreFile.click()
    );
  
    DOM.restoreFile.addEventListener("change", onRestore);
  }
}

/**
 * Render all translatable text
 * Root cause fix: one render function
 */
function renderText() {
  if (DOM.title) DOM.title.innerText = t("app_title");
  if (DOM.addBtn) DOM.addBtn.innerText = t("add_contact");
  if (DOM.emergencyBtn) DOM.emergencyBtn.innerText = t("emergency");

  if (DOM.langToggle) {
    DOM.langToggle.innerText =
      getCurrentLanguage() === "en" ? "हिंदी" : "English";
  }
}

/**
 * Toggle language handler
 */
function toggleLanguage() {
  const newLang = getCurrentLanguage() === "en" ? "hi" : "en";
  setLanguage(newLang);
  renderText();
}

/**
 * Add contact handler (stub for now)
 */
function onAddContact() {
  openModal();
}

/**
 * Emergency handler (stub for now)
 */


function onEmergency() {
  triggerEmergency();
}

function openModal() {
  if (DOM.formError) DOM.formError.innerText = "";
  DOM.modal.classList.remove("hidden");
}

function closeModal() {
  DOM.modal.classList.add("hidden");
  DOM.form.reset();
}

function onFormSubmit(event) {
  event.preventDefault();

  try {
    addContact({
      name: DOM.nameInput.value,
      phone: DOM.phoneInput.value,
      category: DOM.categorySelect.value
    });

    closeModal();
    renderContactList();
    alert("✅ Contact saved successfully");

  } catch (error) {
    if (DOM.formError) {
      DOM.formError.innerText = error.message;
    }
  }
}

function renderContactList() {
  if (!DOM.contactList) return;

  const contacts = getContacts();
  DOM.contactList.innerHTML = "";

  if (contacts.length === 0) {
    const li = document.createElement("li");
    li.innerText = t("no_data");
    DOM.contactList.appendChild(li);
    return;
  }

  contacts.forEach((contact) => {
    const li = document.createElement("li");
  
    const meta = CATEGORY_META[contact.category] || CATEGORY_META.default;
  
    const info = document.createElement("div"); // ✅ FIX
    info.classList.add("contact-info", meta.color);
  
    info.innerHTML = `
      <strong>${meta.icon} ${contact.name}</strong><br/>
      <span>${contact.phone}</span><br/>
      <small>${contact.category}</small>
    `;
  
    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.innerText = "✖";
    delBtn.title = "Delete";
  
    delBtn.addEventListener("click", () => {
      const confirmDelete = confirm(
        `Delete contact:\n${contact.name}?`
      );
      if (!confirmDelete) return;
  
      deleteContact(contact.id);
      renderContactList();
    });
  
    li.appendChild(info);
    li.appendChild(delBtn);
    DOM.contactList.appendChild(li);
  });
}
function onBackup() {
  const json = exportContacts();
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "local-help-backup.json";
  a.click();

  URL.revokeObjectURL(url);
}

function onRestore(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    try {
      importContacts(reader.result);
      renderContactList();
      alert("✅ Backup restored successfully");
    } catch (error) {
      alert("❌ Restore failed:\n" + error.message);
    }
  };

  reader.readAsText(file);
}