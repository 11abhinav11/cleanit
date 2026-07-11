function createContextMenu() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'blockSubreddit',
      title: 'Block this subreddit',
      contexts: ['page', 'selection', 'link'],
      documentUrlPatterns: ['https://www.reddit.com/*']
    });
  });
}

chrome.runtime.onInstalled.addListener(() => {
  createContextMenu();
});

createContextMenu();

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'storeContextSubreddit' && message.subreddit) {
    chrome.storage.local.set({ pendingSubreddit: message.subreddit }, () => {
      sendResponse({ ok: true });
    });
    return true;
  }

  return false;
});

function extractSubredditName(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/(?:^|\/|\s)r\/([A-Za-z0-9_]+)/i);
  if (urlMatch) return urlMatch[1];

  const plainMatch = trimmed.match(/^r\/([A-Za-z0-9_]+)$/i);
  if (plainMatch) return plainMatch[1];

  return null;
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== 'blockSubreddit') return;

  chrome.storage.local.get({ blockedSubreddits: [], pendingSubreddit: null }, result => {
    const blockedList = Array.isArray(result.blockedSubreddits) ? result.blockedSubreddits : [];
    const pending = result.pendingSubreddit;
    const fromSelection = extractSubredditName(info.selectionText);
    const fromLink = extractSubredditName(info.linkUrl || tab?.url || info.pageUrl);
    const subreddit = pending || fromSelection || fromLink;

    if (!subreddit) return;

    if (!blockedList.includes(subreddit)) {
      blockedList.push(subreddit);
      chrome.storage.local.set({ blockedSubreddits: blockedList, pendingSubreddit: null });
    } else {
      chrome.storage.local.set({ pendingSubreddit: null });
    }
  });
});
