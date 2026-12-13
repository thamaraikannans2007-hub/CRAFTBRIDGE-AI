param(
    [ValidateSet("all", "unit", "api", "security", "ai", "payments", "production-smoke")]
    [string]$Suite = "all"
)

$ErrorActionPreference = "Stop"
$Python = if (Test-Path ".\.venv\Scripts\python.exe") { ".\.venv\Scripts\python.exe" } else { "python" }
$PytestAvailable = $false
& $Python -c "import importlib.util, sys; sys.exit(0 if importlib.util.find_spec('pytest') and importlib.util.find_spec('pytest_django') else 1)" 2>$null
$PytestAvailable = ($LASTEXITCODE -eq 0)

switch ($Suite) {
    "all" {
        if ($PytestAvailable) { & $Python -m pytest }
        else { & $Python manage.py test --settings=config.test_settings }
    }
    "unit" {
        if ($PytestAvailable) { & $Python -m pytest -m unit }
        else { & $Python manage.py test qa_tests.test_pricing_unit --settings=config.test_settings }
    }
    "api" {
        if ($PytestAvailable) { & $Python -m pytest -m api }
        else { & $Python manage.py test accounts artisans products marketplace commerce opportunities enquiries integrations ai_services qa_tests --settings=config.test_settings }
    }
    "security" {
        if ($PytestAvailable) { & $Python -m pytest -m security }
        else { & $Python manage.py test accounts artisans products commerce opportunities enquiries integrations ai_services --settings=config.test_settings }
    }
    "ai" {
        if ($PytestAvailable) { & $Python -m pytest -m ai }
        else { & $Python manage.py test ai_services --settings=config.test_settings }
    }
    "payments" {
        if ($PytestAvailable) { & $Python -m pytest -m payments }
        else { & $Python manage.py test commerce --settings=config.test_settings }
    }
    "production-smoke" { & $Python scripts\production_smoke.py }
}
exit $LASTEXITCODE
