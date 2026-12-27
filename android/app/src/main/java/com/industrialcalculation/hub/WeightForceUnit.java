package com.industrialcalculation.hub;

enum WeightForceUnit implements LinearUnit {
    MILLIGRAM("Milligram mass (mg)", 0.00000980665),
    GRAM("Gram mass (g)", 0.00980665),
    KILOGRAM("Kilogram mass (kg)", 9.80665),
    TONNE("Metric tonne mass (t)", 9806.65),
    POUND_FORCE("Pound-force (lbf)", 4.4482216152605),
    OUNCE_FORCE("Ounce-force (ozf)", 0.27801385095378125),
    NEWTON("Newton force (N)", 1),
    KILONEWTON("Kilonewton force (kN)", 1000),
    KILOGRAM_FORCE("Kilogram-force (kgf)", 9.80665),
    TONNE_FORCE("Tonne-force (tf)", 9806.65);

    private final String label;
    private final double newtons;

    WeightForceUnit(String label, double newtons) {
        this.label = label;
        this.newtons = newtons;
    }

    @Override public double baseFactor() { return newtons; }
    @Override public String toString() { return label; }
}
