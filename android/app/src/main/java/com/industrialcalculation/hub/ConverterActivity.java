package com.industrialcalculation.hub;

import android.app.Activity;
import android.icu.text.DecimalFormat;
import android.icu.text.NumberFormat;
import android.os.Bundle;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.Gravity;
import android.view.View;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.TextView;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.text.ParsePosition;
import java.util.Locale;

abstract class ConverterActivity<Unit> extends Activity {
    private static final MathContext WEBSITE_PRECISION = new MathContext(7, RoundingMode.HALF_UP);
    private Unit[] units;
    private Unit[] selectableUnits;
    private TextView[] equivalents;
    private EditText input;
    private Spinner inputUnit;
    private LinearLayout results;
    private TextView validation;
    private DecimalFormat inputFormat;
    private DecimalFormat outputFormat;

    abstract Unit[] units();
    abstract double convert(double value, Unit source, Unit target);
    abstract int title();
    abstract int summary();
    abstract int valueLabel();
    abstract int resultsLabel();
    abstract int resultsContext();
    abstract String guideAsset();

    int initialUnit() { return 0; }
    Unit[] inputUnits() { return units; }
    String resultLabel(Unit unit) { return unit.toString(); }
    int validationMessage(double value, Unit source) { return 0; }
    int inputNote() { return 0; }
    int inputUnitLabel() { return R.string.converter_input_unit; }
    int inputHint() { return R.string.converter_input_hint; }
    int resultNote() { return 0; }
    double scientificLowerLimit() { return 1e-6; }
    int scientificDecimals() { return 6; }

    void configureOutputFormat(DecimalFormat format) {
        format.setMaximumFractionDigits(12);
    }

    Number roundForDisplay(double value) {
        return BigDecimal.valueOf(value).round(WEBSITE_PRECISION);
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        units = units();
        selectableUnits = inputUnits();
        equivalents = new TextView[units.length];
        Locale locale = getResources().getConfiguration().getLocales().get(0);
        inputFormat = (DecimalFormat) NumberFormat.getNumberInstance(locale);
        inputFormat.setGroupingUsed(false);
        outputFormat = (DecimalFormat) NumberFormat.getNumberInstance(locale);
        outputFormat.setRoundingMode(RoundingMode.HALF_UP.ordinal());
        configureOutputFormat(outputFormat);

        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(getColor(R.color.cloud));
        scroll.setFitsSystemWindows(true);
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(24), dp(16), dp(24), dp(24));
        content.setFocusableInTouchMode(true);
        scroll.addView(content);

        Button back = new Button(this, null, android.R.attr.borderlessButtonStyle);
        back.setText(R.string.all_tools);
        back.setAllCaps(false);
        back.setOnClickListener(view -> finish());
        content.addView(back);
        addText(content, getString(title()), 30);
        addText(content, getString(summary()), 16);
        addText(content, getString(R.string.converter_guidance), 14);

        addText(content, getString(valueLabel()), 16).setLabelFor(R.id.area_value);
        input = new EditText(this);
        input.setId(R.id.area_value);
        input.setSingleLine(true);
        input.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL
                | InputType.TYPE_NUMBER_FLAG_SIGNED);
        input.setHint(inputHint());
        input.setMinHeight(dp(48));
        content.addView(input);

        addText(content, getString(inputUnitLabel()), 16).setLabelFor(R.id.area_unit);
        inputUnit = new Spinner(this, Spinner.MODE_DIALOG);
        inputUnit.setId(R.id.area_unit);
        inputUnit.setPrompt("Select input unit");
        inputUnit.setMinimumHeight(dp(48));
        ArrayAdapter<Unit> adapter = new ArrayAdapter<>(this,
                R.layout.converter_unit_selected, selectableUnits);
        adapter.setDropDownViewResource(R.layout.converter_unit_option);
        inputUnit.setAdapter(adapter);
        inputUnit.setSelection(initialUnit());
        content.addView(inputUnit, LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT);

        if (inputNote() != 0) {
            addText(content, getString(inputNote()), 14);
        }
        validation = addText(content, "", 16);
        validation.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        validation.setVisibility(View.GONE);
        results = new LinearLayout(this);
        results.setOrientation(LinearLayout.VERTICAL);
        content.addView(results);
        addText(results, getString(resultsLabel()), 20);
        addText(results, getString(resultsContext()), 14);
        for (int i = 0; i < units.length; i++) {
            LinearLayout row = new LinearLayout(this);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setBackgroundColor(getColor(R.color.surface));
            row.setPadding(dp(8), dp(6), dp(8), dp(6));
            results.addView(row);
            TextView unit = textView(resultLabel(units[i]), 16);
            row.addView(unit, new LinearLayout.LayoutParams(0,
                    LinearLayout.LayoutParams.WRAP_CONTENT, 2));
            equivalents[i] = textView("", 16);
            equivalents[i].setGravity(Gravity.END);
            row.addView(equivalents[i], new LinearLayout.LayoutParams(0,
                    LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        }
        addText(results, getString(R.string.converter_precision), 14);
        if (resultNote() != 0) {
            addText(results, getString(resultNote()), 14);
        }
        ToolGuide.addTo(content, guideAsset());

        input.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {
                updateResults();
            }
            @Override public void afterTextChanged(Editable text) {}
        });
        inputUnit.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                updateResults();
            }
            @Override public void onNothingSelected(AdapterView<?> parent) {
                results.setVisibility(View.GONE);
                validation.setVisibility(View.GONE);
            }
        });
        updateResults();
        setContentView(scroll);
        content.requestFocus();
    }

    private void updateResults() {
        String entered = input.getText().toString().trim();
        ParsePosition position = new ParsePosition(0);
        Number parsed = inputFormat.parse(entered, position);
        int selection = inputUnit.getSelectedItemPosition();
        boolean valid = selection >= 0 && parsed != null && position.getIndex() == entered.length()
                && Double.isFinite(parsed.doubleValue());
        Unit source = valid ? selectableUnits[selection] : null;
        int message = valid ? validationMessage(parsed.doubleValue(), source) : 0;
        validation.setVisibility(message != 0 ? View.VISIBLE : View.GONE);
        if (message != 0) {
            validation.setText(message);
        }
        boolean showResults = valid && message == 0;
        results.setVisibility(showResults ? View.VISIBLE : View.GONE);
        if (!showResults) {
            return;
        }
        for (int i = 0; i < units.length; i++) {
            equivalents[i].setText(format(convert(parsed.doubleValue(), source, units[i])));
        }
    }

    private String format(double value) {
        if (!Double.isFinite(value)) {
            return "—";
        }
        double magnitude = Math.abs(value);
        if (magnitude == 0) {
            return "0";
        }
        if (magnitude >= 1e9 || magnitude < scientificLowerLimit()) {
            return String.format(Locale.ROOT, "%." + scientificDecimals() + "e", value)
                    .replaceFirst("e([+-])0+(?=\\d)", "e$1");
        }
        return outputFormat.format(roundForDisplay(value));
    }

    private TextView addText(LinearLayout content, String text, int size) {
        TextView view = textView(text, size);
        LinearLayout.LayoutParams layout = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        layout.topMargin = dp(12);
        content.addView(view, layout);
        return view;
    }

    private TextView textView(String text, int size) {
        TextView view = new TextView(this);
        view.setText(text);
        view.setTextColor(getColor(R.color.ink));
        view.setTextSize(size);
        return view;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
