package io.github.jarikonhei.murtime;

import android.app.*;
import android.content.*;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import com.google.firebase.messaging.FirebaseMessaging;

@CapacitorPlugin(name="StudyAlerts",permissions={@Permission(alias="alerts",strings={"android.permission.POST_NOTIFICATIONS"})})
public class StudyAlerts extends Plugin {
    private SharedPreferences prefs(){return StreakWidget.prefs(getContext());}
    @PluginMethod public void update(PluginCall call){
        prefs().edit().putString("lang",call.getString("lang","en"))
            .putString("last",call.getString("last","")).putInt("days",call.getInt("days",0)).apply();
        StreakWidget.refresh(getContext());
        call.resolve();
    }
    @PluginMethod public void invitation(PluginCall call){
        StreakWidget.invite(getContext(),call.getString("id"),call.getLong("end",0L));
        call.resolve();
    }
    @PluginMethod public void configure(PluginCall call){
        if(call.getBoolean("enabled",false)&&Build.VERSION.SDK_INT>=33&&getPermissionState("alerts")!=PermissionState.GRANTED){
            requestPermissionForAlias("alerts",call,"afterPermission");
        }else afterPermission(call);
    }
    @PermissionCallback private void afterPermission(PluginCall call){
        boolean on=call.getBoolean("enabled",false)&&NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
        prefs().edit().putBoolean("enabled",on).apply();
        if(!on)getContext().getSystemService(NotificationManager.class).cancelAll();
        StreakWidget.refresh(getContext());
        state(call);
    }
    @PluginMethod public void state(PluginCall call){
        JSObject result=new JSObject();
        String uid=call.getString("uid","");
        if(!uid.equals(prefs().getString("uid","")))getContext().getSystemService(NotificationManager.class).cancel(2);
        prefs().edit().putString("uid",uid).apply();
        boolean on=prefs().getBoolean("enabled",false)&&NotificationManagerCompat.from(getContext()).areNotificationsEnabled();
        result.put("enabled",on);
        if(on&&!uid.isEmpty()){
            try{
                FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task->{
                    if(task.isSuccessful())result.put("token",task.getResult());
                    call.resolve(result);
                });
                return;
            }catch(IllegalStateException ignored){}
        }
        call.resolve(result);
    }
}
