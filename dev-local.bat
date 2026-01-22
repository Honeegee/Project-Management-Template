@echo off
echo Starting Pililokal Dev Environment (Hybrid Mode)
echo ================================================
echo.

:: Default to using proxy
set USE_PROXY=Y

:: Ask user for preference
echo Do you want to use Nginx proxy?
echo   - Y: Use proxy (port 8080, CORS support, recommended for API work)
echo   - N: Direct access (port 3000, simpler)
set /p CHOICE="Enter Y or N (default Y): "
if not "%CHOICE%"=="" set USE_PROXY=%CHOICE%

:: Convert to uppercase for comparison
if /i "%USE_PROXY%"=="y" set USE_PROXY=Y
if /i "%USE_PROXY%"=="n" set USE_PROXY=N

echo.
if "%USE_PROXY%"=="Y" (
    echo [1/4] Starting PostgreSQL and Nginx in Docker...
    docker compose up postgres nginx -d
    set NEXTAUTH_URL=http://localhost:8080
    set APP_URL=http://localhost:8080
) else (
    echo [1/4] Starting PostgreSQL in Docker...
    docker compose up postgres -d
    set NEXTAUTH_URL=http://localhost:3000
    set APP_URL=http://localhost:3000
)

:: Wait for Postgres to be ready
echo [2/4] Waiting for PostgreSQL to be healthy...
:wait_loop
docker compose ps postgres | findstr "healthy" > nul
if errorlevel 1 (
    timeout /t 2 /nobreak > nul
    goto wait_loop
)
echo PostgreSQL is ready!

:: Additional setup for proxy mode
if "%USE_PROXY%"=="Y" (
    echo [3/4] Waiting for Nginx to start...
    timeout /t 3 /nobreak > nul
    echo Nginx proxy running on %APP_URL%
) else (
    echo [3/4] Skipping Nginx proxy...
)

:: Run Prisma migrations
echo [4/4] Setting up database...
call npx prisma db push --accept-data-loss

:: Check if admin creation is enabled
echo.
echo Checking admin user setup...
for /f "tokens=1,* delims==" %%a in ('type .env ^| findstr /b "CREATE_ADMIN_USER="') do set CREATE_ADMIN_USER=%%b
for /f "tokens=1,* delims==" %%a in ('type .env ^| findstr /b "ADMIN_EMAIL="') do set ADMIN_EMAIL=%%b
for /f "tokens=1,* delims==" %%a in ('type .env ^| findstr /b "ADMIN_PASSWORD="') do set ADMIN_PASSWORD=%%b
for /f "tokens=1,* delims==" %%a in ('type .env ^| findstr /b "ADMIN_NAME="') do set ADMIN_NAME=%%b

if /i "%CREATE_ADMIN_USER%"=="true" (
    if not "%ADMIN_EMAIL%"=="" (
        if not "%ADMIN_PASSWORD%"=="" (
            echo Creating admin user...
            call npx tsx scripts/create-admin.ts --email "%ADMIN_EMAIL%" --password "%ADMIN_PASSWORD%" --name "%ADMIN_NAME%" --force
            if errorlevel 1 (
                echo Admin creation failed or user already exists. Continuing...
            ) else (
                echo Admin user created successfully!
            )
        ) else (
            echo Skipping admin creation: ADMIN_PASSWORD not set in .env
        )
    ) else (
        echo Skipping admin creation: ADMIN_EMAIL not set in .env
    )
) else (
    echo Skipping admin creation: CREATE_ADMIN_USER is not true
)

echo.
echo ================================================
echo Setup Complete!
echo ================================================
echo Application URL: %APP_URL%
echo Health Check: %APP_URL%/api/health
if "%USE_PROXY%"=="Y" (
    echo Direct Next.js: http://localhost:3000 (for debugging)
)
echo ================================================
echo.

:: Start Next.js with appropriate configuration
if "%USE_PROXY%"=="Y" (
    echo Starting Next.js for proxy mode...
    echo Note: Next.js will listen on all interfaces (0.0.0.0)
    set NEXT_PUBLIC_APP_URL=%APP_URL%
    call npm run dev
) else (
    echo Starting Next.js for direct mode...
    set NEXT_PUBLIC_APP_URL=%APP_URL%
    call npm run dev
)
