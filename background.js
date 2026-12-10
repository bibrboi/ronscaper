// Chrome copies this function into the page, so keep its dependencies inside it.
function scrapePage() {
  // Selectors to customize (one row per card).
  const selectors = {
    card: ".product_pod, .product-card, [data-product]",
    title: ".product-title, h2, h3",
    price: ".price_color, .price, [itemprop='price']",
    link: "a[href]",
  };

  return Array.from(document.querySelectorAll(selectors.card), card => {
    // Fields to export. Optional chaining handles missing elements.
    const heading = card.querySelector(selectors.title);
    const anchor = heading?.querySelector(selectors.link) ?? card.querySelector(selectors.link);
    const title = heading?.querySelector("a[title]")?.title.trim() || heading?.textContent.trim() || "";
    const price = card.querySelector(selectors.price)?.textContent.trim() ?? "";
    return { title, price, link: anchor?.href ?? "" };
  });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== "scrape") return;
  // scripting runs the function once in the selected tab's main frame.
  chrome.scripting.executeScript({ target: { tabId: message.tabId }, func: scrapePage, args: [] })
    .catch(() => { throw new Error("Could not scrape this tab. Try a regular web page or check your selectors."); })
    .then(async ([injection]) => {
      const rows = injection?.result;
      if (!Array.isArray(rows)) throw new Error("Could not read the page. Check your selectors and try again.");
      await chrome.storage.local.set({ lastResult: rows });
      sendResponse({ rows });
    })
    .catch(error => sendResponse({ error: error.message }));
  // Keep the reply channel open while injection and storage finish.
  return true;
});
