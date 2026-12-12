document.getElementById('fillBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: fillVideoToWindow
    });

    showStatus(results[0].result.success, results[0].result.message);
  } catch (error) {
    showStatus(false, 'Cannot access this page');
  }
});

document.getElementById('resetBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: resetVideo
    });

    showStatus(results[0].result.success, results[0].result.message);
  } catch (error) {
    showStatus(false, 'Cannot access this page');
  }
});

function showStatus(success, message) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = success ? 'success' : 'error';
}

// Show the shortcut actually assigned (the user can change it in chrome://extensions/shortcuts).
chrome.commands.getAll((commands) => {
  const cmd = commands.find((c) => c.name === 'toggle-video-fill');
  const el = document.getElementById('shortcut');
  el.textContent = cmd && cmd.shortcut ? cmd.shortcut : 'not set';
});

// Chrome owns extension shortcuts, so send people to its shortcut editor.
// Using Chrome's editor keeps the extension free of content scripts on every page.
document.getElementById('changeShortcut').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
});
