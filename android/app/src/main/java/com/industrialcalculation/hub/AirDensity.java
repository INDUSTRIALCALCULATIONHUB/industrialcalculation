package com.industrialcalculation.hub;

final class AirDensity {
    static final double MIN_ALTITUDE = 0;
    static final double MAX_ALTITUDE = 11000;
    static final double MIN_TEMPERATURE = -50;
    static final double MAX_TEMPERATURE = 60;

    private AirDensity() {}

    static double kilogramsPerCubicMetre(double altitude, double temperature) {
        double seaLevelPressure = 101325;
        double seaLevelTemperature = 288.15;
        double lapseRate = 0.0065;
        double gravity = 9.80665;
        double gasConstant = 287.058;
        double standardTemperature = seaLevelTemperature - lapseRate * altitude;
        double exponent = gravity / (gasConstant * lapseRate);
        double pressure = seaLevelPressure
                * Math.pow(standardTemperature / seaLevelTemperature, exponent);
        return pressure / (gasConstant * (temperature + 273.15));
    }
}
