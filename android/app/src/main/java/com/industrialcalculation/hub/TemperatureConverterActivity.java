package com.industrialcalculation.hub;

public final class TemperatureConverterActivity extends ConverterActivity<TemperatureScale> {
    @Override TemperatureScale[] units() { return TemperatureScale.values(); }
    @Override int title() { return R.string.temperature_page_title; }
    @Override int summary() { return R.string.temperature_summary; }
    @Override int valueLabel() { return R.string.temperature_value_label; }
    @Override int inputUnitLabel() { return R.string.temperature_unit_label; }
    @Override int inputNote() { return R.string.temperature_input_note; }
    @Override int resultsLabel() { return R.string.temperature_results_label; }
    @Override int resultsContext() { return R.string.temperature_results_context; }
    @Override int resultNote() { return R.string.temperature_results_note; }
    @Override String guideAsset() { return "temperature.txt"; }

    @Override
    int validationMessage(double value, TemperatureScale source) {
        return source.toCelsius(value) < -273.15 ? R.string.temperature_below_absolute_zero : 0;
    }

    @Override
    double convert(double value, TemperatureScale source, TemperatureScale target) {
        return target.fromCelsius(source.toCelsius(value));
    }
}
