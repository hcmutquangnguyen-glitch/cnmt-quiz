@echo off
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  python run_quiz.py
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    py -3 run_quiz.py
  ) else (
    echo Python was not found. Install Python 3 and try again.
  )
)
pause
