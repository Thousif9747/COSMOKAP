package com.cosmokap.skinthesis;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import java.net.URI;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

public final class MainActivity extends Activity {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private WebView webView;
    private FrameLayout root;
    private LinearLayout launch;
    private TextView message;
    private Button retry;
    private EditText endpoint;
    private Button connect;
    private String serverUrl;
    private boolean failed;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(255, 246, 241));
        setContentView(root);

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUserAgentString(settings.getUserAgentString() + " CosmokapAndroid");
        root.addView(webView, new FrameLayout.LayoutParams(-1, -1));

        launch = new LinearLayout(this);
        launch.setOrientation(LinearLayout.VERTICAL);
        launch.setGravity(Gravity.CENTER);
        launch.setBackgroundColor(Color.rgb(255, 246, 241));
        launch.setPadding(dp(24), 0, dp(24), 0);
        root.addView(launch, new FrameLayout.LayoutParams(-1, -1));

        ImageView logo = new ImageView(this);
        logo.setImageResource(getResources().getIdentifier("cosmokap_logo", "drawable", getPackageName()));
        logo.setContentDescription("COSMOKAP Skin Thesis");
        logo.setScaleType(ImageView.ScaleType.FIT_CENTER);
        launch.addView(logo, new LinearLayout.LayoutParams(-1, dp(120)));
        logo.setAlpha(0f);
        logo.setScaleX(0.94f);
        logo.setScaleY(0.94f);
        logo.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(350).start();

        message = new TextView(this);
        message.setGravity(Gravity.CENTER);
        message.setTextColor(Color.rgb(82, 31, 51));
        message.setText("Connecting to the survey…");
        launch.addView(message);

        retry = new Button(this);
        retry.setText("Retry");
        retry.setVisibility(View.GONE);
        retry.setOnClickListener(v -> load());
        launch.addView(retry);

        endpoint = new EditText(this);
        endpoint.setSingleLine(true);
        endpoint.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_URI);
        endpoint.setHint("https://your-cosmokap-site");
        endpoint.setContentDescription("COSMOKAP server address");
        endpoint.setVisibility(View.GONE);
        launch.addView(endpoint, new LinearLayout.LayoutParams(-1, -2));
        connect = new Button(this);
        connect.setText("Connect");
        connect.setVisibility(View.GONE);
        connect.setOnClickListener(v -> configureEndpoint());
        launch.addView(connect);
        serverUrl = ServerConfig.URL.isEmpty()
            ? getPreferences(MODE_PRIVATE).getString("server", "")
            : ServerConfig.URL;

        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (sameOrigin(uri)) return false;
                if ("https".equals(uri.getScheme()) && request.isForMainFrame()) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (android.content.ActivityNotFoundException ignored) { }
                }
                return true;
            }

            @Override public void onPageFinished(WebView view, String url) {
                if (!sameOrigin(Uri.parse(url))) return;
                handler.postDelayed(() -> {
                    if (!failed) launch.animate().alpha(0f).setDuration(220)
                        .withEndAction(() -> launch.setVisibility(View.GONE)).start();
                }, 650);
            }

            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showFailure();
            }

            @Override public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request.isForMainFrame()) showFailure();
            }
        });

        if (state != null && webView.restoreState(state) != null) {
            launch.setVisibility(View.GONE);
        } else {
            load();
        }
    }

    private void load() {
        if (serverUrl.isEmpty()) {
            showSetup("Enter the HTTPS address of your COSMOKAP website.");
            return;
        }
        failed = false;
        endpoint.setVisibility(View.GONE);
        connect.setVisibility(View.GONE);
        retry.setVisibility(View.GONE);
        launch.setVisibility(View.VISIBLE);
        launch.setAlpha(1f);
        message.setText("Connecting to the survey…");
        webView.loadUrl(serverUrl);
    }

    private void showFailure() {
        failed = true;
        launch.animate().cancel();
        launch.setAlpha(1f);
        launch.setVisibility(View.VISIBLE);
        message.setText("Couldn’t reach the survey server. Check your connection and try again.");
        retry.setVisibility(View.VISIBLE);
        if (ServerConfig.URL.isEmpty()) {
            endpoint.setText(serverUrl);
            endpoint.setVisibility(View.VISIBLE);
            connect.setVisibility(View.VISIBLE);
        }
    }

    private void showSetup(String text) {
        message.setText(text);
        retry.setVisibility(View.GONE);
        endpoint.setVisibility(View.VISIBLE);
        connect.setVisibility(View.VISIBLE);
    }

    private void configureEndpoint() {
        try {
            URI supplied = URI.create(endpoint.getText().toString().trim());
            if (!"https".equalsIgnoreCase(supplied.getScheme()) || supplied.getHost() == null ||
                supplied.getUserInfo() != null || supplied.getQuery() != null || supplied.getFragment() != null ||
                !(supplied.getPath().isEmpty() || "/".equals(supplied.getPath()))) {
                throw new IllegalArgumentException();
            }
            serverUrl = new URI("https", null, supplied.getHost(), supplied.getPort(), "/", null, null).toASCIIString();
            getPreferences(MODE_PRIVATE).edit().putString("server", serverUrl).apply();
            webView.clearHistory();
            load();
        } catch (Exception error) {
            endpoint.setError("Enter a valid HTTPS origin.");
        }
    }

    private boolean sameOrigin(Uri uri) {
        if (serverUrl.isEmpty()) return false;
        Uri server = Uri.parse(serverUrl);
        return server.getScheme().equalsIgnoreCase(uri.getScheme())
            && server.getHost().equalsIgnoreCase(uri.getHost())
            && effectivePort(server) == effectivePort(uri);
    }

    private int effectivePort(Uri uri) {
        if (uri.getPort() != -1) return uri.getPort();
        return "https".equalsIgnoreCase(uri.getScheme()) ? 443 : 80;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override public void onBackPressed() {
        if (launch.getVisibility() != View.VISIBLE && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        webView.saveState(state);
        super.onSaveInstanceState(state);
    }

    @Override protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        ((ViewGroup) webView.getParent()).removeView(webView);
        webView.destroy();
        super.onDestroy();
    }
}

