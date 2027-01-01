(function () {
  "use strict";
  const byId = id => document.getElementById(id);
  const file = "engineering-area.html";
  const modes = window.EngineeringTools.find(tool => tool.file === file).modes;
  const selector = byId("engineering-mode");
  const group = window.toolCatalog.find(group => group.items.some(section =>
    section.items.some(item => item.url === file)));
  const list = byId("geometry-links");
  group.items.forEach(section => section.items.forEach(item => {
    const current = item.url === file;
    const row = document.createElement(current ? "span" : "a");
    if (current) {
      row.className = "converter-related__current";
      row.setAttribute("aria-current", "page");
    } else row.href = item.url;
    const icon = document.createElement("span");
    icon.appendChild(window.toolIcons.drawing(item.drawing));
    row.append(icon, item.name, window.toolIcons.drawing(current ? "M3 12l6 6L21 6" : "M9 6l6 6-6 6"));
    list.appendChild(row);
  }));

  // Dimension lines are schematic. Values and answers come from the active calculator.
  const profiles = {
    Rectangle: {
      shape: "M70 24H250V124H70Z", lines: "M70 130v22M250 130v22M70 144H250M79 140l-9 4 9 4M241 140l9 4-9 4M256 24h24M256 124h24M272 24v100M268 33l4-9 4 9M268 115l4 9 4-9",
      dims: [["L",160,166],["W",290,79]], formula: "L × W", step: ([l,w]) => l+" × "+w,
      why: "Multiply the length by the perpendicular width to count the square metres inside the rectangle.",
      limit: "All four corners must be right angles.", use: "Estimate the face area of a steel plate or a floor panel."
    },
    Square: {
      shape: "M103 10H227V134H103Z", lines: "M103 140v14M227 140v14M103 148H227M112 144l-9 4 9 4M218 144l9 4-9 4M98 72h10M222 72h10M165 5v10M165 129v10",
      dims: [["s",165,169]], formula: "s²", step: ([s]) => s+" × "+s,
      why: "The length and width are equal, so multiply the side length by itself.",
      limit: "All sides must be equal and each corner must be a right angle.", use: "Find the area of a square tile or base plate."
    },
    Triangle: {
      shape: "M45 124L176 15L298 124Z", lines: "M45 131v21M298 131v21M45 144H298M54 140l-9 4 9 4M289 140l9 4-9 4M176 15v109h12v-12h-12",
      dims: [["b",171,166],["h",193,83]], formula: "b × h ÷ 2", step: ([b,h]) => b+" × "+h+" ÷ 2",
      why: "Two identical triangles form a parallelogram with area b × h. One triangle occupies half that area.",
      limit: "Measure height perpendicular to the base or its extension. A sloping edge generally has a different length.", use: "Estimate the face area of a triangular gusset plate."
    },
    Circle: {
      shape: "M165 13a74 74 0 1 0 0 148a74 74 0 1 0 0-148Z", lines: "M159 87h12M165 81v12M165 87l52-52m-13 3 13-3-3 13",
      dims: [["r",181,53]], formula: "π × r²", step: ([r]) => "π × "+r+"²",
      why: "Square the radius and multiply by π (approximately 3.14159). The calculator uses the full available precision of π.",
      limit: "Measure from the centre to the edge. If you know the diameter, divide it by two first.", use: "Find the face area of a circular cover or the cross-section of a round opening."
    },
    Trapezoid: {
      shape: "M40 128L103 40H238L298 128Z", lines: "M40 134v19M298 134v19M40 145H298M49 141l-9 4 9 4M289 141l9 4-9 4M103 35V19M238 35V19M103 26H238M112 22l-9 4 9 4M229 22l9 4-9 4M170 40v88h12v-12h-12",
      dims: [["a",169,168],["b",170,17],["h",187,90]], formula: "(a + b) × h ÷ 2", step: ([a,b,h]) => "("+a+" + "+b+") × "+h+" ÷ 2",
      why: "Average the lengths of the two parallel sides and multiply by the perpendicular distance between them.",
      limit: "Sides a and b must be parallel. Use their perpendicular separation for h.", use: "Estimate the face area of a flat tapered sheet or panel."
    }
  };

  function update() {
    const mode = modes[selector.selectedIndex];
    const profile = profiles[mode.label];
    const inputs = Array.from(document.querySelectorAll("#apc-inputs input"));
    const values = inputs.map(input => input.valueAsNumber);
    const result = document.querySelector("#apc-results dd");
    const valid = result && values.every(v => Number.isFinite(v) && v > 0);
    const labels = profile.dims.map(([symbol],i) => {
      const label = mode.fields[i].label;
      const name = label === "Height" ? "Perpendicular height" : label;
      inputs[i].labels[0].textContent = name + " (" + symbol + ", m)";
      return symbol + " = " + name.toLowerCase() + (valid ? " (" + values[i] + " m)" : " (m)");
    });
    byId("area-shape").setAttribute("d",profile.shape);
    byId("area-lines").setAttribute("d",profile.lines);
    const marks = byId("area-marks");
    marks.textContent = "";
    profile.dims.forEach(([symbol,x,y]) => {
      const mark = document.createElementNS("http://www.w3.org/2000/svg","text");
      mark.setAttribute("x",x);
      mark.setAttribute("y",y);
      mark.textContent = symbol;
      marks.appendChild(mark);
    });
    byId("area-caption").textContent = mode.label + " · " + profile.dims.map(([symbol],i) =>
      valid ? symbol+" = "+values[i]+" m" : symbol).join(" · ");
    byId("basis-heading").textContent = "Calculation basis · " + mode.label;
    byId("engineering-formula").textContent = "A = " + profile.formula;
    byId("area-why").textContent = profile.why;
    byId("area-definitions").textContent = "";
    ["A = area (m²)",...labels].forEach(label => {
      const li = document.createElement("li");
      li.textContent = label;
      byId("area-definitions").appendChild(li);
    });
    byId("area-step").textContent = valid ? "A = " + profile.step(values.map(v => v.toString().includes("e") ? "("+v+")" : String(v))) : "Enter positive dimensions to see the calculation.";
    byId("area-answer").textContent = valid ? "Area: " + result.textContent : "";
    byId("area-limit").textContent = profile.limit + " This is gross area. Subtract openings separately.";
    byId("area-use").textContent = profile.use;
  }
  const observer = new MutationObserver(update);
  ["apc-results","apc-error","apc-inputs"].forEach(id => observer.observe(byId(id),{childList:true}));
  selector.addEventListener("change", () => {
    Array.from(selector.options).forEach(option => { option.defaultSelected = option.selected; });
  });
  update();
})();
