(function (root) {
  "use strict";

  var tools = [];
  var pi = Math.PI;
  var g = 9.80665;
  var gasConstant = 8314.462618;
  var sigma = 5.670374419e-8;

  function field(label, unit, example, rule) {
    return { label: label, unit: unit, example: example, rule: rule || "positive" };
  }
  function signed(label, unit, example) { return field(label, unit, example, "finite"); }
  function nonnegative(label, unit, example) { return field(label, unit, example, "nonnegative"); }
  function temp(label, example) { return field(label, "°C", example, "celsius"); }
  function result(label, unit, value) { return { label: label, unit: unit, value: value }; }
  function add(id, slug, title, description, modes, note) {
    tools.push({ id: id, file: "engineering-" + slug + ".html", title: title,
      description: description, modes: modes, note: note });
  }
  function mode(label, fields, formula, calculate) {
    return { label: label, fields: fields, formula: formula, calculate: calculate };
  }
  function calculator(id, slug, title, description, fields, formula, calculate, note) {
    add(id, slug, title + " Calculator", description, [mode("", fields, formula, calculate)], note);
  }
  function conversionMode(quantity, units) {
    var names = units.map(function (unit) { return unit[2] + " (" + unit[0] + ")"; });
    var conversion = mode(quantity, [
      signed("Enter " + quantity.replace(" viscosity", " Viscosity") + " Value", "", quantity === "Velocity" ? 20 : 1),
      { label: "Select Input Unit", options: names, example: 0 }
    ], "Equivalent value = input value × input SI factor ÷ output SI factor",
    function (value, from) {
      return units.map(function (unit, index) {
        var equivalent = index === from ? value : value * (units[from][1] / unit[1]);
        if (value !== 0 && equivalent === 0) throw new Error("The value is too small to convert accurately.");
        return result(quantity, names[index], equivalent);
      });
    });
    conversion.quantity = quantity;
    return conversion;
  }
  function converter(id, slug, title, units, note) {
    add(id, slug, title + " Conversion", "Convert " + title.toLowerCase() + " between common units.",
      [conversionMode(title, units)], note);
  }

  converter("01.02.01", "velocity-conversion", "Velocity",
    [["m/s",1,"Metre per Second"],["km/h",1/3.6,"Kilometre per Hour"],["ft/s",.3048,"Foot per Second"],["ft/min",.3048/60,"Foot per Minute"],["mph",.44704,"Mile per Hour"],["kn",1852/3600,"Knot"],["cm/s",.01,"Centimetre per Second"]]);
  converter("01.02.02", "volumetric-flow-conversion", "Volumetric Flow",
    [["m³/s",1,"Cubic Metre per Second"],["m³/h",1/3600,"Cubic Metre per Hour"],["L/s",.001,"Litre per Second"],["L/min",.001/60,"Litre per Minute"],["ft³/min",.028316846592/60,"Cubic Foot per Minute"],
      ["US gal/min",.003785411784/60,"US Gallon per Minute"],["Imp gal/min",.00454609/60,"Imperial Gallon per Minute"],["ft³/s",.028316846592,"Cubic Foot per Second"]],
    "Use the same gas temperature, pressure and moisture basis for both units.");
  converter("01.02.03", "mass-flow-conversion", "Mass Flow",
    [["kg/s",1,"Kilogram per Second"],["kg/h",1/3600,"Kilogram per Hour"],["t/h",1000/3600,"Tonne per Hour"],["g/s",.001,"Gram per Second"],["lb/min",.45359237/60,"Pound per Minute"],
      ["lb/h",.45359237/3600,"Pound per Hour"],["lb/s",.45359237,"Pound per Second"]]);
  converter("01.02.04", "power-conversion", "Power",
    [["W",1,"Watt"],["kW",1000,"Kilowatt"],["MW",1e6,"Megawatt"],["hp",745.6998715822702,"Mechanical Horsepower"],["PS",735.49875,"Metric Horsepower"],
      ["BTU IT/h",1055.05585262/3600,"British Thermal Unit per Hour"],["kcal IT/h",4186.8/3600,"Kilocalorie per Hour"]]);
  converter("01.02.05", "energy-conversion", "Energy",
    [["J",1,"Joule"],["kJ",1000,"Kilojoule"],["MJ",1e6,"Megajoule"],["Wh",3600,"Watt-hour"],["kWh",3.6e6,"Kilowatt-hour"],["MWh",3.6e9,"Megawatt-hour"],
      ["BTU IT",1055.05585262,"British Thermal Unit"],["kcal IT",4186.8,"Kilocalorie"],["ft·lbf",1.3558179483314,"Foot-pound Force"]]);
  converter("01.02.06", "density-conversion", "Density",
    [["kg/m³",1,"Kilogram per Cubic Metre"],["g/cm³",1000,"Gram per Cubic Centimetre"],["g/L",1,"Gram per Litre"],["kg/L",1000,"Kilogram per Litre"],["lb/ft³",.45359237/.028316846592,"Pound per Cubic Foot"],
      ["lb/US gal",.45359237/.003785411784,"Pound per US Gallon"],["lb/Imp gal",.45359237/.00454609,"Pound per Imperial Gallon"]]);
  add("01.02.07", "viscosity-conversion", "Viscosity Conversion", "Convert dynamic or kinematic viscosity units.", [
    conversionMode("Dynamic viscosity", [["Pa·s",1,"Pascal-second"],["mPa·s",.001,"Millipascal-second"],["cP",.001,"Centipoise"],["P",.1,"Poise"],["lb/(ft·s)",.45359237/.3048,"Pound per Foot-second"]]),
    conversionMode("Kinematic viscosity", [["m²/s",1,"Square Metre per Second"],["mm²/s",1e-6,"Square Millimetre per Second"],["cSt",1e-6,"Centistokes"],["St",1e-4,"Stokes"],["ft²/s",.09290304,"Square Foot per Second"]])
  ], "For conversion between dynamic and kinematic viscosity, use the fluid-properties calculator with density.");
  converter("01.02.08", "torque-conversion", "Torque",
    [["N·m",1,"Newton-metre"],["N·mm",.001,"Newton-millimetre"],["kN·m",1000,"Kilonewton-metre"],["lbf·ft",1.3558179483314,"Pound-force Foot"],["lbf·in",.1129848290276,"Pound-force Inch"],["kgf·m",g,"Kilogram-force Metre"]]);

  var length = field("Length", "m", 5);
  var width = field("Width", "m", 3);
  var height = field("Perpendicular height", "m", 4);
  var radius = field("Radius", "m", 2);
  var base = field("Base", "m", 5);
  var side = field("Side length", "m", 3);
  var shapeArea = [
    mode("Rectangle",[length,width],"A = LW",function(l,w){return [result("Area","m²",l*w)];}),
    mode("Square",[side],"A = s²",function(s){return [result("Area","m²",s*s)];}),
    mode("Triangle",[base,height],"A = bh/2",function(b,h){return [result("Area","m²",b*h/2)];}),
    mode("Circle",[radius],"A = πr²",function(r){return [result("Area","m²",pi*r*r)];}),
    mode("Trapezoid",[base,field("Second parallel side","m",3),height],"A = (a+b)h/2",
      function(a,b,h){return [result("Area","m²",(a+b)*h/2)];})
  ];
  function triangle(a,b,c) {
    var edges = [a,b,c].sort(function(x,y){return y-x;});
    if (edges[2] <= edges[0]-edges[1]) throw new Error("Any two triangle sides must add up to more than the third.");
    var x=edges[0], y=edges[1], z=edges[2];
    return Math.sqrt((x+(y+z))*(z-(x-y))*(z+(x-y))*(x+(y-z)))/4;
  }
  var sides = [field("Side a","m",3),field("Side b","m",4),field("Side c","m",5)];
  function cone(r,h) { return pi*r*r*h/3; }
  function cylinder(r,h) { return pi*r*r*h; }
  function frustum(r,s,h) { return pi*h*(r*r+r*s+s*s)/3; }
  var radii = [field("First radius","m",3),field("Second radius","m",2),height];
  add("02.01.01","area","Area Calculator","Calculate the area of common plane shapes.",shapeArea);
  add("02.01.02","volume","Volume Calculator","Calculate the volume of common solids.",[
    mode("Rectangular prism",[length,width,height],"V = LWh",function(l,w,h){return [result("Volume","m³",l*w*h)];}),
    mode("Cylinder",[radius,height],"V = πr²h",function(r,h){return [result("Volume","m³",cylinder(r,h))];}),
    mode("Cone",[radius,height],"V = πr²h/3",function(r,h){return [result("Volume","m³",cone(r,h))];}),
    mode("Sphere",[radius],"V = 4πr³/3",function(r){return [result("Volume","m³",4*pi*r*r*r/3)];}),
    mode("Truncated cone",radii,"V = πh(R²+Rr+r²)/3",function(r,s,h){return [result("Volume","m³",frustum(r,s,h))];})
  ]);
  add("02.01.03","perimeter","Perimeter Calculator","Calculate the outside boundary length of common plane shapes.",[
    mode("Rectangle",[length,width],"P = 2(L+W)",function(l,w){return [result("Perimeter","m",2*(l+w))];}),
    mode("Square",[side],"P = 4s",function(s){return [result("Perimeter","m",4*s)];}),
    mode("Triangle",sides,"P = a+b+c",function(a,b,c){triangle(a,b,c);return [result("Perimeter","m",a+b+c)];}),
    mode("Circle",[radius],"C = 2πr",function(r){return [result("Circumference","m",2*pi*r)];})
  ]);
  calculator("02.01.04","triangle","Triangle","Calculate area, perimeter and angles from three sides.",sides,
    "P = a+b+c. Area uses Heron's formula. Angles are opposite sides a, b and c.",
    function(a,b,c){
      var A=triangle(a,b,c);
      function angle(x,y,z){return Math.atan2(4*A,y*y+z*z-x*x)*180/pi;}
      return [result("Area","m²",A),result("Perimeter","m",a+b+c),result("Angle A","°",angle(a,b,c)),
        result("Angle B","°",angle(b,a,c)),result("Angle C","°",angle(c,a,b))];
    });
  calculator("02.01.05","circle","Circle","Calculate diameter, circumference and area from radius.",[radius],
    "D = 2r, C = 2πr, A = πr²",function(r){
      return [result("Diameter","m",2*r),result("Circumference","m",2*pi*r),result("Area","m²",pi*r*r)];
    });
  calculator("02.01.06","cone","Cone","Calculate volume and surfaces of a right circular cone.",[radius,height],
    "s = √(r²+h²), V = πr²h/3, lateral area = πrs",function(r,h){
      var slant=Math.hypot(r,h), lateral=pi*r*slant;
      return [result("Slant height","m",slant),result("Volume","m³",cone(r,h)),
        result("Lateral area","m²",lateral),result("Total area with base","m²",lateral+pi*r*r)];
    });
  calculator("02.01.07","cylinder","Cylinder","Calculate volume and surfaces of a right circular cylinder.",[radius,height],
    "V = πr²h, lateral area = 2πrh, total area = 2πr(h+r)",function(r,h){
      return [result("Volume","m³",cylinder(r,h)),result("Lateral area","m²",2*pi*r*h),
        result("Total area with both ends","m²",2*pi*r*(h+r))];
    });
  calculator("02.01.08","truncated-cone","Truncated Cone","Calculate volume and surfaces of a right circular frustum.",radii,
    "s = √[h²+(R−r)²], V = πh(R²+Rr+r²)/3, lateral area = π(R+r)s",function(r,s,h){
      var slant=Math.hypot(h,r-s), lateral=pi*(r+s)*slant;
      return [result("Slant height","m",slant),result("Volume","m³",frustum(r,s,h)),
        result("Lateral area","m²",lateral),result("Total area with both ends","m²",lateral+pi*(r*r+s*s))];
    });
  add("02.02.01","percentage","Percentage Calculator","Find a percentage, a share of a total, or percentage change.",[
    mode("Percentage of a value",[signed("Percentage","%",15),signed("Value","",200)],"Result = p × value ÷ 100",
      function(p,n){return [result("Result","",p*n/100)];}),
    mode("Part as a percentage",[signed("Part","",30),field("Total","",200,"nonzero")],"Share = 100 × part ÷ total",
      function(p,t){return [result("Share","%",100*p/t)];}),
    mode("Percentage change",[field("Original value","",100,"positive"),signed("New value","",125)],"Change = 100 × (new−original) ÷ original",
      function(a,b){return [result("Change","%",100*(b-a)/a)];})
  ],"Percentage change uses a positive original value.");
  calculator("02.02.02","interpolation","Interpolation","Estimate a value between two known data points.",
    [signed("x₁","",0),signed("y₁","",10),signed("x₂","",10),signed("y₂","",30),signed("Target x","",5)],
    "y = y₁ + (x−x₁)(y₂−y₁)/(x₂−x₁)",function(x1,y1,x2,y2,x){
      if(x1===x2) throw new Error("The two known x values must differ.");
      if(x<Math.min(x1,x2)||x>Math.max(x1,x2)) throw new Error("Target x must lie between the two known x values.");
      return [result("Interpolated y","",y1+(x-x1)*(y2-y1)/(x2-x1))];
    });
  calculator("02.02.03","slope-angle","Slope & Angle","Find gradient and angle from rise and horizontal run.",
    [signed("Rise (negative for a fall)","m",1),field("Horizontal run","m",5)],"Slope = rise/run, angle = atan(slope)",
    function(h,l){return [result("Slope","m/m",h/l),result("Gradient","%",100*h/l),result("Angle from horizontal","°",Math.atan2(h,l)*180/pi)];});
  var density = field("Fluid density", "kg/m³", 998);
  var mu = field("Dynamic viscosity", "Pa·s", .001);
  var speed = nonnegative("Mean fluid velocity", "m/s", 2);
  var diameter = field("Internal diameter", "m", .1);
  var pressure = field("Absolute pressure", "kPa", 101.325);

  calculator("03.01.02","gas-density","Gas Density","Estimate gas density from absolute state and molar mass.",
    [pressure,temp("Gas temperature",25),field("Molar mass","kg/kmol",28.965),field("Compressibility factor Z","ratio",1)],
    "ρ = 1000PM ÷ [ZR(T+273.15)]",function(p,t,m,z){return [result("Gas density","kg/m³",1000*p*m/(z*gasConstant*(t+273.15)))];},
    "Use the mixture molar mass and compressibility factor at the entered conditions.");
  add("03.01.03","dynamic-kinematic-viscosity","Dynamic & Kinematic Viscosity Calculator",
    "Calculate dynamic or kinematic viscosity using fluid density.",[
      mode("Find kinematic viscosity",[mu,density],"ν = μ/ρ",function(m,r){return [result("Kinematic viscosity","m²/s",m/r),result("Kinematic viscosity","cSt",1e6*m/r)];}),
      mode("Find dynamic viscosity",[field("Kinematic viscosity","cSt",1),density],"μ = νρ, with 1 cSt = 10⁻⁶ m²/s",
        function(v,r){return [result("Dynamic viscosity","Pa·s",v*r/1e6),result("Dynamic viscosity","cP",v*r/1000)];})
    ],"Enter properties for the same temperature and pressure.");
  calculator("03.01.04","reynolds-number","Reynolds Number","Find Reynolds number and flow regime for a full circular pipe.",
    [density,speed,diameter,mu],"Re = ρvD/μ",function(r,v,d,m){
      return [result("Reynolds number","",r*v*d/m)];
    },"For a full circular pipe, Re below 2,300 is generally laminar. From 2,300 to 4,000 it is transitional, and above 4,000 it is generally turbulent.");
  calculator("03.02.03","gas-flow-normalization","Gas Flow Normalization","Convert volumetric gas flow between absolute pressure and temperature conditions.",
    [nonnegative("Actual volumetric flow","m³/h",1000),pressure,temp("Actual gas temperature",150),
      field("Reference absolute pressure","kPa",101.325),temp("Reference temperature",0),
      field("Actual compressibility factor","ratio",1),field("Reference compressibility factor","ratio",1)],
    "Qref = Qactual × (Pactual/Pref) × (Tref/Tactual) × (Zref/Zactual), using kelvin",
    function(q,p,t,p0,t0,z,z0){return [result("Flow at reference conditions","m³/h",q*(p/p0)*((t0+273.15)/(t+273.15))*(z0/z))];},
    "Both states use the same composition and moisture basis. Set the reference state required by your project.");
  var ductDensity = field("Gas density at operating conditions","kg/m³",1.2);
  var ductSpeed = nonnegative("Mean air velocity","m/s",10);
  var run = nonnegative("Straight length","m",20);
  var friction = field("Darcy friction factor","ratio",.02);
  function straightLoss(r,v,l,d,f) { return f*l/d*r*v*v/2; }
  function lossOutputs(p,r) { return [result("Pressure loss","Pa",p),result("Head loss","m",p/(r*g))]; }
  calculator("03.03.01","pipe-pressure-drop","Pipe Pressure Drop","Calculate friction loss in a straight full pipe.",
    [density,speed,run,diameter,friction],"ΔP = f(L/D)ρv²/2",function(r,v,l,d,f){return lossOutputs(straightLoss(r,v,l,d,f),r);},
    "Enter the Darcy friction factor for the operating Reynolds number and pipe roughness. Fittings and elevation are excluded.");
  add("03.03.02","duct-pressure-drop","Duct Pressure Drop Calculator","Calculate straight-duct friction loss for circular or rectangular ducts.",[
    mode("Circular duct",[ductDensity,ductSpeed,run,diameter,friction],"ΔP = f(L/D)ρv²/2",
      function(r,v,l,d,f){return [result("Pressure loss","Pa",straightLoss(r,v,l,d,f))];}),
    mode("Rectangular duct",[ductDensity,ductSpeed,run,width,height,friction],"Dh = 2wh/(w+h), ΔP = f(L/Dh)ρv²/2",
      function(r,v,l,w,h,f){var d=2*w*h/(w+h);return [result("Pressure loss","Pa",straightLoss(r,v,l,d,f)),result("Hydraulic diameter","m",d)];})
  ],"Use the Darcy factor for the duct and flow condition. The hydraulic-diameter method is an approximation for rectangular ducts. Fittings are excluded.");
  calculator("03.03.03","fitting-pressure-loss","Fitting Pressure Loss","Estimate fitting loss from the total resistance coefficient and reference velocity.",
    [density,speed,nonnegative("Total fitting K on this velocity basis","ratio",1.5)],"ΔP = Kρv²/2",
    function(r,v,k){return lossOutputs(k*r*v*v/2,r);},"Only combine coefficients that use the same reference velocity. Calculate different velocity sections separately.");
  calculator("03.03.04","orifice-flow","Orifice Flow","Estimate incompressible flow through a concentric orifice plate in a full pipe.",
    [density,diameter,field("Orifice bore","m",.05),nonnegative("Differential pressure","Pa",10000),
      field("Discharge coefficient","ratio",.61,"fractionPositive")],
    "β = d/D, Q = Cd(πd²/4)√[2ΔP/(ρ(1−β⁴))]",function(r,D,d,p,c){
      if(d>=D) throw new Error("The orifice bore must be smaller than the pipe diameter.");
      var beta=d/D, q=c*pi*d*d/4*Math.sqrt(2*p/(r*(1-Math.pow(beta,4))));
      return [result("Volume flow","m³/s",q),result("Volume flow","m³/h",3600*q),result("Diameter ratio","",beta)];
    },"Use a discharge coefficient for the actual plate and pressure taps. This model is for incompressible flow.");
  calculator("03.04.02","pump-head","Pump Head","Find required pump head from a system energy balance.",
    [density,signed("Discharge minus suction pressure","kPa",200),signed("Discharge minus suction elevation","m",5),
      nonnegative("Suction velocity","m/s",1),nonnegative("Discharge velocity","m/s",2),nonnegative("System head loss","m",3)],
    "H = ΔP/(ρg) + Δz + (vd²−vs²)/(2g) + losses",
    function(r,p,z,vs,vd,loss){return [result("Required head","m",1000*p/(r*g)+z+(vd*vd-vs*vs)/(2*g)+loss)];},
    "Apply the pressure, elevation and velocity values at the same two system boundaries.");
  calculator("03.04.03","npsh","NPSH","Calculate available NPSH for a pump fed from a vessel.",
    [density,field("Vessel surface absolute pressure","kPa",101.325),nonnegative("Liquid vapour pressure at temperature","kPa",3.17),
      signed("Surface elevation above pump datum","m",2),nonnegative("Suction line head loss","m",.8),
      nonnegative("Pump NPSH required","m",3)],
    "NPSHa = (Psurface−Pvapour)/(ρg) + static head − suction losses",
    function(r,p,pv,h,loss,required){
      var available=1000*(p-pv)/(r*g)+h-loss;
      return [result("NPSH available","m",available),result("Available minus required","m",available-required)];
    },"Assumes negligible liquid velocity at the vessel surface. Compare against supplier NPSH requirements and the project margin.");

  var surface = field("Heat-transfer area","m²",10);
  var hot = temp("Hot-side temperature",100);
  var cold = temp("Cold-side temperature",25);
  var conductivity = field("Thermal conductivity","W/(m·K)",.04);
  var cp = field("Specific heat","kJ/(kg·K)",4.18);
  var mass = nonnegative("Mass","kg",100);
  calculator("04.01.02","heat-convection","Heat Convection","Calculate convective heat transfer between a surface and a fluid.",
    [surface,field("Convection coefficient","W/(m²·K)",12),temp("Surface temperature",80),temp("Bulk fluid temperature",25)],
    "Q = hA(Tsurface−Tfluid)",function(a,h,ts,tf){return [result("Heat transfer from surface","W",h*a*(ts-tf))];},
    "A negative result means heat flows into the surface. Supply a convection coefficient for the flow and geometry.");
  calculator("04.01.03","heat-radiation","Heat Radiation","Estimate net radiation from a gray surface to large isothermal surroundings.",
    [surface,field("Surface emissivity","ratio",.85,"fraction"),temp("Surface temperature",150),temp("Surroundings temperature",25)],
    "Q = εσA(Tsurface⁴−Tsurroundings⁴), with temperatures in kelvin",
    function(a,e,ts,ta){return [result("Net radiation from surface","W",e*sigma*a*(Math.pow(ts+273.15,4)-Math.pow(ta+273.15,4)))];},
    "Assumes the surroundings fill the surface's view and the intervening medium does not participate.");
  calculator("04.01.04","overall-heat-transfer","Overall Heat Transfer Coefficient","Calculate U for a plane wall with films and fouling resistance.",
    [field("Hot-side film coefficient","W/(m²·K)",100),field("Cold-side film coefficient","W/(m²·K)",25),
      nonnegative("Wall thickness","m",.02),field("Wall conductivity","W/(m·K)",16),
      nonnegative("Total fouling resistance","m²·K/W",.001)],"U = 1 ÷ (1/h₁ + t/k + Rf + 1/h₂)",
    function(a,b,t,k,f){var r=1/a+t/k+f+1/b;return [result("Overall coefficient","W/(m²·K)",1/r),result("Total resistance per area","m²·K/W",r)];},
    "Assumes steady one-dimensional transfer through a plane wall with the same reference area on both sides.");
  function lmtd(a,b){
    if(a<=0||b<=0) throw new Error("Both hot-minus-cold terminal differences must be greater than zero.");
    return a===b ? a : (a-b)/Math.log1p((a-b)/b);
  }
  var terminals=[temp("Hot inlet",120),temp("Hot outlet",80),temp("Cold inlet",20),temp("Cold outlet",55)];
  function exchanger(hi,ho,ci,co,counter){
    if(hi<ho||co<ci) throw new Error("The hot stream must cool and the cold stream must warm, or remain isothermal.");
    var a=hi-(counter?co:ci), b=ho-(counter?ci:co);
    return [result("Log mean temperature difference","K",lmtd(a,b)),result("First terminal difference","K",a),
      result("Second terminal difference","K",b)];
  }
  add("04.01.05","heat-exchanger-lmtd","Heat Exchanger LMTD Calculator","Calculate log mean temperature difference from the four terminal temperatures.",[
    mode("Counterflow",terminals,"ΔT₁ = Th,in−Tc,out, ΔT₂ = Th,out−Tc,in, LMTD = (ΔT₁−ΔT₂)/ln(ΔT₁/ΔT₂)",
      function(hi,ho,ci,co){return exchanger(hi,ho,ci,co,true);}),
    mode("Parallel flow",terminals,"ΔT₁ = Th,in−Tc,in, ΔT₂ = Th,out−Tc,out, LMTD = (ΔT₁−ΔT₂)/ln(ΔT₁/ΔT₂)",
      function(hi,ho,ci,co){return exchanger(hi,ho,ci,co,false);})
  ],"For other arrangements, use an appropriate exchanger correction method.");
  calculator("04.02.02","sensible-heat","Sensible Heat","Calculate heat added or removed without a phase change.",
    [mass,cp,temp("Initial temperature",20),temp("Final temperature",80)],"Q = mcₚ(Tfinal−Tinitial)",
    function(m,c,a,b){return [result("Sensible heat added","kJ",m*c*(b-a)),result("Sensible heat added","kWh",m*c*(b-a)/3600)];},
    "Use the mean specific heat over the temperature range. Negative heat added indicates cooling.");
  calculator("04.02.03","latent-heat","Latent Heat","Calculate the energy magnitude associated with a phase change.",
    [mass,field("Specific latent heat","kJ/kg",2257)],"Q = mL",
    function(m,l){return [result("Latent heat magnitude","kJ",m*l),result("Latent heat magnitude","kWh",m*l/3600)];},
    "Use the latent heat at the phase-change conditions. The result is the magnitude for heating or cooling.");
  var loadFields=[nonnegative("Total envelope UA","W/K",250),temp("Indoor design temperature",24),temp("Outdoor design temperature",35),
    nonnegative("Outdoor air mass flow","kg/s",.3),field("Air specific heat","kJ/(kg·K)",1.006),
    nonnegative("Internal and solar sensible gains","kW",2),nonnegative("Additional latent cooling load","kW",1)];
  calculator("04.02.04","heating-cooling-load","Heating & Cooling Load","Estimate steady envelope, outdoor air and internal loads at one design condition.",
    loadFields,"Sensible gain = (UA/1000 + ṁcₚ)(Tout−Tin) + gains. Latent cooling is added separately.",
    function(ua,inside,outside,m,c,gains,latent){
      var envelope=ua*(outside-inside)/1000, ventilation=m*c*(outside-inside), sensible=envelope+ventilation+gains;
      var cooling=Math.max(0,sensible), heating=Math.max(0,-sensible);
      return [result("Envelope sensible gain","kW",envelope),result("Outdoor air sensible gain","kW",ventilation),
        result("Sensible heating required","kW",heating),result("Sensible cooling required","kW",cooling),
        result("Cooling coil load with latent input","kW",cooling+latent)];
    },"Steady-state estimate. Supply solar, internal and latent loads separately and evaluate heating and cooling design conditions independently.");
  add("04.02.05","insulation-heat-loss","Insulation Heat Loss Calculator","Estimate steady heat loss through flat or cylindrical insulation.",[
    mode("Flat insulation",[surface,field("Insulation thickness","m",.06),conductivity,hot,cold],
      "Q = kA(Tinner−Touter)/t",function(a,t,k,h,c){return [result("Heat flow outward","W",k*a*(h-c)/t)];}),
    mode("Pipe insulation",[field("Radius at insulation inner face","m",.05),field("Insulation thickness","m",.06),length,conductivity,hot,cold],
      "Q = 2πkL(Tinner−Touter)/ln[(r+t)/r]",function(r,t,l,k,h,c){
        var perMetre=2*pi*k*(h-c)/Math.log1p(t/r);
        return [result("Heat flow outward","W",perMetre*l),result("Heat flow per metre","W/m",perMetre)];
      })
  ],"Enter insulation surface temperatures. Film, radiation and other layers are excluded.");
  calculator("04.02.06","acid-dew-point","Acid Dew Point","Estimate the sulfuric acid dew point from wet-basis flue gas composition.",
    [pressure,field("Water vapour, wet basis","vol %",10,"below100Positive"),field("SO₃, wet basis","ppmv",10)],
    "Verhoff–Banchero: 1000/T(K) = 2.276 − 0.02943 ln(pH₂O) − 0.0858 ln(pSO₃) + 0.0062 ln(pH₂O) ln(pSO₃). Partial pressures in mmHg.",
    function(p,w,s){
      if(w/100+s/1e6>=1) throw new Error("Water vapour and SO₃ together must occupy less than 100% of the gas.");
      var water=p*760/101.325*w/100, acid=p*760/101.325*s/1e6;
      var logWater=Math.log(water), logAcid=Math.log(acid);
      var inverse=2.276-.02943*logWater-.0858*logAcid+.0062*logWater*logAcid;
      if(inverse<=0) throw new Error("These conditions are outside the supported correlation.");
      return [result("Estimated sulfuric acid dew point","°C",1000/inverse-273.15),
        result("Water vapour partial pressure","mmHg",water),result("SO₃ partial pressure","mmHg",acid)];
    },"Empirical screening estimate for sulfuric acid condensation. Verify against measurements or plant-specific guidance before setting operating limits.");

  var steel = field("Material density", "kg/m³", 7850);
  var pieces = field("Quantity", "pieces", 1, "integer");
  var stock = field("Stock length per piece", "m", 6);
  var outside = field("Outside diameter", "mm", 100);
  var wall = field("Wall thickness", "mm", 5);
  var profileWidth = field("Outside width", "mm", 100);
  var profileHeight = field("Outside depth", "mm", 60);
  function sectionWeights(a,l,r,n) {
    var perMetre=a*r/1e6;
    return [result("Metal cross-sectional area","mm²",a),result("Mass per metre","kg/m",perMetre),
      result("Mass per piece","kg",perMetre*l),result("Total mass","kg",perMetre*l*n)];
  }
  function annulus(d,t) {
    if(2*t>=d) throw new Error("Twice the wall thickness must be less than the diameter.");
    return pi*t*(d-t);
  }
  function sheetWeights(a,t,r,n) {
    var mass=a*t*r/1000;
    return [result("Shell area per piece","m²",a),result("Mass per piece","kg",mass),result("Total mass","kg",mass*n)];
  }
  var thinWallNote="Use mid-surface dimensions for the shell. Fabrication allowances and attached components are excluded.";
  calculator("05.01.02","round-bar-weight","Round Bar Weight","Calculate theoretical mass for solid round bars.",
    [outside,stock,steel,pieces],"A = πD²/4, mass = A × length × density × quantity",
    function(d,l,r,n){return sectionWeights(pi*d*d/4,l,r,n);});
  calculator("05.01.03","pipe-weight","Pipe Weight","Calculate pipe metal area and mass from outside diameter and wall thickness.",
    [outside,wall,stock,steel,pieces],"A = πt(D−t), mass = A × length × density × quantity",
    function(d,t,l,r,n){return sectionWeights(annulus(d,t),l,r,n);},"Use actual outside diameter and wall thickness for the pipe schedule.");
  calculator("05.01.04","rectangular-tube-weight","Square & Rectangular Tube Weight","Estimate hollow-section mass from outside dimensions and uniform wall thickness.",
    [profileWidth,profileHeight,wall,stock,steel,pieces],"A = 2t(B+H−2t)",function(b,h,t,l,r,n){
      if(2*t>=Math.min(b,h)) throw new Error("Twice the wall thickness must be less than both outside dimensions.");
      return sectionWeights(2*t*(b+h-2*t),l,r,n);
    },"Uses sharp corners. Use published section mass where corner radii or tolerances matter.");
  calculator("05.01.05","angle-weight","Angle Weight","Estimate equal-leg or unequal-leg angle mass.",
    [field("First outside leg","mm",75),field("Second outside leg","mm",50),wall,stock,steel,pieces],
    "A = t(a+b−t)",function(a,b,t,l,r,n){
      if(t>=Math.min(a,b)) throw new Error("Thickness must be less than either leg.");
      return sectionWeights(t*(a+b-t),l,r,n);
    },"Uses square corners and constant thickness. Root and toe radii are excluded.");
  function openSection(h,b,web,flange,l,r,n) {
    if(2*flange>=h||web>=b) throw new Error("The web and flanges must fit within the outside dimensions.");
    return sectionWeights(2*b*flange+(h-2*flange)*web,l,r,n);
  }
  var openFields=[profileHeight,profileWidth,field("Web thickness","mm",5),field("Flange thickness","mm",8),stock,steel,pieces];
  calculator("05.01.06","channel-weight","Channel Weight","Estimate mass for a constant-thickness C-channel.",
    openFields,"A = 2Bt_f + (H−2t_f)t_w",openSection,"Uses parallel flanges and square corners. Use catalog mass for tapered or rolled profiles.");
  add("05.01.07","beam-weight","Beam Weight Calculator","Calculate I- or H-beam mass using dimensions or catalog section area.",[
    mode("Web and flange dimensions",openFields,"A = 2Bt_f + (H−2t_f)t_w",openSection),
    mode("Catalog section area",[field("Steel cross-sectional area","mm²",2400),stock,steel,pieces],
      "m = A × length × density × quantity",sectionWeights)
  ],"The dimension mode excludes root and toe radii. Catalog area is preferable for rolled sections.");

  calculator("05.02.03","hopper-weight","Hopper Weight","Estimate the shell mass of a centered rectangular hopper with open ends.",
    [field("Top width","m",2),field("Top depth","m",1.5),field("Outlet width","m",.5),
      field("Outlet depth","m",.4),height,wall,steel,pieces],
    "A = (Wt+Wo)√[h²+((Dt−Do)/2)²] + (Dt+Do)√[h²+((Wt−Wo)/2)²]",
    function(w,d,wo,do_,h,t,r,n){
      if(wo>w||do_>d) throw new Error("Both outlet dimensions must be no larger than the top opening.");
      return sheetWeights((w+wo)*Math.hypot(h,(d-do_)/2)+(d+do_)*Math.hypot(h,(w-wo)/2),t,r,n);
    },thinWallNote);
  var tankLength=field("Shell height or length","m",3);
  var shellDiameter=field("Shell mid-surface diameter","m",2);
  function tankEnds() { return field("Flat ends (0, 1 or 2)","ends",2,"ends"); }
  add("05.02.04","tank-weight","Tank Weight Calculator","Estimate empty tank mass from shell and flat-end dimensions.",[
    mode("Cylindrical",[shellDiameter,tankLength,wall,tankEnds(),field("Flat-end thickness","mm",6),steel,pieces],
      "Vmetal = πDLt_shell + ends × πD²t_end/4",function(d,l,t,ends,e,r,n){
        var a=pi*d*l, caps=ends*pi*d*d/4;
        return [result("Shell and ends area","m²",a+caps),result("Empty mass per tank","kg",(a*t+caps*e)*r/1000),
          result("Total empty mass","kg",(a*t+caps*e)*r*n/1000)];
      }),
    mode("Rectangular",[length,width,height,wall,tankEnds(),field("Flat-end thickness","mm",6),steel,pieces],
      "Vmetal = 2(L+W)Ht_shell + ends × LWt_end",function(l,w,h,t,ends,e,r,n){
        var a=2*(l+w)*h, caps=ends*l*w;
        return [result("Shell and ends area","m²",a+caps),result("Empty mass per tank","kg",(a*t+caps*e)*r/1000),
          result("Total empty mass","kg",(a*t+caps*e)*r*n/1000)];
      })
  ],"Uses flat ends and nominal mid-surface dimensions. Nozzles, stiffeners, internal parts and contents are excluded.");
  calculator("05.02.05","cone-weight","Cone Weight","Estimate open cone or frustum shell mass.",
    [field("Large mid-surface radius","m",1),nonnegative("Small mid-surface radius (zero at apex)","m",.3),height,wall,steel,pieces],
    "A = π(R+r)√[h²+(R−r)²], mass = A × thickness × density",
    function(r,s,h,t,rho,n){
      if(s>r) throw new Error("Small radius cannot exceed large radius.");
      return sheetWeights(pi*(r+s)*Math.hypot(h,r-s),t,rho,n);
    },thinWallNote);
  calculator("05.02.06","elbow-weight","Elbow Weight","Estimate metal mass of a constant-bore circular elbow.",
    [outside,wall,field("Elbow centreline radius","mm",150),field("Bend angle","°",90,"bend"),steel,pieces],
    "L = Rθ (θ in radians), mass = πt(D−t) × L × density",function(d,t,R,angle,r,n){
      if(R<=d/2) throw new Error("Centreline bend radius must exceed half the outside diameter.");
      return sectionWeights(annulus(d,t),R*angle*pi/180000,r,n);
    },"Assumes a smooth, constant-thickness bend. Straight ends and formed-wall thinning are excluded.");
  calculator("05.03.01","bolt-load","Bolt Load","Estimate direct tension, shear and nominal bolt stresses for identical bolts.",
    [field("Bolts sharing the load","bolts",4,"integer"),nonnegative("Total direct tension","kN",24),
      nonnegative("Total direct shear","kN",12),field("Tensile stress area per bolt","mm²",84.3),
      field("Effective shear area per bolt","mm²",84.3)],
    "Ft = T/n, Fv = V/n, σ = 1000Ft/At, τ = 1000Fv/Av",function(n,t,v,at,av){
      return [result("Tension per bolt","kN",t/n),result("Shear per bolt","kN",v/n),
        result("Nominal tensile stress","MPa",1000*t/(n*at)),result("Nominal shear stress","MPa",1000*v/(n*av))];
    },"Equal direct load sharing only. Excludes eccentricity, preload, prying, fatigue and code interaction checks.");
  var rpm=field("Rotational speed","rpm",1450);
  calculator("05.03.02","shaft-torque","Shaft Torque","Calculate running or design torque from shaft power and speed.",
    [nonnegative("Power transmitted by shaft","kW",15),rpm,field("Service factor","ratio",1.25,"atLeastOne")],
    "T = 1000P/(2πn/60), design torque = T × service factor",function(p,n,s){
      var t=30000*p/(pi*n);
      return [result("Running torque","N·m",t),result("Design torque","N·m",s*t)];
    });
  add("05.03.03","shaft-diameter","Shaft Diameter Calculator","Estimate a circular shaft diameter for steady pure torsion.",[
    mode("Solid shaft",[field("Design torque","N·m",500),field("Allowable shear stress","MPa",40)],
      "d = ∛[16T/(πτ)]",function(t,s){return [result("Minimum solid diameter","mm",Math.cbrt(16000*t/(pi*s)))];}),
    mode("Hollow shaft",[field("Design torque","N·m",500),field("Allowable shear stress","MPa",40),
      field("Inside diameter / outside diameter","ratio",.5,"belowOne")],
      "D = ∛[16T/(πτ(1−k⁴))], inside diameter = kD",function(t,s,k){
        var d=Math.cbrt(16000*t/(pi*s*(1-Math.pow(k,4))));
        return [result("Minimum outside diameter","mm",d),result("Corresponding inside diameter","mm",d*k)];
      })
  ],"Uses pure torsion only. Verify bending, fatigue, deflection, keyways and service loads before specifying a shaft.");
  add("05.03.04","weld-weight","Weld Weight Calculator","Estimate deposited weld mass or required filler from weld area and length.",[
    mode("Equal-leg fillet",[field("Leg size","mm",6),field("Length per weld run","m",2),field("Identical runs","runs",2,"integer"),
      steel,field("Deposition efficiency","ratio",.85,"fractionPositive")],"A = leg²/2; mass = ALρ; filler = mass/efficiency",
      function(s,l,n,r,e){return weldMass(s*s/2,l,n,r,e);}),
    mode("Known cross-sectional area",[field("Deposited cross-section","mm²",25),field("Length per weld run","m",2),
      field("Identical runs","runs",2,"integer"),steel,field("Deposition efficiency","ratio",.85,"fractionPositive")],
      "Mass = ALρ; filler = mass/efficiency",weldMass)
  ],"Uses theoretical deposited volume. Add any reinforcement or process allowances to the cross-sectional area.");
  function weldMass(a,l,n,r,e){
    var m=a*l*n*r/1e6;
    return [result("Deposited weld mass","kg",m),result("Filler required","kg",m/e)];
  }
  var paintFields=[field("Number of coats","coats",2,"integer"),field("Dry film thickness per coat","µm",75),
    field("Paint solids by volume","%",60,"percentPositive"),field("Application efficiency","%",80,"percentPositive"),
    pieces];
  function coating(a,n,microns,solids,eff,count){
    var area=a*count;
    var theoretical=area*n*microns/(10*solids);
    return [result("Total surface area","m²",area),result("Theoretical paint required","L",theoretical),
      result("Paint including application losses","L",100*theoretical/eff)];
  }
  add("05.03.05","surface-area-painting","Surface Area & Painting Calculator","Estimate paint quantity for a flat surface, cylinder or known area.",[
    mode("Known paintable area",[field("Area per piece","m²",25)].concat(paintFields),
      "Paint = area × coats × DFT ÷ (1000 × volume-solids fraction × application efficiency)",coating),
    mode("Flat rectangular faces",[length,width,field("Faces painted per piece","faces",2,"faces")].concat(paintFields),
      "Area per piece = length × width × faces",function(l,w,faces,n,d,s,e,count){return coating(l*w*faces,n,d,s,e,count);}),
    mode("Cylinder and selected ends",[shellDiameter,length,tankEnds()].concat(paintFields),
      "Area per piece = πDL + ends × πD²/4",function(d,l,ends,n,t,s,e,count){return coating(pi*d*l+ends*pi*d*d/4,n,t,s,e,count);})
  ],"Confirm volume solids and dry film thickness with the coating data sheet. Include edges and fittings in the known-area mode when needed.");
  var fanFlow=field("Actual airflow","m³/h",18000);
  var fanPressure=field("Fan pressure rise","Pa",900);
  var fanEfficiency=field("Fan efficiency","%",70,"percentPositive");
  function velocityPressure(r,v){return r*v*v/2;}
  function fanShaftPower(q,p,e){return q*p/(36000*e);}
  calculator("06.01.01","fan-capacity","Fan Capacity","Calculate actual fan airflow from duct area and mean velocity.",
    [field("Free flow area","m²",.5),ductSpeed],"Q = Av",function(a,v){
      return [result("Actual airflow","m³/s",a*v),result("Actual airflow","m³/h",3600*a*v)];
    },"Use a measured mean velocity at the same free cross-section. This is airflow, not a fan selection curve.");
  calculator("06.01.02","fan-motor-power","Fan Motor Power","Estimate fan air power, shaft power and motor demand.",
    [fanFlow,fanPressure,fanEfficiency,field("Drive efficiency","%",95,"percentPositive"),
      field("Motor efficiency","%",92,"percentPositive"),field("Motor sizing factor","ratio",1.15,"atLeastOne")],
    "Air power = QΔP; fan shaft = air power/ηfan; motor shaft = fan shaft/ηdrive",
    function(q,p,f,d,m,s){
      var air=q*p/3600000, shaft=fanShaftPower(q,p,f), motor=100*shaft/d;
      return [result("Air power","kW",air),result("Fan shaft power","kW",shaft),
        result("Motor shaft demand","kW",motor),result("Motor electrical input at duty","kW",100*motor/m),
        result("Minimum rated shaft output with factor","kW",motor*s)];
    },"Use matching total or static pressure and efficiency bases. Verify the complete fan power curve and motor ratings.");
  calculator("06.01.03","fan-efficiency","Fan Efficiency","Calculate static or total fan efficiency from pressure and shaft power.",
    [fanFlow,fanPressure,field("Measured fan shaft power","kW",7)],"η = QΔP/Pshaft",
    function(q,p,w){
      var air=q*p/3600000;
      if(air>w) throw new Error("Air power exceeds shaft power. Check the units and pressure basis.");
      return [result("Fan efficiency on entered pressure basis","%",100*air/w),result("Air power","kW",air)];
    },"Use shaft input power. Enter total pressure for total efficiency or fan static pressure for static efficiency.");
  var fanShaft=field("Reference fan shaft power","kW",6.5);
  function scaleFan(q,p,w,s,d){
    return [result("Projected actual airflow","m³/h",q*s),result("Projected pressure rise","Pa",p*d*s*s),
      result("Projected shaft power","kW",w*d*s*s*s)];
  }
  calculator("06.01.04","fan-affinity-laws","Fan Affinity Laws","Estimate airflow, pressure and power at a new speed for the same fan.",
    [fanFlow,fanPressure,fanShaft,field("Reference fan speed","rpm",1000),field("New fan speed","rpm",1200)],
    "For the same fan at constant density: Q₂/Q₁ = n₂/n₁, ΔP₂/ΔP₁ = (n₂/n₁)², P₂/P₁ = (n₂/n₁)³",
    function(q,p,w,n,N){return scaleFan(q,p,w,N/n,1);},
    "Applies at corresponding operating points. Check the system curve, fan stability and manufacturer speed limits.");
  calculator("06.01.05","fan-density-correction","Fan Density Correction","Correct a reference fan duty for new gas density at the same speed.",
    [fanFlow,fanPressure,fanShaft,field("Reference gas density","kg/m³",1.2),field("New gas density","kg/m³",.95)],
    "At corresponding duty and speed, Q₂ = Q₁; pressure and shaft power scale as ρ₂/ρ₁",
    function(q,p,w,r,R){return scaleFan(q,p,w,1,R/r);},
    "Actual volumetric flow remains the same at the corresponding fan point. The installed duty can shift if the system pressure relationship changes.");
  calculator("06.01.06","fan-static-total-pressure","Fan Static & Total Pressure","Calculate fan total pressure, fan static pressure and the measured static rise.",
    [ductDensity,signed("Inlet static gauge pressure","Pa",-200),signed("Outlet static gauge pressure","Pa",650),
      nonnegative("Inlet mean velocity","m/s",8),nonnegative("Outlet mean velocity","m/s",12)],
    "Pv = ρv²/2; fan TP = (Ps,out+Pv,out)−(Ps,in+Pv,in); fan SP = fan TP−Pv,out",
    function(r,psIn,psOut,vi,vo){
      var pvi=velocityPressure(r,vi),pvo=velocityPressure(r,vo),rise=psOut-psIn,total=rise+pvo-pvi;
      return [result("Fan total pressure","Pa",total),result("Fan static pressure","Pa",total-pvo),
        result("Measured static-pressure rise","Pa",rise),result("Outlet velocity pressure","Pa",pvo)];
    },"Fan static pressure differs from the difference between the two measured static pressures when inlet velocity pressure is present.");
  calculator("06.02.01","fan-tip-speed","Fan Tip Speed","Calculate circumferential speed at an impeller's outside diameter.",
    [field("Impeller outside diameter","m",.8),rpm],"v = πDn/60",
    function(d,n){return [result("Tip speed","m/s",pi*d*n/60)];},"Check the impeller's speed limit with its manufacturer.");
  calculator("06.02.02","system-resistance","System Resistance","Estimate system pressure at a new airflow from a reference operating point.",
    [fanFlow,fanPressure,nonnegative("New actual airflow","m³/h",22000),nonnegative("Flow-independent pressure component","Pa",0)],
    "ΔP₂ = ΔPfixed + (ΔP₁−ΔPfixed)(Q₂/Q₁)²",
    function(q,p,Q,c){
      if(c>p) throw new Error("The flow-independent component must not exceed the reference pressure.");
      return [result("New system pressure","Pa",c+(p-c)*Math.pow(Q/q,2))];
    },"Assumes unchanged system configuration and gas density, with a quadratic flow-dependent component.");
  add("06.02.03","fan-speed","Fan Speed Calculator","Calculate fan RPM from a target airflow or pressure using fan affinity laws.",[
    mode("Target airflow",[rpm,fanFlow,field("Target actual airflow","m³/h",22000)],"n₂ = n₁(Q₂/Q₁)",
      function(n,a,b){return [result("Estimated fan speed","rpm",n*b/a)];}),
    mode("Target pressure",[rpm,fanPressure,field("Target fan pressure","Pa",1200)],"n₂ = n₁√(ΔP₂/ΔP₁)",
      function(n,a,b){return [result("Estimated fan speed","rpm",n*Math.sqrt(b/a))];})
  ],"Same fan, constant gas density, corresponding operating points. Compare with the fan and system curves.");
  add("06.02.04","pulley-ratio","Pulley Ratio Calculator","Calculate belt-drive ratio, driven speed or driven pulley diameter.",[
    mode("Find driven speed",[rpm,field("Driver pitch diameter","mm",150),field("Driven pitch diameter","mm",200),
      field("Estimated speed loss","%",0,"below100")],"n_driven = n_driver(D_driver/D_driven)(1−loss/100)",
      function(n,a,b,s){return [result("Driven speed","rpm",n*a/b*(1-s/100)),result("Driver-to-driven diameter ratio","ratio",a/b)];}),
    mode("Find driven pulley diameter",[rpm,field("Driver pitch diameter","mm",150),field("Target driven speed","rpm",1100),
      field("Estimated speed loss","%",0,"below100")],"D_driven = D_driver(n_driver/n_target)(1−loss/100)",
      function(n,a,b,s){return [result("Required driven pitch diameter","mm",a*n/b*(1-s/100))];})
  ],"Use belt pitch diameters. Verify available sheaves, belt speed and equipment limits.");

  var so2 = nonnegative("SO₂ captured", "kg/h", 1000);
  var reagentPurity = field("Reagent purity by mass", "%", 92, "percentPositive");
  var utilization = field("Active reagent utilization", "%", 95, "percentPositive");
  var gasFlow = field("Actual gas flow", "m³/h", 180000);
  var solidsFlow = nonnegative("Solids throughput", "t/h", 80);
  var bulkDensity = field("Loose bulk density", "kg/m³", 850);
  var fill = field("Effective fill", "%", 70, "fractionPercent");
  var massFlow = field("Fuel flow", "kg/h", 1000);
  var boilerSteam = field("Steam flow", "kg/h", 10000);
  var fuelHeat = field("Fuel heating value", "MJ/kg", 25);
  var steamH = field("Steam outlet enthalpy", "kJ/kg", 2800);
  var feedH = nonnegative("Feedwater enthalpy", "kJ/kg", 420);
  var boilerEta = field("Boiler efficiency", "%", 85, "percentPositive");

  calculator("08.01.01","so2-removal-efficiency","SO₂ Removal Efficiency","Calculate capture from inlet and outlet SO₂ mass flows.",
    [field("Inlet SO₂","kg/h",1000),nonnegative("Outlet SO₂","kg/h",50)],"η = 100(inlet−outlet)/inlet",
    function(a,b){
      if(b>a) throw new Error("Outlet SO₂ exceeds inlet SO₂. Check both measurements.");
      return [result("Removal efficiency","%",100*(a-b)/a),result("SO₂ captured","kg/h",a-b)];
    },"Convert concentrations to mass rates using gas flows on the corresponding gas bases.");
  function reagent(m,p,u,molarMass){
    var pure=m*molarMass/64.066;
    return [result("Theoretical pure reagent","kg/h",pure),result("Estimated as-fed reagent","kg/h",pure/((p/100)*(u/100)))];
  }
  calculator("08.01.02","limestone-consumption","Limestone Consumption","Estimate limestone feed for captured SO₂.",
    [so2,reagentPurity,utilization],"Feed = SO₂ captured × (100.086/64.066) ÷ purity ÷ utilization",
    function(m,p,u){return reagent(m,p,u,100.086);},"Assumes one mole CaCO₃ per mole SO₂ captured. Enter purity and utilization independently.");
  calculator("08.01.03","gypsum-generation","Gypsum Generation","Estimate dry gypsum and wet cake production in forced-oxidation FGD.",
    [so2,field("Captured sulfur converted to gypsum","%",98,"fractionPercent"),
      field("Cake free moisture","%",10,"below100")],
    "Dry gypsum = SO₂ captured × conversion × (172.17/64.066); wet cake = dry gypsum/(1−free moisture)",
    function(m,c,w){var dry=m*c/100*172.17/64.066;return [result("Dry gypsum","kg/h",dry),result("Gypsum with free moisture","kg/h",dry/(1-w/100))];},
    "Dry gypsum includes water of crystallization. Separate ash and unreacted limestone are excluded.");
  calculator("08.01.04","liquid-to-gas-ratio","Liquid-to-Gas Ratio","Find scrubber circulating liquid per unit of actual gas volume.",
    [nonnegative("Circulating slurry flow","m³/h",2000),gasFlow],"L/G = 1000Ql/Qg",
    function(l,q){return [result("Liquid-to-gas ratio","L/m³ actual gas",1000*l/q)];});
  calculator("08.01.05","absorber-diameter","Absorber Diameter","Estimate a circular gas flow section from superficial velocity.",
    [gasFlow,field("Design superficial gas velocity","m/s",3),field("Parallel absorbers","absorbers",1,"integer")],
    "A = Q/(3600nv); D = √(4A/π)",function(q,v,n){var a=q/(3600*n*v);return [result("Area per absorber","m²",a),result("Equivalent inside diameter","m",Math.sqrt(4*a/pi))];},
    "Cross-section sizing only. Confirm internals, flooding limits and gas distribution with the supplier.");
  calculator("08.01.06","slurry-density","Slurry Density","Estimate slurry density from solids mass fraction and component densities.",
    [field("Solids by mass","%",15,"fractionPercent"),field("Dry solids density","kg/m³",2500),field("Liquid density","kg/m³",1000)],
    "ρslurry = 1/[w/ρsolids+(1−w)/ρliquid]",function(w,s,l){
      var x=w/100, density=1/(x/s+(1-x)/l);
      return [result("Slurry density","kg/m³",density),result("Solids by volume","%",100*x*density/s)];
    },"Assumes additive volumes and negligible entrained gas.");
  calculator("08.01.07","fgd-water-consumption","Water Consumption","Estimate net FGD makeup water from the water balance.",
    [nonnegative("Evaporation","m³/h",12),nonnegative("Purge water","m³/h",3),nonnegative("Free water in product","m³/h",2),
      nonnegative("Other net water losses","m³/h",1),nonnegative("Recovered water returned","m³/h",4)],
    "Net demand = evaporation + purge + product water + other losses − returns",
    function(e,p,c,l,r){var d=e+p+c+l-r;return [result("Fresh makeup required","m³/h",Math.max(0,d)),result("Surplus recovered water","m³/h",Math.max(0,-d))];},
    "Use equivalent water volumes on one basis. Do not count a recycled stream as both a loss and makeup.");
  calculator("08.02.01","hydrated-lime-consumption","Hydrated Lime Consumption","Estimate dry hydrated-lime feed from captured SO₂.",
    [so2,reagentPurity,utilization],"Feed = SO₂ captured × (74.093/64.066) ÷ purity ÷ utilization",
    function(m,p,u){return reagent(m,p,u,74.093);},"Assumes one mole Ca(OH)₂ per mole SO₂ captured. Include competing acid gases separately.");
  calculator("08.02.02","fgd-stoichiometric-ratio","Stoichiometric Ratio","Calculate inlet calcium-to-sulfur molar ratio for equivalent pure hydrated lime feed.",
    [nonnegative("As-fed hydrated lime","kg/h",1800),reagentPurity,field("Inlet SO₂","kg/h",1200)],
    "Ca/S = (reagent × purity/74.093)/(SO₂ inlet/64.066)",
    function(m,p,s){return [result("Inlet Ca/S molar ratio","mol/mol",m*p/100/74.093/(s/64.066))];},
    "Based on inlet SO₂ and active Ca(OH)₂. This is a feed ratio, not reagent utilization.");
  calculator("08.02.03","cds-reactor-sizing","CDS Reactor Preliminary Sizing","Estimate the flow area and active volume of a circular circulating dry scrubber.",
    [gasFlow,field("Reactor superficial gas velocity","m/s",5),field("Nominal gas residence time","s",3),
      field("Identical reactors in parallel","reactors",1,"integer")],
    "A = Q/(3600nv); V = Qt/(3600n); active height = V/A",
    function(q,v,t,n){var a=q/(3600*n*v);return [result("Diameter per reactor","m",Math.sqrt(4*a/pi)),result("Active height","m",v*t),result("Active volume per reactor","m³",a*v*t)];},
    "Screening calculation. Solids circulation, residence distribution and pressure losses require supplier design.");
  calculator("08.02.04","fgd-waste-generation","FGD Waste Generation","Combine dry reaction products, excess reagent and collected ash into a waste estimate.",
    [nonnegative("Dry reaction products","kg/h",2200),nonnegative("Unreacted reagent and inerts","kg/h",400),
      nonnegative("Co-collected ash","kg/h",300),field("Free moisture","%",8,"below100")],
    "Dry waste = products + residual reagent + ash; wet waste = dry/(1−moisture)",
    function(a,b,c,w){var d=a+b+c;return [result("Dry waste","kg/h",d),result("As-handled waste","kg/h",d/(1-w/100))];},
    "Enter distinct dry streams. Free moisture excludes chemically bound water.");

  function capacity(v,r){return [result("Volumetric capacity","m³/h",v),result("Mass capacity","t/h",v*r/1000)];}
  function hopperVolume(a,b,c,d,h){return h*(2*a*b+a*d+c*b+2*c*d)/6;}
  add("09.01.02","hopper-volume","Hopper Volume Calculator","Calculate volume for a rectangular or round hopper.",[
    mode("Rectangular hopper",[field("Top width","m",3),field("Top depth","m",2),field("Outlet width","m",.5),
      field("Outlet depth","m",.4),height],"V = h(2WtDt + WtDo + WoDt + 2WoDo)/6",
      function(a,b,c,d,h){
        if(c>a||d>b) throw new Error("Outlet dimensions must not exceed corresponding top dimensions.");
        return [result("Hopper volume","m³",hopperVolume(a,b,c,d,h))];
      }),
    mode("Round hopper",[field("Top radius","m",1.5),nonnegative("Outlet radius","m",.25),height],
      "V = πh(R²+Rr+r²)/3",function(a,b,h){
        if(b>a) throw new Error("Outlet radius must not exceed the top radius.");
        return [result("Hopper volume","m³",frustum(a,b,h))];
      })
  ],"Assumes parallel ends and linear wall taper along the height.");
  calculator("09.01.04","bulk-storage-capacity","Bulk Material Storage Capacity","Find usable volume and bulk material mass from vessel capacity.",
    [field("Gross storage volume","m³",120),bulkDensity,fill],"Vusable = Vgross × fill; mass = Vusable × bulk density",
    function(v,r,f){return [result("Usable volume","m³",v*f/100),result("Stored mass","t",v*f*r/100000)];},
    "Use loose or operating bulk density appropriate to the material and fill condition.");
  calculator("09.02.01","belt-conveyor-capacity","Belt Conveyor Capacity","Estimate throughput from the loaded belt area and belt velocity.",
    [field("Loaded material cross-section","m²",.035),field("Belt speed","m/s",1.5),bulkDensity],
    "Q = 3600Av",function(a,v,r){return capacity(3600*a*v,r);},"Use the loaded cross-section at the operating surcharge angle.");
  function drivePower(f,v,m,h,e) {
    var lift=m*1000/3600*g*h/1000, drag=f*v/1000;
    return [result("Material lift power","kW",lift),result("Resistance power","kW",drag),result("Estimated input power","kW",100*(lift+drag)/e)];
  }
  calculator("09.02.02","belt-conveyor-power","Belt Conveyor Power","Estimate drive input from measured or estimated running resistance and lift.",
    [nonnegative("Effective running resistance excluding lift","N",1500),field("Belt speed","m/s",1.5),solidsFlow,
      nonnegative("Vertical lift above feed","m",8),field("Drive efficiency","%",90,"percentPositive")],
    "Pshaft = Fv + ṁgh; drive input = Pshaft/η",drivePower,
    "Use total effective running resistance for the loaded belt. Check startup, braking and duty factors separately.");
  calculator("09.02.03","screw-conveyor-capacity","Screw Conveyor Capacity","Estimate screw throughput from free flight area, pitch and speed.",
    [field("Flight outside diameter","m",.3),nonnegative("Centre shaft diameter","m",.09),field("Flight pitch","m",.3),field("Screw speed","rpm",45),
      fill,field("Incline or capacity correction","ratio",1,"fraction"),bulkDensity],
    "Q = 60 × [π(D²−d²)/4] × pitch × rpm × fill × correction",
    function(D,d,p,n,f,k,r){
      if(d>=D) throw new Error("Shaft diameter must be less than flight diameter.");
      return capacity(60*pi*(D*D-d*d)/4*p*n*f/100*k,r);
    },"Use a supplier-supported operating speed, trough fill and incline correction.");
  calculator("09.02.04","screw-conveyor-power","Screw Conveyor Power","Estimate drive input from running shaft torque and speed.",
    [nonnegative("Required operating shaft torque","N·m",500),field("Screw speed","rpm",45),field("Drive efficiency","%",90,"percentPositive"),
      field("Service factor","ratio",1.25,"atLeastOne")],"Pshaft = T × 2πn/60; drive input = Pshaft × service factor/η",
    function(t,n,e,s){var p=t*pi*n/30000;return [result("Running shaft power","kW",p),result("Design drive input","kW",100*p*s/e)];},
    "Enter operating torque from the screw supplier or a validated resistance model. Check loaded starting torque independently.");
  calculator("09.02.05","bucket-elevator-capacity","Bucket Elevator Capacity","Estimate throughput from bucket size, spacing and travel speed.",
    [field("Brim bucket volume","L",7),field("Bucket spacing","m",.3),field("Belt or chain speed","m/s",1.3),fill,bulkDensity],
    "Q = 3600 × bucket volume × speed/spacing × fill",
    function(v,s,n,f,r){return capacity(3.6*v*n/s*f/100,r);},"Assumes a single row with consistent bucket filling and discharge.");
  calculator("09.02.06","rotary-air-lock-capacity","Rotary Air Lock Valve Capacity","Estimate solids feed from pocket volume, number of pockets and rotor speed.",
    [field("Volume per pocket","L",2),field("Pockets per revolution","pockets",8,"integer"),
      field("Rotor speed","rpm",20),fill,bulkDensity],
    "Q = 60 × pocket volume × pocket count × rpm × fill",
    function(v,n,s,f,r){return capacity(.06*v*n*s*f/100,r);},
    "Pocket filling depends on leakage, pressure differential and material behavior.");
  var airDensity = field("Air density at conveying conditions","kg/m³",1.2);
  var conveyingFlow = field("Actual conveying airflow","m³/h",2000);
  calculator("09.03.01","conveying-air-requirement","Conveying Air Requirement","Estimate required air from solids loading and available air density.",
    [solidsFlow,field("Design solids-to-air mass ratio","kg/kg",8),airDensity],
    "ṁair = ṁsolids/loading; Qactual = ṁair/ρair",function(m,l,r){
      var air=m*1000/l;
      return [result("Air mass flow","kg/h",air),result("Actual airflow","m³/h",air/r)];
    },"Select a loading ratio validated for the conveying regime and material. Check minimum transport velocity separately.");
  calculator("09.03.02","solids-loading-ratio","Solids Loading Ratio","Find solids-to-air mass ratio for a pneumatic conveying line.",
    [solidsFlow,conveyingFlow,airDensity],"Solids loading = 1000ṁsolids/(Qactualρair)",
    function(m,q,r){return [result("Solids loading ratio","kg solids/kg air",1000*m/(q*r))];});
  calculator("09.03.03","conveying-velocity","Conveying Velocity","Calculate superficial air velocity in a circular conveying line.",
    [conveyingFlow,diameter],"v = Q/(3600 × πD²/4)",
    function(q,d){return [result("Superficial conveying-air velocity","m/s",q/(900*pi*d*d))];},
    "Use local actual air volume at the section of interest, particularly where pressure changes appreciably.");
  calculator("09.03.04","air-slide-capacity","Air Slide Conveyor Capacity","Estimate solids throughput from the moving bed dimensions and velocity.",
    [field("Effective bed width","m",.4),field("Moving bed depth","m",.08),
      field("Mean solids travel velocity","m/s",.3),bulkDensity],
    "Q = 3600 × bed width × bed depth × solids velocity",
    function(w,h,v,r){return capacity(3600*w*h*v,r);},"Use bulk density of the aerated moving bed, not the settled material.");
  calculator("09.03.05","air-slide-air-requirement","Air Slide Air Requirement","Estimate aeration airflow from porous deck area and supplier air flux.",
    [field("Porous deck width","m",.4),length,field("Specified actual air flux","m³/(min·m²)",1.5),
      nonnegative("Extra airflow allowance","%",10)],"Airflow = 60 × deck area × air flux × (1+allowance/100)",
    function(w,l,f,a){return [result("Porous deck area","m²",w*l),result("Actual aeration airflow","m³/h",60*w*l*f*(1+a/100))];},
    "Choose flux and blower pressure for the fabric, material and bed depth.");
  function deltaH(h,f){if(h<=f) throw new Error("Steam enthalpy must exceed feedwater enthalpy.");return h-f;}
  calculator("10.01.01","boiler-efficiency","Boiler Efficiency","Estimate direct fuel-to-steam efficiency from the measured energy balance.",
    [boilerSteam,steamH,feedH,massFlow,fuelHeat],"η = 100ṁsteam(hsteam−hfeed)/(1000ṁfuelHV)",
    function(m,h,f,b,v){var used=m*deltaH(h,f)/1000, input=b*v;
      return [result("Direct boiler efficiency","%",100*used/input),result("Useful heat to steam","MJ/h",used),result("Fuel heat input","MJ/h",input)];},
    "Use consistent HHV or LHV and matching measurement periods. Results above 100% require checking inputs and the efficiency basis.");
  calculator("10.01.02","fuel-consumption","Fuel Consumption","Estimate boiler fuel flow for a specified steam duty.",
    [boilerSteam,steamH,feedH,fuelHeat,boilerEta],"ṁfuel = ṁsteam(hsteam−hfeed)/(1000HVη)",
    function(m,h,f,v,e){return [result("Required fuel flow","kg/h",m*deltaH(h,f)/(10*v*e))];});
  calculator("10.01.03","steam-generation","Steam Generation","Estimate steam flow from fuel input, efficiency and enthalpy rise.",
    [massFlow,fuelHeat,boilerEta,steamH,feedH],"ṁsteam = 1000ṁfuelHVη/(hsteam−hfeed)",
    function(m,v,e,h,f){return [result("Estimated steam flow","kg/h",10*m*v*e/deltaH(h,f))];},
    "Use outlet enthalpy at the actual steam state. Excludes separate blowdown accounting.");

  var ultimate = [field("Carbon in as-fired fuel","mass %",65,"fractionPercent"),
    field("Hydrogen in as-fired fuel (excluding moisture)","mass %",4,"fractionPercent"),
    field("Oxygen in as-fired fuel (excluding moisture)","mass %",8,"fractionPercent"),
    field("Sulfur in as-fired fuel","mass %",1,"fractionPercent")];
  var excessAir = nonnegative("Excess dry air","%",20);
  function combustion(c,h,o,s,n,w,excess){
    if(c+h+o+s+n+w>100+1e-9) throw new Error("Entered fuel constituents must total no more than 100 mass percent.");
    var co2=c/100/12.011, water=h/100/(2*1.008)+w/100/18.01528, so=s/100/32.065;
    var oxygen=co2+h/100/(4*1.008)+so-o/100/31.998;
    if(oxygen<=0) throw new Error("The entered fuel has no positive theoretical oxygen demand.");
    var air=oxygen/.2095*(1+excess/100);
    var inert=.7905*air+n/100/28.014;
    var dry=co2+so+inert+oxygen*excess/100;
    return { oxygen:oxygen, air:air, dry:dry, wet:dry+water };
  }
  var combustionNote="Complete combustion with dry air containing 20.95 mol% O₂. Fuel constituents use the as-fired basis. Excludes dissociation, pollutants other than SO₂, and air humidity.";
  var dryAirMolarMass=28.965;
  calculator("10.01.04","combustion-air-requirement","Air Requirement for Combustion","Estimate theoretical and actual dry air from fuel ultimate analysis.",
    ultimate.concat([massFlow,excessAir]),"O₂ demand = C/12.011 + H/(4×1.008) + S/32.065 − O/31.998; convert molar dry air to mass",
    function(c,h,o,s,f,e){
      var b=combustion(c,h,o,s,0,0,e);
      return [result("Theoretical dry air","kg/kg fuel",b.oxygen/.2095*dryAirMolarMass),
        result("Actual dry air","kg/h",b.air*dryAirMolarMass*f)];
    },combustionNote);
  calculator("10.01.05","flue-gas-generation","Flue Gas Generation","Estimate dry and wet combustion gas flow on a stated reference basis.",
    ultimate.concat([field("Fuel nitrogen","mass %",1,"fractionPercent"),field("Fuel moisture","mass %",12,"fractionPercent"),
      massFlow,excessAir,temp("Reference gas temperature",0),field("Reference absolute pressure","kPa",101.325)]),
    "Gas moles = CO₂ + SO₂ + N₂ and air inerts + unused O₂ (+ H₂O for wet gas); V = nRT/P",
    function(c,h,o,s,n,w,f,e,T,p){
      var b=combustion(c,h,o,s,n,w,e), perMole=gasConstant*(T+273.15)/(1000*p);
      return [result("Dry reference gas flow","m³/h",b.dry*f*perMole),result("Wet equivalent reference gas flow","m³/h",b.wet*f*perMole),
        result("Dry oxygen","vol %",100*b.oxygen*e/100/b.dry)];
    },combustionNote+" Wet reference flow is reported as a gas equivalent even if water would condense at the reference state.");
  add("10.01.06","excess-air","Excess Air Calculator","Calculate excess air from measured air quantities or estimate it from dry flue-gas oxygen.",[
    mode("Actual and theoretical air",[field("Actual air","kg/h",12000),field("Theoretical air","kg/h",10000)],
      "Excess air = 100(actual/theoretical−1)",function(a,b){return [result("Excess air","%",100*(a/b-1))];}),
    mode("Dry flue-gas oxygen estimate",[field("Measured dry oxygen","%",4,"oxygen")],"Approximate excess air = 100O₂/(20.9−O₂)",
      function(o){return [result("Approximate excess air","%",100*o/(20.9-o))];})
  ],"The oxygen-only mode is a screening approximation. Use the air balance or fuel-specific method for acceptance testing.");
  var electricPower=field("Net electrical output","MW",25);
  var heatInput=field("Fuel thermal input","MW",65);
  calculator("10.02.01","plant-heat-rate","Plant Heat Rate","Calculate net plant heat rate and equivalent efficiency.",
    [heatInput,electricPower],"Heat rate = 3600 × thermal input/electrical output",
    function(h,p){return [result("Net heat rate","kJ/kWh",3600*h/p),result("Net efficiency","%",100*p/h)];},
    "Match the fuel heating-value and net electrical boundaries.");
  calculator("10.02.02","specific-fuel-consumption","Specific Fuel Consumption","Calculate fuel mass per unit of net electricity.",
    [massFlow,electricPower],"SFC = fuel mass flow ÷ net power in kW",
    function(m,p){return [result("Specific fuel consumption","kg/kWh",m/(1000*p)),result("Specific fuel consumption","g/kWh",m/p)];});
  calculator("10.02.03","plant-load-factor","Plant Load Factor","Compare generated energy with maximum energy over the period.",
    [nonnegative("Generated energy","MWh",12000),field("Rated plant capacity","MW",25),field("Period duration","h",720)],
    "Load factor = 100E/(P rated × hours)",
    function(E,p,t){return [result("Plant load factor","%",100*E/(p*t)),result("Average load","MW",E/t)];},
    "Use the same gross or net basis for capacity and generation.");
  calculator("10.02.04","auxiliary-power-consumption","Auxiliary Power Consumption","Calculate auxiliary share and net generation.",
    [field("Gross electricity generated","MWh",12500),nonnegative("Auxiliary electricity consumed","MWh",550)],
    "Auxiliary share = 100Eaux/Egross; Enet = Egross−Eaux",
    function(a,b){return [result("Auxiliary consumption","%",100*b/a),result("Net generation","MWh",a-b)];});
  calculator("10.02.05","ash-generation","Ash Generation","Estimate total ash and its fly-ash and bottom-ash fractions.",
    [massFlow,field("As-fired fuel ash","mass %",18,"fractionPercent"),field("Fly ash share of total ash","mass %",80,"fractionPercent")],
    "Total ash = fuel × ash fraction; fly ash = total × fly fraction",
    function(m,a,f){var t=m*a/100,v=t*f/100;return [result("Total ash","kg/h",t),result("Fly ash","kg/h",v),result("Bottom ash","kg/h",t-v)];},
    "Excludes sorbent waste and other non-fuel solids.");

  calculator("11.01.01","chimney-diameter","Chimney Diameter","Calculate the inside diameter needed for a specified stack exit velocity.",
    [gasFlow,field("Target exit velocity","m/s",18)],"D = √[4Q/(3600πv)]",
    function(q,v){var a=q/(3600*v);return [result("Inside diameter","m",Math.sqrt(4*a/pi)),result("Required open area","m²",a)];},
    "Use actual flow at the stack exit. This only sizes flow area, not stack height or structural design.");
  calculator("11.01.02","stack-exit-velocity","Stack Exit Velocity","Find mean stack exit velocity from actual flow and inside diameter.",
    [gasFlow,field("Outlet inside diameter","m",2)],"v = Q/(3600πD²/4)",
    function(q,d){return [result("Mean exit velocity","m/s",q/(900*pi*d*d))];},
    "Use actual volume flow at exit temperature and pressure.");
  var ambient = field("Mean outside air density","kg/m³",1.2);
  var stackGas = field("Mean stack gas density","kg/m³",.82);
  var stackHeight = field("Effective stack height","m",50);
  calculator("11.01.03","natural-draft","Natural Draft","Estimate ideal natural stack draft and draft available after known losses.",
    [stackHeight,ambient,stackGas,nonnegative("Total system pressure loss","Pa",75)],"Draft = gH(ρair−ρgas); net = draft−loss",
    function(h,a,b,l){var d=g*h*(a-b);return [result("Ideal natural draft","Pa",d),result("Draft after entered losses","Pa",d-l)];},
    "Uses average column densities. Negative net draft indicates the entered losses exceed available draft.");
  calculator("11.01.04","flue-gas-buoyancy","Flue Gas Buoyancy","Calculate density difference, reduced gravity and density-based buoyancy flux.",
    [ambient,stackGas,gasFlow],"g′ = g(ρair−ρgas)/ρair; volume-based buoyancy flux = g′Q",
    function(a,b,q){var gp=g*(a-b)/a;return [result("Ambient minus gas density","kg/m³",a-b),result("Reduced gravity","m/s²",gp),result("Density-based buoyancy flux","m⁴/s³",gp*q/3600)];},
    "Use outlet conditions for gas and local ambient density. This does not predict plume rise or dispersion.");
  var ductWidth=field("Inside duct width","m",1.2);
  var ductDepth=field("Inside duct depth","m",.8);
  calculator("11.02.01","equivalent-duct-diameter","Equivalent Duct Diameter","Estimate the equal-friction circular equivalent for a rectangular air duct.",
    [ductWidth,ductDepth],"De = 1.30(ab)^0.625/(a+b)^0.25",
    function(a,b){return [result("Equal-friction equivalent diameter","m",1.3*Math.pow(a*b,.625)/Math.pow(a+b,.25))];},
    "Empirical air-duct relation for equal airflow. For Reynolds number, use hydraulic diameter instead.");
  add("11.02.02","hydraulic-diameter","Hydraulic Diameter Calculator","Find hydraulic diameter from cross-sectional area and wetted perimeter.",[
    mode("Rectangular duct",[ductWidth,ductDepth],"Dh = 2ab/(a+b)",function(a,b){return [result("Hydraulic diameter","m",2*a*b/(a+b))];}),
    mode("Known area and perimeter",[field("Flow area","m²",.96),field("Wetted perimeter","m",4)],"Dh = 4A/P",
      function(a,p){return [result("Hydraulic diameter","m",4*a/p)];})
  ]);
  calculator("11.02.03","duct-aspect-ratio","Duct Aspect Ratio","Find the ratio of long side to short side and the inside area.",
    [ductWidth,ductDepth],"Aspect ratio = longer/shorter; area = ab",
    function(a,b){return [result("Aspect ratio","ratio",Math.max(a,b)/Math.min(a,b)),result("Inside area","m²",a*b)];});
  function transitionResults(a,b,q){
    return [result("Inlet area","m²",a),result("Outlet area","m²",b),result("Outlet to inlet area ratio","ratio",b/a),
      result("Inlet mean velocity","m/s",q/(3600*a)),result("Outlet mean velocity","m/s",q/(3600*b))];
  }
  var transitionLength=field("Axial transition length","m",1.5);
  add("11.02.04","duct-transition-geometry","Duct Transition Geometry Calculator",
    "Find opening areas, velocity change and centred transition slopes.",[
      mode("Rectangle to rectangle",[ductWidth,ductDepth,field("Outlet width","m",.8),field("Outlet depth","m",.6),transitionLength,gasFlow],
        "Areas = width × depth; wall half-angle = atan(change in half-dimension / length)",
        function(a,b,c,d,L,q){return transitionResults(a*b,c*d,q).concat(
          result("Width wall half-angle","°",Math.atan2(c-a,2*L)*180/pi),result("Depth wall half-angle","°",Math.atan2(d-b,2*L)*180/pi));}),
      mode("Round to round",[field("Inlet diameter","m",1.2),field("Outlet diameter","m",.9),transitionLength,gasFlow],
        "Areas = πD²/4; wall half-angle = atan((Dout−Din)/(2L))",
        function(a,b,L,q){return transitionResults(pi*a*a/4,pi*b*b/4,q).concat(result("Wall half-angle","°",Math.atan2(b-a,2*L)*180/pi));}),
      mode("Rectangle to round",[ductWidth,ductDepth,field("Round outlet inside diameter","m",.9),transitionLength,gasFlow],
        "Area = ab or πD²/4; projected half-angle = atan((D−side)/(2L))",
        function(a,b,d,L,q){return transitionResults(a*b,pi*d*d/4,q).concat(
          result("Width-plane half-angle","°",Math.atan2(d-a,2*L)*180/pi),result("Depth-plane half-angle","°",Math.atan2(d-b,2*L)*180/pi));})
    ],"Centred straight transitions and constant actual flow. Positive angles indicate expansion. Use Plate Development tools for flat patterns and DXF.");
  calculator("11.02.05","expansion-joint-movement","Expansion Joint Movement","Estimate axial thermal movement between fixed reference points.",
    [field("Effective expanding length","m",20),field("Linear expansion coefficient","µm/(m·K)",12),
      temp("Reference installation temperature",20),temp("Minimum operating temperature",-10),temp("Maximum operating temperature",160)],
    "ΔL in mm = α × length × (T−Tref)/1000",
    function(l,a,t,low,high){
      if(low>high) throw new Error("Minimum temperature cannot exceed maximum temperature.");
      return [result("Movement at minimum temperature","mm",a*l*(low-t)/1000),
        result("Movement at maximum temperature","mm",a*l*(high-t)/1000),result("Thermal movement span","mm",a*l*(high-low)/1000)];
    },"Calculates free thermal movement only. Verify anchors, pre-set, tolerances and other movement components.");
  function shapeModes(compute){
    return [
      mode("Solid rectangle",[field("Width parallel to bending axis","mm",80),field("Depth perpendicular to axis","mm",160)],
        "A = bh; I = bh³/12; c = h/2",function(b,h){return compute(b*h,b*h*h*h/12,h/2);}),
      mode("Solid circle",[outside],"A = πD²/4; I = πD⁴/64; c = D/2",
        function(d){return compute(pi*d*d/4,pi*Math.pow(d,4)/64,d/2);}),
      mode("Hollow rectangle",[profileWidth,profileHeight,wall],
        "Subtract the inner area and centroidal moment from the outer rectangle.",
        function(b,h,t){
          var B=b-2*t,H=h-2*t;
          if(B<=0||H<=0) throw new Error("Wall thickness must leave a positive internal opening.");
          return compute(b*h-B*H,(b*h*h*h-B*H*H*H)/12,h/2);
        }),
      mode("Circular tube",[outside,wall],"I = π(Do⁴−Di⁴)/64; c = Do/2",
        function(d,t){var a=annulus(d,t);return compute(a,pi*(Math.pow(d,4)-Math.pow(d-2*t,4))/64,d/2);}),
      mode("Symmetric I-section",[profileHeight,profileWidth,field("Web thickness","mm",6),field("Flange thickness","mm",8)],
        "I = [BH³ − (B−tw)(H−2tf)³]/12; c = H/2",function(h,b,w,f){
          if(w>=b||2*f>=h) throw new Error("Web and flange dimensions must fit within the outside section.");
          var inner=h-2*f;
          return compute(2*b*f+w*inner,(b*h*h*h-(b-w)*inner*inner*inner)/12,h/2);
        })
    ];
  }
  add("12.01.01","moment-of-inertia","Moment of Inertia Calculator","Calculate centroidal second moment of area about the stated bending axis.",
    shapeModes(function(a,i){return [result("Second moment of area","mm⁴",i),result("Cross-sectional area","mm²",a)];}),
    "Uses ideal geometry. Enter catalog section properties when radii or proprietary profiles matter.");
  add("12.01.02","section-modulus","Section Modulus Calculator","Calculate elastic section modulus for common symmetric profiles.",
    shapeModes(function(a,i,c){return [result("Elastic section modulus","mm³",i/c),result("Second moment of area","mm⁴",i)];}),
    "Elastic section modulus is I/c, where c is the farthest distance from the axis.");
  add("12.01.03","radius-of-gyration","Radius of Gyration Calculator","Calculate section radius of gyration for the stated centroidal axis.",
    shapeModes(function(a,i){return [result("Radius of gyration","mm",Math.sqrt(i/a)),result("Cross-sectional area","mm²",a)];}),
    "Radius of gyration is √(I/A). Evaluate both principal axes if checking column slenderness.");
  var elastic = field("Elastic modulus","GPa",200);
  var inertia = field("Second moment of area","mm⁴",8e6);
  var modulus = field("Elastic section modulus","mm³",100000);
  var span = field("Span","m",4);
  var load = nonnegative("Point load","kN",10);
  var uniform = nonnegative("Uniform load over entire span","kN/m",5);
  function deflection(factor,E,I,L,p,power){return [result("Maximum elastic deflection","mm",factor*p*Math.pow(1000*L,power)/(E*I))];}
  add("12.02.01","beam-deflection","Beam Deflection Calculator","Estimate maximum deflection for simple ideal beam load cases.",[
    mode("Simply supported, central point load",[elastic,inertia,span,load],"δmax = PL³/(48EI)",
      function(e,i,l,p){return deflection(1/48,e,i,l,p,3);}),
    mode("Simply supported, uniform load",[elastic,inertia,span,uniform],"δmax = 5wL⁴/(384EI)",
      function(e,i,l,w){return deflection(5/384000,e,i,l,w,4);}),
    mode("Cantilever, tip load",[elastic,inertia,span,load],"δmax = PL³/(3EI)",
      function(e,i,l,p){return deflection(1/3,e,i,l,p,3);}),
    mode("Cantilever, uniform load",[elastic,inertia,span,uniform],"δmax = wL⁴/(8EI)",
      function(e,i,l,w){return deflection(1/8000,e,i,l,w,4);})
  ],"Small deflection, linear elastic response, constant E and I. Support flexibility and shear deformation are excluded.");
  calculator("12.02.02","bending-stress","Bending Stress","Calculate nominal extreme-fibre stress from moment and elastic section modulus.",
    [signed("Bending moment","kN·m",15),modulus],"σ = M/Z",
    function(m,z){return [result("Nominal signed stress","MPa",1e6*m/z),result("Stress magnitude","MPa",1e6*Math.abs(m)/z)];},
    "Checks stress only. Stability, local buckling and load combinations require separate checks.");
  add("12.02.03","shear-stress","Shear Stress Calculator","Calculate average direct shear or maximum transverse shear for a solid rectangle.",[
    mode("Average direct shear",[nonnegative("Shear force","kN",10),field("Total resisting shear area","mm²",500)],"τavg = V/A",
      function(v,a){return [result("Average shear stress","MPa",1000*v/a)];}),
    mode("Solid rectangular beam",[nonnegative("Transverse shear force","kN",10),field("Section width","mm",80),field("Section depth","mm",160)],"τmax = 1.5V/(bh)",
      function(v,b,h){return [result("Maximum shear stress","MPa",1500*v/(b*h)),result("Average shear stress","MPa",1000*v/(b*h))];})
  ],"The 1.5 factor applies only to a solid rectangular section.");
  calculator("12.02.04","column-buckling","Column Buckling","Estimate Euler elastic buckling load on the governing column axis.",
    [elastic,inertia,field("Unsupported length","m",3),field("Effective length factor","ratio",1),
      field("Cross-sectional area","mm²",2500)],
    "Pcr = π²EI/(KL)²; r = √(I/A)",function(e,i,l,k,a){
      var effective=1000*k*l;
      return [result("Euler critical load","kN",pi*pi*e*i/(effective*effective)),
        result("Slenderness KL/r","ratio",effective/Math.sqrt(i/a))];
    },"Euler load is an ideal elastic result for slender columns. Use the governing design code for column capacity.");
  calculator("12.02.05","wind-load","Wind Load","Estimate wind force on a projected area using specified air density and force coefficient.",
    [field("Air density","kg/m³",1.225),field("Design wind speed at the surface","m/s",35),
      field("Projected area","m²",12),field("Overall force coefficient","ratio",1.3)],
    "q = ρv²/2; F = qCA",function(r,v,a,c){var q=r*v*v/2;return [result("Velocity pressure","Pa",q),result("Estimated wind force","kN",q*a*c/1000)];},
    "This is a force estimate. Use code-compliant site speed, exposure, gust and shape factors for design.");

  var volts=field("RMS voltage","V",230);
  var lineVolts=field("RMS line-to-line voltage","V",415);
  var amps=nonnegative("RMS line current","A",16);
  var pf=field("Power factor (lagging magnitude)","ratio",.85,"fractionPositive");
  var inputKW=nonnegative("Active electrical power","kW",15);
  var motorKW=nonnegative("Motor rated shaft output","kW",15);
  var motorEta=field("Motor efficiency","%",92,"percentPositive");
  var root3=Math.sqrt(3);
  add("13.01.01","ohms-law","Ohm's Law Calculator","Find voltage, current or resistance in a DC resistive circuit.",[
    mode("Find voltage",[nonnegative("Current","A",2),field("Resistance","Ω",12)],"V = IR",
      function(i,r){return [result("Voltage","V",i*r),result("Dissipation","W",i*i*r)];}),
    mode("Find current",[nonnegative("Voltage","V",24),field("Resistance","Ω",12)],"I = V/R",
      function(v,r){return [result("Current","A",v/r),result("Dissipation","W",v*v/r)];}),
    mode("Find resistance",[nonnegative("Voltage","V",24),field("Current","A",2)],"R = V/I",
      function(v,i){return [result("Resistance","Ω",v/i),result("Dissipation","W",v*i)];})
  ]);
  function acPower(v,i,f,k){
    var s=k*v*i/1000;
    return [result("Active power","kW",s*f),result("Apparent power","kVA",s),result("Lagging reactive power","kvar",s*Math.sqrt(1-f*f))];
  }
  calculator("13.01.02","single-phase-power","Single Phase Power","Find active, apparent and lagging reactive power.",
    [volts,amps,pf],"S = VI; P = S × PF; Q = S√(1−PF²)",function(v,i,f){return acPower(v,i,f,1);},
    "Reactive power assumes sinusoidal voltage and current.");
  calculator("13.01.03","three-phase-power","Three Phase Power","Find power for a balanced three-phase load.",
    [lineVolts,amps,pf],"S = √3 VLL I; P = S × PF; Q = S√(1−PF²)",
    function(v,i,f){return acPower(v,i,f,root3);},"Use line-to-line voltage and line current. Assumes a balanced sinusoidal load.");
  function motorCurrent(p,v,f,e,k){
    var input=p/(e/100);
    return [result("Estimated running current","A",1000*input/(k*v*f)),result("Electrical input at duty","kW",input)];
  }
  add("13.01.04","motor-current","Motor Current Calculator","Estimate motor running current from shaft power, efficiency and power factor.",[
    mode("Balanced three phase",[motorKW,lineVolts,pf,motorEta],"I = 1000Pshaft/(√3 VLL PF η)",function(p,v,f,e){return motorCurrent(p,v,f,e,root3);}),
    mode("Single phase",[motorKW,volts,pf,motorEta],"I = 1000Pshaft/(V PF η)",function(p,v,f,e){return motorCurrent(p,v,f,e,1);})
  ],"Use nameplate current for equipment and conductor selection. Starting current is excluded.");
  calculator("13.01.05","power-factor","Power Factor","Calculate power factor from active and apparent power.",
    [inputKW,field("Apparent power","kVA",18)],"PF = kW/kVA",
    function(p,s){
      if(p>s) throw new Error("Active power cannot exceed apparent power.");
      return [result("Power factor","ratio",p/s),result("Power factor","%",100*p/s)];
    });
  calculator("13.02.01","electrical-energy","Electrical Energy Consumption","Estimate electrical energy and cost for a load over an operating period.",
    [inputKW,nonnegative("Operating hours","h",8),field("Average load fraction","%",75,"fractionPercent"),
      nonnegative("Energy tariff","currency/kWh",.15)],"Energy = rated kW × hours × load fraction; cost = energy × tariff",
    function(p,h,f,r){var e=p*h*f/100;return [result("Electrical energy","kWh",e),result("Energy charge","currency",e*r)];},
    "Energy charge excludes demand charges, fixed charges and tax.");
  var cableLength=nonnegative("One-way route length","m",100);
  var conductorR=nonnegative("AC resistance per conductor","Ω/km",.6);
  var conductorX=nonnegative("Reactance per conductor","Ω/km",.08);
  function cableDrop(v,i,l,r,x,f,k){
    var drop=k*i*l/1000*(r*f+x*Math.sqrt(1-f*f));
    return [result("Approximate voltage drop","V",drop),result("Voltage drop","%",100*drop/v)];
  }
  add("13.02.02","cable-voltage-drop","Cable Voltage Drop Calculator","Estimate the drop along a cable from current and conductor impedance.",[
    mode("Balanced three phase",[lineVolts,amps,cableLength,conductorR,conductorX,pf],
      "ΔV ≈ √3IL(R cosφ + X sinφ)",function(v,i,l,r,x,f){return cableDrop(v,i,l,r,x,f,root3);}),
    mode("Two-wire single phase",[volts,amps,cableLength,conductorR,conductorX,pf],
      "ΔV ≈ 2IL(R cosφ + X sinφ)",function(v,i,l,r,x,f){return cableDrop(v,i,l,r,x,f,2);})
  ],"Use conductor impedance at operating temperature and one-way route length. Assumes lagging load. Ampacity and protection are separate checks.");
  var reserve=field("Sizing factor","ratio",1.25,"atLeastOne");
  function transformer(v,i,f,k){
    var demand=k*v*i/1000;
    return [result("Apparent load","kVA",demand),result("Minimum apparent capacity with factor","kVA",demand*f)];
  }
  add("13.02.03","transformer-capacity","Transformer Capacity Calculator","Estimate transformer apparent capacity for the entered RMS load.",[
    mode("Balanced three phase",[lineVolts,amps,reserve],"S = √3 VLL I/1000; target = S × sizing factor",
      function(v,i,f){return transformer(v,i,f,root3);}),
    mode("Single phase",[volts,amps,reserve],"S = VI/1000; target = S × sizing factor",
      function(v,i,f){return transformer(v,i,f,1);})
  ],"Screening capacity only. Verify harmonics, inrush, fault levels and supplier ratings.");
  calculator("13.02.04","power-factor-correction","Power Factor Correction","Estimate reactive compensation from the initial and target lagging power factors.",
    [inputKW,pf,field("Target power factor","ratio",.95,"fractionPositive")],"Qc = P[tan(acos(PFinitial))−tan(acos(PFtarget))]",
    function(p,a,b){
      if(b<a) throw new Error("Target power factor must be at least the initial power factor.");
      var q=p*(Math.tan(Math.acos(a))-Math.tan(Math.acos(b)));
      return [result("Estimated capacitive compensation","kvar",q),result("Apparent power before","kVA",p/a),
        result("Apparent power after","kVA",p/b)];
    },"Check harmonics, resonance, switching and variable load before specifying compensation equipment.");

  root.EngineeringTools = tools;
}(typeof module === "object" && module.exports ? module.exports : window));
