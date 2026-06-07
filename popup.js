
document.getElementById("block").addEventListener('click',() => {
    const subreddit = document.getElementById("subreddit").value.trim();
    if (subreddit) {
        chrome.storage.local.get({ blockedSubreddits: [] }, result => {
            const blockedSubreddits = Array.isArray(result.blockedSubreddits)
                ? result.blockedSubreddits
                : [];
            
            if (!blockedSubreddits.includes(subreddit)) {
                blockedSubreddits.push(subreddit);
                chrome.storage.local.set({ blockedSubreddits }, () => {
                    console.log(`Blocked subreddit: r/${subreddit}`);
                });
            }
        });
        document.getElementById("subreddit").value = '';
        window.location.reload();
    }
})

function removeBlockedSubreddit(subreddit) {
    if (!subreddit) return;
    chrome.storage.local.get({ blockedSubreddits: [] }, result => {
        const blockedSubreddits = Array.isArray(result.blockedSubreddits)
            ? result.blockedSubreddits
            : [];
        const updatedSubreddits = blockedSubreddits.filter(item => item !== subreddit);
        chrome.storage.local.set({ blockedSubreddits: updatedSubreddits }, () => {
            console.log(`Unblocked subreddit: r/${subreddit}`);
        });
        window.location.reload();
    });
}

function renderBlockedSubreddits() {
    chrome.storage.local.get({ blockedSubreddits: [] }, result => {
        const blockedSubreddits = Array.isArray(result.blockedSubreddits)
            ? result.blockedSubreddits
            : [];
        const list = document.getElementById("blocked-list");
        list.innerHTML = '';
        blockedSubreddits.forEach(subreddit => {
            const li = document.createElement('li');
            li.textContent = `r/${subreddit}`;
            const removeBtn = document.createElement('button');
            removeBtn.textContent = 'Remove';
            removeBtn.addEventListener('click', () => {
                removeBlockedSubreddit(subreddit);
                renderBlockedSubreddits();
            });
            li.appendChild(removeBtn);
            list.appendChild(li);
        });
    });
}

document.addEventListener('DOMContentLoaded', renderBlockedSubreddits);