# Video Window Fill

A Chrome extension that makes any video fill your browser window without going into full-screen mode on your monitor.

## Features

- Fill the browser viewport with any video on the page
- Video maintains aspect ratio (letterboxed if needed)
- Automatically resizes when you resize the browser window
- Press **Alt+Shift+F** to toggle fill on and off. To use your own keys, click **Change shortcut** in the popup (or go to `chrome://extensions/shortcuts`)
- Right-click anywhere on a page and choose **Fill Window with Video**. Right-click a specific video to fill that one; otherwise it picks the playing video, like the popup button (on YouTube, right-click twice to get the browser menu)
- Press **Escape** to exit, or use the Reset button
- Works on most sites (YouTube, Vimeo, etc.)

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in top-right)
4. Click **Load unpacked**
5. Select the `video-window-fill-extension` folder

## Usage

1. Navigate to a page with a video
2. Click the extension icon in your toolbar
3. Click **"Fill Window with Video"**
4. Press **Escape** or click **"Reset Video"** to restore

Or skip the popup: press **Alt+Shift+F** to toggle fill on the current tab, or right-click a video and choose **Fill Window with Video**.

## Why?

Sometimes you want a video to fill your browser window but not take over your entire screen. This is useful when you want to:
- Keep other windows visible on a second monitor
- Quickly glance at other apps without exiting fullscreen
- Have a cleaner viewing experience without page clutter
