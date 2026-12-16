param(
    [string]$BaseUrl = ""
)

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$configPath = Join-Path $root "base-url.config.json"

function Normalize-BaseUrl([string]$url) {
    $u = $url.Trim()
    if ([string]::IsNullOrWhiteSpace($u) -or $u -eq "/") {
        return "/"
    }
    if (-not $u.StartsWith("/")) { $u = "/" + $u }
    if (-not $u.EndsWith("/")) { $u = $u + "/" }
    return $u
}

if (-not (Test-Path $configPath)) {
    throw "Config file not found: $configPath"
}

$config = Get-Content $configPath -Raw | ConvertFrom-Json
$oldBase = Normalize-BaseUrl ([string]$config.base_url)

if (-not [string]::IsNullOrWhiteSpace($BaseUrl)) {
    $newBase = Normalize-BaseUrl $BaseUrl
    $config.base_url = $newBase
    $configJson = $config | ConvertTo-Json -Depth 4
    [System.IO.File]::WriteAllText($configPath, $configJson + "`n", (New-Object System.Text.UTF8Encoding($false)))
} else {
    $newBase = $oldBase
}

Write-Host "Applying base_url: '$newBase' (previous: '$oldBase')"

# 1. Update assets/js/config.js
$jsConfigPath = Join-Path $root "assets\js\config.js"
$jsConfigContent = "// Single source of truth for client-side base URL (updated by set-base-url.ps1)`nwindow.BO_BASE_URL = '$newBase';`n"
[System.IO.File]::WriteAllText($jsConfigPath, $jsConfigContent, (New-Object System.Text.UTF8Encoding($false)))

# 2. Update .htaccess (RewriteBase & ErrorDocument 404)
$htaccessPath = Join-Path $root ".htaccess"
if (Test-Path $htaccessPath) {
    $ht = Get-Content $htaccessPath -Raw -Encoding UTF8
    $ht = [regex]::Replace($ht, '(?m)^(\s*RewriteBase\s+).*$', "`${1}$newBase")
    $ht = [regex]::Replace($ht, '(?m)^(\s*ErrorDocument\s+404\s+).*$', "`${1}${newBase}404.html")
    [System.IO.File]::WriteAllText($htaccessPath, $ht, (New-Object System.Text.UTF8Encoding($false)))
}

# 3. Update all .html files
$htmlFiles = Get-ChildItem -Path $root -Recurse -Filter "*.html"
$updatedHtml = 0
$escapedOld = [regex]::Escape($oldBase)

foreach ($f in $htmlFiles) {
    $content = Get-Content $f.FullName -Raw -Encoding UTF8
    $orig = $content

    # Update or insert <base href="..."> in <head>
    if ($content -match '<base\s+href="[^"]*"\s*/?>') {
        $content = [regex]::Replace($content, '<base\s+href="[^"]*"\s*/?>', "<base href=""$newBase"">")
    } elseif ($content -match '<head>') {
        $content = [regex]::Replace($content, '<head>', "<head>`n    <base href=""$newBase"">", 1)
    }

    # Update data-base-url="..."
    $content = [regex]::Replace($content, 'data-base-url="[^"]*"', "data-base-url=""$newBase""")

    if ($content -ne $orig) {
        [System.IO.File]::WriteAllText($f.FullName, $content, (New-Object System.Text.UTF8Encoding($false)))
        $updatedHtml++
    }
}

Write-Host "Updated .htaccess, assets/js/config.js, and $updatedHtml HTML file(s)."
