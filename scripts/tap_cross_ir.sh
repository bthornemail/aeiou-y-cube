#!/usr/bin/env bash
set -euo pipefail
N="${1:-3}"
PX="${2:-1}"
glyph_at() {
  local code=$(( 33 + (($1 % 94 + 94) % 94) ))
  printf "\\$(printf '%03o' "$code")"
}
poly_n_window() {
  local face_id="$1" r="$2" c="$3"
  local coeffs=(23 4567 89)
  local acc=$(( face_id * 17 + r * 16 + c ))
  if (( N == 1 )); then
    acc=$(( (acc + 23 * (PX + 1)) % 94 ))
  else
    for (( k = N + 1; k <= 2 * N - 1; k++ )); do
      acc=$(( (acc + (N * k) * coeffs[$(( (k - N - 1) % 3 ))] + (PX * k)) % 94 ))
    done
  fi
  echo "$acc"
}
pad_blank=$(printf '%*s' "$N" '')
for (( r=0; r<N; r++ )); do
  row=""; for (( c=0; c<N; c++ )); do row+="$(glyph_at "$(poly_n_window 1 "$r" "$c")")"; done
  printf '%s%s\n' "$pad_blank" "$row"
done
for (( r=0; r<N; r++ )); do
  row=""; for fid in 2 3 4 5; do for (( c=0; c<N; c++ )); do row+="$(glyph_at "$(poly_n_window "$fid" "$r" "$c")")"; done; done
  printf '%s\n' "$row"
done
for (( r=0; r<N; r++ )); do
  row=""; for (( c=0; c<N; c++ )); do row+="$(glyph_at "$(poly_n_window 6 "$r" "$c")")"; done
  printf '%s%s\n' "$pad_blank" "$row"
done
