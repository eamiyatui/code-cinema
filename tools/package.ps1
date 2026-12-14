$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
try {
    $sourceFiles = @('.agents','films','lib','tools','vendor','.gitignore','package.json','package-lock.json','studio.mjs','README.md','REVIEW.md','SOURCES.md','Animation-Start.txt')
    $deliverables = @('out/storyboard.jpg','out/final','out/proof/orbit.mp4','out/checks','out/repeat','out/trace/trace.json','out/trace-fixed/trace.json','out/partial check','out/review/impact-AB.mp4','out/review/impact-A.mp4','out/review/impact-B.mp4','out/review/impact-compare.jpg','out/review/impact-A-strip.jpg','out/review/impact-B-strip.jpg')
    $exclude = @('--exclude=node_modules','--exclude=chrome-headless-shell-win64','--exclude=.segments','--exclude=.git')
    & tar.exe -a -cf out/code-cinema-source.zip @exclude @sourceFiles
    if ($LASTEXITCODE -ne 0) { throw "Failed to package the source files." }
    & tar.exe -a -cf out/Animation-Studio.zip @exclude @sourceFiles @deliverables
    if ($LASTEXITCODE -ne 0) { throw "Failed to package the deliverables." }
} finally { Pop-Location }
