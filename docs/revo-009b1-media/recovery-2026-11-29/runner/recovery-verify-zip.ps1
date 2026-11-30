$ErrorActionPreference = 'Stop'
$recoveryConfig = ConvertFrom-Json ([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'recovery-current.json')))
$recoveryPackage = Join-Path $recoveryConfig.root 'outputs/REVO-009B1-QA19-fixes.zip'
$recoveryPackageRecord = ConvertFrom-Json ([IO.File]::ReadAllText((Join-Path $recoveryConfig.root 'outputs/REVO-009B1-QA19-package.json')))
Add-Type -AssemblyName System.IO.Compression.FileSystem
$recoveryArchive = [IO.Compression.ZipFile]::OpenRead($recoveryPackage)
try {
  function Read-RecoveryEntry([string]$Name) {
    $reader = [IO.StreamReader]::new($recoveryArchive.GetEntry($Name).Open())
    try { return $reader.ReadToEnd() } finally { $reader.Dispose() }
  }
  $recoveryReadme = Read-RecoveryEntry 'README.md'
  $recoveryManifest = ConvertFrom-Json (Read-RecoveryEntry 'MANIFEST.json')
  [IO.File]::WriteAllText((Join-Path $recoveryConfig.out 'package-README.md'), $recoveryReadme)
  [IO.File]::WriteAllText((Join-Path $recoveryConfig.out 'package-MANIFEST.json'), ($recoveryManifest | ConvertTo-Json -Depth 25))
  $recoveryVerified = 0
  $recoveryOverlay = @()
  foreach ($recoveryFile in $recoveryManifest.files) {
    if ([IO.Path]::IsPathRooted($recoveryFile.path) -or $recoveryFile.path.Split('/') -contains '..') { throw 'Unsafe archive path' }
    $recoveryEntry = $recoveryArchive.GetEntry($recoveryFile.path)
    if ($null -eq $recoveryEntry -or $recoveryEntry.Length -ne $recoveryFile.bytes) { throw ('ZIP entry mismatch: ' + $recoveryFile.path) }
    $recoveryHasher = [Security.Cryptography.SHA256]::Create()
    $recoveryStream = $recoveryEntry.Open()
    try { $recoveryHash = [BitConverter]::ToString($recoveryHasher.ComputeHash($recoveryStream)).Replace('-', '').ToLowerInvariant() }
    finally { $recoveryStream.Dispose(); $recoveryHasher.Dispose() }
    if ($recoveryHash -ne $recoveryFile.sha256) { throw ('ZIP hash mismatch: ' + $recoveryFile.path) }
    $recoveryVerified++
    if ($recoveryFile.path.StartsWith('overlay/')) {
      $recoveryRelative = $recoveryFile.path.Substring(8)
      $recoveryLocal = Join-Path $recoveryConfig.repo $recoveryRelative
      $recoveryLocalHash = if (Test-Path -LiteralPath $recoveryLocal -PathType Leaf) { (Get-FileHash -LiteralPath $recoveryLocal -Algorithm SHA256).Hash.ToLowerInvariant() } else { $null }
      $recoveryOverlay += [pscustomobject]@{ path = $recoveryRelative; matches = ($recoveryLocalHash -eq $recoveryFile.sha256); expected = $recoveryFile.sha256; actual = $recoveryLocalHash }
    }
  }
  $recoveryActualHash = (Get-FileHash -LiteralPath $recoveryPackage -Algorithm SHA256).Hash.ToLowerInvariant()
  if ($recoveryActualHash -ne $recoveryPackageRecord.sha256) { throw 'Whole ZIP hash mismatch' }
  $recoveryResult = [pscustomobject]@{
    checkedAt = [DateTime]::UtcNow.ToString('o'); package = $recoveryPackage; sha256 = $recoveryActualHash
    baseCommit = $recoveryManifest.baseCommit; entries = $recoveryArchive.Entries.Count; verifiedPayloadFiles = $recoveryVerified
    overlayFiles = $recoveryOverlay.Count; overlayMismatches = @($recoveryOverlay | Where-Object { -not $_.matches })
    pngEntries = @($recoveryArchive.Entries | Where-Object { $_.FullName.EndsWith('.png') }).Count
    videoEntries = @($recoveryArchive.Entries | Where-Object { $_.FullName.EndsWith('.webm') }).Count
    overlay = $recoveryOverlay; reapplied = $false
  }
  [IO.File]::WriteAllText((Join-Path $recoveryConfig.out 'package-verification.json'), ($recoveryResult | ConvertTo-Json -Depth 25))
  Write-Output $recoveryReadme
  Write-Output ('Payload verified: ' + $recoveryVerified + '; overlay files: ' + $recoveryOverlay.Count + '; mismatches: ' + $recoveryResult.overlayMismatches.Count)
  if ($recoveryResult.overlayMismatches.Count -gt 0) { throw 'Overlay differs; inspect before proceeding' }
} finally { $recoveryArchive.Dispose() }
