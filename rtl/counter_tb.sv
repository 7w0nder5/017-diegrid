// All supported counter lengths, paired in reverse order. Exercise both
// entry paths to recovery. Compare with integer expectations before truncation.
`timescale 1ns/1ps
module counter_tb;
  reg clk=0, rst_n=0, clear=0;
  reg [11:0] supply=800;
  reg [9:0] temperature=40;
  always #5 clk=~clk;
  integer age=0;
  genvar k;
  generate for (k=2; k<=255; k=k+1) begin: lengths
    localparam integer REC=257-k;
    wire [7:0] limit;
    wire [1:0] mode;
    diegrid_guard_cell #(.PERSIST_CYCLES(k),.RECOVERY_CYCLES(REC)) dut(
      .clk(clk),.rst_n(rst_n),.supply_mv(supply),.temperature_c(temperature),
      .inject_fault(1'b0),.clear_fault(clear),.current_limit_q8(limit),.state(mode));
    task check;
      input integer m, expected;
      begin
        if (mode!==m || limit!==expected)
          $fatal(1,"p=%d r=%d age=%d expected %d/%d got %d/%d",k,REC,age,m,expected,mode,limit);
      end
    endtask
    always @(negedge clk) begin
      if (age>=1 && age<=255) begin
        if (age>=k) check(3,0);
        else check(1,age==1 ? 128 : 64);
      end
      if (age==256) check(3,0); // release alone cannot clear a latched fault
      if (age>=257 && age<=511) begin
        if (age-256>=REC) check(0,255);
        else check(2,age-256>=4 ? 224 : (age-256)*64);
      end
      if (age==512) check(1,128);
      if (age>=513 && age<=767) begin
        if (age-512>=REC) check(0,255);
        else check(2,age-512>=4 ? 224 : (age-512)*64);
      end
    end
  end endgenerate
  initial begin
    repeat (2) @(negedge clk);
    #1; rst_n=1;
    for (age=1;age<=767;age=age+1) begin
      supply=age<=255 ? 720 : 760;
      temperature=age==512 ? 95 : 85;
      clear=age==257;
      @(negedge clk); #1;
    end
    $display("PASS 254 counter pairs x 767 cycles");
    $finish;
  end
endmodule
