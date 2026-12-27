package com.industrialcalculation.hub;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.View;
import android.widget.EditText;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.text.NumberFormat;
import java.text.ParsePosition;

public final class AirDensityActivity extends Activity {
    private NumberFormat numbers;
    private EditText altitude;
    private EditText temperature;
    private TextView result;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        numbers = NumberFormat.getNumberInstance(getResources().getConfiguration().getLocales().get(0));
        numbers.setGroupingUsed(false);
        numbers.setMinimumFractionDigits(3);
        numbers.setMaximumFractionDigits(3);

        ScrollView scroll = new ScrollView(this);
        scroll.setFillViewport(true);
        scroll.setBackgroundColor(getColor(R.color.cloud));
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        scroll.setOnApplyWindowInsetsListener((view, insets) -> {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets safeArea = insets.getInsets(
                        android.view.WindowInsets.Type.systemBars()
                                | android.view.WindowInsets.Type.displayCutout()
                                | android.view.WindowInsets.Type.ime());
                view.setPadding(safeArea.left, safeArea.top, safeArea.right, safeArea.bottom);
            }
            return insets;
        });
        LinearLayout content = new LinearLayout(this);
        content.setOrientation(LinearLayout.VERTICAL);
        content.setPadding(dp(24), dp(20), dp(24), dp(24));
        content.setFocusableInTouchMode(true);
        scroll.addView(content);

        Button back = new Button(this, null, android.R.attr.borderlessButtonStyle);
        back.setText(R.string.all_tools);
        back.setAllCaps(false);
        back.setOnClickListener(view -> finish());
        content.addView(back);
        addText(content, getString(R.string.air_density_title), 30, getColor(R.color.ink));
        addText(content, "Estimate dry-air density from site altitude and air temperature using an International Standard Atmosphere method. Use it for preliminary HVAC, ventilation, fan, combustion and industrial-air-system checks.", 16, getColor(R.color.muted));
        addText(content, "Enter the site altitude and actual air temperature. The calculator updates the estimated density of dry air in kilograms per cubic metre.", 16, getColor(R.color.muted));
        altitude = addField(content, "Altitude Above Sea Level (m)", "Example: 500", 1, false);
        temperature = addField(content, "Air Temperature (°C)", "Example: 25", 2, true);
        addText(content, "Air Density", 16, getColor(R.color.ink));
        result = addText(content, "", 26, getColor(R.color.ink));
        result.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
        addText(content, "Calculation Method: International Standard Atmosphere (ISA)", 14, getColor(R.color.muted));
        ToolGuide.addTo(content, "air-density.txt");
        Button privacy = new Button(this, null, android.R.attr.borderlessButtonStyle);
        privacy.setText("Privacy policy");
        privacy.setOnClickListener(view -> {
            Intent browser = new Intent(Intent.ACTION_VIEW,
                    Uri.parse("https://industrialcalculation.com/android-privacy.html"));
            try {
                startActivity(browser);
            } catch (ActivityNotFoundException exception) {
                Toast.makeText(this, "Open industrialcalculation.com/android-privacy.html in a browser.",
                        Toast.LENGTH_LONG).show();
            }
        });
        content.addView(privacy);

        TextWatcher calculateOnEdit = new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {
                updateResult();
            }
            @Override public void afterTextChanged(Editable text) {}
        };
        altitude.addTextChangedListener(calculateOnEdit);
        temperature.addTextChangedListener(calculateOnEdit);
        updateResult();
        setContentView(scroll);
        content.requestFocus();
    }

    private void updateResult() {
        Double metres = readNumber(altitude);
        Double celsius = readNumber(temperature);
        boolean altitudeError = showError(altitude, metres, AirDensity.MIN_ALTITUDE,
                AirDensity.MAX_ALTITUDE, "Enter an altitude from 0 to 11,000 m.");
        boolean temperatureError = showError(temperature, celsius, AirDensity.MIN_TEMPERATURE,
                AirDensity.MAX_TEMPERATURE, "Enter a temperature from −50 to 60 °C.");
        if (altitudeError || temperatureError) {
            result.setText("Check the highlighted inputs.");
        } else if (metres == null || celsius == null) {
            result.setText("Enter both values");
        } else {
            result.setText(numbers.format(AirDensity.kilogramsPerCubicMetre(metres, celsius)) + " kg/m³");
        }
    }

    private Double readNumber(EditText field) {
        String value = field.getText().toString().trim();
        ParsePosition position = new ParsePosition(0);
        Number parsed = numbers.parse(value, position);
        return parsed != null && position.getIndex() == value.length() ? parsed.doubleValue() : null;
    }

    private boolean showError(EditText field, Double value, double min, double max, String message) {
        boolean invalid = field.length() > 0
                && (value == null || value.isNaN() || value < min || value > max);
        field.setError(invalid ? message : null);
        return invalid;
    }

    private EditText addField(LinearLayout content, String label, String hint, int id, boolean signed) {
        TextView title = addText(content, label, 16, getColor(R.color.ink));
        title.setLabelFor(id);
        EditText field = new EditText(this);
        field.setId(id);
        field.setSingleLine(true);
        field.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL
                | (signed ? InputType.TYPE_NUMBER_FLAG_SIGNED : 0));
        field.setMinHeight(dp(52));
        field.setHint(hint);
        content.addView(field, LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        return field;
    }

    private TextView addText(LinearLayout content, String text, int size, int color) {
        TextView view = new TextView(this);
        view.setText(text);
        view.setTextSize(size);
        view.setTextColor(color);
        LinearLayout.LayoutParams layout = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        layout.topMargin = dp(12);
        content.addView(view, layout);
        return view;
    }

    private int dp(int size) {
        return Math.round(size * getResources().getDisplayMetrics().density);
    }
}
