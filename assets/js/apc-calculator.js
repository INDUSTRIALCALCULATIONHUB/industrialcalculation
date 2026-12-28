(function () {
  "use strict";

  var form = document.getElementById("apc-form");
  var file = location.pathname.split("/").pop();
  var tool = window.ApcTools.filter(function (entry) { return entry.file === file; })[0];
  if (!form || !tool) return;

  var error = document.getElementById("apc-error");
  var results = document.getElementById("apc-results");
  var rules = {
    positive: function (n) { return n > 0; },
    nonnegative: function (n) { return n >= 0; },
    below100: function (n) { return n >= 0 && n < 100; },
    oxygen: function (n) { return n >= 0 && n < 20.9; },
    integer: function (n) { return n > 0 && Number.isSafeInteger(n); },
    faces: function (n) { return n === 1 || n === 2; }
  };
  var messages = {
    positive: "must be greater than zero.",
    nonnegative: "must be zero or greater.",
    below100: "must be at least 0% and below 100%.",
    oxygen: "must be at least 0% and below 20.9%.",
    integer: "must be a positive whole number.",
    faces: "must be 1 or 2."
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

  var inputs = tool.fields.map(function (field, index) {
    var wrapper = add(document.getElementById("apc-inputs"), "div");
    var label = add(wrapper, "label", field.label + " (" + field.unit + ")");
    var input = add(wrapper, "input");
    input.type = "number";
    input.step = field.rule === "integer" || field.rule === "faces" ? "1" : "any";
    input.id = "apc-input-" + index;
    input.defaultValue = String(field.example);
    label.htmlFor = input.id;
    input.setAttribute("aria-describedby", "apc-error");
    return input;
  });

  function calculate() {
    error.textContent = "";
    results.textContent = "";
    var values = inputs.map(function (input) { return input.valueAsNumber; });
    var invalid = -1;
    tool.fields.forEach(function (field, index) {
      var valid = Number.isFinite(values[index]) && rules[field.rule](values[index]);
      inputs[index].setAttribute("aria-invalid", String(!valid));
      if (!valid && invalid < 0) invalid = index;
    });
    if (invalid >= 0) {
      var field = tool.fields[invalid];
      error.textContent = field.label + " " + messages[field.rule];
      return;
    }
    try {
      var rows = tool.calculate.apply(null, values);
      if (rows.some(function (row) { return !Number.isFinite(row.value); })) {
        throw new Error("These inputs produce a result outside the supported numeric range.");
      }
      var list = add(results, "dl");
      list.className = "apc-output";
      rows.forEach(function (row) {
        add(list, "dt", row.label);
        add(list, "dd", format(row.value) + " " + row.unit);
      });
    } catch (failure) {
      error.textContent = failure.message;
    }
  }

  form.addEventListener("input", calculate);
  form.addEventListener("submit", function (event) { event.preventDefault(); });
  form.addEventListener("reset", function () { window.setTimeout(calculate, 0); });
  calculate();
}());
