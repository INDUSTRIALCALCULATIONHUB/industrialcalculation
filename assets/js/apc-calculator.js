(function () {
  "use strict";

  var form = document.getElementById("apc-form");
  var file = location.pathname.split("/").pop();
  var tools = (window.ApcTools || []).concat(window.EngineeringTools || []);
  var tool = tools.filter(function (entry) { return entry.file === file; })[0];
  if (!form || !tool) return;

  var error = document.getElementById("apc-error");
  var results = document.getElementById("apc-results");
  var fields = document.getElementById("apc-inputs");
  var selector = document.getElementById("engineering-mode");
  var formula = document.getElementById("engineering-formula");
  var modes = tool.modes || [tool];
  var active = modes[0];
  var inputs = [];
  var rules = {
    finite: [function () { return true; }, "must be a number."],
    nonzero: [function (n) { return n !== 0; }, "must be nonzero."],
    positive: [function (n) { return n > 0; }, "must be greater than zero."],
    nonnegative: [function (n) { return n >= 0; }, "must be zero or greater."],
    below100: [function (n) { return n >= 0 && n < 100; }, "must be at least 0% and below 100%."],
    below100Positive: [function (n) { return n > 0 && n < 100; }, "must be greater than 0% and below 100%."],
    oxygen: [function (n) { return n >= 0 && n < 20.9; }, "must be at least 0% and below 20.9%."],
    integer: [function (n) { return n > 0 && Number.isSafeInteger(n); }, "must be a positive whole number."],
    faces: [function (n) { return n === 1 || n === 2; }, "must be 1 or 2."],
    fraction: [function (n) { return n >= 0 && n <= 1; }, "must be between 0 and 1."],
    fractionPositive: [function (n) { return n > 0 && n <= 1; }, "must be greater than 0 and at most 1."],
    belowOne: [function (n) { return n >= 0 && n < 1; }, "must be at least 0 and below 1."],
    percentPositive: [function (n) { return n > 0 && n <= 100; }, "must be greater than 0% and at most 100%."],
    fractionPercent: [function (n) { return n >= 0 && n <= 100; }, "must be between 0% and 100%."],
    atLeastOne: [function (n) { return n >= 1; }, "must be at least 1."],
    ends: [function (n) { return n === 0 || n === 1 || n === 2; }, "must be 0, 1 or 2."],
    bend: [function (n) { return n > 0 && n <= 180; }, "must be greater than 0° and at most 180°."],
    celsius: [function (n) { return n > -273.15; }, "must be above absolute zero."]
  };

  function add(parent, tag, content) {
    var element = document.createElement(tag);
    if (content !== undefined) element.textContent = content;
    parent.appendChild(element);
    return element;
  }

  function format(value) {
    if (value !== 0 && (Math.abs(value) < 0.001 || Math.abs(value) >= 1e9)) return value.toExponential(4);
    return value.toLocaleString(undefined, { maximumSignificantDigits: 7 });
  }

  function renderFields(previousValue) {
    fields.textContent = "";
    inputs = active.fields.map(function (field, index) {
      var wrapper = add(fields, "div");
      var label = add(wrapper, "label", field.label + (field.unit ? " (" + field.unit + ")" : ""));
      var input = add(wrapper, field.options ? "select" : "input");
      if (field.options) {
        field.options.forEach(function (name, i) {
          var option = add(input, "option", name);
          option.value = String(i);
          option.defaultSelected = i === field.example;
        });
      } else {
        input.type = "number";
        input.step = field.rule === "integer" || field.rule === "faces" ? "1" : "any";
        input.defaultValue = String(field.example);
      }
      input.id = "apc-input-" + index;
      input.setAttribute("aria-describedby", "apc-error");
      label.htmlFor = input.id;
      return input;
    });
    if (active.quantity && previousValue != null) inputs[0].value = previousValue;
    if (formula) formula.textContent = active.formula;
    calculate();
  }

  function calculate() {
    error.textContent = "";
    results.textContent = "";
    var values = inputs.map(function (input, index) {
      return active.fields[index].options ? input.selectedIndex : input.valueAsNumber;
    });
    var invalid = -1;
    active.fields.forEach(function (field, index) {
      var valid = field.options ? values[index] >= 0 : Number.isFinite(values[index]) && rules[field.rule][0](values[index]);
      inputs[index].setAttribute("aria-invalid", String(!valid));
      if (!valid && invalid < 0) invalid = index;
    });
    if (invalid >= 0) {
      var field = active.fields[invalid];
      if (active.quantity && invalid === 0) {
        error.textContent = "Enter a valid number for " + active.quantity.toLowerCase() + ".";
        return;
      }
      error.textContent = field.label + " " + (field.options ? "requires a selection." : rules[field.rule][1]);
      return;
    }
    try {
      var rows = active.calculate.apply(null, values);
      if (rows.some(function (row) { return !Number.isFinite(row.value); })) {
        throw new Error("These inputs produce a result outside the supported numeric range.");
      }
      if (active.quantity) {
        var quantity = active.quantity.toLowerCase();
        window.ICHConverterResults.render(results, {
          rows: rows,
          title: active.quantity.charAt(0) + quantity.slice(1) + " conversion results",
          quantityLabel: active.quantity,
          context: "All values represent the same " + quantity + " as the value entered above.",
          unitColumn: "Unit",
          valueColumn: "Equivalent value"
        });
        return;
      }
      if (rows[0].scenario || tool.id === "07.02.02") {
        var details;
        rows.forEach(function (row, index) {
          var digits = row.scenario || tool.id === "07.02.05" || row.label === "Area per bag" || row.unit === "m³/min/m²" ? 4 : row.unit === "Nos." ? 0 : 2;
          var value = digits && (row.value >= 1e10 || (row.value > 0 && row.value < Math.pow(10, -digits)))
            ? row.value.toExponential(5)
            : row.value.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
          if (index === 0 || row.scenario) {
            var summary = add(results, "div");
            summary.className = "bag-ratio";
            if (row.scenario) add(summary, "div", row.scenario);
            add(summary, "strong", row.label);
            var number = add(summary, "output", value);
            add(number, "small", " " + row.unit);
            details = null;
          } else {
            if (!details) {
              details = add(results, "dl");
              details.className = "bag-details";
            }
            add(details, "dt", row.label);
            add(details, "dd", value + " " + row.unit);
          }
        });
        if (rows[0].scenario && values[values.length - 1] === 1) {
          add(results, "p", tool.id === "07.02.04"
            ? "N − 1 · 0 chambers in service · 0 m² available"
            : "N − 1 is unavailable because no chamber would remain in service.");
        }
        return;
      }
      var list = add(results, "dl");
      list.className = "apc-output";
      rows.forEach(function (row) {
        add(list, "dt", row.label);
        add(list, "dd", format(row.value) + (row.unit ? " " + row.unit : ""));
      });
    } catch (failure) {
      error.textContent = failure.message;
    }
  }

  function update(event) {
    if (event.target === selector) {
      var next = modes[selector.selectedIndex];
      if (next && next !== active) {
        var previousValue = active.quantity ? inputs[0].value : null;
        active = next;
        renderFields(previousValue);
      }
    } else {
      calculate();
    }
  }
  form.addEventListener("input", update);
  form.addEventListener("change", function (event) {
    if (event.target.tagName === "SELECT") update(event);
  });
  form.addEventListener("submit", function (event) { event.preventDefault(); });
  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      if (selector && modes[selector.selectedIndex] !== active) {
        active = modes[selector.selectedIndex];
        renderFields();
      } else {
        calculate();
      }
    }, 0);
  });
  renderFields();
}());
