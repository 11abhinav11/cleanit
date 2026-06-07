
let blockedSubreddits = [];

function hideBlockedInRoot(root = document) {
    if (!Array.isArray(blockedSubreddits) || blockedSubreddits.length === 0) return;
    for (const subreddit of blockedSubreddits) {
        const selector = `[subreddit-prefixed-name="r/${subreddit}"]`;
        const posts = root.querySelectorAll(selector);
        posts.forEach(post => post.style.display = 'none');
    }
}

function updateBlockedListAndHide() {
    chrome.storage.local.get({ blockedSubreddits: [] }, result => {
        blockedSubreddits = Array.isArray(result.blockedSubreddits) ? result.blockedSubreddits : [];
        console.log('Blocked Subreddits:', blockedSubreddits);
        hideBlockedInRoot(document);
    });
}

const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE) {
                hideBlockedInRoot(node);
            }
        });
    });
});


updateBlockedListAndHide();

observer.observe(document.body || document.documentElement, { childList: true, subtree: true });

chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.blockedSubreddits) {
        updateBlockedListAndHide();
    }
});