$files = Get-ChildItem -Path "D:\sdp\frontend\src\pages"
foreach ($file in $files) {
    $oldName = $file.Name
    $newName = $oldName.Trim()
    if ($oldName -ne $newName) {
        Write-Host "Renaming '$oldName' to '$newName'"
        Rename-Item -LiteralPath $file.FullName -NewName $newName -Force
    }
}
