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
 * Supports Jira Cloud next-gen board URLs only. Classic boards (rapidView=) NOT supported.
 * 
 * @param {string} href - Full URL to parse (e.g., window.location.href)
 * @returns {{boardId: string, baseUrl: string, queryParams: string, workspace: string}|null} 
 *          Board context object or null if not on a board page
 * 
 * @example
 * // Valid board URL
 * extractBoardContext('https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42?sprint=123')
 * // Returns:
 * // {
 * //   boardId: "42",
 * //   baseUrl: "https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42",
 * //   queryParams: "sprint=123",
 * //   workspace: "acme"
 * // }
 * 
 * @example
 * // Non-board page
 * extractBoardContext('https://acme.atlassian.net/jira/software/c/projects/ENG/backlog')
 * // Returns: null
 * 
 * TEST CASES:
 * 
 * Valid board URLs (should return board context):
 * - https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42
 * - https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42?sprint=123&assignee=abc
 * - https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42/
 * - https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42/reports
 * - https://acme.atlassian.net/jira/software/c/projects/ENG/boards/42?jql=project%3DENG
 * 
 * Invalid URLs (should return null):
 * - https://acme.atlassian.net/jira/software/c/projects/ENG/backlog (backlog, not board)
 * - https://acme.atlassian.net/secure/RapidBoard.jspa?rapidView=42 (classic board - not supported)
 * - https://acme.atlassian.net/browse/ENG-123 (issue view)
 * - https://acme.atlassian.net/jira/software/c/projects/ENG/roadmap (roadmap)
 * 
 * Edge cases:
 * - Trailing slashes: Stripped from base URL
 * - Subpaths (/reports, /settings): Stripped from base URL
 * - Empty query params: Returns "" (empty string, not null)
 * - Complex query params: Stored verbatim (no URL decoding, 100% fidelity)
 * - Workspace with hyphens: "my-company" extracts correctly
 */
function extractBoardContext(href) {
  try {
    const url = new URL(href);
    
    // Extract board ID from path: /boards/{id} or /boards/{id}/...
    // Pattern matches: /boards/123, /boards/123/, /boards/123/reports, etc.
    // Does NOT match classic boards: /secure/RapidBoard.jspa?rapidView=123
    const boardMatch = url.pathname.match(/\/boards\/(\d+)/);
    
    if (!boardMatch) {
      // Not on a board page (could be backlog, roadmap, issue view, settings, etc.)
      // This is expected behavior - return null to indicate non-board page
      return null;
    }
    
    const boardId = boardMatch[1];
    
    // Construct base URL: origin + pathname up to /boards/{id}
    // Normalize by removing:
    // - Trailing slashes: /boards/42/ → /boards/42
    // - Subpaths: /boards/42/reports → /boards/42
    // This ensures consistent base URL for filter restoration
    const pathUpToBoardId = url.pathname.substring(0, url.pathname.indexOf(`/boards/${boardId}`) + `/boards/${boardId}`.length);
    const normalizedPath = pathUpToBoardId.replace(/\/$/, ''); // Strip trailing slash
    const baseUrl = `${url.origin}${normalizedPath}`;
    
    // Extract query parameters verbatim (no parsing, no decoding)
    // Why verbatim? Jira query params can contain:
    // - Complex JQL: jql=project%3DENG%20AND%20assignee%3DcurrentUser()
    // - User AAIDs: assignee=557058:abc123def456
    // - Function calls: assignee=currentUser()
    // Parsing would lose encoding fidelity. Store raw string for 100% accuracy on restore.
    const queryParams = url.search.slice(1); // Strip leading '?', returns "" if no query string
    
    // Extract workspace name from hostname
    // Example: "acme.atlassian.net" → "acme"
    // Handles hyphens: "my-company.atlassian.net" → "my-company"
    // Edge case: Custom domains would return first subdomain (acceptable for v1.0)
    const workspace = url.hostname.split('.')[0];
    
    return {
      boardId,
      baseUrl,
      queryParams,
      workspace,
    };
  } catch (error) {
    // URL parsing can fail if href is malformed (extremely rare in practice)
    // Log detailed error context for debugging
    console.error('[Content Script] URL parsing failed:', {
      error: error.message,
      href: href,
      hostname: window.location.hostname,
    });
    return null;
  }
}

/**
 * Message Handler - Responds to popup queries for board context
 * 
 * MESSAGE PROTOCOL:
 * 
 * Popup → Content Script:
 * {
 *   type: 'GET_BOARD_CONTEXT'
 * }
 * 
 * Content Script → Popup:
 * {
 *   type: 'BOARD_CONTEXT',
 *   payload: {
 *     boardId: string,      // e.g., "42"
 *     baseUrl: string,      // e.g., "https://acme.atlassian.net/.../boards/42"
 *     queryParams: string,  // e.g., "sprint=123&assignee=abc" (raw, verbatim)
 *     workspace: string     // e.g., "acme"
 *   } | null  // null if not on a board page
 * }
 * 
 * @param {Object} message - Message from popup
 * @param {string} message.type - Message type identifier
 * @param {Object} sender - Sender information (unused)
 * @param {Function} sendResponse - Callback to send response back to popup
 * @returns {boolean} true to keep message channel open for async sendResponse
 * 
 * CRITICAL MV3 REQUIREMENT:
 * Must return true to keep the message channel open. Without this, sendResponse
 * will be called on a closed channel and fail silently - one of the most common
 * Manifest V3 pitfalls. Returning false allows other listeners to handle non-matching
 * message types.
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
  
  // CRITICAL: Return true keeps the message channel open for sendResponse.
  // MV3 requirement: Channels close immediately unless listener returns true.
  // Without this, sendResponse fails silently (common MV3 pitfall).
  return true;
});

// Log content script injection for debugging
console.log('[Content Script] Loaded on:', window.location.hostname);
