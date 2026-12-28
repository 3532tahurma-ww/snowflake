# Snowflake - local server for the company editor (opened by editor.bat)
# Serves the project at http://localhost:<port>/ and saves tools/editor.html into companies.js
# (previous version is kept in tools/companies.backup.js) and companies/<id>.png.
# Only reachable from this computer. Close the window (or Ctrl+C) to stop.
# (ASCII only, for Windows PowerShell 5.1.)

param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path.TrimEnd('\')
$dataFile = Join-Path $root 'companies.js'
$backupFile = Join-Path $PSScriptRoot 'companies.backup.js'
$logoDir = Join-Path $root 'companies'
$swFile = Join-Path $root 'sw.js'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$MAX_LOGO = 4MB

$MIME = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.svg' = 'image/svg+xml'
}

function Send($ctx, [int]$code, [string]$type, [byte[]]$bytes) {
  $res = $ctx.Response
  $res.StatusCode = $code
  $res.ContentType = $type
  $res.Headers['Cache-Control'] = 'no-store'
  $res.ContentLength64 = $bytes.Length
  $res.OutputStream.Write($bytes, 0, $bytes.Length)
  $res.OutputStream.Close()
}
function SendJson($ctx, [int]$code, [string]$json) { Send $ctx $code 'application/json; charset=utf-8' $utf8.GetBytes($json) }

function BumpSw {
  $sw = [IO.File]::ReadAllText($swFile, $utf8)
  $m = [regex]::Match($sw, 'snowflake-v(\d+)')
  if (-not $m.Success) { return '' }
  $next = 'snowflake-v' + ([int]$m.Groups[1].Value + 1)
  [IO.File]::WriteAllText($swFile, $sw.Replace($m.Value, $next), $utf8)
  return $next
}

function SaveCompanies($ctx) {
  $reader = New-Object IO.StreamReader($ctx.Request.InputStream, $utf8)
  $body = $reader.ReadToEnd().Trim()
  $reader.Close()
  try { $obj = $body | ConvertFrom-Json } catch { SendJson $ctx 400 '{"ok":false,"error":"invalid JSON"}'; return }
  $list = @($obj.companies)
  if ($null -eq $obj.companies -or $list.Count -eq 0 -or $null -eq $obj.apps) { SendJson $ctx 400 '{"ok":false,"error":"companies or apps missing"}'; return }
  foreach ($c in $list) {
    if ([string]$c.id -cnotmatch '^[a-z0-9-]+$' -or -not ([string]$c.name).Trim()) { SendJson $ctx 400 '{"ok":false,"error":"company without id or name"}'; return }
  }
  $content = "// Companies and the company of every app. Written by editor.bat: edit it there, not by hand.`nconst COMPANY_DATA = $body;`n"
  $old = ''
  if (Test-Path $dataFile) { $old = [IO.File]::ReadAllText($dataFile, $utf8) }
  if ($old -ceq $content) { SendJson $ctx 200 '{"ok":true,"changed":false}'; return }
  if ($old) { [IO.File]::WriteAllText($backupFile, $old, $utf8) }
  [IO.File]::WriteAllText($dataFile, $content, $utf8)
  $ver = BumpSw
  Write-Host ("  saved  " + (Get-Date -Format 'HH:mm:ss') + "  ($ver)") -ForegroundColor Green
  SendJson $ctx 200 ('{"ok":true,"changed":true,"sw":"' + $ver + '"}')
}

# The editor converts every picture to a square PNG first, so only PNG is accepted
function SaveLogo($ctx) {
  $id = [string]$ctx.Request.QueryString['id']
  if ($id -cnotmatch '^[a-z0-9-]+$') { SendJson $ctx 400 '{"ok":false,"error":"bad id"}'; return }
  if ($ctx.Request.ContentLength64 -gt $MAX_LOGO) { SendJson $ctx 413 '{"ok":false,"error":"too large"}'; return }
  $ms = New-Object IO.MemoryStream
  $ctx.Request.InputStream.CopyTo($ms)
  $bytes = $ms.ToArray()
  if ($bytes.Length -lt 8 -or $bytes.Length -gt $MAX_LOGO -or [BitConverter]::ToString($bytes, 0, 4) -ne '89-50-4E-47') { SendJson $ctx 400 '{"ok":false,"error":"not a PNG"}'; return }
  [IO.Directory]::CreateDirectory($logoDir) | Out-Null
  [IO.File]::WriteAllBytes((Join-Path $logoDir "$id.png"), $bytes)
  Write-Host "  logo   companies/$id.png" -ForegroundColor Green
  SendJson $ctx 200 ('{"ok":true,"logo":"companies/' + $id + '.png?v=' + [DateTimeOffset]::UtcNow.ToUnixTimeSeconds() + '"}')
}

function ServeFile($ctx, [string]$path) {
  if ($path -eq '/') { $path = '/index.html' }
  $full = [IO.Path]::GetFullPath((Join-Path $root ($path.TrimStart('/') -replace '/', '\')))
  if (-not $full.StartsWith("$root\", [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $full -PathType Leaf)) {
    SendJson $ctx 404 '{"error":"not found"}'; return
  }
  $type = $MIME[[IO.Path]::GetExtension($full).ToLower()]
  if (-not $type) { $type = 'application/octet-stream' }
  Send $ctx 200 $type ([IO.File]::ReadAllBytes($full))
}

$listener = $null
foreach ($p in 8830..8850) {
  try {
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add("http://localhost:$p/")
    $l.Start()
    $listener = $l; $port = $p; break
  } catch { }
}
if (-not $listener) { Write-Host 'No free port (8830-8850).' -ForegroundColor Red; exit 1 }

$editor = "http://localhost:$port/tools/editor.html"
Write-Host ''
Write-Host '  Snowflake - Editor' -ForegroundColor Cyan
Write-Host "  Editor:     $editor"
Write-Host "  Snowflake:  http://localhost:$port/"
Write-Host '  Close this window (or Ctrl+C) to stop.'
Write-Host ''
if (-not $NoBrowser) { Start-Process $editor }

try {
  while ($listener.IsListening) {
    $task = $listener.GetContextAsync()
    while (-not $task.AsyncWaitHandle.WaitOne(300)) { }
    $ctx = $task.GetAwaiter().GetResult()
    try {
      $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
      $method = $ctx.Request.HttpMethod
      if ($method -eq 'POST') {
        # Other websites cannot send this header without permission, so only the editor can save
        if ($ctx.Request.Headers['X-Snowflake-Editor'] -ne '1') { SendJson $ctx 403 '{"ok":false,"error":"forbidden"}' }
        elseif ($path -eq '/api/companies') { SaveCompanies $ctx }
        elseif ($path -eq '/api/logo') { SaveLogo $ctx }
        else { SendJson $ctx 404 '{"ok":false,"error":"not found"}' }
      }
      elseif ($path -eq '/api/ping') { SendJson $ctx 200 '{"ok":true}' }
      elseif ($method -eq 'GET') { ServeFile $ctx $path }
      else { SendJson $ctx 405 '{"error":"not supported"}' }
    } catch {
      Write-Host ("  error: " + $_.Exception.Message) -ForegroundColor Red
      try { SendJson $ctx 500 '{"ok":false,"error":"server error"}' } catch { try { $ctx.Response.Abort() } catch { } }
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
