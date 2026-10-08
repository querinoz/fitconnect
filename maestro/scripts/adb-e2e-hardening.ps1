# PowerShell Maestro-parity E2E (adb): hardening evidence.
# Selectors accept English and pt-PT copy (the app defaults to pt-PT since the
# design-parity increments). ASCII-only on purpose: Windows PowerShell 5.1 reads
# BOM-less scripts as ANSI, so accented pt letters are matched with ".{1,2}".
#
#   -SelfTest   only dumps the current screen and reports which selectors match;
#               no pm clear, no taps (safe to run against a live session).
#   -Email/-Password  LOCAL_DEMO persona credentials for the auth screen (the
#               guest screen leads to sign-in; there is no anonymous path).
#   -CoachEmail/-CoachPassword  LOCAL_DEMO persona with the coach entitlement; the
#               coach phase switches experience in Profile. Skipped when absent.
#               Never pass a real account to either.
param(
  [string]$Serial = "emulator-5554",
  [string]$Package = "com.fitconnect.android.debug",
  [string]$OutDir = (Join-Path $PSScriptRoot "..\..\docs\qa\screenshots\adb-e2e"),
  [string]$Email = "",
  [string]$Password = "",
  [string]$CoachEmail = "",
  [string]$CoachPassword = "",
  [switch]$SelfTest
)
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
if (-not (Test-Path $adb)) { $adb = "adb" }

# Exact-label selectors: English | pt-PT.
$L = @{
  Continue     = 'Continue|Continuar'
  EnterAthlete = 'Enter Athlete OS|Entrar no Athlete OS'
  Skip         = 'Skip for now|Saltar por agora'
  EnterCoach   = 'Enter Coach OS|Entrar no Coach OS'
  SignIn       = 'Sign in|Entrar'
}
# Screen markers.
$AthleteHome = 'resource-id="athlete_os"|Good (morning|afternoon|evening)|This week performance|Today, selected|Bom dia, |Boa tarde, |Boa noite, |Desempenho desta semana|athlete_os'
$CoachHome   = 'resource-id="coach_(os|bottom_nav|nav_rail)"'

function Dump() {
  & $adb -s $Serial shell uiautomator dump /sdcard/ui.xml | Out-Null
  return ((& $adb -s $Serial shell cat /sdcard/ui.xml) -join '')
}
function FindExact([string]$xml, [string]$pattern) {
  foreach ($attr in 'content-desc', 'text') {
    $m = [regex]::Match($xml, "$attr=`"(?:$pattern)`"[^>]*bounds=`"\[(\d+),(\d+)\]\[(\d+),(\d+)\]`"")
    if ($m.Success) { return $m }
  }
  return $null
}
function TapExact([string]$pattern) {
  $m = FindExact (Dump) $pattern
  if (-not $m) { Write-Host "MISS exact $pattern"; return $false }
  $cx = [int](([int]$m.Groups[1].Value + [int]$m.Groups[3].Value) / 2)
  $cy = [int](([int]$m.Groups[2].Value + [int]$m.Groups[4].Value) / 2)
  & $adb -s $Serial shell input tap $cx $cy
  Write-Host "TAP exact $pattern"
  return $true
}
function HasExact([string]$xml, [string]$pattern) {
  return [regex]::IsMatch($xml, "(content-desc|text)=`"(?:$pattern)`"")
}
function Shot([string]$sub, [string]$name) {
  $dir = Join-Path $OutDir $sub
  New-Item -ItemType Directory -Force $dir | Out-Null
  & $adb -s $Serial shell screencap -p "/sdcard/$name.png"
  & $adb -s $Serial pull "/sdcard/$name.png" (Join-Path $dir "$name.png") | Out-Null
}
function SignInIfAsked([string]$Email, [string]$Password) {
  $xml = Dump
  if (-not ($xml -match 'resource-id="screen_auth"|password="true"')) { return }
  if (-not $Email -or -not $Password) { Write-Host "AUTH screen reached; pass -Email/-Password (LOCAL_DEMO persona) to continue"; return }
  $fields = [regex]::Matches($xml, 'class="android.widget.EditText"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"')
  if ($fields.Count -lt 2) { Write-Host "MISS auth fields"; return }
  foreach ($pair in @(@(0, $Email), @(1, $Password))) {
    $f = $fields[$pair[0]]
    & $adb -s $Serial shell input tap ([int](([int]$f.Groups[1].Value + [int]$f.Groups[3].Value) / 2)) ([int](([int]$f.Groups[2].Value + [int]$f.Groups[4].Value) / 2))
    & $adb -s $Serial shell input text $pair[1]
  }
  & $adb -s $Serial shell input keyevent 111
  [void](TapExact $L.SignIn)
  Start-Sleep 4
}

if ($SelfTest) {
  $xml = Dump
  foreach ($k in $L.Keys | Sort-Object) { Write-Host ("SELECTOR {0,-12} {1}" -f $k, $(if (HasExact $xml $L[$k]) { "MATCH" } else { "-" })) }
  Write-Host ("MARKER athlete-home {0}" -f $(if ($xml -match $AthleteHome) { "MATCH" } else { "-" }))
  Write-Host ("MARKER coach-home   {0}" -f $(if ($xml -match $CoachHome) { "MATCH" } else { "-" }))
  exit 0
}

function Walk([string]$enterPattern, [string]$homeMarker, [string]$label, [string]$em, [string]$pw) {
  for ($i = 0; $i -lt 16; $i++) {
    $xml = Dump
    if ($xml -match $homeMarker) { Write-Host "$label HOME"; return }
    if (HasExact $xml $enterPattern) { [void](TapExact $enterPattern); Start-Sleep 2; continue }
    if (HasExact $xml $L.Skip) { [void](TapExact $L.Skip); Start-Sleep 1; continue }
    if ($xml -match 'password="true"') { SignInIfAsked $em $pw; continue }
    if (HasExact $xml $L.Continue) { [void](TapExact $L.Continue); Start-Sleep 1; continue }
    Write-Host "$label step $i"
  }
}

& $adb -s $Serial shell pm clear $Package | Out-Null
Start-Sleep 1
& $adb -s $Serial shell monkey -p $Package -c android.intent.category.LAUNCHER 1 | Out-Null
Start-Sleep 3
Walk $L.EnterAthlete $AthleteHome "ATHLETE" $Email $Password
$ok = (Dump) -match $AthleteHome
Shot "athlete" "hardening-athlete-home"
Write-Host "ATHLETE_ADB=$ok"
if (-not $ok) { exit 1 }

# Coach phase: fresh install state, coach-entitled LOCAL_DEMO persona, then the
# Profile experience switcher (unified identity: no coach login).
if (-not $CoachEmail -or -not $CoachPassword) {
  Write-Host "COACH_ADB=SKIPPED (no -CoachEmail/-CoachPassword)"
  Write-Host "CROSS_ROLE_SEQUENTIAL=ATHLETE_ONLY"
  exit 0
}
& $adb -s $Serial shell pm clear $Package | Out-Null
Start-Sleep 1
& $adb -s $Serial shell monkey -p $Package -c android.intent.category.LAUNCHER 1 | Out-Null
Start-Sleep 3
Walk $L.EnterAthlete $AthleteHome "COACH-PERSONA" $CoachEmail $CoachPassword
[void](TapExact 'Perfil|Profile')
Start-Sleep 2
for ($i = 0; $i -lt 6; $i++) {
  if ((Dump) -match 'resource-id="mode_option_coach"') { break }
  & $adb -s $Serial shell input swipe 540 1700 540 900 300
  Start-Sleep 1
}
$m = [regex]::Match((Dump), 'resource-id="mode_option_coach"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"')
if ($m.Success) {
  & $adb -s $Serial shell input tap ([int](([int]$m.Groups[1].Value + [int]$m.Groups[3].Value) / 2)) ([int](([int]$m.Groups[2].Value + [int]$m.Groups[4].Value) / 2))
  Start-Sleep 3
} else { Write-Host "MISS mode_option_coach" }
Walk $L.EnterCoach $CoachHome "COACH" $CoachEmail $CoachPassword
$ok2 = (Dump) -match $CoachHome
Shot "coach" "hardening-coach-overview"
Write-Host "COACH_ADB=$ok2"
if (-not $ok2) { exit 2 }
Write-Host "CROSS_ROLE_SEQUENTIAL=PASS"
exit 0
