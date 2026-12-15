# Verifies the Dark Factory setup. Read-only.
$env:WSL_UTF8 = 1
$root = $PSScriptRoot
function Show-Check($name, $ok, $fix) {
    if ($ok) { Write-Output "[ok]   $name" } else { Write-Output "[todo] $name -> $fix" }
}
$docker = "$env:ProgramFiles\Docker\Docker\resources\bin\docker.exe"
$band = "$env:LOCALAPPDATA\Band\band.exe"
$reboot = Test-Path 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Component Based Servicing\RebootPending'
Show-Check 'No restart pending' (-not $reboot) 'restart Windows'
Show-Check 'Docker Desktop installed' (Test-Path $docker) 'reinstall Docker Desktop'
$engine = $false
if (Test-Path $docker) { try { $v = & $docker version --format '{{.Server.Version}}' 2>$null; $engine = ($LASTEXITCODE -eq 0 -and $v) } catch {} }
Show-Check 'Docker engine running' $engine 'open Docker Desktop and accept its terms'
Show-Check 'BAND Desktop installed' (Test-Path $band) 'reinstall BAND Desktop'
$daemon = $false
if (Test-Path $band) { try { $s = & $band daemon status 2>$null | Out-String; $daemon = ($s -match 'daemon running') } catch {} }
Show-Check 'BAND daemon running' $daemon 'open Band and finish the setup wizard'
Show-Check 'Claude Code installed' ([bool](Get-Command claude -ErrorAction SilentlyContinue)) 'install Claude Code'
$gh = $false
try { gh auth status 2>$null | Out-Null; $gh = ($LASTEXITCODE -eq 0) } catch {}
Show-Check 'GitHub CLI signed in' $gh 'run: gh auth login'
Show-Check 'Test tool environment' (Test-Path "$root\.venv\Scripts\pytest.exe") 'recreate .venv'
