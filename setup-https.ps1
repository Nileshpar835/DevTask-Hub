Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "Adding ALL DevTaskHub SSL certificates to Trusted Root..." -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

$certs = Get-ChildItem Cert:\LocalMachine\My | Where-Object { $_.FriendlyName -like "*DevTaskHub*" -or $_.Subject -like "*devtaskhub*" }
$rootStore = New-Object System.Security.Cryptography.X509Certificates.X509Store("Root", "LocalMachine")
$rootStore.Open("ReadWrite")
foreach ($c in $certs) {
    $rootStore.Add($c)
    Write-Host "Added to Trusted Root: $($c.Thumbprint)" -ForegroundColor Green
}
$rootStore.Close()

Write-Host "`n========================================================" -ForegroundColor Green
Write-Host "SUCCESS! All certificates are now in Trusted Root!" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Green
Write-Host "Press any key to close..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
