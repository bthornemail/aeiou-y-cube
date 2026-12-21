`timescale 1ns/1ps

module tb_aeiou_ycube_transducer_sv;
    import aeiou_ycube_pkg::*;

    logic             clk = 1'b0;
    logic             rst_n = 1'b0;
    logic             step_en = 1'b0;
    logic             strobe_in = 1'b1;

    transducer_word_t state_word;
    logic [15:0]      next_sid;
    quad_t            quad_idx;
    logic             s_bit;
    logic             audio_out;

    // 1. Minimal ladder: 5T -> 6T -> 8T -> 10T (29T = 16'h001D)
    logic        c1_a, c1_b, c1_y, c1_valid;
    logic [15:0] c1_t;

    // 2. Extended ladder: 5T -> 6T -> 6T -> 8T -> 6T -> 8T -> 8T -> 10T (57T)
    logic        c2_y, c2_valid;
    logic [15:0] c2_t;

    aeiou_ycube_transducer_sv dut (
        .clk(clk),
        .rst_n(rst_n),
        .step_en(step_en),
        .strobe_in(strobe_in),
        .state_word(state_word),
        .next_sid(next_sid),
        .quad_idx(quad_idx),
        .s_bit(s_bit),
        .audio_out(audio_out)
    );

    anchor_chain_wrap #(
        .MID_STAGES(2),
        .MID_MASK(64'b10)
    ) u_chain_29t (
        .in_a(c1_a),
        .in_b(c1_b),
        .out_y(c1_y),
        .transistor_total(c1_t),
        .chain_valid(c1_valid)
    );

    anchor_chain_wrap #(
        .MID_STAGES(6),
        .MID_MASK(64'b110100)
    ) u_chain_57t (
        .in_a(c1_a),
        .in_b(c1_b),
        .out_y(c2_y),
        .transistor_total(c2_t),
        .chain_valid(c2_valid)
    );

    always #5 clk = ~clk;

    int i;
    int a_val, b_val;
    initial begin
        // Verify XOR truth table & transistor totals across both anchor chains
        for (a_val = 0; a_val < 2; a_val++) begin
            for (b_val = 0; b_val < 2; b_val++) begin
                c1_a = a_val[0];
                c1_b = b_val[0];
                #1;
                if (c1_y !== (c1_a ^ c1_b) || c2_y !== (c1_a ^ c1_b)) begin
                    $fatal(1, "Anchor chain XOR mismatch for (%0b, %0b)", c1_a, c1_b);
                end
            end
        end

        if (!c1_valid || c1_t !== CONST_1D || !c2_valid || c2_t !== 16'd57) begin
            $fatal(1, "Transistor count mismatch: c1=%0d (expected 29), c2=%0d (expected 57)", c1_t, c2_t);
        end

        // Verify period-8 K16 and 4-round 270-degree closure
        #12 rst_n = 1'b1;
        if (logic'(state_word) !== SEED_1681 || quad_idx !== Q_UU) begin
            $fatal(1, "Reset mismatch: state=%h quad=%0d", state_word, quad_idx);
        end

        step_en = 1'b1;
        for (i = 0; i < 8; i++) begin
            @(posedge clk);
            #1;
            if (i == 3 && quad_idx !== Q_UU) begin
                $fatal(1, "4-round 270 deg closure failed: quad=%0d", quad_idx);
            end
        end

        if (logic'(state_word) !== SEED_1681 || quad_idx !== Q_UU) begin
            $fatal(1, "Period-8 closure failed: state=%h quad=%0d", state_word, quad_idx);
        end

        $display("[OK] SystemVerilog transducer + 5T(6T|8T)*10T chains verified: c1=%0dT (0x%04h), c2=%0dT, state=0x%04h",
                 c1_t, c1_t, c2_t, state_word);
        $finish;
    end
endmodule
