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
    }
}
