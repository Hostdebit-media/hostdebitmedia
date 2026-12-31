(() => {
  const input = document.getElementById("site-search");
  const results = document.getElementById("search-results");
  const status = document.getElementById("search-status");
  const data = document.getElementById("search-data");
  if (!input || !results || !status || !data) return;

  let searchItems = [];
  try {
    searchItems = JSON.parse(data.textContent || "[]");
  } catch {
    status.textContent = "Search is temporarily unavailable.";
    return;
  }

  const render = () => {
    const query = (input.value || "").trim().toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    const matches = searchItems.filter((item) => {
      const haystack = (item.title + " " + item.excerpt + " " + item.type + " " + item.path).toLowerCase();
      return terms.every((term) => haystack.includes(term));
    }).slice(0, 30);

    results.replaceChildren();
    status.textContent = query ? matches.length + " matching resources" : searchItems.length + " published resources available.";
    if (query && matches.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No matching resources. Try a broader search term.";
      results.append(empty);
      return;
    }

    for (const item of matches) {
      const article = document.createElement("article");
      article.className = "search-result";
      const kicker = document.createElement("p");
      kicker.className = "search-kicker";
      kicker.textContent = item.type;
      const heading = document.createElement("h2");
      const link = document.createElement("a");
      link.href = item.path;
      link.textContent = item.title;
      heading.append(link);
      const excerpt = document.createElement("p");
      excerpt.textContent = item.excerpt;
      article.append(kicker, heading, excerpt);
      results.append(article);
    }
  };

  input.addEventListener("input", render);
  render();
})();
