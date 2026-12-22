module guard_formal(output wire mismatch);
(* gclk *) reg clk;
reg rst_n=0,previous_valid=0;
(* anyseq *) reg [11:0] supply_mv;
(* anyseq *) reg [9:0] temperature_c;
(* anyseq *) reg inject_fault,clear_fault;
wire [7:0] current_limit_q8;
wire [1:0] state;
wire droop_alarm,thermal_alarm,fault_latched;
reg [1:0] previous_state;
reg previous_inject,previous_clear;
reg [11:0] previous_supply;
reg [9:0] previous_temperature;
reg [7:0] previous_bad,previous_good;
diegrid_guard_cell dut(.*);
always @(posedge clk) begin
  rst_n<=1;
  previous_valid<=rst_n;
  previous_state<=state;
  previous_inject<=inject_fault;
  previous_clear<=clear_fault;
  previous_supply<=supply_mv;
  previous_temperature<=temperature_c;
  previous_bad<=dut.bad_cycles;
  previous_good<=dut.good_cycles;
end
wire release_previous=(previous_supply>=760)&&(previous_temperature<=85);
wire trip_previous=(previous_supply<=720)||(previous_temperature>=95);
wire bad_encoding=(state>3);
wire bad_fault=(state==3)&&((current_limit_q8!=0)||!fault_latched);
wire bad_normal=(state==0)&&(current_limit_q8!=255);
wire bad_limited=(state==1)&&(current_limit_q8!=64)&&(current_limit_q8!=128);
wire bad_recover=(state==2)&&(current_limit_q8!=64)&&(current_limit_q8!=128)&&(current_limit_q8!=192);
wire bad_injection=previous_valid&&previous_inject&&(state!=3);
wire bad_fault_hold=previous_valid&&(previous_state==3)&&
  !(previous_clear&&release_previous&&!previous_inject)&&(state!=3);
wire bad_fault_clear=previous_valid&&(previous_state==3)&&previous_clear&&release_previous&&
  !previous_inject&&((state!=2)||(current_limit_q8!=64));
wire bad_trip_start=previous_valid&&(previous_state==0)&&trip_previous&&!previous_inject&&
  ((state!=1)||(current_limit_q8!=128));
wire bad_trip_latch=previous_valid&&(previous_state==1)&&trip_previous&&(previous_bad>=2)&&
  !previous_inject&&((state!=3)||(current_limit_q8!=0));
wire bad_recovery_finish=previous_valid&&(previous_state==2)&&release_previous&&(previous_good>=3)&&
  !previous_inject&&((state!=0)||(current_limit_q8!=255));
assign mismatch=previous_valid&&(bad_encoding|bad_fault|bad_normal|bad_limited|bad_recover|bad_injection|
  bad_fault_hold|bad_fault_clear|bad_trip_start|bad_trip_latch|bad_recovery_finish);
endmodule
