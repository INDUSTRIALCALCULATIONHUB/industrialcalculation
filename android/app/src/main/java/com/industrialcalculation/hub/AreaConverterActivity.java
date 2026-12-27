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

import java.text.ParsePosition;
import java.util.Locale;

public final class AreaConverterActivity extends Activity {
    private static final int INK = 0xff123047;
    private static final AreaUnit[] UNITS = AreaUnit.values();
    private final TextView[] equivalents = new TextView[UNITS.length];
    private EditText input;
    private Spinner inputUnit;
    private LinearLayout results;
    private DecimalFormat inputFormat;
    private DecimalFormat outputFormat;
    private Locale locale;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        locale = getResources().getConfiguration().getLocales().get(0);
        inputFormat = (DecimalFormat) NumberFormat.getNumberInstance(locale);
        inputFormat.setGroupingUsed(false);
        outputFormat = (DecimalFormat) NumberFormat.getNumberInstance(locale);
        outputFormat.setMaximumSignificantDigits(7);
        outputFormat.setSignificantDigitsUsed(true);

        ScrollView scroll = new ScrollView(this);
        scroll.setBackgroundColor(0xfff5f8fa);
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
        addText(content, getString(R.string.area_converter_title), 30);

        addText(content, "Area value", 16).setLabelFor(R.id.area_value);
        input = new EditText(this);
        input.setId(R.id.area_value);
        input.setSingleLine(true);
        input.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL
                | InputType.TYPE_NUMBER_FLAG_SIGNED);
        input.setHint("Example: 100");
        input.setMinHeight(dp(48));
        content.addView(input);

        addText(content, "Input unit", 16).setLabelFor(R.id.area_unit);
        inputUnit = new Spinner(this, Spinner.MODE_DIALOG);
        inputUnit.setId(R.id.area_unit);
        inputUnit.setPrompt("Select input unit");
        inputUnit.setMinimumHeight(dp(48));
        ArrayAdapter<AreaUnit> adapter = new ArrayAdapter<>(this,
                android.R.layout.simple_spinner_item, UNITS);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        inputUnit.setAdapter(adapter);
        content.addView(inputUnit, LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT);

        results = new LinearLayout(this);
        results.setOrientation(LinearLayout.VERTICAL);
        content.addView(results);
        addText(results, "Equivalent areas", 20);
        for (int i = 0; i < UNITS.length; i++) {
            LinearLayout row = new LinearLayout(this);
            row.setGravity(Gravity.CENTER_VERTICAL);
            row.setPadding(0, dp(6), 0, dp(6));
            results.addView(row);
            TextView unit = textView(UNITS[i].toString(), 16);
            row.addView(unit, new LinearLayout.LayoutParams(0,
                    LinearLayout.LayoutParams.WRAP_CONTENT, 1));
            equivalents[i] = textView("", 16);
            equivalents[i].setGravity(Gravity.END);
            row.addView(equivalents[i], new LinearLayout.LayoutParams(0,
                    LinearLayout.LayoutParams.WRAP_CONTENT, 1));
        }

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
        boolean valid = parsed != null && position.getIndex() == entered.length()
                && Double.isFinite(parsed.doubleValue());
        results.setVisibility(valid ? View.VISIBLE : View.GONE);
        if (!valid) {
            return;
        }
        AreaUnit source = (AreaUnit) inputUnit.getSelectedItem();
        for (int i = 0; i < UNITS.length; i++) {
            equivalents[i].setText(format(source.convert(parsed.doubleValue(), UNITS[i])));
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
        if (magnitude >= 1e9 || magnitude < 1e-6) {
            return String.format(locale, "%.6e", value);
        }
        return outputFormat.format(value);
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
        view.setTextColor(INK);
        view.setTextSize(size);
        return view;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }
}
