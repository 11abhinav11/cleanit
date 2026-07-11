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
        hideBlockedInRoot(document);
    });
}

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

function extractSubredditFromNode(node) {
    let current = node?.nodeType === Node.TEXT_NODE ? node.parentElement : node;

    while (current) {
        if (current.nodeType === Node.ELEMENT_NODE) {
            const directSubreddit = current.getAttribute('subreddit-prefixed-name');
            if (directSubreddit) {
                const extracted = extractSubredditName(directSubreddit);
                if (extracted) return extracted;
            }

            const href = current.getAttribute('href') || current.getAttribute('data-href');
            if (href) {
                const extracted = extractSubredditName(href);
                if (extracted) return extracted;
            }

            const ariaLabel = current.getAttribute('aria-label') || current.getAttribute('title');
            if (ariaLabel) {
                const extracted = extractSubredditName(ariaLabel);
                if (extracted) return extracted;
            }
        }

        current = current.parentElement;
    }

    return null;
}

document.addEventListener('contextmenu', event => {
    const subreddit = extractSubredditFromNode(event.target);
    if (subreddit) {
        chrome.runtime.sendMessage({ type: 'storeContextSubreddit', subreddit }).catch(() => {});
    }
}, true);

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