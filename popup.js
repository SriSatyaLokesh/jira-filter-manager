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
 */

// State Elements
const loadingState = document.getElementById('loading-state');
const nonBoardState = document.getElementById('non-board-state');
const emptyState = document.getElementById('empty-state');
const filterList = document.getElementById('filter-list');

/**
 * Initialize popup - Called when popup opens
 * Detects board context and shows appropriate state
 */
async function initPopup() {
  try {
    // Query the active tab
    const [tab] = await chrome.tabs.query({ 
      active: true, 
      currentWindow: true 
    });
    
    // Request board context from content script
    const response = await chrome.tabs.sendMessage(tab.id, { 
      type: 'GET_BOARD_CONTEXT' 
    });
    
    // Hide loading state
    loadingState.classList.add('hidden');
    
    // Check if we got a board context response
    if (!response?.payload) {
      // Not on a Jira board page (or content script not injected)
      showNonBoardState();
      return;
    }
    
    // On a Jira board - show empty state
    // Phase 2+: Check storage for filters here
    // For now: Always show empty state (no filters implemented yet)
    showEmptyState(response.payload);
    
  } catch (error) {
    // Content script not responding (non-Jira page or injection failed)
    console.error('[Popup] Board detection failed:', error);
    loadingState.classList.add('hidden');
    showNonBoardState();
  }
}

/**
 * Show non-board state (user is not on a Jira board)
 */
function showNonBoardState() {
  nonBoardState.classList.remove('hidden');
  emptyState.classList.add('hidden');
  filterList.classList.add('hidden');
}

/**
 * Show empty state (user is on a board, no filters saved yet)
 * 
 * @param {Object} boardContext - Board context from content script
 * @param {string} boardContext.boardId - Board ID (e.g., "42")
 * @param {string} boardContext.workspace - Workspace name (e.g., "acme")
 */
function showEmptyState(boardContext) {
  emptyState.classList.remove('hidden');
  nonBoardState.classList.add('hidden');
  filterList.classList.add('hidden');
  
  // Phase 1: Just show empty state
  // Phase 2+: Check if filters exist in storage for this boardId
  //   - If filters exist: show filterList instead of emptyState
  //   - If no filters: show emptyState (current behavior)
  
  console.log('[Popup] On board:', boardContext.boardId, 'in workspace:', boardContext.workspace);
}

// Initialize popup when DOM is ready
document.addEventListener('DOMContentLoaded', initPopup);
