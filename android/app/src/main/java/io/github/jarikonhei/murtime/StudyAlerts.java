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
    // Android renders the chronometer itself, including on the lock screen.
    // No wake loop or per-second background requests are needed.
    @PluginMethod public void timer(PluginCall call){
        Context c=getContext();
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        boolean watch=call.getBoolean("watch",false);
        long now=System.currentTimeMillis();
        long target=call.getLong(watch?"start":"end",0L);
        if(!call.getBoolean("active",false)||!prefs().getBoolean("enabled",false)
                ||target<=0||(!watch&&target<=now)){
            manager.cancel(3);
            call.resolve();
            return;
        }
        String title=watch?StreakWidget.tr(c,"Секундомер","Stopwatch","Cronómetro"):
                StreakWidget.tr(c,"Фокусировка","Focus session","Concentración");
        if(Build.VERSION.SDK_INT>=26){
            manager.createNotificationChannel(new NotificationChannel("studyClock",
                StreakWidget.tr(c,"Таймер занятия","Study timer","Temporizador"),NotificationManager.IMPORTANCE_LOW));
        }
        NotificationCompat.Builder notification=new NotificationCompat.Builder(c,"studyClock")
            .setSmallIcon(R.drawable.ic_study)
            .setLargeIcon(android.graphics.BitmapFactory.decodeResource(c.getResources(),R.drawable.study_cat))
            .setContentTitle(title).setContentText("Murtime")
            .setContentIntent(StreakWidget.open(c)).setOnlyAlertOnce(true)
            .setOngoing(true).setSilent(true).setWhen(target).setShowWhen(true)
            .setUsesChronometer(true).setChronometerCountDown(!watch)
            .setCategory(NotificationCompat.CATEGORY_PROGRESS);
        if(!watch)notification.setTimeoutAfter(target-now);
        try{NotificationManagerCompat.from(c).notify(3,notification.build());}
        catch(SecurityException ignored){}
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
