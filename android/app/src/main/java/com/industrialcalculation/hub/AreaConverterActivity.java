package com.industrialcalculation.hub;

public final class AreaConverterActivity extends LinearConverterActivity {
    @Override LinearUnit[] units() { return AreaUnit.values(); }
    @Override int title() { return R.string.area_page_title; }
    @Override int summary() { return R.string.area_summary; }
    @Override int valueLabel() { return R.string.area_value_label; }
    @Override int resultsLabel() { return R.string.area_results_label; }
    @Override int resultsContext() { return R.string.area_results_context; }
    @Override String guideAsset() { return "area.txt"; }
}
