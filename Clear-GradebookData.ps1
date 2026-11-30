[CmdletBinding(SupportsShouldProcess = $true, ConfirmImpact = 'High')]
param()

$ErrorActionPreference = 'Stop'
$dataDirectory = Join-Path $PSScriptRoot 'StudentGradebookAPI\GradebookData'
$dataFiles = @('students.json', 'courses.json', 'courseInstances.json', 'studentCourseInstances.json')
$backupDirectory = Join-Path $dataDirectory (Join-Path 'Backups' (Get-Date -Format 'yyyyMMdd-HHmmssfff'))

if (-not $PSCmdlet.ShouldProcess($dataDirectory, 'Back up and clear gradebook data')) {
	return
}

New-Item -ItemType Directory -Path $dataDirectory -Force | Out-Null
$existingFiles = @($dataFiles | Where-Object { Test-Path (Join-Path $dataDirectory $_) -PathType Leaf })
if ($existingFiles.Count -gt 0) {
	New-Item -ItemType Directory -Path $backupDirectory -Force | Out-Null
	foreach ($fileName in $existingFiles) {
		Copy-Item -LiteralPath (Join-Path $dataDirectory $fileName) -Destination (Join-Path $backupDirectory $fileName)
	}
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
foreach ($fileName in $dataFiles) {
	[System.IO.File]::WriteAllText((Join-Path $dataDirectory $fileName), '[]', $utf8NoBom)
}

Write-Host 'Gradebook data cleared.'
if ($existingFiles.Count -gt 0) {
	Write-Host "Previous data backed up to: $backupDirectory"
}
