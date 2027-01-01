(function () {
  "use strict";

  // Resolve old saved calculator links without erasing the original device data.
  function currentTool(file) {
    if (file === "apc-filter-bag-quantity.html") return "apc-bag-filter-sizing.html";
    if (file === "apc-interbag-velocity.html") return "apc-can-velocity.html";
    return file;
  }

  var platePage = /^\/(?:rectangle-to-round-transition|rectangle-to-rectangle-transition|round-to-round-reducer)\.html$/.test(location.pathname);
  if (platePage && !Array.prototype.flatMap) {
    Object.defineProperty(Array.prototype, "flatMap", {
      value: function (callback) {
        return Array.prototype.concat.apply([], this.map(callback));
      }
    });
  }

  var tools = [
    ["air-density.html", "Air Density Calculator", "Dry-air density from altitude and temperature", "ρ", "Engineering"],
    ["duct-flow-calculator.html", "Duct Flow Calculator", "Airflow, velocity and size for rectangular and circular ducts", "↝", "Engineering"],
    ["duct-weight.html", "Duct Weight Calculator", "Sheet area, weight per metre and total duct weight", "▤", "Engineering"],
    ["flange-weight.html", "Flange Weight Calculator", "Rectangular and circular flange weight", "◉", "Engineering"],
    ["fabrication-bom-creator.html", "Fabrication BOM Creator", "Build a bill of materials and export a CSV", "▤", "Engineering"],
    ["heat-transfer.html", "Heat Transfer Calculator", "Conduction through a wall and insulation layer", "Δ", "Engineering"],
    ["hopper-valley-angle-calculator.html", "Hopper Valley Angle Calculator", "Valley angle from two hopper wall slopes", "∠", "Engineering"],
    ["pipe-flow-calculator.html", "Pipe Flow Rate Calculator", "Flow rate, velocity and internal pipe diameter", "⌁", "Engineering"],
    ["plate-weight.html", "Plate or Sheet Weight Calculator", "Plate and sheet weight by dimensions and material", "▭", "Engineering"],
    ["pump-power-calculator.html", "Pump Motor Selection Calculator", "Hydraulic power, motor input power and motor rating", "◍", "Engineering"],
    ["silo-bunker-sizing.html", "Silo & Bunker Sizing Calculator", "Storage volume and effective capacity", "◒", "Engineering"],
    ["thermal-expansion.html", "Thermal Expansion Calculator", "Linear expansion or contraction with temperature", "↔", "Engineering"],
    ["rectangle-to-round-transition.html", "Rectangle / Square-to-Round", "Live transition drawings and dimensioned DXF", "⌗", "Plate Development"],
    ["rectangle-to-rectangle-transition.html", "Rectangle-to-Rectangle", "Four developed plates for centered or offset openings", "⌗", "Plate Development"],
    ["round-to-round-reducer.html", "Round-to-Round Reducer", "One developed plate for concentric or offset round reducers", "⌗", "Plate Development"],
    ["area-conversion.html", "Area Converter", "Square units, acres and hectares", "□", "Unit Converters"],
    ["length-conversion.html", "Length Converter", "Metric and imperial distance units", "↔", "Unit Converters"],
    ["pressure-conversion.html", "Pressure Converter", "Pascal, bar, psi and column units", "◌", "Unit Converters"],
    ["temperature-conversion.html", "Temperature Converter", "Celsius, Fahrenheit, Kelvin and Rankine", "°", "Unit Converters"],
    ["volume-conversion.html", "Volume Converter", "Cubic units, litres, gallons and barrels", "◫", "Unit Converters"],
    ["weight-conversion.html", "Weight & Force Converter", "Mass and force at standard gravity", "⚖", "Unit Converters"]
  ];
  var categories = [
    null,
    ["Unit Conversion", "↔"],
    ["Basic Engineering & Geometry", "∠"],
    ["Fluid Mechanics", "ρ"],
    ["Thermal Engineering", "Δ"],
    ["Mechanical & Fabrication Engineering", "⚙"],
    ["Fans & Blowers", "↻"],
    ["Air Pollution Control", "≋"],
    ["Flue Gas Desulphurization (FGD)", "◫"],
    ["Material Handling Systems", "▤"],
    ["Boiler & Power Plant Engineering", "♨"],
    ["Industrial Chimney & Duct Design", "⌁"],
    ["Structural Engineering", "▥"],
    ["Electrical Engineering", "ϟ"],
    ["Plate Development", "⌗"]
  ];
  var apcGroups = ["Electrostatic Precipitator (ESP)", "Bag Filter", "Cyclone Separator", "General APC"];
  var existingSections = {
    "air-density.html": 3,
    "duct-flow-calculator.html": 3,
    "pipe-flow-calculator.html": 3,
    "pump-power-calculator.html": 3,
    "heat-transfer.html": 4,
    "thermal-expansion.html": 4,
    "plate-weight.html": 5,
    "duct-weight.html": 5,
    "flange-weight.html": 5,
    "fabrication-bom-creator.html": 5,
    "hopper-valley-angle-calculator.html": 9,
    "silo-bunker-sizing.html": 9
  };
  var tabs = [
    ["home", "⌂", "Home"], ["history", "◷", "History"],
    ["favorites", "☆", "Favorites"], ["settings", "⚙", "Settings"]
  ];
  var screen;
  var nav;

  function read(key, fallback) {
    try {
      var value = JSON.parse(localStorage.getItem("ich-" + key)) || fallback;
      if (key !== "history" && key !== "favorites") return value;
      if (!Array.isArray(value)) return fallback;
      return value.map(currentTool).filter(function (file, index, all) {
        return all.indexOf(file) === index;
      });
    }
    catch (error) { return fallback; }
  }

  function write(key, value) {
    try { localStorage.setItem("ich-" + key, JSON.stringify(value)); }
    catch (error) { /* The app still works when storage is unavailable. */ }
  }

  function setTheme(mode) {
    var dark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }

  var systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  setTheme(read("appearance", "system"));
  if (systemTheme.addListener) {
    systemTheme.addListener(function () { setTheme(read("appearance", "system")); });
  }

  function byFile(file) {
    return tools.filter(function (tool) { return tool[0] === file; })[0];
  }

  function toggleFavorite(file) {
    var saved = read("favorites", []);
    var index = saved.indexOf(file);
    if (index === -1) saved.push(file);
    else saved.splice(index, 1);
    write("favorites", saved);
    return index === -1;
  }

  function star(button, selected, title) {
    button.textContent = selected ? "★" : "☆";
    button.setAttribute("aria-pressed", String(selected));
    button.setAttribute("aria-label", (selected ? "Remove from favorites: " : "Add to favorites: ") + title);
  }

  function renderCards(items, list, empty) {
    list.textContent = "";
    if (!items.length) {
      var message = document.createElement("p");
      message.className = "app-empty";
      message.textContent = empty;
      list.appendChild(message);
      return;
    }
    items.forEach(function (tool) {
      var card = document.createElement("article");
      card.className = "app-card";
      var link = document.createElement("a");
      link.href = tool[0];
      var icon = document.createElement("span");
      icon.className = "tool-glyph";
      icon.setAttribute("aria-hidden", "true");
      var entry = window.toolIcons.find(tool[0]);
      if (entry) icon.appendChild(window.toolIcons.drawing(entry.drawing));
      else icon.textContent = tool[3];
      var copy = document.createElement("span");
      var name = document.createElement("strong");
      name.textContent = tool[1];
      var description = document.createElement("small");
      description.textContent = tool[2];
      copy.appendChild(name);
      copy.appendChild(description);
      link.appendChild(icon);
      link.appendChild(copy);
      card.appendChild(link);
      var favorite = document.createElement("button");
      favorite.type = "button";
      favorite.className = "app-icon";
      star(favorite, read("favorites", []).indexOf(tool[0]) !== -1, tool[1]);
      favorite.addEventListener("click", function () {
        star(favorite, toggleFavorite(tool[0]), tool[1]);
        if (location.hash === "#favorites") render();
      });
      card.appendChild(favorite);
      list.appendChild(card);
    });
  }

  function installToolHeader(header, tool) {
    header.className = "app-bar";
    header.innerHTML = '<img class="app-brand-mark" src="assets/brand/industrial-calculation-hub-mark.svg" alt=""><strong>Industrial Calculation Hub</strong>';
    var controls = toolSearch();
    controls.insertAdjacentHTML("beforeend", '<a class="tool-parent" href="calculator-tools.html#home">‹ All categories</a>');
    header.parentNode.insertBefore(controls, header.nextSibling);
    var parent = document.querySelector(".tool-page-breadcrumb a:last-of-type");
    if (parent && parent.hash.indexOf("#tools/") === 0) {
      var back = controls.querySelector("a");
      back.href = parent.href;
      back.textContent = "‹ " + parent.textContent.trim();
    }
    if (tool) {
      var title = document.querySelector("h1");
      var row = document.createElement("div");
      row.className = "app-title-row";
      title.parentNode.insertBefore(row, title);
      row.appendChild(title);
      var favorite = document.createElement("button");
      favorite.className = "app-icon";
      favorite.type = "button";
      row.appendChild(favorite);
      star(favorite, read("favorites", []).indexOf(tool[0]) !== -1, tool[1]);
      favorite.addEventListener("click", function () { star(favorite, toggleFavorite(tool[0]), tool[1]); });
    }
  }

  function toolSearch() {
    var controls = document.createElement("div");
    controls.className = "tool-navigation";
    controls.innerHTML = '<input type="search" placeholder="Search calculators and converters" aria-label="Search all calculators and converters" autocomplete="off">' +
      '<div class="tool-matches" hidden></div>';
    var input = controls.querySelector("input");
    var results = controls.querySelector(".tool-matches");
    function search() {
      var term = input.value.toLowerCase().trim();
      results.textContent = "";
      results.hidden = !term;
      if (!term) return;
      window.toolCatalog.forEach(function (group) {
        group.items.forEach(function (sub) {
          sub.items.forEach(function (item) {
            if ([item.name, group.name, sub.name].join(" ").toLowerCase().indexOf(term) < 0) return;
            var link = document.createElement("a");
            link.href = item.url + (item.mode ? "#mode-" + item.mode : "");
            link.append(window.toolIcons.drawing(item.drawing), " ");
            link.appendChild(document.createTextNode(item.name));
            results.appendChild(link);
          });
        });
      });
      if (!results.childElementCount) results.textContent = "No matching tools";
    }
    function bindSearch() {
      input.addEventListener("input", search);
      search();
    }
    if (window.toolCatalog) bindSearch();
    else {
      var script = document.createElement("script");
      script.src = "assets/js/tool-catalog.js";
      script.onload = bindSearch;
      document.head.appendChild(script);
    }
    return controls;
  }

  function navigation(onToolPage) {
    var el = document.createElement("nav");
    el.className = "app-nav";
    el.setAttribute("aria-label", "App navigation");
    tabs.forEach(function (tab) {
      var link = document.createElement("a");
      link.href = (onToolPage ? "calculator-tools.html" : "") + "#" + tab[0];
      var icon = document.createElement("span");
      icon.textContent = tab[1];
      icon.setAttribute("aria-hidden", "true");
      link.appendChild(icon);
      link.appendChild(document.createTextNode(tab[2]));
      if (onToolPage && tab[0] === "home") link.setAttribute("aria-current", "page");
      el.appendChild(link);
    });
    document.body.appendChild(el);
    return el;
  }

  function history() {
    return read("history", []).map(byFile).filter(Boolean);
  }

  function render() {
    var route = location.hash.slice(1).split("/");
    var page = route[0] || "home";
    if (!tabs.some(function (tab) { return tab[0] === page; })) page = "home";
    Array.prototype.forEach.call(nav.querySelectorAll("a"), function (link) {
      if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    var detail = page === "settings" && route.length === 2 && document.getElementById("settings-" + route[1]);
    if (detail && detail.content) {
      screen.innerHTML = '<a class="settings-back" href="#settings">‹ Back to Settings</a><article class="settings-detail"></article>';
      screen.querySelector("article").appendChild(detail.content.cloneNode(true));
      var title = screen.querySelector("h1");
      title.tabIndex = -1;
      title.focus();
    } else if (page === "home") {
      screen.innerHTML = '<section id="app-catalog"></section>';
      window.mountToolCatalog(document.getElementById("app-catalog"), true, function (item) {
        var button = document.createElement("button");
        button.className = "app-icon";
        button.type = "button";
        star(button, read("favorites", []).indexOf(item.url) !== -1, item.name);
        button.addEventListener("click", function () {
          star(button, toggleFavorite(item.url), item.name);
        });
        return button;
      });
      var back = screen.querySelector(".catalog-back");
      screen.querySelector(".catalog-heading input").after(back);
      if (back.hash === "#tools") back.href = "#home";
      var category = window.toolCatalog[Number(route[1]) - 1];
      if (back.hidden || (category && category.inlineSections)) {
        var art = document.createElement("img");
        art.src = "assets/illustrations/" + (back.hidden ? "tools-directory.svg" : category.image);
        art.alt = "";
        art.className = "app-directory-image";
        screen.querySelector(".catalog-heading").appendChild(art);
        screen.querySelector(".catalog-heading input").addEventListener("input", function () {
          art.hidden = !!this.value.trim();
        });
      }
      var recent = history().slice(0, 3);
      if (back.hidden && recent.length) {
        var section = document.createElement("section");
        section.id = "app-recent";
        section.innerHTML = '<div class="section-heading"><h2>Recently used</h2><a href="#history">View all ›</a></div>';
        recent.forEach(function (tool) {
          var link = document.createElement("a");
          link.href = tool[0];
          var entry = window.toolIcons.find(tool[0]);
          if (entry) link.appendChild(window.toolIcons.drawing(entry.drawing));
          link.appendChild(document.createTextNode(tool[1]));
          section.appendChild(link);
        });
        var search = screen.querySelector(".catalog-heading input");
        search.insertAdjacentElement("afterend", section);
        search.addEventListener("input", function () { section.hidden = !!search.value.trim(); });
      }
    } else if (page === "history" || page === "favorites") {
      screen.innerHTML = '<h1>' + (page === "history" ? "History" : "Favorites") + '</h1><div id="app-tools"></div>';
      renderCards(page === "history" ? history() : read("favorites", []).map(byFile).filter(Boolean),
        document.getElementById("app-tools"), page === "history" ? "No tools opened yet." : "Use the star beside a tool to save it here.");
    } else {
      screen.innerHTML = '<h1>Settings</h1><section class="app-settings"><label for="appearance"><strong>Appearance</strong><small>Choose the app color mode</small></label>' +
        '<select id="appearance"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></section>' +
        '<button class="app-settings" id="clear-history" type="button">Clear tool history</button>' +
        '<p id="app-status" role="status"></p><a class="app-settings" href="#settings/privacy">Privacy policy ›</a><a class="app-settings" href="#settings/about">About ›</a><a class="app-settings" href="#settings/contact">Contact ›</a><a class="app-settings" href="#settings/disclaimer">Disclaimer ›</a>';
      var selector = document.getElementById("appearance");
      selector.value = read("appearance", "system");
      selector.addEventListener("change", function () {
        write("appearance", this.value);
        setTheme(this.value);
      });
      document.getElementById("clear-history").addEventListener("click", function () {
        write("history", []);
        document.getElementById("app-status").textContent = "Tool history cleared.";
      });
    }
    if (page !== "home") screen.prepend(toolSearch());
  }

  function installBackToTop() {
    if (document.querySelector(".scroll-top-button")) return;
    var button = document.createElement("button");
    button.type = "button";
    button.className = "scroll-top-button";
    button.setAttribute("aria-label", "Back to top of page");
    button.title = "Back to top";
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 11l6-6 6 6M12 5v14"/></svg>';
    document.body.appendChild(button);
    function update() {
      var distance = document.documentElement.scrollHeight - window.innerHeight;
      button.hidden = distance <= 0 || window.pageYOffset < Math.min(360, distance / 2);
    }
    function position() {
      var tabs = document.querySelector(".app-nav");
      button.style.bottom = ((tabs ? tabs.offsetHeight : 0) + 14) + "px";
      update();
    }
    button.addEventListener("click", function () {
      var header = document.querySelector(".app-bar");
      if (header) {
        header.tabIndex = -1;
        header.focus({ preventScroll: true });
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
          !("scrollBehavior" in document.documentElement.style)) {
        window.scrollTo(0, 0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", position);
    window.addEventListener("pageshow", position);
    if (window.ResizeObserver) {
      var observer = new ResizeObserver(position);
      observer.observe(document.body);
      var tabs = document.querySelector(".app-nav");
      if (tabs) observer.observe(tabs);
    }
    position();
  }

  document.addEventListener("DOMContentLoaded", function () {
    tools.forEach(function (entry) {
      if (entry[4] === "Unit Converters") {
        entry[4] = 1;
        entry[5] = "Basic Units";
      } else {
        entry[4] = entry[4] === "Plate Development" ? 14 : existingSections[entry[0]];
      }
    });
    if (window.EngineeringTools) {
      tools = tools.concat(window.EngineeringTools.map(function (entry) {
        var section = Number(entry.id.split(".")[0]);
        return [entry.file, entry.title, entry.description, categories[section][1],
          section, section === 1 ? "Advanced Units" : ""];
      }));
    }
    if (window.ApcTools) {
      tools = tools.concat(window.ApcTools.map(function (entry) {
        return [entry.file, entry.title, entry.description, categories[7][1], 7, apcGroups[Number(entry.id.split(".")[1]) - 1]];
      }));
    }
    if (window.unitConverters) tools.forEach(function (entry) {
      var unit = window.unitConverters.find(entry[0]);
      if (unit) entry[1] = unit.name;
    });
    screen = document.getElementById("screen");
    if (screen) {
      nav = navigation(false);
      window.addEventListener("pageshow", function (event) {
        if (event.persisted) render();
      });
      render();
      window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });
      return;
    }
    var file = location.pathname.split("/").pop();
    if (file === "air-pollution-control-calculators.html" || file === "engineering-calculators-directory.html") {
      document.body.classList.add("app-tool");
      installToolHeader(document.querySelector(".public-header"), null);
      navigation(true);
      return;
    }
    var tool = byFile(file);
    if (!tool) return;
    write("history", [file].concat(read("history", []).filter(function (item) { return item !== file; })));
    document.body.classList.add("app-tool");
    var header = document.querySelector(".public-header");
    if (platePage) {
      var actions = document.querySelector(".transition-actions");
      var lengths = document.querySelector(".transition-lengths");
      lengths.parentNode.insertBefore(actions, lengths);
    }
    installToolHeader(header, tool);
    if (file === "duct-flow-calculator.html") {
      ["mode", "ductType"].forEach(function (id) {
        document.getElementById(id).addEventListener("change", function () {
          document.getElementById("output").textContent = "";
        });
      });
    }
    navigation(true);
  });
  document.addEventListener("DOMContentLoaded", installBackToTop);
}());
