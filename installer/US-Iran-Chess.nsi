; US vs Iran Chess - Windows installer (NSIS 3, MUI2). Build: makensis installer/US-Iran-Chess.nsi
Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!ifndef VERSION
  !define VERSION "0.12.0"
!endif
!define APP "US vs Iran Chess"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\US-Iran-Chess"
Name "${APP}"
OutFile "..\dist\US-Iran-Chess-Setup-${VERSION}.exe"
InstallDir "D:\Games\US-Iran-Chess"
InstallDirRegKey HKCU "Software\US-Iran-Chess" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "${APP} ${VERSION} - offline voxel chess"
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APP}"
VIAddVersionKey "ProductVersion" "${VERSION}.0"
VIAddVersionKey "CompanyName" "${APP}"
VIAddVersionKey "FileDescription" "${APP} Setup"
VIAddVersionKey "FileVersion" "${VERSION}.0"
VIAddVersionKey "LegalCopyright" "Copyright (C) 2026 Stefan Andres"
VIAddVersionKey "OriginalFilename" "US-Iran-Chess-Setup-${VERSION}.exe"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEFINISHPAGE_BITMAP "welcome.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "welcome.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "header.bmp"
!define MUI_WELCOMEPAGE_TITLE "Install ${APP}"
!define MUI_WELCOMEPAGE_TEXT "This installs ${APP} ${VERSION}.$\r$\n$\r$\nThe game runs entirely offline in your web browser. It needs no account and installs no background services.$\r$\n$\r$\nThe default folder is D:\Games\US-Iran-Chess. If this PC has no usable D: drive (none, or only a CD/DVD drive), setup suggests C:\Games\US-Iran-Chess instead."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Launch ${APP} now"
!define MUI_FINISHPAGE_RUN_FUNCTION LaunchGame
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Function .onInit
  ; keep D:\Games default; fall back to C: when D: is missing (and no previous install dir)
  ReadRegStr $0 HKCU "Software\US-Iran-Chess" "InstallDir"
  StrCmp $0 "" 0 done
  ; GetDriveType: 2 removable, 3 fixed, 4 network = usable; 1 missing, 5 CD/DVD = fall back
  System::Call 'kernel32::GetDriveTypeW(w "D:\") i .r1'
  IntCmp $1 2 done
  IntCmp $1 3 done
  IntCmp $1 4 done
  StrCpy $INSTDIR "C:\Games\US-Iran-Chess"
  done:
FunctionEnd

Function LaunchGame
  ExecShell "open" "$INSTDIR\US-Iran-Chess.html"
FunctionEnd

Section "Game files (required)" SecGame
  SectionIn RO
  SetOutPath "$INSTDIR"
  File "/oname=US-Iran-Chess.html" "..\game.html"
  File "..\latest.json"
  File "icon.ico"
  File "README.txt"
  File "..\assets\fonts\OFL-Barlow.txt"
  File "..\assets\fonts\OFL-Oswald.txt"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\US-Iran-Chess" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "DisplayName" "${APP}"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "Publisher" "US vs Iran Chess"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKCU "${KEY}" "EstimatedSize" $0
SectionEnd

Section "Start menu shortcut" SecStart
  CreateDirectory "$SMPROGRAMS\${APP}"
  CreateShortcut "$SMPROGRAMS\${APP}\${APP}.lnk" "$INSTDIR\US-Iran-Chess.html" "" "$INSTDIR\icon.ico"
  CreateShortcut "$SMPROGRAMS\${APP}\Uninstall.lnk" "$INSTDIR\Uninstall.exe"
SectionEnd

Section "Desktop shortcut" SecDesk
  CreateShortcut "$DESKTOP\${APP}.lnk" "$INSTDIR\US-Iran-Chess.html" "" "$INSTDIR\icon.ico"
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecGame} "The game itself: one offline HTML file, plus its icon and licences."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecStart} "Add the game and its uninstaller to the Start menu."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDesk} "Put a launch icon on your desktop."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  Delete "$INSTDIR\US-Iran-Chess.html"
  Delete "$INSTDIR\latest.json"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\README.txt"
  Delete "$INSTDIR\OFL-Barlow.txt"
  Delete "$INSTDIR\OFL-Oswald.txt"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  RMDir "$INSTDIR\.."  ; removes the Games folder only if now empty
  Delete "$DESKTOP\${APP}.lnk"
  RMDir /r "$SMPROGRAMS\${APP}"
  DeleteRegKey HKCU "${KEY}"
  DeleteRegKey HKCU "Software\US-Iran-Chess"
SectionEnd
