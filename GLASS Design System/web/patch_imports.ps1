$files = @{
  'GlassSwitch.tsx' = @('CONTROL_SPRINGS','useReducedMotion','reducedTransition')
  'GlassSlider.tsx' = @('useReducedMotion')
  'GlassSegmented.tsx' = @('CONTROL_SPRINGS','useReducedMotion','reducedTransition')
  'GlassButton.tsx' = @('useReducedMotion')
  'GlassToolbar.tsx' = @('useReducedMotion')
  'GlassMenu.tsx' = @('useReducedMotion')
  'GlassTabBar.tsx' = @('useReducedMotion')
}
foreach ($f in $files.Keys) {
  $t = Get-Content $f -Raw -Encoding utf8
  foreach ($name in $files[$f]) {
    if ($t -notmatch "import.*\b$name\b.*from './glass-controls'" -and $t -notmatch ", $name\b") {
      $t = $t -replace "(import \{ )([^}]*)( \} from './glass-controls')", "`$1`$2, $name`$3"
    }
  }
  Set-Content $f -Value $t -NoNewline -Encoding utf8
}
Select-String -Path GlassSwitch.tsx,GlassSegmented.tsx -Pattern "from './glass-controls'" | ForEach-Object { "$($_.Filename): $($_.Line.Trim())" }
