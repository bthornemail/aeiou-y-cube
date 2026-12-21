#!/bin/sh
# BusyBox / POSIX sh example: Gardiner's Sign List mapped onto the 6-face Dali-Cross.
# Usage: ./scripts/gardiner_cube.sh

cat << 'TABLE'
face	gardiner	code	glyph	gloss
U	A-D	A1	𓀀	seated man (speaker / subject)
U	A-D	D4	𓁹	eye (sighting / witness)
L	E-L	G1	 eagle	𓄿	aleph vulture (breath / onset)
L	E-L	I10	𓆓	cobra (spoken edge)
F	M-N	N5	𓇳	sun disc (day epoch)
F	M-N	N35	𓈖	water ripple (wave / carrier)
R	O-W	O1	𓉐	house plan (enclosure / frame)
R	O-W	S34	𓋹	ankh tie (binding knot)
B	X-Y	Y1	𓏛	papyrus roll (sealed record)
B	X-Y	Y3	 palette	𓏞	scribe kit (instrument)
D	Z,Aa	Z1	𓏤	single stroke (unit count)
D	Z,Aa	Aa1	𓐍	placenta / sieve (filter)
TABLE

printf '\n    [U 𓀀 𓁹]\n'
printf '[L 𓄿 𓆓] [F 𓇳 𓈖] [R 𓉐 𓋹] [B 𓏛 𓏞]\n'
printf '    [D 𓏤 𓐍]\n'
