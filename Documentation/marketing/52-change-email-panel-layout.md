# Make More Room in Email Manager

## Where to Open It

- Open `/marketing/email-manager`.

## What This Does

- You can make a panel smaller to give another panel more room.
- The page has three main panels: account and folders, message list, and email preview.

## How to Use It

1. Find the small collapse button on a panel.
2. Click it to make that panel smaller.
3. Click its expand control to bring it back.
4. Try a layout that makes the message easy to read.

## Remember

- At least one panel stays open.
- The app remembers the panel choices in this browser's local storage.
- Another browser or a cleared browser store may use the default layout.
- Small screens arrange the panels differently, but the same tools are available.
- Collapsing a panel does not delete an account or email.

## Code Used for This Guide

- `frontend/src/pages/Marketing/EmailManager.tsx` — `panelState`, `togglePanel`, local storage
