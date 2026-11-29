# ============================================================
# Sri Devi Hotel – Supabase Edge Functions Deployment Script
# Run this from: c:\Users\Divya D\OneDrive\Desktop\Hotel\Hotel
# ============================================================
#
# BEFORE RUNNING:
#   1. Get your Personal Access Token from:
#      https://supabase.com/dashboard/account/tokens
#   2. Paste it below (replace the placeholder)
#   3. Right-click this file → "Run with PowerShell"
#      OR open a terminal and run: .\deploy-functions.ps1

$AccessToken = "YOUR_SUPABASE_PERSONAL_ACCESS_TOKEN_HERE"
$ProjectRef  = "odtaxwwzokuottjczcxw"

if ($AccessToken -eq "YOUR_SUPABASE_PERSONAL_ACCESS_TOKEN_HERE") {
    Write-Host "ERROR: Please open deploy-functions.ps1 and paste your Supabase Personal Access Token." -ForegroundColor Red
    exit 1
}

# Authenticate with the CLI using token (no browser required)
$env:SUPABASE_ACCESS_TOKEN = $AccessToken

# Change to the project root so config.toml is found
Set-Location $PSScriptRoot

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Sri Devi Hotel – Edge Function Deployment " -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# --- Link project (required once) ---
Write-Host "Linking project $ProjectRef..." -ForegroundColor Yellow
supabase link --project-ref $ProjectRef --token $AccessToken

# --- Deploy each function ---
$functions = @("create-order", "create-payment", "verify-payment", "update-order-status", "razorpay-webhook")

foreach ($fn in $functions) {
    Write-Host ""
    Write-Host "Deploying: $fn" -ForegroundColor Cyan
    supabase functions deploy $fn --project-ref $ProjectRef --no-verify-jwt
}

# Fix: razorpay-webhook specifically needs JWT disabled
Write-Host ""
Write-Host "Re-deploying razorpay-webhook without JWT verification..." -ForegroundColor Yellow
supabase functions deploy razorpay-webhook --project-ref $ProjectRef --no-verify-jwt

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  Deployment complete!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Go to: https://supabase.com/dashboard/project/$ProjectRef/settings/functions"
Write-Host "   Add these secrets:"
Write-Host "   - RAZORPAY_KEY_ID       = rzp_test_XXXX  (from Razorpay dashboard)"
Write-Host "   - RAZORPAY_KEY_SECRET   = your_test_secret"
Write-Host "   - RAZORPAY_WEBHOOK_SECRET = your_webhook_secret"
Write-Host "   - APP_ORIGIN            = http://localhost:5173"
Write-Host ""
Write-Host "2. Set Razorpay webhook URL in Razorpay dashboard:"
Write-Host "   https://$ProjectRef.supabase.co/functions/v1/razorpay-webhook"
Write-Host ""
Write-Host "3. Run SQL migration in Supabase SQL Editor:"
Write-Host "   File: supabase/migrations/202611290001_remove_phonepe.sql"
Write-Host ""
