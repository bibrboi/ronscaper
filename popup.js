const scrapeButton = document.querySelector("#scrape");
const downloadButton = document.querySelector("#download");
const statusMessage = document.querySelector("#status");
const results = document.querySelector("#results");
let rows;

function setStatus(message, error = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", error);
}

function show(data, restored = false) {
  rows = data;
  // textContent shows page text literally, even when it includes HTML.
  results.textContent = JSON.stringify(rows, null, 2);
  downloadButton.disabled = false;
  const label = restored ? "Saved result" : "Scrape complete";
  setStatus(rows.length ? `${label} · ${rows.length} found` : `${label} · No matches found.`);
}

scrapeButton.addEventListener("click", async () => {
  scrapeButton.disabled = downloadButton.disabled = true;
  setStatus("Scraping the active tab…");
  try {
    // activeTab grants temporary access when you open the extension.
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id == null) throw new Error("Open a web page and try again.");
    const reply = await chrome.runtime.sendMessage({ type: "scrape", tabId: tab.id });
    if (!reply?.rows) throw new Error(reply?.error ?? "The scraper did not respond.");
    show(reply.rows);
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    scrapeButton.disabled = false;
    downloadButton.disabled = rows === undefined;
  }
});

downloadButton.addEventListener("click", async () => {
  try {
    // downloads lets Chrome download the generated JSON without a server.
    const url = `data:application/json;charset=utf-8,${encodeURIComponent(results.textContent)}`;
    await chrome.downloads.download({ url, filename: "ronscaper.json" });
    setStatus("JSON download started.");
  } catch (error) {
    setStatus(`Download failed. ${error.message}`, true);
  }
});

// storage keeps the last result when you close and reopen the popup.
chrome.storage.local.get("lastResult").then(({ lastResult }) => {
  if (Array.isArray(lastResult)) show(lastResult, true);
  else setStatus("Open a product listing and click Scrape.");
}).catch(error => setStatus(`Could not load saved results. ${error.message}`, true))
  .finally(() => { scrapeButton.disabled = false; });
