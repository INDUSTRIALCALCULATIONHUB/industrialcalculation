(function () {
  "use strict";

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
  var apcCategory = "Air Pollution Control";
  var apcGroups = ["Electrostatic Precipitator (ESP)", "Bag Filter", "Cyclone Separator", "General APC"];
  var engineeringGroups = ["Basic Engineering & Geometry", "Fluid Mechanics", "Thermal Engineering",
    "Mechanical & Fabrication Engineering", "Fans & Blowers", "Flue Gas Desulphurization (FGD)",
    "Material Handling Systems", "Boiler & Power Plant Engineering", "Industrial Chimney & Duct Design",
    "Structural Engineering", "Electrical Engineering", "Other Engineering"];
  var conversionGroups = ["Basic Units", "Advanced Units"];
  var existingGroups = {
    "air-density.html": "Fluid Mechanics",
    "duct-flow-calculator.html": "Fluid Mechanics",
    "pipe-flow-calculator.html": "Fluid Mechanics",
    "pump-power-calculator.html": "Fluid Mechanics",
    "heat-transfer.html": "Thermal Engineering",
    "thermal-expansion.html": "Thermal Engineering",
    "plate-weight.html": "Mechanical & Fabrication Engineering",
    "duct-weight.html": "Mechanical & Fabrication Engineering",
    "flange-weight.html": "Mechanical & Fabrication Engineering",
    "hopper-valley-angle-calculator.html": "Material Handling Systems",
    "silo-bunker-sizing.html": "Material Handling Systems",
    "fabrication-bom-creator.html": "Mechanical & Fabrication Engineering"
  };
  var tabs = [
    ["home", "⌂", "Home"], ["tools", "▦", "Tools"], ["history", "◷", "History"],
    ["favorites", "☆", "Favorites"], ["settings", "⚙", "Settings"]
  ];
  var screen;
  var nav;

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem("ich-" + key)) || fallback; }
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
      icon.textContent = tool[3];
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
      if (onToolPage && tab[0] === "tools") link.setAttribute("aria-current", "page");
      el.appendChild(link);
    });
    document.body.appendChild(el);
    return el;
  }

  function history() {
    return read("history", []).map(byFile).filter(Boolean);
  }

  function render() {
    var page = location.hash.slice(1) || "home";
    if (!tabs.some(function (tab) { return tab[0] === page; })) page = "home";
    Array.prototype.forEach.call(nav.querySelectorAll("a"), function (link) {
      if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (page === "home") {
      screen.innerHTML = '<div class="app-hero"><label class="app-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search calculators and converters" aria-label="Search calculators and converters"></label></div>' +
        '<section id="app-search-results" hidden><h1>Search results</h1><div id="app-matches"></div></section>' +
        '<section id="app-categories"><h2>Calculation categories</h2><div class="app-categories"><a href="#tools" data-category="Engineering"><span aria-hidden="true">ρ</span>Engineering</a><a href="#tools" data-category="Unit Converters"><span aria-hidden="true">↔</span>Unit Converters</a><a href="#tools" data-category="Plate Development"><span aria-hidden="true">⌗</span>Plate Development</a><a href="#tools" data-category="Air Pollution Control"><span aria-hidden="true">≋</span>Air Pollution Control</a></div></section>' +
        '<section id="app-recent"><div class="section-heading"><h1>Recent tools</h1><a href="#history">View all ›</a></div><div id="app-recents"></div></section>';
      var lastTool = history()[0];
      document.getElementById("app-recent").hidden = !lastTool;
      if (lastTool) {
        var recentLink = document.createElement("a");
        recentLink.href = lastTool[0];
        recentLink.textContent = lastTool[1];
        document.getElementById("app-recents").appendChild(recentLink);
      }
      screen.querySelector("input").addEventListener("input", function () {
        var term = this.value.trim().toLowerCase();
        document.getElementById("app-search-results").hidden = !term;
        document.getElementById("app-recent").hidden = !!term || !lastTool;
        document.getElementById("app-categories").hidden = !!term;
        renderCards(tools.filter(function (tool) {
          return (tool[1] + " " + tool[2] + " " + tool[4] + " " + (tool[5] || "")).toLowerCase().indexOf(term) !== -1;
        }), document.getElementById("app-matches"), "No matching tools.");
      });
      Array.prototype.forEach.call(screen.querySelectorAll("[data-category]"), function (link) {
        link.addEventListener("click", function () {
          write("category", link.getAttribute("data-category"));
        });
      });
    } else if (page === "tools") {
      screen.innerHTML = '<h1>Tools</h1><div class="app-filters" aria-label="Filter tools">' +
        '<button type="button">All</button><button type="button">Engineering</button><button type="button">Unit Converters</button><button type="button">Plate Development</button><button type="button">Air Pollution Control</button></div><div id="app-tools"></div>';
      var buttons = screen.querySelectorAll(".app-filters button");
      function filter(category) {
        Array.prototype.forEach.call(buttons, function (button) {
          button.setAttribute("aria-pressed", String(button.textContent === category));
        });
        var toolList = document.getElementById("app-tools");
        var groups = category === apcCategory ? apcGroups
          : category === "Engineering" ? engineeringGroups
          : category === "Unit Converters" ? conversionGroups
          : null;
        if (groups) {
          toolList.textContent = "";
          groups.forEach(function (group) {
            var heading = document.createElement("h2");
            heading.textContent = group;
            toolList.appendChild(heading);
            var list = document.createElement("div");
            toolList.appendChild(list);
            renderCards(tools.filter(function (tool) { return tool[4] === category && tool[5] === group; }), list, "");
          });
          return;
        }
        renderCards(tools.filter(function (tool) { return category === "All" || tool[4] === category; }), toolList, "");
      }
      filter(read("category", "All"));
      write("category", "All");
      Array.prototype.forEach.call(buttons, function (button) {
        button.addEventListener("click", function () { filter(button.textContent); });
      });
    } else if (page === "history" || page === "favorites") {
      screen.innerHTML = '<h1>' + (page === "history" ? "History" : "Favorites") + '</h1><div id="app-tools"></div>';
      renderCards(page === "history" ? history() : read("favorites", []).map(byFile).filter(Boolean),
        document.getElementById("app-tools"), page === "history" ? "No tools opened yet." : "Use the star beside a tool to save it here.");
    } else {
      screen.innerHTML = '<h1>Settings</h1><section class="app-settings"><label for="appearance"><strong>Appearance</strong><small>Choose the app color mode</small></label>' +
        '<select id="appearance"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></section>' +
        '<button class="app-settings" id="clear-history" type="button">Clear tool history</button>' +
        '<p id="app-status" role="status"></p><a class="app-settings" href="android-privacy.html">Privacy policy ›</a><a class="app-settings" href="about.html">About ›</a><a class="app-settings" href="contact.html">Contact ›</a><a class="app-settings" href="disclaimer.html">Disclaimer ›</a>';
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
  }

  document.addEventListener("DOMContentLoaded", function () {
    tools.forEach(function (entry) {
      if (entry[4] === "Engineering") entry[5] = existingGroups[entry[0]] || "Other Engineering";
      if (entry[4] === "Unit Converters") entry[5] = "Basic Units";
    });
    if (window.EngineeringTools) {
      tools = tools.concat(window.EngineeringTools.map(function (entry) {
        var section = Number(entry.id.split(".")[0]);
        var units = section === 1;
        return [entry.file, entry.title, entry.description, units ? "↔" : "◇",
          units ? "Unit Converters" : "Engineering", units ? "Advanced Units" : engineeringGroups[section - (section < 7 ? 2 : 3)]];
      }));
    }
    if (window.ApcTools) {
      tools = tools.concat(window.ApcTools.map(function (entry) {
        return [entry.file, entry.title, entry.description, "≋", apcCategory, apcGroups[Number(entry.id.split(".")[1]) - 1]];
      }));
    }
    screen = document.getElementById("screen");
    if (screen) {
      nav = navigation(false);
      render();
      window.addEventListener("hashchange", function () { render(); window.scrollTo(0, 0); });
      return;
    }
    var file = location.pathname.split("/").pop();
    if (file === "air-pollution-control-calculators.html" || file === "engineering-calculators-directory.html") {
      document.body.classList.add("app-tool");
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
      var menu = header.querySelector(".public-menu-toggle");
      var destinations = header.querySelector(".public-nav");
      menu.addEventListener("click", function () {
        var open = destinations.getAttribute("data-open") !== "true";
        destinations.setAttribute("data-open", String(open));
        menu.setAttribute("aria-expanded", String(open));
      });
      navigation(true);
      return;
    }
    header.className = "app-bar";
    header.innerHTML = '<a class="app-icon" href="calculator-tools.html#tools" aria-label="Back to tools">‹</a><strong></strong><button class="app-icon end" type="button"></button>';
    header.querySelector("strong").textContent = tool[1];
    var favorite = header.querySelector("button");
    star(favorite, read("favorites", []).indexOf(file) !== -1, tool[1]);
    favorite.addEventListener("click", function () { star(favorite, toggleFavorite(file), tool[1]); });
    if (file === "duct-flow-calculator.html") {
      ["mode", "ductType"].forEach(function (id) {
        document.getElementById(id).addEventListener("change", function () {
          document.getElementById("output").textContent = "";
        });
      });
    }
    navigation(true);
  });
}());
