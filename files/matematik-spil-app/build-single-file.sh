#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
INDEX_FILE="$ROOT_DIR/index.html"
CSS_FILE="$ROOT_DIR/styles.css"
JS_FILE="$ROOT_DIR/app.js"
OUT_FILE="/workspace/files/matematik-spil-app.html"

if [[ ! -f "$INDEX_FILE" || ! -f "$CSS_FILE" || ! -f "$JS_FILE" ]]; then
  echo "Missing source files in $ROOT_DIR" >&2
  exit 1
fi

perl -0777 -e '
  use strict;
  use warnings;
  use MIME::Base64 qw(encode_base64);

  my ($index_file, $css_file, $js_file, $bg_img_file, $logo_img_file, $out_file) = @ARGV;

  local $/;

  open my $idx_fh, "<", $index_file or die "Cannot open $index_file: $!";
  my $html = <$idx_fh>;
  close $idx_fh;

  open my $css_fh, "<", $css_file or die "Cannot open $css_file: $!";
  my $css = <$css_fh>;
  close $css_fh;

  open my $js_fh, "<", $js_file or die "Cannot open $js_file: $!";
  my $js = <$js_fh>;
  close $js_fh;

  open my $bg_img_fh, "<:raw", $bg_img_file or die "Cannot open $bg_img_file: $!";
  my $bg_img = <$bg_img_fh>;
  close $bg_img_fh;
  my $bg_img_b64 = encode_base64($bg_img, "");
  my $bg_img_url = "data:image/jpeg;base64,$bg_img_b64";

  open my $logo_img_fh, "<:raw", $logo_img_file or die "Cannot open $logo_img_file: $!";
  my $logo_img = <$logo_img_fh>;
  close $logo_img_fh;
  my $logo_img_b64 = encode_base64($logo_img, "");
  my $logo_img_url = "data:image/jpeg;base64,$logo_img_b64";

  $css =~ s{url\("\.\./ln\.jpg"\)}{"url(\"$bg_img_url\")"}ge;
  $html =~ s{src="\.\./fruity\.jpg"}{src="$logo_img_url"}g;

  $html =~ s{<link rel="stylesheet" href="styles\.css"\s*/>} {"<style>\n$css\n</style>"}se;
  $html =~ s{<script src="app\.js"></script>} {"<script>\n$js\n</script>"}se;

  open my $out_fh, ">", $out_file or die "Cannot write $out_file: $!";
  print {$out_fh} $html;
  close $out_fh;
' "$INDEX_FILE" "$CSS_FILE" "$JS_FILE" "/workspace/files/ln.jpg" "/workspace/files/fruity.jpg" "$OUT_FILE"

echo "Built: $OUT_FILE"
