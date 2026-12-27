package com.industrialcalculation.hub;

public final class LengthConverterActivity extends LinearConverterActivity {
    @Override LinearUnit[] units() { return LengthUnit.values(); }
    @Override int title() { return R.string.length_page_title; }
    @Override int summary() { return R.string.length_summary; }
    @Override int valueLabel() { return R.string.length_value_label; }
    @Override int resultsLabel() { return R.string.length_results_label; }
    @Override int resultsContext() { return R.string.length_results_context; }
    @Override String guideAsset() { return "length.txt"; }
    @Override int initialUnit() { return 2; }
    @Override LinearUnit[] inputUnits() {
        return new LengthUnit[] { LengthUnit.MILLIMETRE, LengthUnit.CENTIMETRE, LengthUnit.METRE,
                LengthUnit.KILOMETRE, LengthUnit.INCH, LengthUnit.FOOT, LengthUnit.YARD,
                LengthUnit.MILE, LengthUnit.NAUTICAL_MILE, LengthUnit.MICROMETRE };
    }
}
