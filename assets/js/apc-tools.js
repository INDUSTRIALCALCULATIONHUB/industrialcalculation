(function (root) {
  "use strict";

  function field(label, unit, example, rule) {
    return { label: label, unit: unit, example: example, rule: rule || "positive" };
  }

  function output(label, unit, value) {
    return { label: label, unit: unit, value: value };
  }

  function tool(id, slug, title, description, fields, formula, calculate, note) {
    return {
      id: id, file: "apc-" + slug + ".html", title: title + " Calculator",
      description: description, fields: fields, formula: formula, calculate: calculate, note: note
    };
  }

  var flow = field("Actual gas flow", "m³/h", 36000);
  var area = field("Net flow area", "m²", 10);
  var collecting = field("Effective collecting surface", "m²", 1000);
  var velocity = field("Effective migration velocity", "m/s", 0.08);
  var target = field("Target collection efficiency", "%", 99, "below100");
  var inlet = field("Inlet dust concentration", "mg/m³", 1000, "nonnegative");
  var outlet = field("Outlet dust concentration", "mg/m³", 20, "nonnegative");
  var gasDensity = field("Gas density at operating conditions", "kg/m³", 1.2);
  var areaBasis = "Count the active collecting faces once each. Use actual gas flow at ESP operating conditions.";
  var espBasis = "The Deutsch–Anderson model uses an effective migration velocity for comparable gas and dust conditions. Use vendor or operating data for final sizing.";
  var bagBasis = "Use net active cloth area and actual gas flow. Select the design ratio for the dust, fabric and cleaning method.";
  var massBasis = "Match the temperature, pressure and moisture basis of the concentration and flow. The calculator does not convert between gas bases.";
  var pi = Math.PI;

  function chamberCases(chambers, calculate) {
    if (!Number.isSafeInteger(chambers) || chambers < 1) throw new Error("Enter a positive whole number of chambers.");
    var rows = [];
    [chambers, chambers - 1].forEach(function (active) {
      if (!active) return;
      var group = calculate(active);
      group[0].scenario = (active === chambers ? "Complete bag filter (N)" : "One offline (N − 1)") +
        " · " + active + (active === 1 ? " chamber" : " chambers");
      rows = rows.concat(group);
    });
    return rows;
  }

  var chambers = field("Quantity of chambers", "Nos.", 2, "integer");
  function bagSizing(multiple) {
    var fields = [field("Maximum actual gas flow", "m³/hr", multiple ? 360000 : 36000)];
    if (multiple) {
      fields.push(field("Quantity of chambers", "Nos.", 6, "integer"),
        field("Design ACR · N", "m³/min/m²", 0.9), field("Design ACR · N − 1", "m³/min/m²", 1));
    } else {
      fields.push(field("Design ACR", "m³/min/m²", 1));
    }
    fields.push(field("Filter bag outside diameter", "mm", 160), field("Effective filter bag height", "mm", 6000),
      field(multiple ? "Pulse valves per chamber" : "Pulse valve quantity", "Nos.", multiple ? 20 : 13, "integer"),
      field("Filter bags per PSV", "Nos.", multiple ? 20 : 16, "integer"));
    function calculate() {
      var values = Array.prototype.slice.call(arguments);
      var q = values.shift();
      var n = multiple ? values.shift() : 1;
      var limits = values.splice(0, multiple ? 2 : 1);
      var area = pi * (values[0] / 1000) * (values[1] / 1000);
      var p = values[2], b = values[3];
      var bags = p * b, total = bags * n;
      var cases = limits.map(function (limit, i) {
        var active = n - i;
        var required = q / 60 / limit;
        return {active: active, limit: limit, required: required,
          bags: Math.ceil(required / (active * area)), actual: q / 60 / (active * bags * area)};
      });
      var need = Math.max.apply(null, cases.map(function (c) { return c.bags; }));
      if (!Number.isSafeInteger(n) || n < limits.length || !Number.isSafeInteger(p) || p < 1 ||
          !Number.isSafeInteger(b) || b < 1 || !Number.isSafeInteger(total) || !Number.isFinite(total * area) ||
          cases.some(function (c) { return !Number.isSafeInteger(c.bags) || c.bags < 1 ||
            !Number.isFinite(c.actual) || !(c.actual > 0) || !(c.limit > 0); })) {
        throw new Error("These inputs are outside the supported sizing range.");
      }
      return {n:n, p:p, b:b, bags:bags, total:total, area:area, cases:cases, need:need, valves:Math.ceil(need / b)};
    }
    return {
      id: multiple ? "07.02.08" : "07.02.02",
      file: multiple ? "apc-bag-filter-sizing-multiple.html" : "apc-bag-filter-sizing.html",
      title: multiple ? "Bag Filter Sizing – Multiple Chambers" : "Bag Filter Sizing – Single Chamber",
      description: multiple ? "Check pulse valve and filter bag counts against N and N−1 ACR limits." :
        "Check a single chamber bag count and pulse valve arrangement against the design ACR.",
      multiple: multiple, fields: fields, calculate: calculate
    };
  }

  var tools = [
    tool("07.01.01", "esp-sizing", "ESP Sizing", "Estimate collecting surface for a target ESP efficiency.",
      [flow, velocity, target], "A = −(Q ÷ 3600) ln(1 − η/100) ÷ w",
      function (q, w, eta) { return [output("Required collecting surface", "m²", -(q / 3600) * Math.log1p(-eta / 100) / w)]; }, espBasis),
    tool("07.01.02", "specific-collection-area", "Specific Collection Area", "Find the ESP collecting surface per unit of gas flow.",
      [collecting, flow], "SCA = A ÷ (Q ÷ 3600)",
      function (a, q) { return [output("Specific collection area", "m² per (m³/s)", a * 3600 / q), output("Specific collection area", "m² per (1,000 m³/h)", a * 1000 / q)]; }, areaBasis),
    tool("07.01.03", "collection-efficiency", "Collection Efficiency", "Estimate ESP collection efficiency from area and migration velocity.",
      [collecting, flow, velocity], "η = 100[1 − exp(−wA ÷ (Q ÷ 3600))]",
      function (a, q, w) {
        var exponent = -w * a / (q / 3600);
        return [output("Collection efficiency", "%", -100 * Math.expm1(exponent)), output("Penetration", "%", 100 * Math.exp(exponent))];
      }, espBasis),
    tool("07.01.04", "migration-velocity", "Migration Velocity", "Infer effective ESP migration velocity from collection efficiency.",
      [collecting, flow, target], "w = −(Q ÷ 3600) ln(1 − η/100) ÷ A",
      function (a, q, eta) { return [output("Effective migration velocity", "m/s", -(q / 3600) * Math.log1p(-eta / 100) / a)]; }, espBasis),
    tool("07.01.05", "gas-velocity", "Gas Velocity", "Find mean gas velocity through an ESP cross-section.",
      [flow, area], "v = Q ÷ (3600A)",
      function (q, a) { return [output("Mean gas velocity", "m/s", q / (3600 * a))]; }, "Use the open cross-section perpendicular to gas flow."),
    tool("07.01.06", "gas-residence-time", "Gas Residence Time", "Estimate time spent in an active gas passage.",
      [field("Effective flow path length", "m", 12), field("Mean gas velocity", "m/s", 1)], "t = L ÷ v",
      function (l, v) { return [output("Nominal residence time", "s", l / v)]; }, "This is a mean-flow estimate. Local gas distribution can change actual residence time."),
    tool("07.01.07", "collecting-plate-area", "Collecting Plate Area", "Find total collecting surface from plate dimensions and active faces.",
      [field("Active plate height", "m", 10), field("Active plate length", "m", 5), field("Number of plates", "plates", 20, "integer"), field("Active faces per plate", "faces", 2, "faces")],
      "A = height × length × plates × active faces",
      function (h, l, n, faces) { return [output("Total collecting surface", "m²", h * l * n * faces)]; }, areaBasis),
    tool("07.01.08", "esp-passages", "ESP Passages", "Find parallel gas passages required at a target gas velocity.",
      [flow, field("Clear passage width", "m", 0.4), field("Effective passage height", "m", 10), field("Maximum mean gas velocity", "m/s", 1)],
      "n = ceil[Q ÷ (3600 × width × height × velocity)]",
      function (q, w, h, v) {
        var count = Math.ceil(q / (3600 * w * h * v));
        return [output("Required parallel passages", "passages", count), output("Velocity with selected count", "m/s", q / (3600 * w * h * count))];
      }, "Assumes equal flow through identical open passages."),
    tool("07.01.09", "tr-set-sizing", "T/R Set Preliminary Sizing", "Estimate DC current and power from collecting area and current density.",
      [collecting, field("Target collecting current density", "mA/m²", 0.3), field("Secondary DC voltage magnitude", "kV", 60), field("Equal T/R sets", "sets", 2, "integer")],
      "I = A × J ÷ 1000; P = V × I; per-set values = total ÷ set count",
      function (a, j, v, n) {
        var current = a * j / 1000;
        return [output("Total secondary current", "A", current), output("Total DC power", "kW", v * current), output("DC current per set", "A", current / n), output("DC power per set", "kW", v * current / n)];
      }, "This is a secondary DC load estimate. Final AC ratings, insulation, protection and equipment selection require supplier design."),
    tool("07.02.01", "air-to-cloth-ratio", "Air-to-Cloth Ratio", "Calculate filtration velocity from actual gas flow, bag dimensions and active bag count.",
      [field("Total actual gas flow", "m³/hr", 60000, "nonnegative"),
        field("Filter bag outer diameter", "mm", 160), field("Filter bag height", "mm", 5000),
        field("Filter bags per chamber", "Nos.", 250, "integer"), chambers],
      "A = π × D × H × bags per chamber × active chambers ÷ 1,000,000; Air-to-cloth ratio = (Q ÷ 60) ÷ A",
      function (q, diameter, height, count, n) {
        return chamberCases(n, function (active) {
          var perBag = pi * (diameter / 1000) * (height / 1000);
          var total = perBag * count * active;
          var flowPerMinute = q / 60;
          var filtration = flowPerMinute / total;
          if (!(perBag > 0) || !Number.isFinite(total) || !Number.isFinite(filtration) || (q > 0 && filtration === 0)) {
            throw new Error("These inputs are outside the supported numeric range.");
          }
          return [output("Air-to-Cloth Ratio", "m³/min/m²", filtration),
            output("Gas flow", "m³/min", flowPerMinute), output("Area per bag", "m²", perBag),
            output("Total filtration area", "m²", total)];
        });
      }, "Use the active cloth height and bags in service. Only the cylindrical surface is included."),
    bagSizing(false),
    bagSizing(true),
    tool("07.02.04", "filtration-area", "Filtration Area", "Calculate effective cloth area from the installed bag geometry.",
      [field("Filter bags per chamber", "Nos.", 100, "integer"), field("Filter bag outside diameter", "mm", 160),
        field("Filter bag height", "mm", 6000), chambers], "A (m²) = active chambers × bags per chamber × π × D × H ÷ 1,000,000",
      function (count, d, h, n) {
        var perChamber = count * pi * (d / 1000) * (h / 1000);
        if (!(perChamber > 0)) throw new Error("The dimensions are too small.");
        return chamberCases(n, function (active) {
          return [output("Total filtration area", "m²", active * perChamber)];
        });
      },
      "Use the effective cloth height. Only the cylindrical surface is included."),
    tool("07.02.05", "can-velocity", "Can Velocity", "Calculate upward gas velocity between filter bags and below the bag array in a rectangular chamber.",
      [field("Total actual gas flow", "m³/hr", 36000, "nonnegative"),
        field("Chamber inside dimension – Side A", "mm", 4000),
        field("Chamber inside dimension – Side B", "mm", 5000),
        field("Filter bag outside diameter", "mm", 160),
        field("Filter bags per chamber", "Nos.", 200, "integer"), chambers],
      "Free area = active chambers × (A × B − bags per chamber × π × D² / 4) / 1,000,000. Velocity = (Q / 3600) / free area.",
      function (q, a, b, d, count, n) {
        if (d > Math.min(a, b)) throw new Error("The filter bag diameter cannot exceed either chamber dimension.");
        var gross = (a / 1000) * (b / 1000);
        var blocked = count * pi * Math.pow(d / 2000, 2);
        var free = gross - blocked;
        if (free <= 0) throw new Error("The bags must leave a positive free area for gas flow.");
        if (!Number.isFinite(gross) || !(blocked > 0) || (q > 0 && (q / 3600) / gross === 0)) {
          throw new Error("These inputs are outside the supported numeric range.");
        }
        return chamberCases(n, function (active) {
          var gas = (q / 3600) / active;
          return [output("Velocity between bags", "m/s", gas / free),
            output("Total chamber area", "m²", gross * active),
            output("Bag cross-sectional area", "m²", blocked * active),
            output("Free flow area", "m²", free * active),
            output("Velocity below bags", "m/s", gas / gross)];
        });
      }, "Total flow is shared equally by the active chambers. Excludes obstructions other than bags."),
    tool("07.02.07", "dust-loading", "Dust Loading", "Convert inlet dust concentration and gas flow to mass loading.",
      [field("Actual gas flow", "m³/hr", 36000, "nonnegative"),
        field("Inlet dust concentration", "gm/m³", 1, "nonnegative")],
      "Inlet dust loading (kg/hr) = Q × C ÷ 1,000. Metric ton/hr = kg/hr ÷ 1,000.",
      function (q, c) {
        var kgPerHour = q * c / 1000;
        return [output("Inlet dust loading", "kg/hr", kgPerHour),
          output("Inlet dust loading", "ton/hr", kgPerHour / 1000)];
      }, massBasis),
    tool("07.03.01", "cyclone-sizing", "Cyclone Preliminary Sizing", "Estimate cyclone diameter from flow, inlet velocity and chosen inlet proportions.",
      [flow, field("Target inlet velocity", "m/s", 18), field("Inlet height ÷ body diameter", "ratio", 0.5), field("Inlet width ÷ body diameter", "ratio", 0.2), field("Parallel cyclones", "cyclones", 2, "integer")],
      "A per inlet = Q ÷ (3600nv); D = √[A ÷ (height ratio × width ratio)]",
      function (q, v, hr, wr, n) {
        var a = q / (3600 * n * v);
        var d = Math.sqrt(a / (hr * wr));
        return [output("Body diameter per cyclone", "m", d), output("Inlet area per cyclone", "m²", a), output("Inlet height", "m", hr * d), output("Inlet width", "m", wr * d)];
      }, "Assumes equal flow distribution and rectangular tangential inlets. Confirm geometry and operating limits with the supplier."),
    tool("07.03.02", "cyclone-pressure-drop", "Cyclone Pressure Drop", "Estimate pressure drop using a geometry-specific velocity-head coefficient.",
      [gasDensity, field("Inlet velocity", "m/s", 18), field("Pressure-drop coefficient", "velocity heads", 6)], "ΔP = Kρv²/2",
      function (rho, v, k) { return [output("Cyclone pressure drop", "Pa", k * rho * v * v / 2)]; }, "Use a coefficient supplied for the cyclone geometry and inlet-velocity basis. Excludes external duct losses."),
    tool("07.03.03", "cyclone-collection-efficiency", "Cyclone Collection Efficiency", "Estimate grade efficiency for a single particle diameter using the Lapple model.",
      [field("Particle diameter", "µm", 10), field("Gas dynamic viscosity", "Pa·s", 0.000018), field("Cyclone inlet width", "m", 0.2), field("Effective turns", "turns", 5), field("Inlet gas velocity", "m/s", 18), field("Particle density", "kg/m³", 2000), gasDensity],
      "d₅₀ = √[9μB ÷ (2πNv(ρₚ − ρg))]; η = 100 ÷ [1 + (d₅₀/d)²]",
      function (d, mu, w, n, v, particle, gas) {
        if (particle <= gas) throw new Error("Particle density must exceed gas density.");
        var cut = Math.sqrt(9 * mu * w / (2 * pi * n * v * (particle - gas))) * 1e6;
        return [output("Estimated cut diameter", "µm", cut), output("Estimated grade efficiency", "%", 100 / (1 + Math.pow(cut / d, 2)))];
      }, "This is efficiency for one particle size. Overall efficiency also requires the inlet particle-size distribution."),
    tool("07.04.01", "dust-collection-rate", "Dust Collection Rate", "Estimate captured dust from the inlet and outlet mass balance.",
      [inlet, outlet, field("Inlet gas flow on concentration basis", "m³/h", 36000), field("Outlet gas flow on concentration basis", "m³/h", 36000)],
      "Captured dust = (CᵢQᵢ − CₒQₒ) ÷ 1,000,000",
      function (ci, co, qi, qo) {
        var incoming = ci * qi / 1e6;
        var outgoing = co * qo / 1e6;
        if (outgoing > incoming) throw new Error("Outlet dust mass exceeds inlet dust mass. Check both measurements and gas bases.");
        return [output("Captured dust", "kg/h", incoming - outgoing), output("Inlet dust", "kg/h", incoming), output("Outlet dust", "kg/h", outgoing)];
      }, massBasis),
    tool("07.04.02", "emission-concentration", "Emission Concentration", "Calculate concentration from pollutant mass rate and gas volume flow.",
      [field("Pollutant mass rate", "kg/h", 0.72, "nonnegative"), field("Gas flow on desired concentration basis", "m³/h", 36000)],
      "Concentration = mass rate × 1,000,000 ÷ Q",
      function (m, q) { return [output("Emission concentration", "mg/m³", m * 1e6 / q)]; }, "The result inherits the entered gas-volume basis. Enter normalized dry flow only if you want concentration on that same normalized dry basis."),
    tool("07.04.03", "oxygen-correction", "Oxygen Correction", "Correct a dry concentration to a specified reference oxygen level.",
      [field("Measured dry concentration", "mg/m³", 30, "nonnegative"), field("Measured dry oxygen", "%", 8, "oxygen"), field("Reference dry oxygen", "%", 6, "oxygen")],
      "Cref = Cmeas × (20.9 − O₂ref) ÷ (20.9 − O₂meas)",
      function (c, measured, ref) {
        var factor = (20.9 - ref) / (20.9 - measured);
        return [output("Corrected dry concentration", "mg/m³", c * factor), output("Correction factor", "×", factor)];
      }, "Use the dry concentrations, reference oxygen and oxygen-in-air constant required by the applicable method. This calculator uses 20.9%."),
    tool("07.04.04", "dust-extraction-airflow", "Dust Extraction Airflow", "Estimate total airflow from hood face velocity and free opening area.",
      [field("Free opening area per hood", "m²", 1.2), field("Target mean face velocity", "m/s", 0.5), field("Identical hoods operating together", "hoods", 2, "integer")],
      "Q = 3600 × opening area × face velocity × hood count",
      function (a, v, n) { return [output("Total extraction airflow", "m³/h", 3600 * a * v * n), output("Airflow per hood", "m³/h", 3600 * a * v)]; }, "Use a specified face velocity for the hood opening. A capture velocity measured away from the hood requires a hood-specific model.")
  ];

  root.ApcTools = tools;
}(typeof module === "object" && module.exports ? module.exports : window));
