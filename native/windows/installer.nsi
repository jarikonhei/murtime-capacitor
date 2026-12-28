Unicode true
RequestExecutionLevel user
Name "Murtime"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\Murtime"
Icon "${DIST}/Murtime.ico"
UninstallIcon "${DIST}/Murtime.ico"
SetCompressor zlib
!define ENTRY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Murtime"
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles
Section
 SetOutPath "$INSTDIR"
 File /r "${DIST}/*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\Murtime.lnk" "$INSTDIR\Murtime.exe" "" "$INSTDIR\Murtime.ico"
 CreateShortcut "$DESKTOP\Murtime.lnk" "$INSTDIR\Murtime.exe" "" "$INSTDIR\Murtime.ico"
 WriteRegStr HKCU "${ENTRY}" "DisplayName" "Murtime"
 WriteRegStr HKCU "${ENTRY}" "DisplayVersion" "1.3.2"
 WriteRegStr HKCU "${ENTRY}" "DisplayIcon" "$INSTDIR\Murtime.ico"
 WriteRegStr HKCU "${ENTRY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
 Delete "$SMPROGRAMS\Murtime.lnk"
 Delete "$DESKTOP\Murtime.lnk"
 !include "${DIST}/../cleanup.nsh"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "${ENTRY}"
SectionEnd
