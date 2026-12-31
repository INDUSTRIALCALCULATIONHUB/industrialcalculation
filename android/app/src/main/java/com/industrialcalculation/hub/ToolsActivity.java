package com.industrialcalculation.hub;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintManager;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

public final class ToolsActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String SITE_HOST = "industrialcalculation.com";
    private static final String HOME_PAGE = "https://" + ASSET_HOST + "/calculator-tools.html";
    private static final int SAVE_DOCUMENT = 40;
    private static final int MAX_EXPORT_SIZE = 2 * 1024 * 1024;

    private WebView web;
    private File pendingExport;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) {
            String pendingName = state.getString("pendingExport");
            if (pendingName != null && pendingName.matches("tool-export-[0-9]+\\.(dxf|csv)")) {
                pendingExport = new File(getCacheDir(), pendingName);
            }
        }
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
        web.getSettings().setBuiltInZoomControls(true);
        web.getSettings().setDisplayZoomControls(false);
        web.addJavascriptInterface(new PlateExport(), "AndroidPlateExport");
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

    private boolean isBundledPage(String path) {
        if (path == null || !path.matches("/[a-z][a-z0-9-]*\\.html")) {
            return false;
        }
        try (InputStream page = getAssets().open(path.substring(1))) {
            return true;
        } catch (IOException exception) {
            return false;
        }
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

    private String plateExportName() {
        String url = web.getUrl();
        if (url == null) return null;
        Uri uri = Uri.parse(url);
        if (!isLocal(uri) || uri.getPath() == null) return null;
        return switch (uri.getPath()) {
            case "/rectangle-to-round-transition.html" -> "rectangle-round-complete-development-dimensioned.dxf";
            case "/rectangle-to-rectangle-transition.html" -> "rectangle-to-rectangle-development.dxf";
            case "/round-to-round-reducer.html" -> "round-to-round-reducer-development.dxf";
            default -> null;
        };
    }

    private final class PlateExport {
        @JavascriptInterface
        public void saveDxf(String drawing) {
            if (drawing == null || drawing.length() > MAX_EXPORT_SIZE
                    || !drawing.startsWith("0\nSECTION\n2\nHEADER\n")
                    || !drawing.endsWith("0\nEOF\n")) return;
            runOnUiThread(() -> chooseExportDestination(drawing, plateExportName(), "application/dxf", ".dxf"));
        }

        @JavascriptInterface
        public void saveBomCsv(String csv) {
            if (csv == null || csv.length() > MAX_EXPORT_SIZE
                    || !csv.startsWith("Description,Material,Quantity,")) return;
            runOnUiThread(() -> {
                String url = web.getUrl();
                if (url == null) return;
                Uri uri = Uri.parse(url);
                if (isLocal(uri) && "/fabrication-bom-creator.html".equals(uri.getPath())) {
                    chooseExportDestination(csv, "fabrication_bom.csv", "text/csv", ".csv");
                }
            });
        }

        @JavascriptInterface
        public void printDrawing() {
            runOnUiThread(() -> {
                if (plateExportName() == null || isFinishing()) return;
                PrintManager printer = getSystemService(PrintManager.class);
                if (printer == null) {
                    Toast.makeText(ToolsActivity.this, R.string.plate_print_unavailable, Toast.LENGTH_SHORT).show();
                    return;
                }
                String title = getString(R.string.plate_print_title);
                printer.print(title, web.createPrintDocumentAdapter(title), null);
            });
        }
    }

    private void chooseExportDestination(String payload, String name, String mimeType, String suffix) {
        if (name == null || isFinishing() || pendingExport != null) return;
        try {
            pendingExport = File.createTempFile("tool-export-", suffix, getCacheDir());
            try (OutputStream out = new FileOutputStream(pendingExport)) {
                out.write(payload.getBytes(StandardCharsets.UTF_8));
            }
            Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(mimeType)
                    .putExtra(Intent.EXTRA_TITLE, name);
            startActivityForResult(picker, SAVE_DOCUMENT);
        } catch (IOException | ActivityNotFoundException failure) {
            clearPendingExport();
            Toast.makeText(this, ".csv".equals(suffix) ? R.string.bom_export_failed : R.string.plate_export_failed, Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != SAVE_DOCUMENT || pendingExport == null) return;
        boolean csv = pendingExport.getName().endsWith(".csv");
        try {
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                try (InputStream in = new FileInputStream(pendingExport);
                     OutputStream out = getContentResolver().openOutputStream(data.getData(), "wt")) {
                    if (out == null) throw new IOException("No output stream for export");
                    byte[] buffer = new byte[8192];
                    int count;
                    while ((count = in.read(buffer)) != -1) out.write(buffer, 0, count);
                }
                Toast.makeText(this, csv ? R.string.bom_export_saved : R.string.plate_export_saved, Toast.LENGTH_SHORT).show();
            }
        } catch (IOException | SecurityException failure) {
            Toast.makeText(this, csv ? R.string.bom_export_failed : R.string.plate_export_failed, Toast.LENGTH_SHORT).show();
        } finally {
            clearPendingExport();
        }
    }

    private void clearPendingExport() {
        if (pendingExport != null) {
            pendingExport.delete();
            pendingExport = null;
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
        if (pendingExport != null) state.putString("pendingExport", pendingExport.getName());
    }

    @Override
    public void onBackPressed() {
        String current = web.getUrl();
        if (current != null && current.startsWith(HOME_PAGE + "#settings/")) {
            web.loadUrl(HOME_PAGE + "#settings");
            return;
        }
        if (current != null && !HOME_PAGE.equals(current) && !(HOME_PAGE + "#home").equals(current)) {
            web.loadUrl(HOME_PAGE);
            return;
        }
        super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (isFinishing()) clearPendingExport();
        setContentView(new View(this));
        web.destroy();
        super.onDestroy();
    }
}
