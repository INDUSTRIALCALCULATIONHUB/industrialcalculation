package com.industrialcalculation.hub;

enum TemperatureScale {
    CELSIUS("Degree Celsius (°C)"),
    FAHRENHEIT("Degree Fahrenheit (°F)"),
    KELVIN("Kelvin (K)"),
    RANKINE("Degree Rankine (°R)");

    private final String label;

    TemperatureScale(String label) {
        this.label = label;
    }

    double toCelsius(double value) {
        return switch (this) {
            case CELSIUS -> value;
            case FAHRENHEIT -> (value - 32) * 5 / 9;
            case KELVIN -> value - 273.15;
            case RANKINE -> (value - 491.67) * 5 / 9;
        };
    }

    double fromCelsius(double value) {
        return switch (this) {
            case CELSIUS -> value;
            case FAHRENHEIT -> value * 9 / 5 + 32;
            case KELVIN -> value + 273.15;
            case RANKINE -> (value + 273.15) * 9 / 5;
        };
    }

    @Override public String toString() { return label; }
}
