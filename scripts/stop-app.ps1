Get-CimInstance Win32_Process | Where-Object {
  $_.Name -match 'node.exe|powershell.exe' -and (
    $_.CommandLine -match 'server\\server.js' -or
    $_.CommandLine -match 'vite' -or
    $_.CommandLine -match 'bootcamp project'
  )
} | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

Write-Host 'Stopped project processes.'
