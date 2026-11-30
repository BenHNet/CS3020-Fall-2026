[CmdletBinding(SupportsShouldProcess = $true)]
param()

$ErrorActionPreference = 'Stop'
$dataDirectory = Join-Path $PSScriptRoot 'StudentGradebookAPI\GradebookData'
$dataFiles = @('students.json', 'courses.json', 'courseInstances.json', 'studentCourseInstances.json')

$students = @(
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b01'; FirstName = 'Alex'; LastName = 'Morgan' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b02'; FirstName = 'Jamie'; LastName = 'Chen' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b03'; FirstName = 'Riley'; LastName = 'Patel' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b04'; FirstName = 'Taylor'; LastName = 'Brooks' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b05'; FirstName = 'Jordan'; LastName = 'Kim' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b06'; FirstName = 'Casey'; LastName = 'Rivera' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b07'; FirstName = 'Morgan'; LastName = 'Foster' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b08'; FirstName = 'Avery'; LastName = 'Nguyen' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b09'; FirstName = 'Quinn'; LastName = 'Bennett' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b10'; FirstName = 'Cameron'; LastName = 'Price' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b11'; FirstName = 'Skyler'; LastName = 'Reed' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b12'; FirstName = 'Drew'; LastName = 'Carter' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b13'; FirstName = 'Emerson'; LastName = 'Bailey' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b14'; FirstName = 'Parker'; LastName = 'Cooper' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b15'; FirstName = 'Rowan'; LastName = 'Ward' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b16'; FirstName = 'Reese'; LastName = 'Murphy' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b17'; FirstName = 'Finley'; LastName = 'Bailey' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b18'; FirstName = 'Sage'; LastName = 'Howard' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b19'; FirstName = 'Robin'; LastName = 'Cox' }
	[ordered]@{ StudentId = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b20'; FirstName = 'Kendall'; LastName = 'Diaz' }
)

$courses = @(
	[ordered]@{ CourseID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88c01'; Title = 'CS 3020'; Description = 'Advanced Object-Oriented Programming'; CourseName = 'CS 3020' }
	[ordered]@{ CourseID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88c02'; Title = 'CS 1400'; Description = 'Fundamentals of Programming'; CourseName = 'CS 1400' }
)

$courseInstances = @(
	[ordered]@{ CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; CourseID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88c01'; CourseTerm = 2; CourseYear = 2026 }
	[ordered]@{ CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; CourseID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88c02'; CourseTerm = 0; CourseYear = 2027 }
)

$enrollments = @(
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e01'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b01'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = 92 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e02'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b02'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = 84 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e03'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b03'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = $null }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e04'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b01'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 77 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e05'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b02'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 0 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e06'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b04'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 88 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e07'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b05'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = 91 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e08'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b06'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 76 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e09'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b07'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = 83 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e10'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b08'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = $null }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e11'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b09'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = 95 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e12'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b10'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 87 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e13'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b11'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = 79 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e14'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b12'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 93 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e15'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b13'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = 68 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e16'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b14'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 86 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e17'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b15'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = 90 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e18'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b16'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 81 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e19'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b17'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = $null }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e20'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b18'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 89 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e21'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b19'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d01'; Grade = 74 }
	[ordered]@{ StudentCourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88e22'; StudentID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88b20'; CourseInstanceID = 'c0d3a9c1-3ed4-4a80-8c68-4f0ea8b88d02'; Grade = 96 }
)

foreach ($fileName in $dataFiles) {
	$path = Join-Path $dataDirectory $fileName
	if (Test-Path $path -PathType Leaf) {
		$records = ConvertFrom-Json -InputObject ([System.IO.File]::ReadAllText($path))
		if ($null -ne $records -and @($records).Count -gt 0) {
			throw "Cannot populate because $fileName is not empty. Run Clear-GradebookData.ps1 first."
		}
	}
}

if (-not $PSCmdlet.ShouldProcess($dataDirectory, 'Populate gradebook data with sample records')) {
	return
}

New-Item -ItemType Directory -Path $dataDirectory -Force | Out-Null
$files = [ordered]@{
	'students.json' = $students
	'courses.json' = $courses
	'courseInstances.json' = $courseInstances
	'studentCourseInstances.json' = $enrollments
}
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
foreach ($fileName in $files.Keys) {
	$json = ConvertTo-Json -InputObject $files[$fileName] -Depth 5
	[System.IO.File]::WriteAllText((Join-Path $dataDirectory $fileName), $json, $utf8NoBom)
}

Write-Host "Gradebook populated with $($students.Count) students, $($courses.Count) courses, $($courseInstances.Count) offerings, and $($enrollments.Count) enrollments."
