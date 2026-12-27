package com.industrialcalculation.hub;

import android.icu.text.DecimalFormat;

public final class PressureConverterActivity extends LinearConverterActivity {
    @Override LinearUnit[] units() { return PressureUnit.values(); }
    @Override int title() { return R.string.pressure_page_title; }
    @Override int summary() { return R.string.pressure_summary; }
    @Override int valueLabel() { return R.string.pressure_value_label; }
    @Override int resultsLabel() { return R.string.pressure_results_label; }
    @Override int resultsContext() { return R.string.pressure_results_context; }
    @Override int resultNote() { return R.string.pressure_results_note; }
    @Override int inputHint() { return R.string.pressure_input_hint; }
    @Override String guideAsset() { return "pressure.txt"; }
    @Override double scientificLowerLimit() { return 1e-4; }
    @Override int scientificDecimals() { return 5; }
    @Override Number roundForDisplay(double value) { return value; }
    @Override void configureOutputFormat(DecimalFormat format) {
        format.setMaximumFractionDigits(6);
    }
}
