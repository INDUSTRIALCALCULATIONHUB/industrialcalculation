package com.industrialcalculation.hub;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class ToolsActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String SITE_HOST = "industrialcalculation.com";
    private static final String HOME_PAGE = "https://" + ASSET_HOST + "/calculator-tools.html";

    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout content = new FrameLayout(this);
        content.setBackgroundColor(getColor(R.color.cloud));
        int systemUi = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) {
            systemUi |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        } else {
            getWindow().setNavigationBarColor(getColor(R.color.ink));
        }
        getWindow().getDecorView().setSystemUiVisibility(systemUi);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            content.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets safeArea = insets.getInsetsIgnoringVisibility(
                        android.view.WindowInsets.Type.systemBars()
                                | android.view.WindowInsets.Type.displayCutout());
                int keyboard = insets.getInsets(android.view.WindowInsets.Type.ime()).bottom;
                view.setPadding(safeArea.left, safeArea.top, safeArea.right,
                        Math.max(safeArea.bottom, keyboard));
                return android.view.WindowInsets.CONSUMED;
            });
        }
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.cloud));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setUseWideViewPort(true);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                return isLocal(uri) ? readAsset(uri.getPath()) : emptyResponse(403, "Forbidden");
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!request.isForMainFrame()) {
                    return true;
                }
                if (isLocal(uri)) {
                    String path = uri.getPath();
                    if ("/index.html".equals(path)
                            && (uri.getFragment() == null || "tools".equals(uri.getFragment()))) {
                        view.loadUrl(HOME_PAGE);
                        return true;
                    }
                    if (isBundledPage(path)) {
                        return false;
                    }
                    uri = uri.buildUpon().encodedAuthority(SITE_HOST).build();
                }
                if (request.hasGesture() && ("https".equals(uri.getScheme())
                        || "http".equals(uri.getScheme()) || "mailto".equals(uri.getScheme()))) {
                    openInBrowser(uri);
                }
                return true;
            }
        });
        content.addView(web, new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(content);
        content.requestApplyInsets();
        if (state == null || web.restoreState(state) == null) {
            web.loadUrl(HOME_PAGE);
        }
    }

    private static boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && ASSET_HOST.equals(uri.getEncodedAuthority());
    }

    private static boolean isBundledPage(String path) {
        return path != null && switch (path) {
            case "/calculator-tools.html", "/air-density.html", "/area-conversion.html",
                    "/length-conversion.html", "/pressure-conversion.html",
                    "/temperature-conversion.html", "/volume-conversion.html",
                    "/weight-conversion.html", "/android-privacy.html" -> true;
            default -> false;
        };
    }

    private WebResourceResponse readAsset(String path) {
        if (path == null || !path.matches("/[A-Za-z0-9_./-]+") || path.contains("..")) {
            return emptyResponse(404, "Not Found");
        }
        String mime = switch (path.substring(path.lastIndexOf('.') + 1)) {
            case "html" -> "text/html";
            case "css" -> "text/css";
            case "js" -> "application/javascript";
            case "svg" -> "image/svg+xml";
            case "png" -> "image/png";
            case "ttf" -> "font/ttf";
            default -> "application/octet-stream";
        };
        try {
            boolean binary = mime.equals("image/png") || mime.equals("font/ttf");
            return new WebResourceResponse(mime, binary ? null : "UTF-8",
                    getAssets().open(path.substring(1)));
        } catch (IOException exception) {
            return emptyResponse(404, "Not Found");
        }
    }

    private static WebResourceResponse emptyResponse(int status, String reason) {
        return new WebResourceResponse("text/plain", "UTF-8", status, reason,
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private void openInBrowser(Uri uri) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException exception) {
            Toast.makeText(this, R.string.browser_unavailable, Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) {
            web.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        setContentView(new View(this));
        web.destroy();
        super.onDestroy();
    }
}
