package com.industrialcalculation.hub;

interface LinearUnit {
    double baseFactor();

    default String resultLabel() {
        return toString();
    }

    default double convert(double value, LinearUnit target) {
        return value * baseFactor() / target.baseFactor();
    }
}
