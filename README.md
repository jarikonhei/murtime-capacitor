# Муртайм для Android и iOS

Мобильный проект на Capacitor 8 использует те же экраны, данные Firebase и логику, что и [веб-версия](https://jarikonhei.github.io/murtime/). Интерфейс, кот, таймер, планировщик, магазин, дом и звуки входят в приложение и доступны локально. Для друзей, Google Tasks и синхронизации нужна сеть. Мобильная версия хранит данные отдельно от Safari и Chrome. Для переноса прогресса синхронизируй его через тот же аккаунт Google.

## Сборка

Нужны Git и Node.js 22 или новее. Для Android нужны JDK 21, Android SDK 36 и Build Tools 35.0.0. Для iOS нужен Mac с Xcode 26 и настроенной подписью.

```sh
npm ci
npm run sync:pinned
```

- `npm run apk` запускает сборку Android из зафиксированной версии. Файл появится в `android/app/build/outputs/apk/debug/app-debug.apk`. В Windows после синхронизации запусти `gradlew.bat assembleDebug` в папке android.
- `npm run android` и `npm run ios` обновляют код из main веб-проекта и открывают Android Studio или Xcode. Для зафиксированной версии после sync:pinned используй `npx cap open android` или `npx cap open ios`.
- В Xcode выбери команду в Signing & Capabilities, затем устройство и Run. Для раздачи через TestFlight нужны архив и учётная запись Apple Developer.
- Для выпуска Android используй собственный ключ подписи и повышай versionCode. Тестовая подпись для магазина не подходит.

## Google и Firebase

Вход в браузере по-прежнему работает через всплывающее окно. В приложении к Google обращается системный SDK. Он передаёт ID-токен в Firebase Auth. Разрешение на Google Tasks запрашивается отдельно при подключении задач. В сборку включены публичные Web Client ID и iOS Client ID проекта murtime-3f313. Для Android в Google Cloud должен существовать OAuth-клиент с точной парой из имени пакета и SHA-1 сертификата. Для iOS схема возврата из Google формируется из iOS Client ID при сборке.

1. В проекте [Firebase murtime-3f313](https://console.firebase.google.com/project/murtime-3f313/settings/general) зарегистрируй Android и iOS с идентификатором `io.github.jarikonhei.murtime`. Для Android добавь SHA-1 используемого сертификата. Его можно узнать командой `./gradlew signingReport` в android. Для релиза и Play App Signing потребуются соответствующие отпечатки.
2. Только для замены встроенных значений возьми публичные идентификаторы OAuth в [Google Cloud](https://console.cloud.google.com/auth/clients?project=murtime-3f313). Скопируй google.config.example.json в google.config.json, заполни нужные поля iOSClientId и webClientId. Пустые поля сохраняют встроенные значения. Можно задать переменные MURTIME_WEB_CLIENT_ID и MURTIME_IOS_CLIENT_ID. Клиентский секрет и сервисный ключ не требуются.
3. Запусти `npm run sync:pinned`. Команда добавляет обратный URL для iOS в Info.plist. Собери приложение заново и протестируй вход, подключение Google Tasks, выход и восстановление данных на двух устройствах. Проверь настройки OAuth и разрешение Tasks в том же проекте.
4. Публичные идентификаторы попадают в сборку. Не помещай в Git ключи подписи, токены и локальные файлы настроек.

## Как обновлять обе версии

Исходники общих функций находятся в [jarikonhei/murtime](https://github.com/jarikonhei/murtime). Папка web содержит копию конкретного коммита, его хеш записан в web-revision.txt. Мост к нативным функциям находится в native/bridge.js. Папка www создаётся автоматически. Файлы сайта в приложении работают без Service Worker.

Размести оба репозитория рядом в папках murtime и murtime-capacitor. После изменения и коммита в main веб-проекта из чистой ветки main мобильного проекта запусти одну команду.

```sh
npm run publish:both
```

Она импортирует общий код, запускает тесты, собирает локальные ресурсы, обновляет платформы, создаёт коммит снимка и отправляет веб-ветки main и gh-pages, затем мобильную main. Для отправки нужны права на оба проекта. Если сеть прервала вторую отправку, повтори команду. После публикации сравни web-revision.txt с веб-ветками. Для локальной проверки без публикации есть `npm run snapshot:local` и `npm run sync:pinned`.

Изменения в GitHub не обновляют установленные APK или iOS-приложения автоматически. Для пользователей выпускается следующая подписанная сборка. История, данные аккаунта и доступ к друзьям остаются в прежнем проекте Firebase.
