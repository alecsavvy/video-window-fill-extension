importScripts('videofill.js');

const MENU_ID = 'fill-window-with-video';
const PAGE_MENU_ID = 'fill-window-with-video-page';

// Sites whose players cover the <video> with overlays, so a right-click never
// reports a "video" context. On these, show the item anywhere on the page.
const OVERLAY_PLAYER_SITES = [
  '*://*.youtube.com/*',
  '*://youtube.com/*'
];

// Fill the video if nothing is filled yet, otherwise restore it.
async function toggleVideoFill(tabId, frameId, srcUrl) {
  const target = frameId ? { tabId, frameIds: [frameId] } : { tabId };
  try {
    const [{ result: isFilled }] = await chrome.scripting.executeScript({
      target,
      func: () => !!document.getElementById('video-fill-overlay')
    });

    await chrome.scripting.executeScript({
      target,
      func: isFilled ? resetVideo : fillVideoToWindow,
      args: isFilled ? [] : [srcUrl || null]
    });
  } catch (error) {
    // Restricted pages (chrome://, Web Store, etc.) can't be scripted.
    console.warn('Video Window Fill: cannot access this page', error);
  }
}

// Right-click menu item, shown only on videos.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: 'Fill Window with Video',
    contexts: ['video']
  });
  chrome.contextMenus.create({
    id: PAGE_MENU_ID,
    title: 'Fill Window with Video',
    contexts: ['page', 'frame', 'link', 'image'],
    documentUrlPatterns: OVERLAY_PLAYER_SITES
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID && info.menuItemId !== PAGE_MENU_ID) return;
  if (!tab || !tab.id) return;
  toggleVideoFill(tab.id, info.frameId, info.srcUrl);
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
