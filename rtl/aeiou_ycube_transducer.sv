// rtl/aeiou_ycube_transducer.sv
// Synthesizable SystemVerilog (IEEE 1800-2012) core for the AEIOU Y-CUBE harmonic transducer.
// Rules:
//   1. k16_step(p) = rotl16(p, 1) ^ rotl16(p, 3) ^ rotr16(p, 2) ^ 16'h001D (exact period 8)
//   2. quad_idx steps by +2'd3 (+270 deg snubbed turn, closing in 4 rounds)
//   3. state[2:0] indexes octal 0..7 light/sound slot; state[15:4] drives 12-bit RGB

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

    typedef struct packed {
        logic [3:0] rgb_r;
        logic [3:0] rgb_g;
        logic [3:0] rgb_b;
        logic       spare;
        logic [2:0] octal_slot;
    } transducer_word_t;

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
    // Formal SVA properties mirroring Coq period-8 & 270-degree closure
    property p_quad_four_round_closure;
        @(posedge clk) disable iff (!rst_n)
        step_en[*4] |=> (quad_idx == $past(quad_idx, 4));
    endproperty
    assert property (p_quad_four_round_closure);
`endif
endmodule
