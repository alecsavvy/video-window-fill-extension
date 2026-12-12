importScripts('videofill.js');

const MENU_ID = 'fill-window-with-video';

// Briefly flag the toolbar icon when nothing could be filled, since the
// shortcut and right-click menu have no popup to show a message in.
function flashBadge(tabId, message) {
  chrome.action.setBadgeBackgroundColor({ tabId, color: '#d93025' });
  chrome.action.setBadgeText({ tabId, text: '!' });
  chrome.action.setTitle({ tabId, title: `Video Window Fill: ${message}` });
  setTimeout(() => {
    chrome.action.setBadgeText({ tabId, text: '' });
    chrome.action.setTitle({ tabId, title: 'Video Window Fill' });
  }, 3000);
}

// Fill a video if nothing is filled yet, otherwise restore it.
// srcUrl, when given, picks that specific video over the default choice.
async function toggleVideoFill(tabId, frameId, srcUrl) {
  const target = frameId ? { tabId, frameIds: [frameId] } : { tabId };
  try {
    const [{ result: isFilled }] = await chrome.scripting.executeScript({
      target,
      func: () => !!document.getElementById('video-fill-overlay')
    });

    const [{ result }] = await chrome.scripting.executeScript({
      target,
      func: isFilled ? resetVideo : fillVideoToWindow,
      args: isFilled ? [] : [srcUrl || null]
    });

    if (result && !result.success) flashBadge(tabId, result.message);
  } catch (error) {
    // Restricted pages (chrome://, the Web Store, etc.) can't be scripted.
    flashBadge(tabId, 'Cannot access this page');
  }
}

// One right-click item everywhere on the page. Right-clicking a video targets
// that video; anywhere else behaves like the popup button (playing video first).
// Players like YouTube cover the <video> with overlays, so this also makes them work.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: 'Fill Window with Video',
      contexts: ['page', 'frame', 'link', 'image', 'video']
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab || !tab.id) return;
  const srcUrl = info.mediaType === 'video' ? info.srcUrl : null;
  toggleVideoFill(tab.id, info.frameId, srcUrl);
});

// Keyboard shortcut: toggle fill on the active tab.
chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== 'toggle-video-fill') return;

  if (!tab || !tab.id) {
    [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  }
  if (!tab || !tab.id) return;

  toggleVideoFill(tab.id);
});
