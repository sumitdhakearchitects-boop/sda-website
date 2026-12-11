$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$JsonPath = Join-Path $Root "data\projects.json"
$JsPath = Join-Path $Root "data\projects.js"

$jsonText = [System.IO.File]::ReadAllText($JsonPath, [System.Text.UTF8Encoding]::new($false))
$jsContent = "window.SDA_DATA = " + $jsonText.Trim() + ";"
[System.IO.File]::WriteAllText($JsPath, $jsContent, [System.Text.UTF8Encoding]::new($false))
Write-Host "Synced $JsPath from $JsonPath"
