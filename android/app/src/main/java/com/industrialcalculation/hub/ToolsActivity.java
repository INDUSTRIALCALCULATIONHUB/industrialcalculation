package com.industrialcalculation.hub;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;

public final class ToolsActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        setContentView(R.layout.activity_tools);
        findViewById(R.id.open_air_density).setOnClickListener(view ->
                startActivity(new Intent(this, AirDensityActivity.class)));
        findViewById(R.id.open_area_converter).setOnClickListener(view ->
                startActivity(new Intent(this, AreaConverterActivity.class)));
        findViewById(R.id.open_length_converter).setOnClickListener(view ->
                startActivity(new Intent(this, LengthConverterActivity.class)));
        findViewById(R.id.open_pressure_converter).setOnClickListener(view ->
                startActivity(new Intent(this, PressureConverterActivity.class)));
        findViewById(R.id.open_temperature_converter).setOnClickListener(view ->
                startActivity(new Intent(this, TemperatureConverterActivity.class)));
        findViewById(R.id.open_volume_converter).setOnClickListener(view ->
                startActivity(new Intent(this, VolumeConverterActivity.class)));
        findViewById(R.id.open_weight_force_converter).setOnClickListener(view ->
                startActivity(new Intent(this, WeightForceConverterActivity.class)));
    }
}
