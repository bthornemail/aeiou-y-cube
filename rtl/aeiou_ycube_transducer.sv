// rtl/aeiou_ycube_transducer.sv
// Synthesizable SystemVerilog (IEEE 1800-2012) core for the AEIOU Y-CUBE harmonic transducer
// and parameterized 5T (6T | 8T)* 10T parity anchor chain matching src/transistor_chain_gate.mjs.

`timescale 1ns/1ps

package aeiou_ycube_pkg;
    localparam logic [15:0] SEED_1681 = 16'h1681;
    localparam logic [15:0] CONST_1D  = 16'h001D;

    typedef enum logic [1:0] {
        Q_UU = 2'd0,
        Q_UK = 2'd1,
        Q_KU = 2'd2,
        Q_KK = 2'd3
    } quad_t;

    // Discrete breadboard XOR stages: 5 + 6 + 8 + 10 = 29 = 16'h001D
    typedef enum logic [1:0] {
        STAGE_5T  = 2'd0,
        STAGE_6T  = 2'd1,
        STAGE_8T  = 2'd2,
        STAGE_10T = 2'd3
    } gate_stage_t;

    typedef struct packed {
        logic [3:0] rgb_r;
        logic [3:0] rgb_g;
        logic [3:0] rgb_b;
        logic       spare;
        logic [2:0] octal_slot;
    } transducer_word_t;

    function automatic int unsigned stage_transistors(input gate_stage_t st);
        case (st)
            STAGE_5T:  return 32'd5;
            STAGE_6T:  return 32'd6;
            STAGE_8T:  return 32'd8;
            STAGE_10T: return 32'd10;
            default:   return 32'd0;
        endcase
    endfunction

    function automatic logic xor_bit(input logic a, input logic b);
        return a ^ b;
    endfunction

    function automatic logic [15:0] rotl16(input logic [15:0] x, input int unsigned n);
        int unsigned s;
        s = n & 32'hF;
        return (s == 0) ? x : ((x << s) | (x >> (16 - s)));
    endfunction

    function automatic logic [15:0] rotr16(input logic [15:0] x, input int unsigned n);
        return rotl16(x, (16 - (n & 32'hF)) & 32'hF);
    endfunction

    function automatic logic [15:0] k16_step(input logic [15:0] p);
        return rotl16(p, 1) ^ rotl16(p, 3) ^ rotr16(p, 2) ^ CONST_1D;
    endfunction
endpackage

// Synthesizable 5T -> (6T | 8T)* -> 10T parity wrapper.
// MID_MASK bit k selects STAGE_8T when 1'b1 and STAGE_6T when 1'b0 (default 2'b10 = 6T -> 8T).
module anchor_chain_wrap
    import aeiou_ycube_pkg::*;
#(
    parameter int unsigned MID_STAGES = 2,
    parameter logic [63:0] MID_MASK   = 64'h2
) (
    input  logic        in_a,
    input  logic        in_b,
    output logic        out_y,
    output logic [15:0] transistor_total,
    output logic        chain_valid
);
    logic sig_entry;
    logic sig_closed;

    always_comb begin
        int unsigned total_t;
        logic        sig;
        gate_stage_t mid_st;

        // 5T entry anchor
        sig     = xor_bit(in_a, in_b);
        total_t = stage_transistors(STAGE_5T);

        // Arbitrary-length (6T | 8T)* relay section
        for (int unsigned k = 0; k < MID_STAGES; k++) begin
            mid_st  = MID_MASK[k] ? STAGE_8T : STAGE_6T;
            sig     = xor_bit(sig, 1'b0);
            total_t = total_t + stage_transistors(mid_st);
        end

        // 10T closing co-anchor
        sig_entry        = sig;
        sig_closed       = xor_bit(sig_entry, 1'b0);
        total_t          = total_t + stage_transistors(STAGE_10T);

        out_y            = sig_closed;
        transistor_total = total_t[15:0];
        chain_valid      = (MID_STAGES <= 64);
    end
endmodule

module aeiou_ycube_transducer_sv
    import aeiou_ycube_pkg::*;
(
    input  logic             clk,
    input  logic             rst_n,
    input  logic             step_en,
    input  logic             strobe_in,
    output transducer_word_t state_word,
    output logic [15:0]      next_sid,
    output quad_t            quad_idx,
    output logic             s_bit,
    output logic             audio_out
);
    logic [15:0] state_bits;
    logic [7:0]  tone_cnt;
    logic [7:0]  tone_period;

    always_comb begin
        state_word  = transducer_word_t'(state_bits);
        next_sid    = k16_step(state_bits);
        tone_period = 8'd8 + {2'b00, state_word.octal_slot, 3'b000};
    end

    always_ff @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            state_bits <= SEED_1681;
            quad_idx   <= Q_UU;
            s_bit      <= 1'b1;
            tone_cnt   <= 8'd0;
            audio_out  <= 1'b0;
        end else begin
            if (step_en) begin
                state_bits <= next_sid;
                quad_idx   <= quad_t'(quad_idx + 2'd3); // +270 deg mod 360 deg
                s_bit      <= s_bit ^ strobe_in;
            end

            if (tone_cnt >= tone_period) begin
                tone_cnt  <= 8'd0;
                audio_out <= ~audio_out;
            end else begin
                tone_cnt <= tone_cnt + 8'd1;
            end
        end
    end

`ifndef SYNTHESIS
    logic [1:0] quad_hist0, quad_hist1, quad_hist2, quad_hist3;
    logic [3:0] en_hist;
    always_ff @(posedge clk or negedge rst_n) begin
        if (!rst_n) begin
            quad_hist0 <= Q_UU;
            quad_hist1 <= Q_UU;
            quad_hist2 <= Q_UU;
            quad_hist3 <= Q_UU;
            en_hist    <= 4'b0000;
        end else begin
            quad_hist0 <= quad_idx;
            quad_hist1 <= quad_hist0;
            quad_hist2 <= quad_hist1;
            quad_hist3 <= quad_hist2;
            en_hist    <= {en_hist[2:0], step_en};
            if (en_hist == 4'b1111 && quad_idx !== quad_hist3) begin
                $fatal(1, "4-round 270 deg closure violated: quad=%0d prev4=%0d", quad_idx, quad_hist3);
            end
        end
    end
`endif
endmodule

// Top-level wrapper: 5T -> 6T -> 8T -> 10T (29T = 0x1D) drives strobe_in directly
module aeiou_ycube_top_sv
    import aeiou_ycube_pkg::*;
#(
    parameter int unsigned MID_STAGES = 2,
    parameter logic [63:0] MID_MASK   = 64'h2
) (
    input  logic             clk,
    input  logic             rst_n,
    input  logic             step_en,
    input  logic             in_a,
    input  logic             in_b,
    output transducer_word_t state_word,
    output logic [15:0]      next_sid,
    output quad_t            quad_idx,
    output logic             s_bit,
    output logic             audio_out,
    output logic [15:0]      transistor_total,
    output logic             chain_valid
);
    logic chain_strobe;

    anchor_chain_wrap #(
        .MID_STAGES(MID_STAGES),
        .MID_MASK(MID_MASK)
    ) u_anchor_chain (
        .in_a(in_a),
        .in_b(in_b),
        .out_y(chain_strobe),
        .transistor_total(transistor_total),
        .chain_valid(chain_valid)
    );

    aeiou_ycube_transducer_sv u_core (
        .clk(clk),
        .rst_n(rst_n),
        .step_en(step_en),
        .strobe_in(chain_strobe),
        .state_word(state_word),
        .next_sid(next_sid),
        .quad_idx(quad_idx),
        .s_bit(s_bit),
        .audio_out(audio_out)
    );
endmodule
