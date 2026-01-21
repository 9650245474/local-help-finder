// data.js
// -------------------------
// Local Data Manager
// -------------------------

const STORAGE_KEY = "lhf_contacts";

/**
 * Get all contacts safely
 * Root cause fix: corrupted storage never crashes app
 */
export function getContacts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed;
  } catch (error) {
    console.error("❌ Failed to read contacts:", error);
    return [];
  }
}

/**
 * Save all contacts safely
 */
function saveAllContacts(contacts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  } catch (error) {
    console.error("❌ Failed to save contacts:", error);
    throw new Error("Storage write failed");
  }
}

/**
 * Validate contact object
 * Root cause fix: no invalid data enters system
 */
function validateContact(contact) {
  if (!contact || typeof contact !== "object") {
    return "Invalid contact object";
  }

  if (!contact.name || contact.name.trim().length < 2) {
    return "Name is required";
  }

  if (!contact.phone || !/^[0-9]{7,15}$/.test(contact.phone)) {
    return "Invalid phone number";
  }

  if (!contact.category) {
    return "Category is required";
  }

  return null; // valid
}

/**
 * Check for duplicate contact
 */
function isDuplicate(contact, contacts) {
  return contacts.some(
    (c) => c.phone === contact.phone && c.category === contact.category
  );
}

/**
 * Add new contact
 * Public API for UI
 */
export function addContact(contact) {
  const error = validateContact(contact);
  if (error) {
    throw new Error(error);
  }

  const contacts = getContacts();

  if (isDuplicate(contact, contacts)) {
    throw new Error("Contact already exists");
  }

  const newContact = {
    id: crypto.randomUUID(),
    name: contact.name.trim(),
    phone: contact.phone.trim(),
    category: contact.category,
    createdAt: Date.now()
  };

  contacts.push(newContact);
  saveAllContacts(contacts);

  return newContact;
}

/**
 * Delete contact by ID
 */
export function deleteContact(id) {
  if (!id) return;

  const contacts = getContacts();
  const updated = contacts.filter((c) => c.id !== id);

  saveAllContacts(updated);
}

/**
 * Get contacts by category
 */
export function getContactsByCategory(category) {
  if (!category) return [];

  return getContacts().filter((c) => c.category === category);
}

/**
 * Clear all contacts (future / settings)
 */
export function clearAllContacts() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Export contacts as JSON string
 */
export function exportContacts() {
  const contacts = getContacts();
  return JSON.stringify(contacts, null, 2);
}

/**
 * Import contacts from JSON string
 * Root cause fix:
 * - Validate format
 * - Replace data safely
 */
export function importContacts(jsonString) {
  let parsed;

  try {
    parsed = JSON.parse(jsonString);
  } catch {
    throw new Error("Invalid JSON file");
  }

  if (!Array.isArray(parsed)) {
    throw new Error("Backup format is incorrect");
  }

  // Basic validation of each contact
  parsed.forEach((c) => {
    if (!c.id || !c.name || !c.phone || !c.category) {
      throw new Error("Backup contains invalid contact data");
    }
  });

  // Replace entire storage (safe restore)
  localStorage.setItem("lhf_contacts", JSON.stringify(parsed));
}