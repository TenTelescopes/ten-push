package com.tentelescopes.skyward;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.activity.OnBackPressedCallback;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SkyCamPlugin.class);   // Build 302: camera star finder (Camera2, manual exposure)
        super.onCreate(savedInstanceState);
        // Keep the screen on while observing
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Build 307: the Back button asks the app first (window.tpBack closes the open panel or goes back a screen);
        // only when there is nothing to go back to does the app step aside, like the Home button, keeping its place.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() == null || getBridge().getWebView() == null) { moveTaskToBack(true); return; }
                getBridge().getWebView().evaluateJavascript(
                    "(function(){try{return !!(window.tpBack&&window.tpBack());}catch(e){return false;}})()",
                    (v) -> { if (!"true".equals(v)) moveTaskToBack(true); });
            }
        });
    }
}
