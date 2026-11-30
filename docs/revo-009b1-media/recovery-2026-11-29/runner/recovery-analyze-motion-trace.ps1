$ErrorActionPreference = 'Stop'
$recoveryConfig = ConvertFrom-Json ([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'recovery-current.json')))
$recoveryTrace = Join-Path $recoveryConfig.repo 'test-results/revo/qa19-recovery-1129-b13-r01-artifacts/revo-electric-experiment.e-d8960-dden-page-and-route-changes/trace.zip'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$recoveryZip = [IO.Compression.ZipFile]::OpenRead($recoveryTrace)
$recoveryRows = @()
try {
  foreach ($recoveryEntry in $recoveryZip.Entries | Where-Object { $_.FullName.EndsWith('.trace') }) {
    $recoveryReader = [IO.StreamReader]::new($recoveryEntry.Open())
    $recoveryBefore = @{}
    try {
      while ($null -ne ($recoveryLine = $recoveryReader.ReadLine())) {
        if (-not ($recoveryLine.Contains('"type":"before"') -or $recoveryLine.Contains('"type":"after"'))) { continue }
        $recoveryEvent = ConvertFrom-Json $recoveryLine
        if ($recoveryEvent.type -eq 'before') { $recoveryBefore[$recoveryEvent.callId] = $recoveryEvent }
        elseif ($recoveryBefore.ContainsKey($recoveryEvent.callId)) {
          $recoveryStart = $recoveryBefore[$recoveryEvent.callId]
          $recoveryRows += [pscustomobject]@{ entry = $recoveryEntry.FullName; title = $recoveryStart.title; method = $recoveryStart.method; class = $recoveryStart.class; durationMs = [Math]::Round($recoveryEvent.endTime - $recoveryStart.startTime, 1); startTime = $recoveryStart.startTime; endTime = $recoveryEvent.endTime }
          $recoveryBefore.Remove($recoveryEvent.callId)
        }
      }
    } finally { $recoveryReader.Dispose() }
  }
} finally { $recoveryZip.Dispose() }
$recoveryResult = [pscustomobject]@{ source = $recoveryTrace; analyzedAt = [DateTime]::UtcNow.ToString('o'); calls = $recoveryRows; longest = @($recoveryRows | Sort-Object durationMs -Descending | Select-Object -First 20) }
[IO.File]::WriteAllText((Join-Path $recoveryConfig.out 'electric-motion-failure-analysis.json'), ($recoveryResult | ConvertTo-Json -Depth 8))
$recoveryResult.longest | Select-Object entry,title,method,durationMs | Format-Table -AutoSize
