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

/**
 * Extracts board context from current page URL (Plan 07-03 Task 5).
 * 
 * Supports:
 * - Next-gen boards: /jira/software/c/projects/{project}/boards/{id}
 * - Classic boards: /secure/RapidBoard.jspa?rapidView={id}
 * - Direct board links: /jira/software/projects/{project}/boards/{id}
 * 
 * @param {string} href - Full URL to parse (e.g., window.location.href)
 * @returns {{boardId: string, baseUrl: string, queryParams: string, workspace: string}|null} 
 *          Board context object or null if not on a board page
 * 
 * @example
 * // Next-gen board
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
 * // Classic board
 * extractBoardContext('https://acme.atlassian.net/secure/RapidBoard.jspa?rapidView=42&sprint=123')
 * // Returns:
 * // {
 * //   boardId: "42",
 * //   baseUrl: "https://acme.atlassian.net/secure/RapidBoard.jspa?rapidView=42",
 * //   queryParams: "sprint=123",
 * //   workspace: "acme"
 * // }
 * 
 * @example
 * // Non-board page
 * extractBoardContext('https://acme.atlassian.net/jira/software/c/projects/ENG/backlog')
 * // Returns: null
 * 
 * Edge cases:
 * - Trailing slashes: Stripped from base URL
 * - Subpaths (/reports, /settings): Stripped from base URL
 * - Empty query params: Returns "" (empty string, not null)
 * - Complex query params: Stored verbatim (no URL decoding, 100% fidelity)
 * - Pagination params: Filtered out (selectedIssue)
 * - Workspace with hyphens: "my-company" extracts correctly
 */
function extractBoardContext(href) {
  try {
    const url = new URL(href);
    
    // Pattern 1: Next-gen boards (primary)
    let boardMatch = url.pathname.match(/\/boards\/(\d+)/);
    let isClassicBoard = false;
    
    // Pattern 2: Classic boards (fallback)
    if (!boardMatch) {
      const rapidView = url.searchParams.get('rapidView');
      if (rapidView && /^\d+$/.test(rapidView)) {
        boardMatch = [null, rapidView]; // Synthetic match
        isClassicBoard = true;
      }
    }
    
    if (!boardMatch || !boardMatch[1]) {
      // Not on a board page (could be backlog, roadmap, issue view, settings, etc.)
      // This is expected behavior - return null to indicate non-board page
      return null;
    }
    
    const boardId = boardMatch[1];
    
    // Base URL construction
    let baseUrl;
    if (isClassicBoard) {
      // Classic format: include rapidView in base URL
      baseUrl = `${url.origin}${url.pathname}?rapidView=${boardId}`;
    } else {
      // Next-gen format: origin + pathname up to /boards/{id}
      const pathUpToBoardId = url.pathname.substring(
        0, 
        url.pathname.indexOf(`/boards/${boardId}`) + `/boards/${boardId}`.length
      );
      const normalizedPath = pathUpToBoardId.replace(/\/$/, ''); // Strip trailing slash
      baseUrl = `${url.origin}${normalizedPath}`;
    }
    
    // Query params (exclude pagination params and rapidView for classic)
    const excludedParams = ['selectedIssue']; // Pagination param
    if (isClassicBoard) {
      excludedParams.push('rapidView'); // Already in baseUrl for classic
    }
    
    const queryParams = Array.from(url.searchParams.entries())
      .filter(([key]) => !excludedParams.includes(key))
      .map(([key, val]) => `${key}=${val}`)
      .join('&');
    
    // Extract workspace name from hostname
    // Example: "acme.atlassian.net" → "acme"
    // Handles hyphens: "my-company.atlassian.net" → "my-company"
    const workspace = url.hostname.split('.')[0];
    
    const context = {
      boardId,
      baseUrl,
      queryParams,
      workspace,
    };
    
    Logger.debug('[BoardContext] Extracted:', context);
    return context;
    
  } catch (error) {
    // URL parsing can fail if href is malformed (extremely rare in practice)
    Logger.error('[BoardContext] Extraction failed:', {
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
Logger.debug('[Content Script] Loaded on:', window.location.hostname);
