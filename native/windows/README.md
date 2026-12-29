# Murtime for Windows x64

The Electron shell opens the published Murtime PWA with its own local storage. Connect to the internet on first launch. A sandboxed local widget receives only clock, appearance and language fields. Close it with × without stopping focus, or click the clock to restore. The next minimize creates a new widget.

## Packaging on Linux

Use Node 22+, ImageMagick, NSIS 3 and the official Electron 42.1.0 win32-x64 distribution. Verify electron-v42.1.0-win32-x64.zip against the release SHASUMS256.txt before extracting. The archive used here had SHA-256 `0b03582d0a68dce8473fcc090114dabef7eaafd52b6d8cd2c85b000358c6af31`.

Run from this directory after syncing the web snapshot. Use a fresh temporary directory. The staging script copies the local cat rig and generates a file-by-file uninstall list without touching user data.

```sh
BUILD=$(mktemp -d)
unzip -q electron-v42.1.0-win32-x64.zip -d "$BUILD/dist"
mv "$BUILD/dist/electron.exe" "$BUILD/dist/Murtime.exe"
convert ../../web/icon-512.png -define icon:auto-resize=256,128,64,48,32,16 "$BUILD/dist/Murtime.ico"
node stage.mjs "$BUILD/dist"
makensis -DDIST="$BUILD/dist" -DOUTPUT="$BUILD/Murtime-Setup-1.4.1.exe" installer.nsi
```

This produces an unsigned per-user installer. Verify the app on Windows and sign release builds before distribution.
