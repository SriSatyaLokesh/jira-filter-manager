# Build and package extension for Chrome Web Store submission
# Run this script from the project root directory

$ErrorActionPreference = "Stop"

# Configuration
$BuildDir = "build"
$Version = "1.0.0"
$ZipName = "jira-filter-manager-v$Version.zip"

Write-Host "`n🚀 CHROME WEB STORE PACKAGING SCRIPT" -ForegroundColor Cyan
Write-Host "====================================`n" -ForegroundColor Cyan

# Clean build directory
Write-Host "[1/4] Cleaning build directory..." -ForegroundColor Yellow
if (Test-Path $BuildDir) {
    Remove-Item -Recurse -Force $BuildDir
    Write-Host "  ✓ Removed old build directory" -ForegroundColor Green
}
New-Item -ItemType Directory -Force -Path $BuildDir | Out-Null
Write-Host "  ✓ Created fresh build directory`n" -ForegroundColor Green

# Files to include in package (ONLY these!)
$FilesToCopy = @(
    "manifest.json",
    "popup.html",
    "popup.js",
    "popup.css",
    "content.js",
    "background.js",
    "icons"
)

Write-Host "[2/4] Copying extension files..." -ForegroundColor Yellow

$CopiedCount = 0
$FailedFiles = @()

foreach ($File in $FilesToCopy) {
    $SourcePath = Join-Path (Get-Location) $File
    $DestPath = Join-Path $BuildDir $File
    
    if (Test-Path $SourcePath) {
        try {
            if ((Get-Item $SourcePath) -is [System.IO.DirectoryInfo]) {
                # Copy directory recursively
                Copy-Item -Recurse -Path $SourcePath -Destination $DestPath -ErrorAction Stop
                Write-Host "  ✓ Copied directory: $File" -ForegroundColor Green
            } else {
                # Copy single file
                Copy-Item -Path $SourcePath -Destination $DestPath -ErrorAction Stop
                Write-Host "  ✓ Copied file: $File" -ForegroundColor Green
            }
            $CopiedCount++
        }
        catch {
            Write-Host "  ✗ Failed to copy: $File" -ForegroundColor Red
            $FailedFiles += $File
        }
    }
    else {
        Write-Host "  ⚠ Not found: $File" -ForegroundColor Red
        $FailedFiles += $File
    }
}

Write-Host "`n  Summary: $CopiedCount/$($FilesToCopy.Count) files copied`n" -ForegroundColor Cyan

if ($FailedFiles.Count -gt 0) {
    Write-Host "❌ ERROR: Some required files were not found!" -ForegroundColor Red
    Write-Host "Missing files:" -ForegroundColor Red
    $FailedFiles | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
    Write-Host "`nPlease ensure all extension files exist before packaging.`n" -ForegroundColor Yellow
    exit 1
}

# Verify manifest version
Write-Host "[3/4] Verifying manifest.json..." -ForegroundColor Yellow
$ManifestPath = Join-Path $BuildDir "manifest.json"
try {
    $Manifest = Get-Content $ManifestPath -Raw | ConvertFrom-Json
    $ManifestVersion = $Manifest.version
    
    if ($ManifestVersion -eq $Version) {
        Write-Host "  ✓ Version: $ManifestVersion" -ForegroundColor Green
    } else {
        Write-Host "  ⚠ Warning: Script expects v$Version but manifest shows v$ManifestVersion" -ForegroundColor Yellow
    }
    
    Write-Host "  ✓ Name: $($Manifest.name)" -ForegroundColor Green
    Write-Host "  ✓ Manifest Version: $($Manifest.manifest_version)" -ForegroundColor Green
    Write-Host "  ✓ Permissions: $($Manifest.permissions -join ', ')" -ForegroundColor Green
}
catch {
    Write-Host "  ✗ Failed to parse manifest.json" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
    exit 1
}

# Create ZIP package
Write-Host "`n[4/4] Creating ZIP package..." -ForegroundColor Yellow

# Remove old zip if exists
if (Test-Path $ZipName) {
    Remove-Item -Force $ZipName
    Write-Host "  ✓ Removed old package" -ForegroundColor Green
}

try {
    Compress-Archive -Path "$BuildDir\*" -DestinationPath $ZipName -Force -ErrorAction Stop
    Write-Host "  ✓ Package created: $ZipName" -ForegroundColor Green
    
    $ZipSize = (Get-Item $ZipName).Length
    $ZipSizeKB = [math]::Round($ZipSize / 1KB, 2)
    $ZipSizeMB = [math]::Round($ZipSize / 1MB, 2)
    
    if ($ZipSizeKB -lt 1024) {
        Write-Host "  ✓ Size: $ZipSizeKB KB" -ForegroundColor Green
    } else {
        Write-Host "  ✓ Size: $ZipSizeMB MB" -ForegroundColor Green
    }
    
    # Verify ZIP is not too large (Chrome Web Store has 128MB limit, but warn at 10MB)
    if ($ZipSizeMB -gt 10) {
        Write-Host "  ⚠ Warning: Package is large ($ZipSizeMB MB). Consider optimizing." -ForegroundColor Yellow
    }
    
    if ($ZipSizeMB -gt 128) {
        Write-Host "  ✗ Error: Package exceeds Chrome Web Store limit (128MB)" -ForegroundColor Red
        exit 1
    }
}
catch {
    Write-Host "  ✗ Failed to create ZIP package" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
    exit 1
}

# Success summary
Write-Host "`n✅ PACKAGING COMPLETE!" -ForegroundColor Green
Write-Host "====================================`n" -ForegroundColor Green

Write-Host "📦 Package: $ZipName" -ForegroundColor Cyan
Write-Host "📂 Location: $(Get-Location)\$ZipName`n" -ForegroundColor Cyan

Write-Host "📋 What's included:" -ForegroundColor White
$FilesToCopy | ForEach-Object { Write-Host "   - $_" -ForegroundColor Gray }

Write-Host "`n🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Go to: https://chrome.google.com/webstore/devconsole" -ForegroundColor White
Write-Host "   2. Click 'New Item'" -ForegroundColor White
Write-Host "   3. Upload: $ZipName" -ForegroundColor White
Write-Host "   4. Fill in store listing (see PUBLISHING_GUIDE.md)" -ForegroundColor White
Write-Host "   5. Submit for review`n" -ForegroundColor White

Write-Host "📖 For detailed instructions, see: PUBLISHING_GUIDE.md`n" -ForegroundColor Cyan

# Optional: List ZIP contents for verification
Write-Host "🔍 Package contents:" -ForegroundColor Yellow
try {
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $Zip = [System.IO.Compression.ZipFile]::OpenRead((Resolve-Path $ZipName))
    $Zip.Entries | ForEach-Object {
        $Size = [math]::Round($_.Length / 1KB, 2)
        Write-Host "   $($_.FullName) ($Size KB)" -ForegroundColor Gray
    }
    $Zip.Dispose()
}
catch {
    Write-Host "   (Could not read ZIP contents)" -ForegroundColor Gray
}

Write-Host "`n✨ Ready to publish! Good luck! ✨`n" -ForegroundColor Green
