package com.industrialcalculation.hub;

public final class WeightForceConverterActivity extends LinearConverterActivity {
    @Override LinearUnit[] units() { return WeightForceUnit.values(); }
    @Override int initialUnit() { return WeightForceUnit.KILOGRAM.ordinal(); }
    @Override int title() { return R.string.weight_force_page_title; }
    @Override int summary() { return R.string.weight_force_summary; }
    @Override int valueLabel() { return R.string.weight_force_value_label; }
    @Override int resultsLabel() { return R.string.weight_force_results_label; }
    @Override int resultsContext() { return R.string.weight_force_results_context; }
    @Override int resultNote() { return R.string.weight_force_results_note; }
    @Override String guideAsset() { return "weight-force.txt"; }
}
