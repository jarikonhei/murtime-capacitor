package io.github.jarikonhei.murtime;

import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
import org.json.*;

public class AgendaWidget extends AppWidgetProvider {
    public static class Deadlines extends AgendaWidget {}
    @Override public void onUpdate(Context c,AppWidgetManager manager,int[] ids){refresh(c);}
    static void refresh(Context c){
        for(boolean limits:new boolean[]{false,true}){
            AppWidgetManager manager=AppWidgetManager.getInstance(c);
            ComponentName name=new ComponentName(c,limits?Deadlines.class:AgendaWidget.class);
            if(manager.getAppWidgetIds(name).length==0)continue;
            RemoteViews view=new RemoteViews(c.getPackageName(),R.layout.agenda);
            String key=limits?"deadlines":"today";
            String today=StreakWidget.day(0);
            String title=limits?StreakWidget.tr(c,"Дедлайны","Deadlines","Plazos"):
                    StreakWidget.tr(c,"Сегодня","Today","Hoy");
            Intent intent=new Intent(c,MainActivity.class).setAction("murtime."+key)
                    .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
            view.setOnClickPendingIntent(R.id.agendaCard,PendingIntent.getActivity(c,limits?8:7,intent,PendingIntent.FLAG_IMMUTABLE));
            int[] lines={R.id.taskOne,R.id.taskTwo,R.id.taskThree};
            int count=0;
            try{
                JSONArray rows=new JSONArray(StreakWidget.prefs(c).getString(key,"[]"));
                for(int i=0;i<rows.length();i++){
                    JSONObject row=rows.getJSONObject(i);
                    String date=row.getString("date");
                    if(!limits&&!date.equals(today))continue;
                    if(count<lines.length){
                        String prefix=limits?date.substring(8)+"."+date.substring(5,7)+"   ":"○  ";
                        view.setTextViewText(lines[count],prefix+row.getString("title"));
                        view.setTextColor(lines[count],limits&&date.compareTo(today)<0?0xffffba97:0xffffffff);
                    }
                    count++;
                }
            }catch(JSONException|IndexOutOfBoundsException ignored){}
            view.setTextViewText(R.id.agendaTitle,title+"   ·   "+count);
            for(int i=Math.min(count,3);i<3;i++)view.setTextViewText(lines[i],"");
            if(count==0)view.setTextViewText(lines[0],StreakWidget.tr(c,"Нет задач","All clear","Sin tareas"));
            manager.updateAppWidget(name,view);
        }
    }
}
