# ronscaper

One click to scrape the tab you're on. Another to save the JSON. ronscaper keeps the latest run in Chrome so you can close the popup and come back to it.

Plain JavaScript. Manifest V3. No build step.

<!-- Screenshot goes here. -->

## Try it

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Hit **Load unpacked** and pick the folder with `manifest.json`.
3. Open the extension on the demo page and hit **Scrape**. You should get 20 rows with a title, price, and link. [Books to Scrape](https://books.toscrape.com/)
4. Hit **Download JSON** to save the results.

## Scrape a different site

Right-click the thing you want to scrape and choose **Inspect**. In the `selectors` block, set `card` to the element that repeats once per result. Set `title`, `price`, and `link` to the elements inside each card. The `return` below those selectors controls the keys in your JSON. [background.js](background.js#L4)

For a page that puts a linked `h2` inside each `article`, use this as the body of `scrapePage`.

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

After saving, hit **Reload** on the extension card at `chrome://extensions` and try the page again.

## Tweak the look

- Change `--bg` and `--surface` for the background and panel.
- Change `--accent` and `--accent-hover` for the purple.
- Change `--halftone-opacity` for the strength of the dots. Set it to `0` to turn them off. Use `--halftone-size` for spacing and `--halftone-dot` for dot radius. [popup.css](popup.css#L1)

## Good to know

- Each click grabs what's already loaded in the main frame and replaces the previous result. Scroll or wait for the items to appear, then hit **Scrape**.
- `[]` usually means the card selector came up empty. Chrome blocks scraping on pages like `chrome://extensions` and the Chrome Web Store. A bot challenge can also take the place of the listing.
- Chrome can stop the background worker when it goes idle. Each scrape is a short run. [Chrome service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle/)

## Push changes

Commit your changes on `main`, then run `git push origin main`.

<details>
<summary>Setting up a new GitHub repo</summary>

### GitHub CLI

```bash
git init -b main
git add --all
git commit -m "Add ronscaper Chrome extension"
gh auth status --hostname github.com
gh auth setup-git --hostname github.com
gh repo create bibrboi/ronscaper --public --source=. --remote=origin --push
```

For plain Git, create an empty public repo named `ronscaper` on GitHub first, then run these commands.

```bash
git init -b main
git add --all
git commit -m "Add ronscaper Chrome extension"
git remote add origin https://github.com/bibrboi/ronscaper.git
git push -u origin main
```

</details>
