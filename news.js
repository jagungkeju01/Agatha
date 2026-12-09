/* WORLD Technology News — hanya menampilkan artikel yang memiliki thumbnail asli dari RSS. */
(() => {
  const PROXY = "https://proxy.cors.dev/";
  const FEEDS = [
    { name: "CNN Indonesia", url: "https://www.cnnindonesia.com/teknologi/rss" },
    { name: "Google News Teknologi", url: "https://news.google.com/rss/search?q=teknologi%20OR%20kecerdasan%20buatan%20OR%20gadget&hl=id&gl=ID&ceid=ID:id" }
  ];
  const REFRESH_MS = 5 * 60 * 1000;
  const state = { items: [], category: "Semua", loading: false, rendering: false };
  const featured = document.querySelector("#featured-news");
  const grid = document.querySelector("#news-grid");
  const status = document.querySelector("#news-status");
  const empty = document.querySelector("#empty-state");
  const refreshButton = document.querySelector("#refresh-news");
  const retryButton = document.querySelector("#retry-news");
  const filter = document.querySelector("#category-filter");
  if (!featured || !grid || !status || !refreshButton) return;

  function textOf(node, selector) { return node.querySelector(selector)?.textContent?.trim() || ""; }
  function cleanText(value) {
    const doc = new DOMParser().parseFromString(value || "", "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  }
  function descendants(node) { return [...node.getElementsByTagName("*")]; }
  function safeImage(url, articleLink) {
    if (!url) return "";
    try {
      const parsed = new URL(url.trim(), articleLink);
      return ["https:", "http:"].includes(parsed.protocol) ? parsed.href : "";
    } catch { return ""; }
  }
  function getImage(item) {
    const nodes = descendants(item);
    // Prefer explicit RSS media thumbnails, then image enclosures/content.
    const candidates = nodes.filter(node => {
      const name = (node.localName || "").toLowerCase();
      return name === "thumbnail" || name === "content" || name === "enclosure";
    });
    const ranked = candidates.sort((a, b) => {
      const rank = node => {
        const name = (node.localName || "").toLowerCase();
        const type = (node.getAttribute("type") || "").toLowerCase();
        if (name === "thumbnail") return 0;
        if (name === "enclosure" && type.startsWith("image/")) return 1;
        if (name === "content" && (type.startsWith("image/") || node.getAttribute("medium") === "image")) return 2;
        return 3;
      };
      return rank(a) - rank(b);
    });
    for (const node of ranked) {
      const url = node.getAttribute("url") || node.getAttribute("href");
      const type = (node.getAttribute("type") || "").toLowerCase();
      if (url && (!type || type.startsWith("image/") || (node.localName || "").toLowerCase() === "thumbnail")) return url;
    }

    // Some feeds embed a real publisher thumbnail inside description/content HTML.
    const descriptionNode = nodes.find(node => ["description", "summary", "encoded", "content"].includes((node.localName || "").toLowerCase()));
    const rawHTML = descriptionNode?.textContent || "";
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
    if (/\bai\b|artificial intelligence|kecerdasan buatan|robot|machine learning|model bahasa/.test(t)) return "AI & Robotika";
    if (/ponsel|smartphone|gadget|laptop|samsung|apple|xiaomi|chip|prosesor|kamera/.test(t)) return "Gadget";
    if (/ilmuwan|sains|antariksa|ruang angkasa|penelitian|nasa|fisika|bioteknologi/.test(t)) return "Sains";
    return "Digital";
  }
  function parseFeed(xml, source) {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.querySelector("parsererror")) throw new Error("Format RSS tidak valid");
    return [...doc.querySelectorAll("item, entry")].map(item => {
      const title = cleanText(textOf(item, "title"));
      const descriptionNode = descendants(item).find(node => ["description", "summary", "encoded", "content"].includes((node.localName || "").toLowerCase()));
      const description = cleanText(descriptionNode?.textContent || "").slice(0, 260);
      const rawDate = textOf(item, "pubDate, published, updated, date");
      const parsedDate = rawDate ? new Date(rawDate) : new Date();
      const link = getLink(item);
      const image = safeImage(getImage(item), link);
      return {
        title, description, link, image,
        date: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
        source: source.name, category: guessCategory(title), imageFailed: false
      };
    }).filter(item => item.title && /^https?:\/\//i.test(item.link) && item.image);
  }
  async function loadFeed(feed) {
    const response = await fetch(PROXY + feed.url, { headers: { Accept: "application/rss+xml, application/xml, text/xml" } });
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
  function createCard(item, isFeatured = false) {
    const article = document.createElement("article");
    article.className = isFeatured ? "featured-card" : "news-card";
    const visual = document.createElement("div");
    visual.className = isFeatured ? "featured-visual" : "news-thumb";
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = `Foto berita: ${item.title}`;
    image.loading = "lazy";
    image.decoding = "async";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error", () => {
      item.imageFailed = true;
      render();
    }, { once: true });
    visual.append(image);
    if (isFeatured) {
      const caption = document.createElement("span");
      caption.className = "visual-caption";
      caption.textContent = "WORLD TECHNOLOGY MONITOR / FEATURE";
      visual.append(caption);
    }
    const body = document.createElement("div");
    body.className = isFeatured ? "featured-info" : "news-card-body";
    const meta = document.createElement("div");
    meta.className = isFeatured ? "article-meta" : "card-meta";
    const category = document.createElement("span");
    category.textContent = item.category;
    const time = document.createElement("time");
    time.dateTime = item.date.toISOString();
    time.textContent = timeAgo(item.date);
    meta.append(category, time);
    const heading = document.createElement("h3");
    heading.textContent = item.title;
    const summary = document.createElement("p");
    summary.textContent = item.description || "Baca laporan lengkap dari penerbit untuk mengetahui detail perkembangan ini.";
    const source = document.createElement("span");
    source.className = "source-label";
    source.textContent = `SUMBER: ${item.source}`;
    const link = document.createElement("a");
    link.className = isFeatured ? "read-story" : "card-link";
    link.href = item.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = isFeatured ? "BACA BERITA LENGKAP ↗" : "BACA SELENGKAPNYA ↗";
    body.append(meta, heading, summary, source, link);
    article.append(visual, body);
    return article;
  }
  function render() {
    if (state.rendering) return;
    state.rendering = true;
    const visible = state.items.filter(item => !item.imageFailed && (state.category === "Semua" || item.category === state.category));
    featured.replaceChildren();
    grid.replaceChildren();
    if (!visible.length) {
      featured.hidden = true;
      grid.hidden = true;
      empty.hidden = false;
      state.rendering = false;
      return;
    }
    empty.hidden = true;
    grid.hidden = false;
    featured.hidden = false;
    featured.append(createCard(visible[0], true));
    visible.slice(1, 13).forEach(item => grid.append(createCard(item, false)));
    state.rendering = false;
  }
  async function refresh() {
    if (state.loading) return;
    state.loading = true;
    refreshButton.disabled = true;
    status.innerHTML = '<span class="loading-mark"></span> Memperbarui berita bergambar dari sumber teknologi...';
    try {
      const results = await Promise.allSettled(FEEDS.map(loadFeed));
      const loaded = results.filter(result => result.status === "fulfilled").flatMap(result => result.value);
      if (!loaded.length) throw new Error("Belum ada berita dengan foto asli yang dapat dimuat dari sumber saat ini.");
      const unique = new Map();
      loaded.forEach(item => {
        const titleKey = item.title.toLowerCase().replace(/\s*[–—-]\s*[^–—-]{2,45}$/u, "").replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
        const key = titleKey || item.link;
        if (!unique.has(key)) unique.set(key, item);
      });
      state.items = [...unique.values()].sort((a, b) => b.date - a.date);
      render();
      const successful = results.filter(result => result.status === "fulfilled").length;
      status.textContent = `Diperbarui ${new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} · ${state.items.length} berita bergambar · ${successful}/${FEEDS.length} sumber aktif · pembaruan otomatis 5 menit`;
    } catch (error) {
      status.textContent = "Koneksi berita: " + error.message;
      if (!state.items.length) {
        empty.hidden = false;
        featured.hidden = true;
        grid.hidden = true;
      }
    } finally {
      state.loading = false;
      refreshButton.disabled = false;
    }
  }
  filter?.addEventListener("click", event => {
    const button = event.target.closest("button[data-category]");
    if (!button) return;
    state.category = button.dataset.category;
    filter.querySelectorAll("button").forEach(item => item.classList.toggle("active", item === button));
    render();
  });
  refreshButton.addEventListener("click", refresh);
  retryButton?.addEventListener("click", refresh);
  refresh();
  window.setInterval(refresh, REFRESH_MS);
})();
