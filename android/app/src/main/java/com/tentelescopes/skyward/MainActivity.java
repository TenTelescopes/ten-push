package com.tentelescopes.skyward;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;
import android.view.WindowManager;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SkyCamPlugin.class);   // Build 302: camera star finder (Camera2, manual exposure)
        super.onCreate(savedInstanceState);
        // Keep the screen on while observing
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
}
