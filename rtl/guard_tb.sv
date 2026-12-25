`timescale 1ns/1ps
module guard_tb;
parameter integer COUNT=512;
parameter integer PERSIST_CYCLES=3;
parameter integer RECOVERY_CYCLES=4;
reg clk=0,rst_n=0;
reg [47:0] supply_mv=0;
reg [39:0] temperature_c=0;
reg [3:0] inject_fault=0,clear_fault=0;
wire [31:0] current_limit_q8;
wire [7:0] state;
wire [3:0] droop_alarm,thermal_alarm,fault_latched;
reg [95:0] vectors [0:COUNT-1];
integer i;
reg [1023:0] path;
diegrid_guard #(.PERSIST_CYCLES(PERSIST_CYCLES),.RECOVERY_CYCLES(RECOVERY_CYCLES)) dut(.*);
always #5 clk=~clk;
initial begin
  if(!$value$plusargs("VECTORS=%s",path)) $fatal(1,"Missing VECTORS plusarg");
  $readmemh(path,vectors);
  repeat(2) @(posedge clk);
  @(negedge clk); rst_n=1;
  for(i=0;i<COUNT;i=i+1) begin
    {clear_fault,inject_fault,temperature_c,supply_mv}=vectors[i];
    @(posedge clk); #1;
    $display("%013x",{fault_latched,thermal_alarm,droop_alarm,state,current_limit_q8});
    @(negedge clk);
  end
  $finish;
end
endmodule
