@echo off
echo ========================================================
echo   IlanKontrol FastAPI Backend & AI Ajan Sunucusu
echo ========================================================
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
pause
