$ErrorActionPreference = 'Stop'

# Edit Local MySQL Path

$mysqlHome = 'C:\Program Files\MySQL\MySQL Server 8.4'
$backend = $PSScriptRoot
$frontend = Join-Path (Split-Path -Parent $backend) 'frontend'
$local = Join-Path $backend '.local'
$data = Join-Path $local 'mysql'
$node = (Get-Command node.exe).Source

function Test-LocalPort($Port) {
    $tcp = [Net.Sockets.TcpClient]::new()
    try {
        $task = $tcp.ConnectAsync('127.0.0.1', $Port)
        $task.Wait(250) -and $tcp.Connected
    } catch {
        $false
    } finally {
        $tcp.Dispose()
    }
}

function Wait-LocalPort($Port, $Service) {
    for ($try = 0; $try -lt 40; $try++) {
        if (Test-LocalPort $Port) { return }
        Start-Sleep -Milliseconds 250
    }
    throw "$Service did not start. Check the logs under backend\.local."
}

if (!(Test-Path -LiteralPath (Join-Path $data 'mysql.ibd')) -or !(Test-Path -LiteralPath (Join-Path $backend '.env'))) {
    throw 'The local MySQL data or backend configuration is missing.'
}

if (!(Test-LocalPort 3307)) {
    $mysqlArgs = @('--no-defaults', ('--basedir="{0}"' -f $mysqlHome), ('--datadir="{0}"' -f $data),
        '--bind-address=127.0.0.1', '--port=3307', '--mysqlx=OFF', ('--log-error="{0}"' -f (Join-Path $local 'mysql.log')))
    Start-Process -FilePath (Join-Path $mysqlHome 'bin\mysqld.exe') -ArgumentList $mysqlArgs -WindowStyle Hidden
    Wait-LocalPort 3307 'MySQL'
}

if (!(Test-LocalPort 3001)) {
    Push-Location -LiteralPath $backend
    try {
        npm.cmd run build
        if ($LASTEXITCODE -ne 0) { throw 'Backend TypeScript build failed.' }
    } finally {
        Pop-Location
    }
    Start-Process -FilePath $node -ArgumentList @('--env-file=.env', 'dist/server.js') -WorkingDirectory $backend `
        -WindowStyle Hidden -RedirectStandardOutput (Join-Path $local 'api.log') -RedirectStandardError (Join-Path $local 'api-error.log')
    Wait-LocalPort 3001 'Pixeltech API'
}

# Edit Website Startup

if (!(Test-LocalPort 4173)) {
    Start-Process -FilePath $node -ArgumentList 'node_modules/vite/bin/vite.js' `
        -WorkingDirectory $frontend -WindowStyle Hidden -RedirectStandardOutput (Join-Path $local 'vite.log') `
        -RedirectStandardError (Join-Path $local 'vite-error.log')
    Wait-LocalPort 4173 'Vite'
}

$null = Invoke-RestMethod -Uri 'http://127.0.0.1:4173/api/feedback' -TimeoutSec 4
Write-Host 'Website: http://localhost:4173/'
Write-Host 'Admin:   http://localhost:4173/admin'
