# ronscaper

A one-shot Chrome extension that reads the current page when you click **Scrape**, shows the results as JSON, and saves the latest result locally. It uses plain JavaScript and Manifest V3.

**Screenshot placeholder** · Add a screenshot of the popup after scraping the demo below.

## How to install & test

1. In Chrome, open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and select the folder containing `manifest.json`.
3. Open the [Books to Scrape demo](https://books.toscrape.com/). Open **ronscaper** from Chrome’s Extensions menu and click **Scrape**. The first page should return 20 rows with `title`, `price`, and `link`.
4. Click **Download JSON** to download `ronscaper.json`. Close and reopen the popup to see the saved result.
5. Try a regular page without product cards to see **No matches found**. Try `chrome://extensions` to see the page-access error.

## How to customize the scraper

In [`background.js`](background.js#L4), edit the `selectors` block on lines 4–9. `card` selects one container per row. `title`, `price`, and `link` select elements inside that container. The fields block on lines 13–17 controls which values go into the JSON. Missing fields export as empty strings. Links use the browser’s absolute URL.

For headline cards like `<article><h2><a href="/story">Headline</a></h2></article>`, replace the `selectors` block and the mapping immediately below it with these lines inside `scrapePage`:

```js
const selectors = { card: "article", title: "h2", link: "a[href]" };
return Array.from(document.querySelectorAll(selectors.card), card => {
  const heading = card.querySelector(selectors.title);
  return {
    headline: heading?.textContent.trim() ?? "",
    link: heading?.querySelector(selectors.link)?.href ?? "",
  };
});
```

Use Chrome’s **Inspect** menu on the target page to find its selectors. After editing, click **Reload** on the extension card at `chrome://extensions`, then run another scrape.

## How to customize the theme

Edit the `:root` variables at the top of [`popup.css`](popup.css#L1).

| Variables | What they control |
| --- | --- |
| `--bg`, `--surface` | Black popup background and the lighter panel and secondary button |
| `--accent`, `--accent-hover` | Purple title, primary button, dot color, hover and keyboard focus |
| `--text`, `--muted`, `--error`, `--border` | Body text, status text, error text and borders |
| `--halftone-opacity` | Texture intensity. Set it to `0` to hide the dots or `0.12` to make them more visible. |
| `--halftone-size`, `--halftone-dot` | Dot spacing and radius |

## What’s next / limitations

- This is a snapshot of the main frame’s DOM. Wait for dynamic content, or scroll to load more rows, before clicking **Scrape**. Each scrape replaces the saved snapshot, including an empty result.
- Chrome restricts injection into browser settings and the Chrome Web Store. Sites with bot challenges may show a challenge page in place of the listing.
- Chrome can suspend the MV3 service worker when idle or terminate long-running work. This extension runs one short scrape per click. [Chrome service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle/)

## Deployment

From the project folder in Bash (Git Bash on Windows), run `./push.sh`. If your system needs an executable bit on the local file, run `chmod +x push.sh` first. The script checks your `gh` login, commits local changes on `main`, creates `bibrboi/ronscaper` as a public repository if needed, and pushes. Rerunning with a clean tree skips the commit. If the remote already has divergent commits, integrate them locally before rerunning.

Keep `push.sh` in LF format. If your Git on Windows converts line endings, clone with `git -c core.autocrlf=false clone https://github.com/bibrboi/ronscaper.git`.

### GitHub CLI commands for a new repository

```bash
git init -b main
git add --all
git add --chmod=+x push.sh
git commit -m "Add ronscaper Chrome extension"
gh auth status --hostname github.com
gh auth setup-git --hostname github.com
gh repo create bibrboi/ronscaper --public --source=. --remote=origin --push
```

### Plain Git alternative

Create an empty public repository named `ronscaper` on GitHub while signed in as `bibrboi`. Then run the following with your existing GitHub Git credentials.

```bash
git init -b main
git add --all
git add --chmod=+x push.sh
git commit -m "Add ronscaper Chrome extension"
git remote add origin https://github.com/bibrboi/ronscaper.git
git push -u origin main
```
