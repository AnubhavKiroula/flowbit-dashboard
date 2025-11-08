param()
$ErrorActionPreference = 'Stop'

function Ensure-Env {
  param([string]$Name)
  $v = [Environment]::GetEnvironmentVariable($Name, 'Process')
  if ([string]::IsNullOrEmpty($v)) { throw "Env var $Name not set" }
  return $v
}

# Read secrets from process env
$dbRaw  = Ensure-Env -Name 'FLOWBIT_DB_RAW'
$groq   = Ensure-Env -Name 'FLOWBIT_GROQ_KEY'

# Build encoded DB URLs
$dbUrl = $dbRaw.Replace('#','%23')
if ($dbUrl -notmatch 'sslmode=') {
  if ($dbUrl -match '\?') { $dbUrl += '&sslmode=require' } else { $dbUrl += '?sslmode=require' }
}
$vannaDb = $dbUrl -replace '^postgresql://','postgresql+psycopg://'

# Paths
$repo      = 'D:\flowbit-assignment'
$apiDir    = Join-Path $repo 'apps\api'
$vannaDir  = Join-Path $repo 'apps\services\vanna'
$apiEnv    = Join-Path $apiDir '.env'
$vannaEnv  = Join-Path $vannaDir '.env'

# Write .env files
@("DATABASE_URL=$dbUrl","PORT=4000","VANNA_API_BASE_URL=http://localhost:8000","VANNA_API_KEY=") | Set-Content -Encoding ASCII -Path $apiEnv
@("DATABASE_URL=$vannaDb","GROQ_API_KEY=$groq","PORT=8000","ALLOW_ORIGINS=*") | Set-Content -Encoding ASCII -Path $vannaEnv

# Prisma generate
Push-Location $apiDir
pnpm exec prisma generate | Out-Null

# Try migrate dev; fallback to diff + db execute if shadow DB not allowed
$migrateOk = $false
try {
  pnpm exec prisma migrate dev --name init --skip-generate --schema .\prisma\schema.prisma --create-only | Out-Null
  # Apply with deploy (no shadow)
  pnpm exec prisma migrate deploy --schema .\prisma\schema.prisma | Out-Null
  $migrateOk = $true
} catch {
  Write-Host 'migrate dev/deploy failed, attempting diff + db execute...'
}
if (-not $migrateOk) {
  $tmpSql = Join-Path $repo 'tmp_init.sql'
  pnpm exec prisma migrate diff --from-empty --to-schema-datamodel .\prisma\schema.prisma --script > $tmpSql
  pnpm exec prisma db execute --file $tmpSql --schema .\prisma\schema.prisma | Out-Null
}

# Seed
pnpm run db:seed | Out-Null
Pop-Location

# Start Vanna service (with logs)
$py = Join-Path $vannaDir '.venv313\Scripts\python.exe'
if (-not (Test-Path $py)) { throw 'Python venv not found: ' + $py }
$vannaLog = Join-Path $vannaDir 'vanna.log'
$cmdV = "$py -m uvicorn main:app --host 0.0.0.0 --port 8000 > `"$vannaLog`" 2>&1"
Start-Process -WorkingDirectory $vannaDir -FilePath 'cmd.exe' -ArgumentList '/c', $cmdV -WindowStyle Hidden

# Start API (with logs)
$apiLog = Join-Path $apiDir 'api-dev.log'
$cmd = "pnpm run dev > `"$apiLog`" 2>&1"
Start-Process -WorkingDirectory $apiDir -FilePath 'cmd.exe' -ArgumentList '/c', $cmd -WindowStyle Hidden

# Wait a bit and check health
Start-Sleep -Seconds 4
try { Invoke-RestMethod -Uri 'http://localhost:8000/health' -TimeoutSec 5 | Out-Null } catch {}
try { Invoke-RestMethod -Uri 'http://localhost:4000/health' -TimeoutSec 5 | Out-Null } catch {}

Write-Host 'DONE'
