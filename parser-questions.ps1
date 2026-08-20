$filePath = "c:\Users\enzow\OneDrive\Nouveau dossier\700 question jeux.txt"
$content = Get-Content $filePath -Raw -Encoding UTF8

# Parse the questions
$lines = $content -split "`n" | Where-Object { $_.Trim() -ne "" }
$questions = @()
$id = 1

for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i].Trim()
    
    # Look for pattern: "text (X torgnoles)"
    if ($line -match '\((\d+)\s+torgnoles?\)$') {
        $torgnoles = [int]$matches[1]
        $text = $line -replace '\s*\(\d+\s+torgnoles?\)$', ''
        
        # Determine difficulty based on torgnoles count
        if ($torgnoles -le 2) {
            $difficulty = 1  # Facile
        } elseif ($torgnoles -le 3) {
            $difficulty = 2  # Moyen
        } else {
            $difficulty = 3  # Difficile
        }
        
        $questions += @{
            id = $id
            type = "bois"
            text = $text
            baseTorgnoles = $torgnoles
            difficulty = $difficulty
        }
        
        $id++
    }
}

# Output as JavaScript
Write-Host "const QUESTIONS = ["
foreach ($q in $questions) {
    Write-Host "  {`n    id: $($q.id),`n    type: `"$($q.type)`",`n    text: `"$($q.text -replace '"', '\"')`",`n    baseTorgnoles: $($q.baseTorgnoles),`n    difficulty: $($q.difficulty)`n  },"
}
Write-Host "];"
