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

function fillVideoToWindow() {
  // Define reset function and store it globally so escape handler can access it
  window._videoFillReset = function() {
    const overlay = document.getElementById('video-fill-overlay');
    const targetVideo = window._videoFillTargetVideo;
    const originalParent = window._videoFillOriginalParent;
    const originalNextSibling = window._videoFillOriginalNextSibling;

    if (!overlay || !targetVideo) {
      return { success: false, message: 'No expanded video to reset' };
    }

    // Restore video to original position
    if (originalNextSibling && originalNextSibling.parentNode === originalParent) {
      originalParent.insertBefore(targetVideo, originalNextSibling);
    } else {
      originalParent.appendChild(targetVideo);
    }

    // Restore original styles
    if (targetVideo.dataset.originalStyles) {
      targetVideo.setAttribute('style', targetVideo.dataset.originalStyles);
    } else {
      targetVideo.removeAttribute('style');
    }

    // Remove overlay
    overlay.remove();

    // Clean up
    delete targetVideo.dataset.originalStyles;
    delete targetVideo.dataset.originalParentStyles;
    delete window._videoFillTargetVideo;
    delete window._videoFillOriginalParent;
    delete window._videoFillOriginalNextSibling;

    // Remove escape handler
    if (window._videoFillEscapeHandler) {
      document.removeEventListener('keydown', window._videoFillEscapeHandler);
      delete window._videoFillEscapeHandler;
    }

    return { success: true, message: 'Video restored' };
  };

  // Find all videos on the page
  const videos = document.querySelectorAll('video');

  if (videos.length === 0) {
    return { success: false, message: 'No video found on page' };
  }

  // Prefer a playing video, otherwise use the first one
  let targetVideo = null;
  for (const video of videos) {
    if (!video.paused) {
      targetVideo = video;
      break;
    }
  }

  if (!targetVideo) {
    targetVideo = videos[0];
  }

  // Store original styles to restore later
  if (!targetVideo.dataset.originalStyles) {
    targetVideo.dataset.originalStyles = targetVideo.getAttribute('style') || '';
    targetVideo.dataset.originalParentStyles = targetVideo.parentElement.getAttribute('style') || '';
  }

  // Create overlay container if it doesn't exist
  let overlay = document.getElementById('video-fill-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'video-fill-overlay';
    document.body.appendChild(overlay);
  }

  // Style the overlay
  overlay.style.cssText = `
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100vw !important;
    height: 100vh !important;
    z-index: 2147483647 !important;
    background: black !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  `;

  // Store reference to original parent and position
  targetVideo.dataset.originalParent = '';
  const originalParent = targetVideo.parentElement;
  const originalNextSibling = targetVideo.nextSibling;

  // Store references for restoration
  window._videoFillOriginalParent = originalParent;
  window._videoFillOriginalNextSibling = originalNextSibling;
  window._videoFillTargetVideo = targetVideo;

  // Move video to overlay
  overlay.appendChild(targetVideo);

  // Style the video
  targetVideo.style.cssText = `
    width: 100% !important;
    height: 100% !important;
    max-width: 100vw !important;
    max-height: 100vh !important;
    object-fit: contain !important;
    position: relative !important;
  `;

  // Add keyboard listener for Escape to exit
  if (!window._videoFillEscapeHandler) {
    window._videoFillEscapeHandler = (e) => {
      if (e.key === 'Escape') {
        window._videoFillReset();
      }
    };
    document.addEventListener('keydown', window._videoFillEscapeHandler);
  }

  return { success: true, message: 'Video expanded! Press Esc to exit' };
}

function resetVideo() {
  // Use the globally stored reset function if available
  if (window._videoFillReset) {
    return window._videoFillReset();
  }
  return { success: false, message: 'No expanded video to reset' };
}
