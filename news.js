/* WORLD live technology news. RSS article images are used whenever the feed
   supplies them; category photography is the visual fallback for feeds without thumbnails. */
(() => {
  const PROXY = "https://proxy.cors.dev/";
  const FEEDS = [
    { name: "CNN Indonesia", url: "https://www.cnnindonesia.com/teknologi/rss" },
    { name: "Google News Teknologi", url: "https://news.google.com/rss/search?q=teknologi%20OR%20kecerdasan%20buatan%20OR%20gadget&hl=id&gl=ID&ceid=ID:id" }
  ];
  const REFRESH_MS = 5 * 60 * 1000;
  const FALLBACK_IMAGES = {
    "AI & Robotika": "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=82",
    "Gadget": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=82",
    "Sains": "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=82",
    "Digital": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=82"
  };
  const state = { items: [], category: "Semua", loading: false };
  const featured = document.querySelector("#featured-news");
  const grid = document.querySelector("#news-grid");
  const status = document.querySelector("#news-status");
  const empty = document.querySelector("#empty-state");
  const refreshButton = document.querySelector("#refresh-news");
  const retryButton = document.querySelector("#retry-news");
  const filter = document.querySelector("#category-filter");

  function textOf(node, selector) { return node.querySelector(selector)?.textContent?.trim() || ""; }
  function cleanText(value) {
    const doc = new DOMParser().parseFromString(value || "", "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  }
  function localElements(node) { return [...node.getElementsByTagName("*")]; }
  function getImage(item) {
    // RSS namespaces such as media:content and media:thumbnail have varying prefixes.
    const mediaNode = localElements(item).find(node =>
      ["content", "thumbnail", "enclosure"].includes((node.localName || "").toLowerCase()) &&
      (node.getAttribute("url") || node.getAttribute("href"))
    );
    if (mediaNode) return mediaNode.getAttribute("url") || mediaNode.getAttribute("href");

    // Some publishers embed the thumbnail as an HTML image inside description/content.
    const descriptionNode = localElements(item).find(node =>
      ["description", "summary", "encoded", "content"].includes((node.localName || "").toLowerCase())
    );
    const rawHTML = descriptionNode ? (descriptionNode.textContent || descriptionNode.innerHTML || "") : "";
    const htmlDoc = new DOMParser().parseFromString(rawHTML, "text/html");
    const image = htmlDoc.querySelector("img[src], img[data-src], source[srcset]");
    if (!image) return "";
    return image.getAttribute("src") || image.getAttribute("data-src") ||
      (image.getAttribute("srcset") || "").split(",")[0].trim().split(/\s+/)[0] || "";
  }
  function getLink(item) {
    const linkNode = item.querySelector("link");
    if (linkNode?.getAttribute("href")) return linkNode.getAttribute("href");
    return linkNode?.textContent?.trim() || item.querySelector("guid")?.textContent?.trim() || "#";
  }
  function guessCategory(title) {
    const t = title.toLowerCase();
    if (/ai|artificial intelligence|kecerdasan buatan|robot|machine learning|model bahasa/.test(t)) return "AI & Robotika";
    if (/ponsel|smartphone|gadget|laptop|samsung|apple|xiaomi|chip|prosesor|kamera/.test(t)) return "Gadget";
    if (/ilmuwan|sains|antariksa|ruang angkasa|penelitian|nasa|fisika|bioteknologi/.test(t)) return "Sains";
    return "Digital";
  }
  function parseFeed(xml, source) {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.querySelector("parsererror")) throw new Error("Format RSS tidak valid");
    const entries = [...doc.querySelectorAll("item, entry")];
    return entries.map(item => {
      const title = textOf(item, "title");
      const descriptionNode = localElements(item).find(node =>
        ["description", "summary", "encoded", "content"].includes((node.localName || "").toLowerCase())
      );
      const description = descriptionNode?.textContent || "";
      const rawDate = textOf(item, "pubDate, published, updated, date");
      const date = rawDate ? new Date(rawDate) : new Date();
      return {
        title: cleanText(title), description: cleanText(description).slice(0, 230),
        link: getLink(item), image: getImage(item), date: Number.isNaN(date.getTime()) ? new Date() : date,
        source: source.name, category: guessCategory(title)
      };
    }).filter(item => item.title && /^https?:\/\//i.test(item.link));
  }
  async function loadFeed(feed) {
    const response = await fetch(PROXY + feed.url, { headers: { "Accept": "application/rss+xml, application/xml, text/xml" } });
    if (!response.ok) throw new Error(`${feed.name}: HTTP ${response.status}`);
    return parseFeed(await response.text(), feed);
  }
  function timeAgo(date) {
    const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
    if (minutes < 1) return "Baru saja";
    if (minutes < 60) return `${minutes} menit lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam lalu`;
    return `${Math.floor(hours / 24)} hari lalu`;
  }
  function safeImage(url, articleLink) {
    try {
      const parsed = new URL(url, articleLink);
      return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : "";
    } catch { return ""; }
  }
  function addArticleImage(visual, item, isFeatured) {
    const image = document.createElement("img");
    const fallback = FALLBACK_IMAGES[item.category] || FALLBACK_IMAGES.Digital;
    image.src = safeImage(item.image, item.link) || fallback;
    image.alt = `Ilustrasi berita: ${item.title}`;
    image.loading = "lazy";
    image.decoding = "async";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => {
      if (image.src !== fallback) image.src = fallback;
      else image.classList.add("image-unavailable");
    }, { once: true });
    visual.append(image);
    if (!item.image) visual.classList.add("category-visual");
  }
  function createCard(item, index, isFeatured = false) {
    const article = document.createElement("article");
    article.className = isFeatured ? "featured-card" : "news-card";
    const visual = document.createElement("div");
    visual.className = isFeatured ? "featured-visual" : "news-thumb";
    addArticleImage(visual, item, isFeatured);
    if (isFeatured) {
      const caption = document.createElement("span"); caption.className = "visual-caption";
      caption.textContent = "WORLD TECHNOLOGY MONITOR / FEATURE"; visual.append(caption);
    }
    const body = document.createElement("div"); body.className = isFeatured ? "featured-info" : "news-card-body";
    const meta = document.createElement("div"); meta.className = isFeatured ? "article-meta" : "card-meta";
    const category = document.createElement("span"); category.textContent = item.category;
    const time = document.createElement("time"); time.dateTime = item.date.toISOString(); time.textContent = timeAgo(item.date);
    meta.append(category, time);
    const heading = document.createElement("h3"); heading.textContent = item.title;
    const summary = document.createElement("p"); summary.textContent = item.description || "Baca laporan lengkap dari penerbit untuk mengetahui detail perkembangan ini.";
    const link = document.createElement("a"); link.className = isFeatured ? "read-story" : "card-link";
    link.href = item.link; link.target = "_blank"; link.rel = "noopener noreferrer";
    link.textContent = isFeatured ? "BACA BERITA LENGKAP ↗" : "BACA SELENGKAPNYA ↗";
    const source = document.createElement("span"); source.textContent = `SUMBER: ${item.source}`;
    source.className = "source-label";
    body.append(meta, heading, summary, source, link);
    article.append(visual, body);
    return article;
  }
  function render() {
    const visible = state.items.filter(item => state.category === "Semua" || item.category === state.category);
    featured.replaceChildren(); grid.replaceChildren();
    if (!visible.length) {
      featured.hidden = true; grid.hidden = true; empty.hidden = false; return;
    }
    empty.hidden = true; grid.hidden = false; featured.hidden = false;
    featured.append(createCard(visible[0], 0, true));
    visible.slice(1, 13).forEach((item, index) => grid.append(createCard(item, index + 1)));
  }
  async function refresh() {
    if (state.loading) return;
    state.loading = true; refreshButton.disabled = true;
    status.innerHTML = '<span class="loading-mark"></span> Memperbarui berita dari sumber teknologi...';
    try {
      const results = await Promise.allSettled(FEEDS.map(loadFeed));
      const loaded = results.filter(result => result.status === "fulfilled").flatMap(result => result.value);
      if (!loaded.length) throw new Error("Semua sumber berita sedang tidak dapat diakses.");
      const unique = new Map();
      loaded.forEach(item => { if (!unique.has(item.link)) unique.set(item.link, item); });
      state.items = [...unique.values()].sort((a, b) => b.date - a.date);
      render();
      const successful = results.filter(result => result.status === "fulfilled").length;
      status.textContent = `Diperbarui ${new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} · ${state.items.length} berita · ${successful}/${FEEDS.length} sumber aktif · pembaruan otomatis 5 menit`;
    } catch (error) {
      status.textContent = "Koneksi berita gagal: " + error.message;
      if (!state.items.length) { empty.hidden = false; featured.hidden = true; grid.hidden = true; }
    } finally { state.loading = false; refreshButton.disabled = false; }
  }
  filter?.addEventListener("click", event => {
    const button = event.target.closest("button[data-category]"); if (!button) return;
    state.category = button.dataset.category;
    filter.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("active", chip === button));
    render();
  });
  refreshButton?.addEventListener("click", refresh);
  retryButton?.addEventListener("click", refresh);
  refresh();
  window.setInterval(refresh, REFRESH_MS);
})();
