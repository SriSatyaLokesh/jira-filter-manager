/**
 * Popup Logic - Board Detection & State Management
 * 
 * Lifecycle: Fresh instance created every time popup opens.
 * Ephemeral: All state is cleared when popup closes.
 * 
 * Responsibilities:
 * - Detect board context via message passing to content script
 * - Show appropriate state (loading → non-board OR empty)
 * - Phase 1: Show empty state only (no filter list yet)
 * - Phase 2+: Check storage for filters, show list if exists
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
 * Error Handling:
 * - Timeout: 1000ms (show non-board state)
 * - No response: Content script not injected (show non-board state)
 * - Invalid response: Malformed payload (show non-board state)
 * 
 * All failures degrade gracefully to non-board state.
 */

// Performance measurement (UI-01 target: < 200ms)
const perfStart = performance.now();

// State Elements
const loadingState = document.getElementById('loading-state');
const nonBoardState = document.getElementById('non-board-state');
const emptyState = document.getElementById('empty-state');
const filterList = document.getElementById('filter-list');

/**
 * Send message to content script with timeout protection
 * 
 * @param {number} tabId - Active tab ID
 * @param {number} timeoutMs - Timeout in milliseconds (default: 1000ms)
 * @returns {Promise<Object>} Response from content script
 * @throws {Error} If timeout occurs or message send fails
 */
async function getBoardContextWithTimeout(tabId, timeoutMs = 1000) {
  return Promise.race([
    // Actual message send
    chrome.tabs.sendMessage(tabId, { type: 'GET_BOARD_CONTEXT' }),
    
    // Timeout promise
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Content script timeout')), timeoutMs)
    ),
  ]);
}

/**
 * Validate board context response structure
 * 
 * @param {Object} response - Response from content script
 * @returns {boolean} true if response is valid
 */
function isValidBoardContextResponse(response) {
  // Must have type field
  if (!response || response.type !== 'BOARD_CONTEXT') {
    return false;
  }
  
  // Payload can be null (valid case: not on board)
  // If payload exists, validate structure
  if (response.payload !== null) {
    const required = ['boardId', 'baseUrl', 'queryParams', 'workspace'];
    const hasAllFields = required.every(field => field in response.payload);
    
    if (!hasAllFields) {
      console.error('[Popup] Invalid payload structure:', response.payload);
      return false;
    }
  }
  
  return true;
}

/**
 * Initialize popup - Called when popup opens
 * Detects board context and shows appropriate state
 */
async function initPopup() {
  try {
    // Step 1: Get active tab
    const [tab] = await chrome.tabs.query({ 
      active: true, 
      currentWindow: true 
    });
    
    if (!tab?.id) {
      console.warn('[Popup] No active tab found');
      loadingState.classList.add('hidden');
      showNonBoardState();
      logPerformance();
      return;
    }
    
    // Step 2: Send message with timeout
    try {
      const response = await getBoardContextWithTimeout(tab.id);
      
      // Step 3: Validate response structure
      if (!isValidBoardContextResponse(response)) {
        console.warn('[Popup] Invalid response from content script:', response);
        loadingState.classList.add('hidden');
        showNonBoardState();
        logPerformance();
        return;
      }
      
      // Step 4: Process valid response
      loadingState.classList.add('hidden');
      
      if (!response.payload) {
        // Valid response, but not on a board page
        console.log('[Popup] Not on a Jira board page');
        showNonBoardState();
        logPerformance();
        return;
      }
      
      // Success: On a Jira board
      console.log('[Popup] Board detected:', response.payload.boardId, 'in workspace:', response.payload.workspace);
      showEmptyState(response.payload);
      logPerformance();
      
    } catch (messageError) {
      // Content script not responding or timeout
      loadingState.classList.add('hidden');
      
      if (messageError.message === 'Content script timeout') {
        console.log('[Popup] Content script timeout - likely not on Jira page');
      } else {
        console.warn('[Popup] Message passing failed:', messageError.message);
      }
      
      showNonBoardState();
      logPerformance();
    }
    
  } catch (error) {
    // Unexpected error (tab query, etc.)
    console.error('[Popup] Initialization failed:', error);
    loadingState.classList.add('hidden');
    showNonBoardState();
    logPerformance();
  }
}

/**
 * Log performance metrics (UI-01 target: < 200ms)
 */
function logPerformance() {
  const perfEnd = performance.now();
  const renderTime = perfEnd - perfStart;
  
  console.log(`[Popup] Render time: ${renderTime.toFixed(2)}ms`);
  
  if (renderTime > 200) {
    console.warn(`[Popup] ⚠️  Render time exceeds 200ms target (${renderTime.toFixed(2)}ms)`);
  }
}

/**
 * Show non-board state (user is not on a Jira board)
 */
function showNonBoardState() {
  try {
    // Verify elements exist before modifying
    if (!nonBoardState || !emptyState || !filterList) {
      console.error('[Popup] State elements not found in DOM');
      return;
    }
    
    nonBoardState.classList.remove('hidden');
    emptyState.classList.add('hidden');
    filterList.classList.add('hidden');
    
    // Hide board header when not on board
    const boardHeader = document.getElementById('board-header');
    if (boardHeader) {
      boardHeader.classList.add('hidden');
    }
  } catch (error) {
    console.error('[Popup] Failed to show non-board state:', error);
  }
}

/**
 * Show empty state (user is on a board, no filters saved yet)
 * 
 * @param {Object} boardContext - Board context from content script
 * @param {string} boardContext.boardId - Board ID (e.g., "42")
 * @param {string} boardContext.workspace - Workspace name (e.g., "acme")
 */
function showEmptyState(boardContext) {
  try {
    // Verify boardContext structure
    if (!boardContext || !boardContext.boardId || !boardContext.workspace) {
      console.error('[Popup] Invalid board context:', boardContext);
      showNonBoardState();
      return;
    }
    
    // Verify elements exist
    if (!emptyState || !nonBoardState || !filterList) {
      console.error('[Popup] State elements not found in DOM');
      return;
    }
    
    emptyState.classList.remove('hidden');
    nonBoardState.classList.add('hidden');
    filterList.classList.add('hidden');
    
    // Show board context header
    const boardHeader = document.getElementById('board-header');
    const workspaceEl = document.getElementById('board-workspace');
    const boardIdEl = document.getElementById('board-id');
    
    if (boardHeader && workspaceEl && boardIdEl) {
      workspaceEl.textContent = boardContext.workspace;
      boardIdEl.textContent = `Board #${boardContext.boardId}`;
      boardHeader.classList.remove('hidden');
    } else {
      console.warn('[Popup] Board header elements not found');
    }
    
    console.log('[Popup] On board:', boardContext.boardId, 'in workspace:', boardContext.workspace);
    
    // Phase 1: Just show empty state
    // Phase 2+: Check if filters exist in storage for this boardId
    //   - If filters exist: show filterList instead of emptyState
    //   - If no filters: show emptyState (current behavior)
  } catch (error) {
    console.error('[Popup] Failed to show empty state:', error);
    showNonBoardState();
  }
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', initPopup);
