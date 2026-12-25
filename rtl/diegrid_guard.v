`default_nettype none
module diegrid_guard_cell #(
  parameter integer TRIP_MV=720,
  parameter integer RELEASE_MV=760,
  parameter integer TRIP_C=95,
  parameter integer RELEASE_C=85,
  parameter integer PERSIST_CYCLES=3,
  parameter integer RECOVERY_CYCLES=4
)(
  input wire clk,input wire rst_n,
  input wire [11:0] supply_mv,input wire [9:0] temperature_c,
  input wire inject_fault,input wire clear_fault,
  output reg [7:0] current_limit_q8,output reg [1:0] state,
  output wire droop_alarm,output wire thermal_alarm,output wire fault_latched
`ifdef FORMAL
  ,output wire [7:0] observed_bad,output wire [7:0] observed_good
`endif
);
localparam [1:0] NORMAL=2'd0,LIMITED=2'd1,RECOVER=2'd2,FAULT=2'd3;
reg [7:0] bad_cycles,good_cycles;
`ifdef FORMAL
assign observed_bad=bad_cycles;
assign observed_good=good_cycles;
`endif
wire trip=droop_alarm|thermal_alarm;
wire release_ok=(supply_mv>=RELEASE_MV)&&(temperature_c<=RELEASE_C);
assign droop_alarm=(supply_mv<=TRIP_MV);
assign thermal_alarm=(temperature_c>=TRIP_C);
assign fault_latched=(state==FAULT);
always @(posedge clk) begin
  if(!rst_n) begin
    state<=NORMAL; current_limit_q8<=8'd255; bad_cycles<=0; good_cycles<=0;
  end else if(inject_fault) begin
    state<=FAULT; current_limit_q8<=0; bad_cycles<=PERSIST_CYCLES; good_cycles<=0;
  end else case(state)
    NORMAL: if(trip) begin state<=LIMITED; current_limit_q8<=8'd128; bad_cycles<=1; good_cycles<=0; end
            else begin current_limit_q8<=8'd255; bad_cycles<=0; good_cycles<=0; end
    LIMITED: if(trip) begin
        if(bad_cycles>=PERSIST_CYCLES-1) begin state<=FAULT; current_limit_q8<=0; bad_cycles<=PERSIST_CYCLES; good_cycles<=0; end
        else begin current_limit_q8<=8'd64; bad_cycles<=bad_cycles+1'b1; good_cycles<=0; end
      end else if(release_ok) begin state<=RECOVER; current_limit_q8<=8'd64; bad_cycles<=0; good_cycles<=1; end
    RECOVER: if(trip) begin state<=LIMITED; current_limit_q8<=8'd64; bad_cycles<=1; good_cycles<=0; end
      else if(release_ok) begin
        if(good_cycles+1'b1>=RECOVERY_CYCLES) begin state<=NORMAL; current_limit_q8<=8'd255; bad_cycles<=0; good_cycles<=0; end
        else begin
          good_cycles<=good_cycles+1'b1;
          // Recovery settings longer than four cycles must hold the highest
          // protective command instead of wrapping the 8-bit multiplication.
          current_limit_q8<=(good_cycles>=8'd3)?8'd224:64*(good_cycles+1'b1);
        end
      end
    FAULT: if(clear_fault&&release_ok) begin state<=RECOVER; current_limit_q8<=8'd64; bad_cycles<=0; good_cycles<=1; end
      else begin current_limit_q8<=0; bad_cycles<=PERSIST_CYCLES; good_cycles<=0; end
    default: begin state<=FAULT; current_limit_q8<=0; bad_cycles<=PERSIST_CYCLES; good_cycles<=0; end
  endcase
end
endmodule

module diegrid_guard #(
  parameter integer PERSIST_CYCLES=3,
  parameter integer RECOVERY_CYCLES=4
)(
  input wire clk,input wire rst_n,input wire [47:0] supply_mv,input wire [39:0] temperature_c,
  input wire [3:0] inject_fault,input wire [3:0] clear_fault,
  output wire [31:0] current_limit_q8,output wire [7:0] state,
  output wire [3:0] droop_alarm,output wire [3:0] thermal_alarm,output wire [3:0] fault_latched
);
genvar i;
generate for(i=0;i<4;i=i+1) begin:cells
  diegrid_guard_cell #(.PERSIST_CYCLES(PERSIST_CYCLES),.RECOVERY_CYCLES(RECOVERY_CYCLES)) guard_cell(
    .clk(clk),.rst_n(rst_n),.supply_mv(supply_mv[i*12+:12]),.temperature_c(temperature_c[i*10+:10]),
    .inject_fault(inject_fault[i]),.clear_fault(clear_fault[i]),.current_limit_q8(current_limit_q8[i*8+:8]),
    .state(state[i*2+:2]),.droop_alarm(droop_alarm[i]),.thermal_alarm(thermal_alarm[i]),.fault_latched(fault_latched[i])
  );
end endgenerate
endmodule
`default_nettype wire
