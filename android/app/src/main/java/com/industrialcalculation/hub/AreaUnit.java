package com.industrialcalculation.hub;

enum AreaUnit {
    SQUARE_METRE("Square metre (m²)", 1),
    SQUARE_FOOT("Square foot (ft²)", 0.09290304),
    SQUARE_INCH("Square inch (in²)", 0.00064516),
    SQUARE_YARD("Square yard (yd²)", 0.83612736),
    SQUARE_CENTIMETRE("Square centimetre (cm²)", 0.0001),
    SQUARE_MILLIMETRE("Square millimetre (mm²)", 0.000001),
    SQUARE_KILOMETRE("Square kilometre (km²)", 1000000),
    SQUARE_MILE("Square mile (mi²)", 2589988.110336),
    ACRE("Acre", 4046.8564224),
    HECTARE("Hectare", 10000);

    private final String label;
    private final double squareMetres;

    AreaUnit(String label, double squareMetres) {
        this.label = label;
        this.squareMetres = squareMetres;
    }

    double convert(double value, AreaUnit target) {
        return value * squareMetres / target.squareMetres;
    }

    @Override
    public String toString() {
        return label;
    }
}
