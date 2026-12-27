package com.industrialcalculation.hub;

abstract class LinearConverterActivity extends ConverterActivity<LinearUnit> {
    @Override
    double convert(double value, LinearUnit source, LinearUnit target) {
        return source.convert(value, target);
    }

    @Override
    String resultLabel(LinearUnit unit) {
        return unit.resultLabel();
    }
}
