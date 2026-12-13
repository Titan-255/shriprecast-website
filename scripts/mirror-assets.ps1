$ErrorActionPreference = 'Stop'
$baseUrl = 'https://www.shriprecastslab.com'
$root = 'c:\anti gravity\shriprecast_Website'
$rawDir = Join-Path $root 'scripts\raw_html'
$imgBase = Join-Path $root 'assets\images'

New-Item -ItemType Directory -Force -Path $rawDir | Out-Null
$subDirs = @('logo', 'hero', 'products', 'about', 'process', 'infrastructure', 'testimonials', 'clients', 'gallery', 'elements')
foreach ($d in $subDirs) {
    New-Item -ItemType Directory -Force -Path (Join-Path $imgBase $d) | Out-Null
}

$pagesToFetch = @(
    'index.php',
    'about.php',
    'gallery.php',
    'contact.php',
    'precast-compound-wall-manufacturers-in-chennai.php',
    'precast-concrete-slab-manufacturers-in-chennai.php',
    'exhaust-ring-manufacturers-in-chennai.php',
    'manhole-cover-frame-manufacturers-in-chennai.php',
    'well-ring-manufacturers-in-chennai.php',
    'kerb-stone-manufacturers-in-chennai.php',
    'saucer-drain-manufacturers-in-chennai.php',
    'precast-jali-manufacturers-in-chennai.php',
    'fencing-post-manufacturers-in-chennai.php',
    'grass-concrete-paver-manufacturers-in-chennai.php',
    'footrest-manhole-safety-step-manufacturers-in-chennai.php',
    'park-bench-manufacturers-in-chennai.php',
    'garden-bench-manufacturers-in-chennai.php',
    'bollard-manufacturers-in-chennai.php',
    'outdoor-bench-manufacturers-in-chennai.php',
    'compound-wall-manufacturers-in-chennai.php',
    'drainage-cover-slab-manufacturers-in-chennai.php',
    'precast-chamber-manufacturers-in-chennai.php',
    'rcc-fencing-pole-manufacturers-in-chennai.php',
    'manhole-chamber-manufacturers-in-chennai.php',
    'concrete-fence-manufacturers-in-chennai.php',
    'concrete-slab-manufacturers-in-chennai.php',
    'rcc-door-frame-manufacturers-in-chennai.php',
    'encapsulated-plastic-step-manufacturers-in-chennai.php',
    'concrete-park-bench-manufacturers-in-chennai.php'
)

$allImgPaths = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)

# Seed from live_home_tmp.html if present
$homeTmp = Join-Path $root 'live_home_tmp.html'
if (Test-Path $homeTmp) {
    $homeHtml = Get-Content $homeTmp -Raw -Encoding UTF8
    [System.IO.File]::WriteAllText((Join-Path $rawDir 'index.php.html'), $homeHtml, [System.Text.Encoding]::UTF8)
}

foreach ($page in $pagesToFetch) {
    $outHtml = Join-Path $rawDir ($page + '.html')
    if ($page -eq 'index.php' -and (Test-Path $outHtml)) {
        $content = Get-Content $outHtml -Raw -Encoding UTF8
    } else {
        $url = "$baseUrl/$page"
        try {
            $resp = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 20
            $content = $resp.Content
            if ($content -match 'humans_21909' -or $content.Length -lt 500) {
                Write-Warning "SKIPPED (challenge or empty): $page"
                Start-Sleep -Milliseconds 500
                continue
            }
            [System.IO.File]::WriteAllText($outHtml, $content, [System.Text.Encoding]::UTF8)
            Write-Output "Fetched $page ($($content.Length) chars)"
        } catch {
            Write-Warning "ERROR fetching ${page}: $_"
            Start-Sleep -Milliseconds 500
            continue
        }
        Start-Sleep -Milliseconds 450
    }

    $matches = [regex]::Matches($content, '(?:src|href)=["'']/?(assets/img/[^"'']+\.(?:webp|png|jpg|jpeg|svg|gif|ico))["'']', 'IgnoreCase')
    foreach ($m in $matches) {
        $null = $allImgPaths.Add($m.Groups[1].Value)
    }
}

# Ensure og-image asset is included
$null = $allImgPaths.Add('assets/img/home/img21.webp')

Write-Output "Total unique image paths discovered: $($allImgPaths.Count)"

function Get-TargetFolder([string]$relPath) {
    $leaf = Split-Path $relPath -Leaf
    if ($relPath -match 'assets/img/logo/') { return 'clients' }
    if ($relPath -match 'assets/img/all-images/gallery/') { return 'gallery' }
    if ($relPath -match 'assets/img/all-images/testimonial/') { return 'testimonials' }
    if ($relPath -match 'assets/img/elements/' -or $relPath -match 'assets/img/icons/') { return 'elements' }
    if ($leaf -in @('logo.webp', 'fav-icon.ico', 'technest-logo.webp')) { return 'logo' }
    if ($leaf -in @('1.webp', '2.webp', 'img21.webp')) { return 'hero' }
    if ($leaf -in @('img6.webp', 'img22.webp', 'img23.webp')) { return 'about' }
    if ($leaf -in @('img8.png', 'img9.webp', 'img10.webp', 'img11.webp')) { return 'process' }
    if ($leaf -in @('img7.webp')) { return 'infrastructure' }
    if ($leaf -in @('img20.webp')) { return 'testimonials' }
    if ($leaf -in @('img15.webp')) { return 'gallery' }
    return 'products'
}

$downloaded = 0
$failed = 0

foreach ($relPath in ($allImgPaths | Sort-Object)) {
    $folder = Get-TargetFolder $relPath
    $leaf = Split-Path $relPath -Leaf
    $destPath = Join-Path (Join-Path $imgBase $folder) $leaf

    if ((Test-Path $destPath) -and ((Get-Item $destPath).Length -gt 100)) {
        continue
    }

    $imgUrl = "$baseUrl/$relPath"
    try {
        Invoke-WebRequest -Uri $imgUrl -OutFile $destPath -UseBasicParsing -TimeoutSec 20
        $bytes = [System.IO.File]::ReadAllBytes($destPath)
        if ($bytes.Length -lt 100) {
            Remove-Item $destPath -Force
            Write-Warning "Too small (<100B): $relPath"
            $failed++
        } else {
            $headAscii = [System.Text.Encoding]::ASCII.GetString($bytes[0..([Math]::Min(64, $bytes.Length - 1))])
            if ($headAscii -match '<html|<!DOCTYPE|humans_21909') {
                Remove-Item $destPath -Force
                Write-Warning "HTML/challenge instead of image: $relPath"
                $failed++
            } else {
                $downloaded++
                Write-Output "Downloaded -> $folder/$leaf ($($bytes.Length) B)"
            }
        }
    } catch {
        Write-Warning "Failed to download ${relPath}: $_"
        $failed++
    }
    Start-Sleep -Milliseconds 250
}

Write-Output "Done. Downloaded: $downloaded, Failed/Skipped: $failed"
