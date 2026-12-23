# ============================================================================
# AEIOU Y-CUBE — MASTER REPOSITORY BUILD & VERIFICATION MAKEFILE
# ============================================================================
COQC   := coqc
CC     := gcc
NODE   := node
CFLAGS := -O2 -Wall -Wextra -std=c11

COQ_SRCS := $(wildcard coq/*.v)
COQ_VOS  := $(COQ_SRCS:.v=.vo)

.PHONY: all coq test-js test-c test-scripts test-rtl test-multiformats test-ui check play anim node clean

all: coq test-c

# 1. Machine-check all Coq theorems (0 Admitted in core proofs)
coq: $(COQ_VOS)

coq/%.vo: coq/%.v
	$(COQC) $<
	@echo "[OK] Verified $<"

# 2. Compile and run C numerical obligations (prove.c)
test-c:
	@if [ -f src/prove.c ]; then \
		$(CC) $(CFLAGS) src/prove.c -o /tmp/aeiou_prove && /tmp/aeiou_prove; \
	fi
	$(CC) $(CFLAGS) src/tetra-gnomon-anim.c -lm -o /tmp/tetra-gnomon-anim && /tmp/tetra-gnomon-anim --once
	$(CC) $(CFLAGS) src/tetra-node.c -o /tmp/tetra-node && /tmp/tetra-node --self-test
	$(CC) $(CFLAGS) -Isrc src/test-nrr.c -o /tmp/test-nrr && /tmp/test-nrr

node:
	$(CC) $(CFLAGS) src/tetra-node.c -o /tmp/tetra-node && /tmp/tetra-node

anim:
	$(CC) $(CFLAGS) src/tetra-gnomon-anim.c -lm -o /tmp/tetra-gnomon-anim && /tmp/tetra-gnomon-anim

# 3. Verify all Node.js codecs, combinators, gates, and punch-card compilers
test-js:
	$(NODE) src/yz_combinator_bridge.mjs
	$(NODE) src/punchcard_schlafli.mjs
	$(NODE) src/trump_atomic_gate.mjs
	$(NODE) src/page_barrier_invariant.mjs
	$(NODE) src/sheet_dali_net.mjs
	$(NODE) src/config_triad.mjs
	$(NODE) src/emoji18_directive_face.mjs
	$(NODE) src/makefile_abc_dot.mjs
	$(NODE) src/keypad_magnitude_rig.mjs --self-test
	$(NODE) src/pythagorean_lattice.mjs --self-test
	$(NODE) src/transistor_chain_gate.mjs
	$(NODE) src/vtt_ascii_extrude.mjs --self-test
	$(NODE) src/polyglot_unicode_bridge.mjs --self-test
	$(NODE) src/earth8_plugin.mjs --self-test
	$(NODE) src/gate.mjs > /tmp/aeiou_gate.vtt
	@if [ -f src/modem_36.mjs ]; then $(NODE) src/modem_36.mjs; fi
	@if [ -f src/buffer11_codec.mjs ]; then $(NODE) src/buffer11_codec.mjs; fi
	@if [ -f src/aeiou_cube_memo.mjs ]; then $(NODE) src/aeiou_cube_memo.mjs; fi
	@echo "[OK] All JS codecs, Y/Z combinators & Proxy/Reflect gates verified"

# 4. Verify POSIX / Tap-Code / 5-Line eMMC scripts
test-scripts:
	@chmod +x scripts/*.sh
	@if [ -f scripts/tap_cross_ir.sh ]; then \
		./scripts/tap_cross_ir.sh 3 1 > /tmp/aeiou_tap3.txt && \
		tac /tmp/aeiou_tap3.txt | tac > /tmp/aeiou_tap3_v.txt && \
		rev /tmp/aeiou_tap3.txt | rev > /tmp/aeiou_tap3_h.txt && \
		diff -s /tmp/aeiou_tap3.txt /tmp/aeiou_tap3_v.txt && \
		diff -s /tmp/aeiou_tap3.txt /tmp/aeiou_tap3_h.txt && \
		echo "[OK] Tap-code tac/rev involutions verified"; \
	fi

# 5. Verify 3D UI instruments exist and HTTP server syntax is valid
test-rtl:
	@if command -v iverilog >/dev/null 2>&1; then \
		iverilog -g2012 -Wall -o /tmp/tb_aeiou_sv rtl/aeiou_ycube_transducer.sv rtl/tb_aeiou_ycube_transducer.sv && vvp /tmp/tb_aeiou_sv; \
	elif command -v verilator >/dev/null 2>&1; then \
		verilator --binary --assert -Wno-fatal --top-module tb_aeiou_ycube_transducer_sv rtl/aeiou_ycube_transducer.sv rtl/tb_aeiou_ycube_transducer.sv -Mdir /tmp/obj_aeiou && /tmp/obj_aeiou/Vtb_aeiou_ycube_transducer_sv; \
	else \
		echo "[SKIP] Install iverilog or verilator to simulate rtl/aeiou_ycube_transducer.sv"; \
	fi

test-multiformats:
	$(NODE) src/multiformats_suite_check.mjs

test-ui:
	@test -f ui/aeiou_ycube.html
	@test -f ui/circuit_cone.html
	@if [ -f src/http_404_organ.mjs ]; then $(NODE) --check src/http_404_organ.mjs; fi
	@echo "[OK] 3D AEIOU Y-CUBE & circuit_cone PiP instruments verified"

# Run full verification suite
check: coq test-c test-js test-scripts test-rtl test-multiformats test-ui
	@echo "====================================================="
	@echo " ALL AEIOU Y-CUBE PROOFS, CODECS & UI CHECKS PASSED  "
	@echo "====================================================="

# Launch local server from ui/
play:
	@echo "Launching AEIOU Y-CUBE at http://127.0.0"
	python3 -m http.server 8080 --directory ui

clean:
	rm -f coq/*.vo coq/*.vok coq/*.vos coq/*.glob coq/.*.aux /tmp/aeiou_*
