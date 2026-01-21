// app.js
import { initUI } from "./ui.js";
import { initLanguage } from "./i18n.js";

/**
 * Central App Initializer
 * Root Cause Fix:
 * - Single entry point
 * - No UI / Data logic here
 */
function startApp() {
  try {
    // 1️⃣ Language initialize
    initLanguage();

    // 2️⃣ UI render
    initUI();

    console.log("✅ Local Help Finder started successfully");
  } catch (error) {
    handleFatalError(error);
  }
}

/**
 * Central Error Handler
 * Root Cause Fix:
 * - Errors silently fail nahi honge
 * - Patch lagane ki zarurat nahi padegi
 */
function handleFatalError(error) {
  console.error("❌ App Failed to Start:", error);

  alert(
    "Application failed to start.\n" +
    "Please restart the app.\n\n" +
    "Error: " + error.message
  );
}

// App bootstrap
document.addEventListener("DOMContentLoaded", startApp);