@echo off
title IlanKontrol - Backend (FastAPI & AI Ajan)
echo ========================================================
echo   IlanKontrol FastAPI Backend & AI Ajan (Port 8000)
echo ========================================================
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
pause
