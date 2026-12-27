package com.industrialcalculation.hub;

enum AreaUnit implements LinearUnit {
    SQUARE_METRE("Square Metre (m²)", 1),
    SQUARE_FOOT("Square Foot (ft²)", 0.09290304),
    SQUARE_INCH("Square Inch (in²)", 0.00064516),
    SQUARE_YARD("Square Yard (yd²)", 0.83612736),
    SQUARE_CENTIMETRE("Square Centimetre (cm²)", 0.0001),
    SQUARE_MILLIMETRE("Square Millimetre (mm²)", 0.000001),
    SQUARE_KILOMETRE("Square Kilometre (km²)", 1000000),
    SQUARE_MILE("Square Mile (mi²)", 2589988.110336),
    ACRE("Acre", 4046.8564224),
    HECTARE("Hectare", 10000);

    private final String label;
    private final double squareMetres;

    AreaUnit(String label, double squareMetres) {
        this.label = label;
        this.squareMetres = squareMetres;
    }

    @Override
    public double baseFactor() {
        return squareMetres;
    }

    @Override
    public String toString() {
        return label;
    }
}
