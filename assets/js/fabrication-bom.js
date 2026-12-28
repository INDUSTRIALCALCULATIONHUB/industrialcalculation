(function (root) {
  "use strict";

  var header = "Description,Material,Quantity,Thickness (mm),Length (mm),Width (mm),Unit mass (kg),Line mass (kg)";
  var columns = ["description", "material", "quantity", "thickness", "length", "width", "unitMass"];

  function escapeText(value) {
    var text = String(value);
    if (/^[\s\uFEFF]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }

  function csv(rows) {
    return [header].concat(rows.map(function (row) {
      return columns.map(function (key) {
        return key === "description" || key === "material" ? escapeText(row[key]) : row[key];
      }).concat(row.quantity * row.unitMass).join(",");
    })).join("\r\n") + "\r\n";
  }

  root.FabricationBom = { toCsv: csv };
  if (typeof document === "undefined") return;

  var form = document.getElementById("bom-form");
  var items = document.getElementById("bom-items");
  var preview = document.getElementById("bom-preview");
  var total = document.getElementById("bom-total");
  var empty = document.getElementById("bom-empty");
  var download = document.getElementById("bom-export");
  var rows = [];

  function input(name) { return document.getElementById("bom-" + name); }
  function format(mass) { return mass.toLocaleString(undefined, { maximumSignificantDigits: 8 }); }
  function updatePreview() {
    var q = input("quantity").valueAsNumber;
    var mass = input("unit-mass").valueAsNumber;
    preview.textContent = Number.isSafeInteger(q) && q > 0 && Number.isFinite(mass) && mass >= 0
      ? "Line mass: " + format(q * mass) + " kg" : "Enter a quantity and unit mass.";
  }

  function render() {
    items.textContent = "";
    var sum = 0;
    rows.forEach(function (row, index) {
      var lineMass = row.quantity * row.unitMass;
      sum += lineMass;
      var tr = items.insertRow();
      var labels = ["Thickness", "Length", "Width"];
      var dimensionLabel = [row.thickness, row.length, row.width].map(function (value, i) {
        return value === "" ? "" : labels[i] + " " + value;
      }).filter(Boolean).join(", ");
      [row.description, row.material, row.quantity, dimensionLabel || "—",
        format(row.unitMass), format(lineMass)].forEach(function (value) { tr.insertCell().textContent = value; });
      var remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove";
      remove.setAttribute("aria-label", "Remove " + row.description);
      remove.addEventListener("click", function () {
        rows.splice(index, 1);
        render();
      });
      tr.insertCell().appendChild(remove);
    });
    total.textContent = "Total mass: " + format(sum) + " kg";
    empty.hidden = rows.length > 0;
    download.disabled = rows.length === 0;
  }

  form.addEventListener("input", function () {
    input("description").setCustomValidity("");
    updatePreview();
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var description = input("description").value.trim();
    if (!description) {
      input("description").setCustomValidity("Enter an item description.");
      input("description").reportValidity();
      return;
    }
    rows.push({
      description: description, material: input("material").value.trim(),
      quantity: input("quantity").valueAsNumber, unitMass: input("unit-mass").valueAsNumber,
      thickness: input("thickness").value, length: input("length").value, width: input("width").value
    });
    form.reset();
    updatePreview();
    render();
    input("description").focus();
  });
  download.addEventListener("click", function () {
    if (!rows.length) return;
    var content = csv(rows);
    if (root.AndroidPlateExport && root.AndroidPlateExport.saveBomCsv) {
      root.AndroidPlateExport.saveBomCsv(content);
      return;
    }
    var url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    var link = document.createElement("a");
    link.href = url;
    link.download = "fabrication_bom.csv";
    link.click();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });
  updatePreview();
  render();
}(typeof module === "object" && module.exports ? module.exports : window));
