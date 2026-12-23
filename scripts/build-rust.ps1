$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
    $rustBin = Join-Path $env:USERPROFILE '.cargo/bin'
    if (Test-Path (Join-Path $rustBin 'cargo.exe')) { $env:Path = "$rustBin;$env:Path" }
}
if (-not (Get-Command cargo -ErrorAction SilentlyContinue)) {
    throw 'Rust not found. Install Rust with rustup from https://rustup.rs/ and reopen PowerShell.'
}
rustup target add wasm32-unknown-unknown
if ($LASTEXITCODE -ne 0) { throw 'Could not install the WebAssembly target.' }
cargo test --manifest-path rust-engine/Cargo.toml
if ($LASTEXITCODE -ne 0) { throw 'Rust tests failed.' }
cargo build --release --target wasm32-unknown-unknown --manifest-path rust-engine/Cargo.toml
if ($LASTEXITCODE -ne 0) { throw 'Rust build failed.' }
$wasm = Join-Path $PWD 'rust-engine/target/wasm32-unknown-unknown/release/fw2_engine.wasm'
$base64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($wasm))
"window.FW2_WASM_BASE64 = '$base64';" | Set-Content -Encoding ascii src/rust-engine.generated.js
node tests/engine.test.cjs --require-rust
if ($LASTEXITCODE -ne 0) { throw 'Browser/Rust parity tests failed.' }
node tests/game-smoke.cjs
if ($LASTEXITCODE -ne 0) { throw 'Integrated gameplay smoke test failed.' }
Write-Host 'Rust engine compiled. Open index.html to play.'
