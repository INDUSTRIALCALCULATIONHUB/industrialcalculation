package com.industrialcalculation.hub;

enum PressureUnit implements LinearUnit {
    PASCAL("Pascal (Pa)", 1),
    KILOPASCAL("Kilopascal (kPa)", 1000),
    MEGAPASCAL("Megapascal (MPa)", 1000000),
    BAR("Bar", 100000, "Bar (bar)"),
    MILLIBAR("Millibar (mbar)", 100),
    ATMOSPHERE("Standard Atmosphere (atm)", 101325),
    PSI("Pound per Square Inch (psi)", 6894.757293168),
    KGF_CM2("Kilogram-force per square centimetre (kgf/cm²)", 98066.5),
    MM_WATER("Millimetre Water Column (mmWC)", 9.80665, "Millimetre water column (mmWC)"),
    M_WATER("Metre Water Column (mWC)", 9806.65, "Metre water column (mWC)"),
    MM_MERCURY("Millimetre of Mercury (mmHg)", 133.322387415, "Millimetre of mercury, 0 °C (mmHg)"),
    TORR("Torr", 133.322368421, "Torr (Torr)");

    private final String label;
    private final double pascals;
    private final String resultLabel;

    PressureUnit(String label, double pascals) {
        this(label, pascals, label);
    }

    PressureUnit(String label, double pascals, String resultLabel) {
        this.label = label;
        this.pascals = pascals;
        this.resultLabel = resultLabel;
    }

    @Override public double baseFactor() { return pascals; }
    @Override public String resultLabel() { return resultLabel; }
    @Override public String toString() { return label; }
}
