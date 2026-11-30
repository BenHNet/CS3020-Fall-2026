[CmdletBinding(SupportsShouldProcess = $true, ConfirmImpact = 'High')]
param()

$ErrorActionPreference = 'Stop'
$dataDirectory = Join-Path $PSScriptRoot 'StudentGradebookAPI\GradebookData'

if (-not $PSCmdlet.ShouldProcess($dataDirectory, 'Back up, clear, and repopulate gradebook data')) {
	return
}

& (Join-Path $PSScriptRoot 'Clear-GradebookData.ps1') -Confirm:$false
if (-not $?) {
	throw 'Clearing gradebook data failed; sample data was not populated.'
}

& (Join-Path $PSScriptRoot 'Populate-GradebookData.ps1') -Confirm:$false
if (-not $?) {
	throw 'Populating gradebook data failed.'
}
