# Communion Ministers — St. John the Baptist, Draper UT

Sign-up app for Extraordinary Ministers of Holy Communion. Tabs: **Position sign up** (opens first; pick a Mass, claim a spot, and the Roster at the bottom: Current Mass button for the sacristy iPad, coverage for every Mass, full list and CSV) and **How it works** (animated walkthrough). Pick a Mass, tap an open spot on the floor plan, and claim it. Filled spots lock for everyone.

**Live site:** https://tylerhinton65-source.github.io/sjb_emsignup/

## How it's built

- `index.html` — the whole app (hosted on GitHub Pages).
- `apps-script/Code.gs` — the Google Sheet backend that stores sign-ups.
- `sjb_logo.png` *(optional)* — drop the parish logo here and it shows in the header.

Until `SHEET_URL` is set in `index.html`, the site runs in **Demo mode**: sign-ups save only in each person's own browser.

## Connect the Google Sheet

1. Create a blank Google Sheet.
2. **Extensions → Apps Script**, delete what's there, paste in `apps-script/Code.gs`, save.
3. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Authorize when asked.
4. Copy the web-app URL and paste it into `SHEET_URL` near the top of the script in `index.html`.

Every sign-up becomes a row in the **Signups** tab, including contact info, which only shows in the Sheet (not on the public site).

## Edit Mass times

Change `WEEKEND` and `SPECIAL` in the `CONFIG` block at the top of the script in `index.html`. `WEEKS_AHEAD` sets how far out people can sign up (26 weeks ≈ six months); the **Pick a date** calendar covers that whole range.

## Updates reach everyone automatically

Open copies of the site check for a newer version when opened, every 5 minutes, and when someone returns to the tab, then reload themselves (never while a sign-up card is open). This works by comparing `BUILD` near the top of the script. The pre-commit hook in `.githooks/` stamps a new `BUILD` on every commit; enable it once per clone with:

```
git config core.hooksPath .githooks
```

(If you edit on github.com instead, change the `BUILD` value by hand so open copies pick up the change.)

## Current Mass (sacristy iPad)

**Position sign up → Roster → Current Mass** (at the bottom of the page) (or the site with `#now` on the end) shows who is serving at each spot for the Mass that's happening now. It moves to the next Mass 30 minutes after each Mass starts, refreshes on its own, and keeps the iPad screen awake while it's open. Tip: in Safari, Share → **Add to Home Screen** turns it into a full-screen app icon.
