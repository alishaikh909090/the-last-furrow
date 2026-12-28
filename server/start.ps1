# The Last Furrow: starts the game server on this PC and tells the game where to find it.
$ErrorActionPreference = 'Continue'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $here
$log = Join-Path $here 'log.txt'
function Say($t) { $l = '{0}  {1}' -f (Get-Date -Format 'HH:mm:ss'), $t; Write-Host $l; Add-Content -LiteralPath $log -Value $l -Encoding UTF8 }
function Find($name, $more) { $c = Get-Command $name -ErrorAction SilentlyContinue; if ($c) { return $c.Source }; foreach ($m in $more) { if (Test-Path -LiteralPath $m) { return $m } }; return $null }
Set-Content -LiteralPath $log -Value '' -Encoding UTF8
$Host.UI.RawUI.WindowTitle = 'The Last Furrow server (keep this window open)'

$exe = Join-Path $here 'server.exe'
if (-not (Test-Path $exe) -or (Get-Item $exe).LastWriteTime -lt (Get-Item 'server.rs').LastWriteTime) {
  $rustc = Find 'rustc' @("$env:USERPROFILE\.cargo\bin\rustc.exe")
  if (-not $rustc) { Say 'STOP: Rust was not found on this PC.'; Read-Host 'Press Enter'; exit 1 }
  Say 'Building the server, one time only...'
  & $rustc -O --edition 2021 server.rs -o server.exe 2>&1 | ForEach-Object { Add-Content -LiteralPath $log -Value "$_" }
  if (-not (Test-Path $exe)) { Say 'STOP: the build failed. See log.txt'; Read-Host 'Press Enter'; exit 1 }
  Say 'BUILD OK'
}
$cf = Find 'cloudflared' @("${env:ProgramFiles(x86)}\cloudflared\cloudflared.exe", "$env:ProgramFiles\cloudflared\cloudflared.exe", "$env:LOCALAPPDATA\Microsoft\WinGet\Links\cloudflared.exe", "$env:USERPROFILE\Documents\qchain\cloudflared.exe")
if (-not $cf) { Say 'STOP: cloudflared was not found on this PC.'; Read-Host 'Press Enter'; exit 1 }
$git = Find 'git' @("$env:ProgramFiles\Git\cmd\git.exe")
if (-not $git) { Say 'STOP: Git was not found on this PC.'; Read-Host 'Press Enter'; exit 1 }

# the PC does not go to sleep by itself while this window is open
Add-Type -Namespace Furrow -Name Awake -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);' -ErrorAction SilentlyContinue
try { [void][Furrow.Awake]::SetThreadExecutionState([uint32]2147483649) } catch { }

function Test-Url($u) { try { return (Invoke-WebRequest -UseBasicParsing -Uri "$u/api/ok" -TimeoutSec 8).Content -match 'last furrow' } catch { return $false } }
function Start-Server { if (Test-Url 'http://127.0.0.1:8787') { return $null }; $p = Start-Process -FilePath $exe -WorkingDirectory $here -PassThru -WindowStyle Hidden; Start-Sleep 1; return $p }
$repo = 'https://github.com/alishaikh909090/the-last-furrow.git'
function Publish($u) {
  $w = Join-Path $here 'address'
  if (-not (Test-Path (Join-Path $w '.git'))) { & $git clone -q --branch server --single-branch $repo $w 2>&1 | ForEach-Object { Add-Content -LiteralPath $log -Value "$_" } }
  if (-not (Test-Path (Join-Path $w '.git'))) { Say 'Could not download the address file from GitHub'; return $false }
  & $git -C $w pull -q --rebase 2>&1 | Out-Null
  [IO.File]::WriteAllText((Join-Path $w 'server.json'), "{`"url`":`"$u`"}`n")
  & $git -C $w add server.json 2>&1 | Out-Null
  & $git -C $w -c user.name=alishaikh909090 -c user.email=alishaikh909090@users.noreply.github.com commit -qm 'Server address' 2>&1 | Out-Null
  & $git -C $w push -q origin server 2>&1 | ForEach-Object { Add-Content -LiteralPath $log -Value "$_" }
  return ($LASTEXITCODE -eq 0)
}

$srv = Start-Server; $tun = $null; $url = ''; $told = ''; $bad = 0
if (Test-Url 'http://127.0.0.1:8787') { Say 'SERVER OK' } else { Say 'STOP: the server did not start.'; Read-Host 'Press Enter'; exit 1 }
try {
  while ($true) {
    if (-not (Test-Url 'http://127.0.0.1:8787')) { Say 'Starting the server again'; $srv = Start-Server }
    if (-not $tun -or $tun.HasExited -or $bad -ge 4) {
      if ($tun -and -not $tun.HasExited) { Stop-Process -Id $tun.Id -Force -ErrorAction SilentlyContinue }
      $url = ''; $bad = 0; $tl = Join-Path $here 'tunnel.log'; Remove-Item -LiteralPath $tl -ErrorAction SilentlyContinue
      Say 'Opening the tunnel...'
      $tun = Start-Process -FilePath $cf -ArgumentList 'tunnel', '--no-autoupdate', '--url', 'http://127.0.0.1:8787' -PassThru -WindowStyle Hidden -RedirectStandardError $tl -RedirectStandardOutput (Join-Path $here 'tunnel-out.log')
      for ($i = 0; $i -lt 40 -and -not $url; $i++) { Start-Sleep 1; $m = Select-String -LiteralPath $tl -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' -ErrorAction SilentlyContinue | Where-Object { $_.Matches[0].Value -ne 'https://api.trycloudflare.com' } | Select-Object -First 1; if ($m) { $url = $m.Matches[0].Value } }
      if (-not $url) { Say 'Cloudflare gave no address. Trying again in 2 minutes'; Stop-Process -Id $tun.Id -Force -ErrorAction SilentlyContinue; $tun = $null; Start-Sleep 120; continue }
      Say "TUNNEL OK $url"
    }
    if ($url -ne $told) { if (Publish $url) { $told = $url; Say 'ADDRESS OK. The game is online. Keep this window open.' } else { Say 'GitHub did not accept the address. If a GitHub sign-in window is open, please sign in. Trying again in 1 minute' } }
    Start-Sleep 60
    if (Test-Url $url) { $bad = 0 } else { $bad++ }
  }
} finally {
  if ($tun -and -not $tun.HasExited) { Stop-Process -Id $tun.Id -Force -ErrorAction SilentlyContinue }
  if ($srv -and -not $srv.HasExited) { Stop-Process -Id $srv.Id -Force -ErrorAction SilentlyContinue }
}
