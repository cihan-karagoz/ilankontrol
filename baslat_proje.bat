@echo off
title IlanKontrol - Tum Servisleri Baslat
echo ========================================================
echo   IlanKontrol Projesi (Backend + Frontend) Baslatiliyor
echo ========================================================
echo.

echo [1/2] FastAPI Backend & AI Ajan Sunucusu baslatiliyor (Port 8000)...
start "IlanKontrol Backend (FastAPI)" cmd /k "python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"

echo [2/2] Next.js Frontend Uygulamasi baslatiliyor (Port 3000)...
start "IlanKontrol Frontend (Next.js)" cmd /k "cd frontend && npm.cmd run dev"

echo.
echo ========================================================
echo   Iki sunucu da basariyla baslatildi!
echo   - Web Arayuzu: http://localhost:3000
echo   - API Dokumantasyonu (Swagger): http://127.0.0.1:8000/docs
echo ========================================================
pause
