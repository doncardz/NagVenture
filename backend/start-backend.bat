@echo off
title NagVenture Pure Java + SQLite API Server
cd /d "%~dp0"

if not exist "lib\sqlite-jdbc.jar" (
  echo [INFO] Downloading sqlite-jdbc.jar into backend\lib\ ...
  mkdir lib 2>nul
  powershell -NoProfile -Command "Invoke-WebRequest 'https://repo1.maven.org/maven2/org/xerial/sqlite-jdbc/3.46.1.3/sqlite-jdbc-3.46.1.3.jar' -OutFile 'lib\sqlite-jdbc.jar'"
)

echo [1/2] Compiling NagVenture Java OOP Backend...
javac -cp ".;lib\sqlite-jdbc.jar" src\model\*.java src\db\DatabaseManager.java src\server\ApiServer.java
if errorlevel 1 (
  echo [ERROR] Compilation failed. Check your Java code above.
  pause
  exit /b 1
)

echo [2/2] Starting NagVenture Pure Java API Server on http://localhost:8080 ...
java --enable-native-access=ALL-UNNAMED -cp ".;lib\sqlite-jdbc.jar" src.server.ApiServer
pause
