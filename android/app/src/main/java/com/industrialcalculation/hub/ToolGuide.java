package com.industrialcalculation.hub;

import android.content.Context;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

final class ToolGuide {
    private ToolGuide() {}

    static void addTo(LinearLayout content, String asset) {
        Context context = content.getContext();
        TextView text = new TextView(context);
        text.setTextSize(15);
        text.setTextColor(context.getColor(R.color.ink));
        text.setVisibility(View.GONE);
        Button toggle = new Button(context, null, android.R.attr.borderlessButtonStyle);
        toggle.setText(R.string.show_tool_guide);
        toggle.setAllCaps(false);
        toggle.setOnClickListener(view -> {
            boolean open = text.getVisibility() == View.GONE;
            if (open && text.length() == 0) {
                text.setText(read(context, asset));
            }
            text.setVisibility(open ? View.VISIBLE : View.GONE);
            toggle.setText(open ? R.string.hide_tool_guide : R.string.show_tool_guide);
        });
        content.addView(toggle);
        content.addView(text);
    }

    private static String read(Context context, String asset) {
        StringBuilder guide = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(
                context.getAssets().open("tool-guides/" + asset), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                guide.append(line).append('\n');
            }
            return guide.toString();
        } catch (IOException exception) {
            return context.getString(R.string.tool_guide_unavailable);
        }
    }
}
