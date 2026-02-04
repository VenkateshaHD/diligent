# Quick Setup Script for Windows
# Run this script after setting up Pinecone and Ollama

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Enterprise AI Assistant - Quick Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "backend") -or -not (Test-Path "frontend")) {
    Write-Host "❌ Error: Please run this script from the jarvis-enterprise directory" -ForegroundColor Red
    exit 1
}

Write-Host "Step 1: Setting up Backend..." -ForegroundColor Yellow
Write-Host ""

# Backend setup
Set-Location backend

# Check if virtual environment exists
if (-not (Test-Path "venv")) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Green
    python -m venv venv
} else {
    Write-Host "Virtual environment already exists" -ForegroundColor Green
}

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Green
& .\venv\Scripts\Activate.ps1

# Install dependencies
Write-Host "Installing Python dependencies (this may take a few minutes)..." -ForegroundColor Green
pip install --upgrade pip
pip install -r requirements.txt

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host ""
    Write-Host "⚠️  Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Please edit backend/.env with your credentials:" -ForegroundColor Red
    Write-Host "   - Set SECRET_KEY to a random string" -ForegroundColor Red
    Write-Host "   - Set PINECONE_API_KEY from pinecone.io dashboard" -ForegroundColor Red
    Write-Host "   - Set PINECONE_ENVIRONMENT (e.g., gcp-starter)" -ForegroundColor Red
    Write-Host ""
    $continue = Read-Host "Have you updated the .env file? (y/n)"
    if ($continue -ne "y") {
        Write-Host "Please update .env file and run this script again" -ForegroundColor Yellow
        Set-Location ..
        exit 1
    }
} else {
    Write-Host ".env file already exists" -ForegroundColor Green
}

Set-Location ..

Write-Host ""
Write-Host "Step 2: Setting up Frontend..." -ForegroundColor Yellow
Write-Host ""

Set-Location frontend

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing Node.js dependencies..." -ForegroundColor Green
    npm install
} else {
    Write-Host "Node modules already installed" -ForegroundColor Green
}

Set-Location ..

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Prerequisites Checklist:" -ForegroundColor Yellow
Write-Host "  - Ollama installed and running" -ForegroundColor White
Write-Host "  - LLaMA 3 model downloaded (ollama pull llama3)" -ForegroundColor White
Write-Host "  - Pinecone API key configured in backend/.env" -ForegroundColor White
Write-Host ""
Write-Host "To start the application:" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Terminal 1 - Backend:" -ForegroundColor Cyan
Write-Host "    cd backend" -ForegroundColor White
Write-Host "    .\venv\Scripts\activate" -ForegroundColor White
Write-Host "    python main.py" -ForegroundColor White
Write-Host ""
Write-Host "  Terminal 2 - Frontend:" -ForegroundColor Cyan
Write-Host "    cd frontend" -ForegroundColor White
Write-Host "    npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Then visit: http://localhost:5173" -ForegroundColor Green
Write-Host ""
