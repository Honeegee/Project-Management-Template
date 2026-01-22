# PowerShell script for Prisma generate on Windows
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Prisma Generate for Windows (PowerShell)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check for running Node processes
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "WARNING: Found $($nodeProcesses.Count) Node process(es) that might be locking files." -ForegroundColor Yellow
    Write-Host ""
    
    $killNodes = Read-Host "Do you want to kill all Node processes? (y/N)"
    if ($killNodes -eq 'y' -or $killNodes -eq 'Y') {
        Write-Host "Killing Node processes..." -ForegroundColor Yellow
        Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
        Write-Host "Node processes killed." -ForegroundColor Green
    } else {
        Write-Host "Skipping Node process termination." -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "Cleaning up old Prisma client files..." -ForegroundColor Cyan

# Delete Prisma client directory
$prismaClientPath = "node_modules\.prisma\client"
if (Test-Path $prismaClientPath) {
    Write-Host "Removing old Prisma client..." -ForegroundColor Yellow
    try {
        Remove-Item -Path $prismaClientPath -Recurse -Force -ErrorAction Stop
        Write-Host "Old Prisma client removed." -ForegroundColor Green
    } catch {
        Write-Host "WARNING: Could not delete Prisma client directory." -ForegroundColor Red
        Write-Host "File may be locked. Trying to continue anyway..." -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "Generating Prisma client..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Run prisma generate
npx prisma generate

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "SUCCESS: Prisma client generated successfully!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "ERROR: Prisma generate failed." -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Possible solutions:" -ForegroundColor Yellow
    Write-Host "1. Close all applications using the project (VS Code, terminals, browsers)"
    Write-Host "2. Temporarily disable Windows Defender/antivirus"
    Write-Host "3. Run PowerShell as Administrator"
    Write-Host "4. Manually delete node_modules/.prisma/client and try again"
    Write-Host "5. Add project folder to Windows Defender exclusions"
    Write-Host ""
    
    # Offer to add to Windows Defender exclusions
    $addExclusion = Read-Host "Do you want to add this folder to Windows Defender exclusions? (y/N)"
    if ($addExclusion -eq 'y' -or $addExclusion -eq 'Y') {
        Write-Host "Adding to Windows Defender exclusions..." -ForegroundColor Yellow
        try {
            Add-MpPreference -ExclusionPath (Get-Location).Path
            Write-Host "Folder added to exclusions. Try running prisma generate again." -ForegroundColor Green
        } catch {
            Write-Host "Failed to add exclusion. You may need to run as Administrator." -ForegroundColor Red
        }
    }
    
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Prisma client is ready for use." -ForegroundColor Green
Read-Host "Press Enter to exit"