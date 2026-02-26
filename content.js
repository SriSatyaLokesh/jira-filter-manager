/**
 * Content Script - Jira Board Context Extraction
 * 
 * Injected on: https://*.atlassian.net/*
 * Run at: document_idle (after Jira SPA initialization)
 * 
 * Purpose: Extract board context from window.location and respond to popup queries.
 * 
 * CRITICAL: This script runs in Jira's page context.
 * - Can access window.location (Jira's URL)
 * - Cannot access chrome.storage (use message passing to popup)
 * - Should NOT manipulate DOM (read-only observer)
 */

/**
 * Extracts board context from current page URL.
 * 
 * @param {string} href - Full URL to parse (e.g., window.location.href)
 * @returns {Object|null} Board context or null if not on a board page
 * 
 * Example return value:
 * {
 *   boardId: "42",
 *   baseUrl: "https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42",
 *   queryParams: "sprint=123&assignee=abc",
 *   workspace: "acme"
 * }
 */
function extractBoardContext(href) {
  try {
    const url = new URL(href);
    
    // Extract board ID from path: /boards/123 or /boards/123/...
    const boardMatch = url.pathname.match(/\/boards\/(\d+)/);
    
    if (!boardMatch) {
      // Not on a board page (could be backlog, settings, roadmap, etc.)
      return null;
    }
    
    return {
      boardId: boardMatch[1],
      baseUrl: `${url.origin}${url.pathname}`,
      queryParams: url.search.slice(1), // Strip leading '?'
      workspace: url.hostname.split('.')[0], // "acme" from "acme.atlassian.net"
    };
  } catch (error) {
    console.error('[Jira-Filter-Manager] Failed to parse URL:', error);
    return null;
  }
}

/**
 * Message Handler - Responds to popup queries for board context
 * 
 * Message protocol:
 * - Popup sends: { type: 'GET_BOARD_CONTEXT' }
 * - Content script responds: { type: 'BOARD_CONTEXT', payload: {...} | null }
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Only respond to GET_BOARD_CONTEXT messages
  if (message.type !== 'GET_BOARD_CONTEXT') {
    return false; // Let other listeners handle this message
  }
  
  // Extract board context from current page
  const context = extractBoardContext(window.location.href);
  
  // Send response back to popup
  sendResponse({
    type: 'BOARD_CONTEXT',
    payload: context, // null if not on a board, object if on board
  });
  
  // CRITICAL: return true keeps the message channel open for sendResponse
  // Without this, sendResponse fails silently (common MV3 pitfall)
  return true;
});

// Log content script injection (for debugging)
console.log('[Jira-Filter-Manager] Content script loaded on:', window.location.hostname);
