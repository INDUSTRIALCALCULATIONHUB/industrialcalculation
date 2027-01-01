(function () {
  "use strict";
  const groups = window.toolCatalog;
  const entries = [];
  groups.forEach(group => {
    group.items.forEach(sub => {
      sub.items.forEach(tool => entries.push({ tool, group, sub }));
    });
  });

  function drawIcon(icon, item) {
    icon.setAttribute("aria-hidden", "true");
    if (!item.drawing) {
      icon.textContent = item.symbol;
      if (item.symbol.length > 2) icon.classList.add("unit-symbol");
      return;
    }
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", item.drawing);
    svg.appendChild(path);
    icon.appendChild(svg);
  }

  function updateDirectory(group, sub, index) {
    const current = sub || group;
    const trail = document.getElementById("directory-trail");
    trail.textContent = "";
    function crumb(name, href) {
      if (trail.childNodes.length) trail.appendChild(document.createTextNode(" / "));
      const part = document.createElement(href ? "a" : "span");
      if (href) part.href = href;
      else part.setAttribute("aria-current", "page");
      part.textContent = name;
      trail.appendChild(part);
    }
    crumb("Home", "index.html");
    crumb("Tools", group ? "#tools" : "");
    if (group) crumb(group.name, sub ? "#tools/" + index : "");
    if (sub) crumb(sub.name);
    const title = current ? current.name : "Calculators & Converters";
    document.querySelector(".directory-intro h1").textContent = title;
    document.title = title + " | Industrial Calculation Hub";
    document.getElementById("directory-summary").textContent = current
      ? current.summary : "Browse engineering tools by discipline or search for a calculation by name.";
    document.getElementById("directory-image").src = "assets/illustrations/" +
      (current ? current.image : "tools-directory.svg");
  }

  function mount(root, app, favorite) {
    const directory = root.hasAttribute("data-directory");
    root.className = "catalog";
    const headerSearch = !app && document.getElementById("hub-search");
    const filter = headerSearch ? "" : '<input type="search" placeholder="Search calculators and converters" aria-label="Search all calculators and converters">';
    root.innerHTML = '<a class="catalog-back"></a><div class="catalog-heading"><div><h2 id="tools-title"></h2><p aria-live="polite"></p></div>' + filter + '</div><div class="catalog-grid"></div>';
    const search = headerSearch || root.querySelector("input");
    const grid = root.querySelector(".catalog-grid");
    const back = root.querySelector(".catalog-back");
    const route = app ? "#tools" : "calculator-tools.html#tools";
    function card(item, detail, href) {
      const row = document.createElement("div");
      row.className = "catalog-row";
      const link = document.createElement("a");
      link.href = href;
      link.innerHTML = '<span class="catalog-icon"></span><span><strong></strong><small></small></span>';
      drawIcon(link.firstChild, item);
      link.querySelector("strong").textContent = item.name;
      if (detail) link.querySelector("small").textContent = detail;
      else link.querySelector("small").remove();
      row.appendChild(link);
      if (favorite && item.url) row.appendChild(favorite(item));
      grid.appendChild(row);
    }
    function render() {
      const parts = location.hash.split("/");
      const index = Number(parts[1]);
      const group = parts[0] === "#tools" && groups[index - 1];
      const sub = group && !group.flat && !group.inlineSections && group.items[Number(parts[2]) - 1];
      const flat = group && group.flat;
      const term = search.value.trim().toLowerCase();
      const matches = term ? entries.filter(({tool, group, sub}) =>
        [tool.name, group.name, sub.name].join(" ").toLowerCase().includes(term)) : [];
      back.hidden = directory || !group;
      if (directory) {
        if (root.dataset.currentRoute !== location.hash) {
          updateDirectory(group, sub, index);
          root.dataset.currentRoute = location.hash;
        }
        root.querySelector("h2").hidden = !term;
      }
      back.href = sub ? route + "/" + index : route;
      back.textContent = "‹ " + (sub ? group.name : "All categories");
      root.querySelector("h2").textContent = term ? "Search results" : sub ? sub.name : group ? group.name : "Calculation categories";
      root.querySelector("p").textContent = term ? matches.length + " matching calculations" :
        group && group.inlineSections ? entries.filter(entry => entry.group === group).length + " calculations" :
        flat ? entries.filter(entry => entry.group === group).length + " unit converters" :
        sub ? sub.items.length + " calculations" : group ? group.items.length + " subcategories" :
        groups.length + " categories · " + groups.reduce((n,g) => n + (g.flat ? 0 : g.items.length), 0) + " subcategories · " + entries.length + " calculations";
      grid.textContent = "";
      grid.classList.toggle("catalog-list", !!(group || term));
      if (term || sub || flat) {
        const results = term ? matches : entries.filter(entry => flat ? entry.group === group : entry.sub === sub);
        results.forEach(({tool, group, sub}) => card(tool,
          [term ? group.flat ? group.name : group.name + " / " + sub.name : "", tool.mode ? "Shared mode" : ""].filter(Boolean).join(" · "),
          tool.url + (tool.mode ? "#mode-" + tool.mode : "")));
      } else if (group && group.inlineSections) {
        group.items.forEach(section => {
          const heading = document.createElement(app ? "h3" : "h2");
          heading.className = "catalog-section-title";
          heading.textContent = section.name + " (" + section.items.length + ")";
          grid.appendChild(heading);
          section.items.forEach(tool => card(tool, "", tool.url));
        });
      } else if (group) {
        group.items.forEach((s, i) => card(s, s.items.length + " calculations", route + "/" + index + "/" + (i + 1)));
      } else {
        groups.forEach((g, i) => card(g, g.flat ? entries.filter(entry => entry.group === g).length + " unit converters" : g.items.length + " subcategories · " +
          entries.filter(entry => entry.group === g).length + " calculations", route + "/" + (i + 1)));
      }
    }
    search.addEventListener("input", render);
    if (directory) {
      window.addEventListener("hashchange", () => {
        search.value = "";
        render();
        window.scrollTo({ top: 0, behavior: "instant" });
      });
    }
    render();
  }
  window.mountToolCatalog = mount;
  const root = document.querySelector("[data-tool-catalog]");
  if (root) mount(root, false);
})();
