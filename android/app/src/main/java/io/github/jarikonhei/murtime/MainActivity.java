package io.github.jarikonhei.murtime;

import android.content.Intent;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.PluginHandle;
import ee.forgr.capacitor.social.login.GoogleProvider;
import ee.forgr.capacitor.social.login.ModifiedMainActivityForSocialLoginPlugin;
import ee.forgr.capacitor.social.login.SocialLoginPlugin;

public class MainActivity extends BridgeActivity implements ModifiedMainActivityForSocialLoginPlugin {
    @Override public void onCreate(android.os.Bundle state) {
        registerPlugin(StudyAlerts.class);
        super.onCreate(state);
        StreakWidget.refresh(this);
        route(getIntent());
    }
    private void route(Intent intent){
        if(intent==null)return;
        String action=intent.getAction();
        if("murtime.deadlines".equals(action)||"murtime.today".equals(action)){
            StreakWidget.prefs(this).edit().putString("route",action.substring(8)).apply();
            intent.setAction(Intent.ACTION_MAIN);
        }
    }
    @Override protected void onNewIntent(Intent intent){
        route(intent);
        super.onNewIntent(intent);
        getBridge().triggerWindowJSEvent("murtimeWidget");
    }

    @Override
    public void IHaveModifiedTheMainActivityForTheUseWithSocialLoginPlugin() {}

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode >= GoogleProvider.REQUEST_AUTHORIZE_GOOGLE_MIN
                && requestCode < GoogleProvider.REQUEST_AUTHORIZE_GOOGLE_MAX) {
            PluginHandle handle = getBridge().getPlugin("SocialLogin");
            if (handle != null && handle.getInstance() instanceof SocialLoginPlugin plugin) {
                plugin.handleGoogleLoginIntent(requestCode, data);
            }
        }
    }
}
