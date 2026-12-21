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

    always #5 clk = ~clk;

    int i;
    initial begin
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

        $display("[OK] SystemVerilog transducer verified: 8 steps closed to 0x%04h, octal=%0d, rgb=%h%h%h",
                 state_word, state_word.octal_slot,
                 state_word.rgb_r, state_word.rgb_g, state_word.rgb_b);
        $finish;
    end
endmodule
