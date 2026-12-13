@echo off
start "" "https://pohang-yewon.pohang-yewon.workers.dev/admin/dashboard/"
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $s=Get-Content -LiteralPath (Join-Path $env:LOCALAPPDATA 'PohangGuide-admin.dpapi') | ConvertTo-SecureString; $k=[System.Net.NetworkCredential]::new('', $s).Password; Set-Clipboard -Value $k; Write-Host 'Paste the key into the administrator field within 45 seconds.'; Start-Sleep -Seconds 45; if (([string](Get-Clipboard -Raw)).Trim() -ceq $k) {Set-Clipboard -Value ''}"
