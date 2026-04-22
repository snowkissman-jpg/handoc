@echo off
echo [MediAI] GitHub 푸시를 시작합니다...
git init
git add .
git commit -m "MediAI: 초기 기능 및 Firebase 인증 연동 완료"
git branch -M main
git remote add origin https://github.com/snowkissman-jpg/handoc.git
echo.
echo [주의] GitHub 로그인 창이 뜨면 정보를 입력해 주세요.
git push -u origin main
echo.
echo 푸시가 완료되었습니다! 아무 키나 누르면 창이 닫힙니다.
pause
