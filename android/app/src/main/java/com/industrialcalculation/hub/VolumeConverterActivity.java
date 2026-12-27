package com.industrialcalculation.hub;

public final class VolumeConverterActivity extends LinearConverterActivity {
    @Override LinearUnit[] units() { return VolumeUnit.values(); }
    @Override int initialUnit() { return VolumeUnit.CUBIC_METRE.ordinal(); }
    @Override int title() { return R.string.volume_page_title; }
    @Override int summary() { return R.string.volume_summary; }
    @Override int valueLabel() { return R.string.volume_value_label; }
    @Override int inputUnitLabel() { return R.string.volume_unit_label; }
    @Override int inputHint() { return R.string.volume_input_hint; }
    @Override int resultsLabel() { return R.string.volume_results_label; }
    @Override int resultsContext() { return R.string.volume_results_context; }
    @Override int resultNote() { return R.string.volume_results_note; }
    @Override String guideAsset() { return "volume.txt"; }
}
