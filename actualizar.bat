@echo off
cd /d "%~dp0"
set PYTHONIOENCODING=utf-8
chcp 65001 >nul
echo Actualizando capitulos, plataformas, cines y calificaciones. Tarda unos minutos...
python herramientas\duraciones.py >nul && python herramientas\imagenes.py >nul && echo Listo. Recarga la pagina con Ctrl+F5.
pause
