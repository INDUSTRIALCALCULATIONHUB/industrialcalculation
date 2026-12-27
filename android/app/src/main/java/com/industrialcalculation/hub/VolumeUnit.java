package com.industrialcalculation.hub;

enum VolumeUnit implements LinearUnit {
    CUBIC_MILLIMETRE("Cubic Millimetre (mm³)", 0.000000001),
    CUBIC_CENTIMETRE("Cubic Centimetre (cm³)", 0.000001),
    MILLILITRE("Millilitre (mL)", 0.000001),
    LITRE("Litre (L)", 0.001),
    CUBIC_METRE("Cubic Metre (m³)", 1),
    CUBIC_INCH("Cubic Inch (in³)", 0.000016387064),
    CUBIC_FOOT("Cubic Foot (ft³)", 0.028316846592),
    CUBIC_YARD("Cubic Yard (yd³)", 0.764554857984),
    US_GALLON("US Gallon (gal)", 0.003785411784),
    IMPERIAL_GALLON("Imperial Gallon (UK gal)", 0.00454609),
    PETROLEUM_BARREL("US petroleum barrel (bbl)", 0.158987294928);

    private final String label;
    private final double cubicMetres;

    VolumeUnit(String label, double cubicMetres) {
        this.label = label;
        this.cubicMetres = cubicMetres;
    }

    @Override public double baseFactor() { return cubicMetres; }
    @Override public String toString() { return label; }
}
