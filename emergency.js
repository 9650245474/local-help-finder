// emergency.js
// -------------------------
// Emergency Contact Manager
// -------------------------

import { getContacts } from "./data.js";

/**
 * Define which categories are considered emergency
 * Root cause fix: hard-coded logic removed
 */
const EMERGENCY_CATEGORIES = [
  "doctor",
  "ambulance",
  "police",
  "fire"
];

/**
 * Get best emergency contact
 * Strategy:
 * 1. Filter emergency categories
 * 2. Pick most recently added
 */
function getEmergencyContact() {
  const contacts = getContacts();

  if (!contacts.length) return null;

  const emergencyContacts = contacts.filter((c) =>
    EMERGENCY_CATEGORIES.includes(c.category)
  );

  if (!emergencyContacts.length) return null;

  // Most recent contact first
  emergencyContacts.sort((a, b) => b.createdAt - a.createdAt);

  return emergencyContacts[0];
}

/**
 * Validate phone number before calling
 * Root cause fix: no invalid calls
 */
function isValidPhone(phone) {
  return /^[0-9]{7,15}$/.test(phone);
}

/**
 * Trigger emergency call
 * Public API for UI
 */
export function triggerEmergency() {
  try {
    const contact = getEmergencyContact();

    if (!contact) {
      alert("❌ No emergency contact available");
      return;
    }

    if (!isValidPhone(contact.phone)) {
      alert("❌ Emergency contact has invalid phone number");
      return;
    }

    const confirmCall = confirm(
      `🚨 Emergency Call\n\n` +
      `Name: ${contact.name}\n` +
      `Category: ${contact.category}\n` +
      `Phone: ${contact.phone}\n\n` +
      `Do you want to call now?`
    );

    if (!confirmCall) return;

    // Desktop-safe call trigger
    window.location.href = `tel:${contact.phone}`;

    console.log("🚨 Emergency call triggered:", contact);

  } catch (error) {
    console.error("❌ Emergency failure:", error);
    alert("Emergency system failed. Please try manually.");
  }
}

export function triggerEmergency() {
  const confirmed = confirm(
    "Emergency call will be placed.\n\nContinue?"
  );

  if (!confirmed) return;

  // REAL PHONE CALL (PWA on phone)
  window.location.href = "tel:112";
}