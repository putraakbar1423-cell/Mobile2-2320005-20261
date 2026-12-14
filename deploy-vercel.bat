@echo off
echo ========================================
echo   DEPLOY MOBILE APP KE VERCEL
echo ========================================
echo.

echo [1/3] Building web app...
call npx expo export --platform web
echo.

echo [2/3] Deploying to Vercel...
call vercel deploy dist --prod
echo.

echo ========================================
echo   DEPLOYMENT SELESAI!
echo ========================================
echo.
echo Aplikasi sudah live di URL Vercel.
echo.
pause
