package com.industrialcalculation.hub;

enum LengthUnit implements LinearUnit {
    MICROMETRE("Micrometre (µm)", 0.000001),
    MILLIMETRE("Millimetre (mm)", 0.001),
    CENTIMETRE("Centimetre (cm)", 0.01),
    METRE("Metre (m)", 1),
    KILOMETRE("Kilometre (km)", 1000),
    INCH("Inch (in)", 0.0254),
    FOOT("Foot (ft)", 0.3048),
    YARD("Yard (yd)", 0.9144),
    MILE("Mile (mi)", 1609.344),
    NAUTICAL_MILE("Nautical Mile (nmi)", 1852);

    private final String label;
    private final double metres;

    LengthUnit(String label, double metres) {
        this.label = label;
        this.metres = metres;
    }

    @Override public double baseFactor() { return metres; }
    @Override public String toString() { return label; }
}
