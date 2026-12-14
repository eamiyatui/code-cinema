# Project-local Windows x64 bootstrap. No system-wide installs.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $root
try {
    $major = [int](node.exe -p 'process.versions.node.split(".")[0]')
    if ($major -lt 20) { throw "Node.js 20 or above is required." }
    $cache = Join-Path $root ".cache"
    New-Item -Path $cache -ItemType Directory -Force | Out-Null
    foreach ($where in @(".", "vendor/motion-kit/render")) {
        & npm.cmd ci --prefix $where --cache "$cache/npm" --ignore-scripts --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) { throw "npm ci failed in $where" }
    }
    $chrome = Join-Path $root "tools/chrome-headless-shell-win64/chrome-headless-shell.exe"
    if (-not (Test-Path -LiteralPath $chrome) -and -not $env:CHROME_PATH) {
        $uri = "https://storage.googleapis.com/chrome-for-testing-public/153.0.8010.12/win64/chrome-headless-shell-win64.zip"
        $zip = Join-Path $cache "chrome.zip"
        $expected = "7AEC872F3090E639C4237467624EA863C20FE2878914C93A6556BDBB52AA6C4C"
        if (-not (Test-Path -LiteralPath $zip) -or (Get-FileHash -LiteralPath $zip).Hash -ne $expected) {
            & curl.exe -fsSL --retry 2 $uri -o $zip
            if ($LASTEXITCODE -ne 0) { throw "Unable to fetch Chrome Headless Shell." }
        }
        if ((Get-FileHash -LiteralPath $zip).Hash -ne $expected) { throw "Checksum mismatch." }
        Expand-Archive -LiteralPath $zip -DestinationPath $PSScriptRoot -Force
    }
    & node.exe tools/doctor.mjs
    if ($LASTEXITCODE -ne 0) { throw "Environment check failed." }
} finally {
    Pop-Location
}
