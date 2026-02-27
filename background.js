/**
 * Jira-Filter-Manager - Service Worker (background.js)
 * 
 * CRITICAL MV3 ARCHITECTURE NOTE:
 * 
 * This service worker is EPHEMERAL - it terminates after 30 seconds of inactivity.
 * 
 * ❌ NEVER store state in module-scoped variables:
 *    let filters = [];              // WRONG - lost on termination
 *    const cachedData = {};         // WRONG - lost on termination
 * 
 * ✅ ALWAYS use chrome.storage.local for persistent state:
 *    await chrome.storage.local.set({ filters: [...] });  // CORRECT
 *    const data = await chrome.storage.local.get('filters'); // CORRECT
 * 
 * Getting this wrong creates random data loss bugs that appear after 30 seconds.
 * 
 * Service worker role: Lightweight message router between popup and content script.
 * All business logic lives in popup.js and content.js.
 */

/**
 * DEBUGGING SERVICE WORKERS IN MV3
 * 
 * Service workers don't have a persistent console - they start and stop.
 * 
 * How to debug:
 * 1. Go to chrome://extensions/
 * 2. Find "Jira-Filter-Manager" card
 * 3. Click "service worker" link (appears when worker is active)
 * 4. DevTools opens showing service worker console
 * 
 * Service worker lifecycle:
 * - Starts when extension loads, message received, or alarm fires
 * - Logs "Service worker script loaded" on each activation
 * - Terminates after 30 seconds of inactivity
 * - Click extension icon to wake it up again
 * 
 * Testing termination behavior:
 * - Wait 30s after last activity → worker terminates
 * - Check extension card → "service worker" link disappears
 * - Click extension icon → link reappears → worker restarted
 * - Console shows "Service worker script loaded" again
 * 
 * If you see "Service worker registration failed":
 * - Check manifest.json: "background": { "service_worker": "background.js" }
 * - Check this file has no syntax errors
 * - Reload extension at chrome://extensions/
 */

/* ============================================== */
/* Logging Configuration (Plan 07-03 Task 6) */
/* ============================================== */

const LOG_LEVEL = 'debug'; // Change to 'error' for production

const Logger = {
  debug(message, ...args) {
    if (LOG_LEVEL === 'debug') {
      console.log('🔖 [JFM]', message, ...args);
    }
  },
  
  info(message, ...args) {
    if (LOG_LEVEL === 'debug' || LOG_LEVEL === 'info') {
      console.info('🔖 [JFM]', message, ...args);
    }
  },
  
  warn(message, ...args) {
    if (LOG_LEVEL !== 'silent') {
      console.warn('🔖 [JFM]', message, ...args);
    }
  },
  
  error(message, ...args) {
    console.error('🔖 [JFM]', message, ...args);
  },
};

Logger.debug('[Service Worker] Script loaded');

/**
 * Extension Installation Handler
 * 
 * Fires once when extension is:
 * - Installed for the first time
 * - Updated to a new version
 * - Chrome updated (if extension was already installed)
 * 
 * Reason types:
 * - "install": First-time installation
 * - "update": Extension updated to new version
 * - "chrome_update": Chrome browser was updated
 * 
 * Use this for:
 * - Initial storage setup
 * - Migration logic during updates
 * - Version-specific setup
 * 
 * DO NOT use for:
 * - Storing state (service worker terminates)
 * - Heavy computation (blocks extension startup)
 */
chrome.runtime.onInstalled.addListener((details) => {
  Logger.debug(`[Service Worker] Extension installed: ${details.reason}`);
  
  // Future: Initialize chrome.storage.local schema here if needed
  // Example:
  // if (details.reason === 'install') {
  //   chrome.storage.local.set({
  //     meta: { version: 1, installDate: Date.now() },
  //     filters: {}
  //   });
  // }
});

/**
 * Message Router
 * 
 * Routes messages between extension components:
 * - Popup → Content Script (via chrome.tabs.sendMessage)
 * - Content Script → Popup (via chrome.runtime.sendMessage)
 * 
 * MV3 MESSAGE PASSING RULES:
 * 
 * 1. MUST return true if using async sendResponse:
 *    chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
 *      doAsyncWork().then(sendResponse);
 *      return true; // CRITICAL - keeps channel open
 *    });
 * 
 * 2. Synchronous responses don't need return true:
 *    chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
 *      sendResponse({ result: 'immediate' });
 *      // no return needed
 *    });
 * 
 * 3. No response = undefined sent to caller immediately
 * 
 * Phase 1: Empty router (logs unknown messages)
 * Phase 2+: Add message type handlers as needed
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  Logger.debug('[Service Worker] Message received:', message.type, 'from:', sender.tab ? `tab ${sender.tab.id}` : 'popup');
  
  // Phase 1: No message types implemented yet
  // Log unknown types to help debug communication issues
  if (message.type) {
    Logger.warn(`[Service Worker] Unknown message type: ${message.type}`);
  }
  
  // Empty response for now - prevents caller from hanging
  sendResponse({ success: false, error: 'No handler for message type' });
  
  // return true not needed - responding synchronously
});

/**
 * FUTURE ENHANCEMENTS (Phase 2+)
 * 
 * Message types to implement:
 * - GET_STORAGE: Proxy storage reads (if needed for security boundaries)
 * - SET_STORAGE: Proxy storage writes (if needed for security boundaries)
 * - ANALYTICS: Track usage metrics (if analytics added)
 * 
 * Background functionality to add:
 * - chrome.alarms for periodic cleanup (if needed)
 * - chrome.webRequest monitoring (if URL patterns need validation)
 * - Badge updates via chrome.action.setBadgeText (if filter count shown)
 * 
 * Remember: Keep service worker lightweight. Move heavy logic to popup.js.
 */
