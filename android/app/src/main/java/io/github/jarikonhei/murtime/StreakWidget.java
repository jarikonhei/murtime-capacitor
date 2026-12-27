package io.github.jarikonhei.murtime;

import android.app.*;
import android.content.*;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import android.appwidget.*;
import android.widget.RemoteViews;
import java.util.Calendar;
import java.util.Locale;

public class StreakWidget extends AppWidgetProvider {
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("studyAlerts",0);}
    static String day(int offset){
        Calendar a=Calendar.getInstance();
        a.add(Calendar.DATE,offset);
        return String.format(Locale.US,"%tF",a);
    }
    static PendingIntent open(Context c){
        return PendingIntent.getActivity(c,1,new Intent(c,MainActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_IMMUTABLE);
    }
    static String tr(Context c,String ru,String en,String es){
        String lang=prefs(c).getString("lang","en");
        return "ru".equals(lang)?ru:"es".equals(lang)?es:en;
    }
    static void refresh(Context c){
        SharedPreferences p=prefs(c);
        String last=p.getString("last","");
        boolean done=day(0).equals(last);
        int days=done||day(-1).equals(last)?p.getInt("days",0):0;
        RemoteViews v=new RemoteViews(c.getPackageName(),R.layout.streak);
        v.setTextViewText(R.id.days,"🔥 "+days);
        v.setTextViewText(R.id.status,done?tr(c,"Сегодня ✓","Today ✓","Hoy ✓"):tr(c,"Пора учиться","Study now","A estudiar"));
        v.setOnClickPendingIntent(R.id.card,open(c));
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c,StreakWidget.class),v);
        if(done)c.getSystemService(NotificationManager.class).cancel(1);
        AlarmManager am=c.getSystemService(AlarmManager.class);
        PendingIntent alarm=PendingIntent.getBroadcast(c,2,new Intent(c,StreakWidget.class)
            .setAction("murtime.daily"),PendingIntent.FLAG_IMMUTABLE);
        if(!p.getBoolean("enabled",false)){am.cancel(alarm);return;}
        Calendar a=Calendar.getInstance();
        a.set(Calendar.HOUR_OF_DAY,18);
        a.set(Calendar.MINUTE,0);
        a.set(Calendar.SECOND,0);
        a.set(Calendar.MILLISECOND,0);
        if(a.getTimeInMillis()<=System.currentTimeMillis())a.add(Calendar.DATE,1);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,a.getTimeInMillis(),alarm);
    }
    @Override public void onReceive(Context c,Intent i){
        super.onReceive(c,i);
        SharedPreferences p=prefs(c);
        if("murtime.daily".equals(i.getAction()) && !day(0).equals(p.getString("sent",""))
            && !day(0).equals(p.getString("last","")) && Calendar.getInstance().get(Calendar.HOUR_OF_DAY)>=18){
            send(c,1,tr(c,"Давай позанимаемся хотя бы 5 минут?","Ready for five minutes of study?","¿Estudiamos cinco minutos?"),14400000L);
            p.edit().putString("sent",day(0)).apply();
        }
        refresh(c);
    }
    static void send(Context c,int id,String body,long ttl){
        if(!prefs(c).getBoolean("enabled",false)||ttl<=0)return;
        String channel=id==1?"daily":"together";
        if(Build.VERSION.SDK_INT>=26)c.getSystemService(NotificationManager.class).createNotificationChannel(
            new NotificationChannel(channel,id==1?tr(c,"Напоминания","Reminders","Recordatorios"):
                tr(c,"Приглашения","Invitations","Invitaciones"),id==1?3:4));
        try{
            NotificationManagerCompat.from(c).notify(id,new NotificationCompat.Builder(c,channel)
                .setSmallIcon(R.drawable.ic_study).setContentTitle("Murtime").setContentText(body)
                .setContentIntent(open(c)).setAutoCancel(true).setTimeoutAfter(ttl)
                .setPriority(id==1?0:1).build());
        }catch(SecurityException ignored){}
    }
    static synchronized void invite(Context c,String id,long end){
        SharedPreferences p=prefs(c);
        if(id==null||id.equals(p.getString("invite",""))||end<=System.currentTimeMillis())return;
        p.edit().putString("invite",id).apply();
        send(c,2,tr(c,"Друг приглашает учиться вместе!","A friend invited you to study!","¡Te invitan a estudiar!"),end-System.currentTimeMillis());
    }
}
