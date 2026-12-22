`default_nettype none
// Independent eight-state specification of the default single-lane policy.
// Every clock consumes arbitrary sensor codes and arbitrary fault inputs.
module guard_formal(
  input wire clk, input wire [11:0] supply_mv, input wire [9:0] temperature_c,
  input wire inject_fault, input wire clear_fault, output wire mismatch
);
reg rst_n=0;
wire [7:0] current_limit_q8,observed_bad,observed_good;
wire [1:0] state;
wire droop_alarm,thermal_alarm,fault_latched;
diegrid_guard_cell dut(.*);

localparam [2:0] N=0,TRIP1=1,RETRIP=2,TRIP2=3,R1=4,R2=5,R3=6,F=7;
reg [2:0] ref_state=N;
wire low=supply_mv<721;
wire hot=temperature_c>94;
wire trip=low||hot;
wire released=(supply_mv>759)&&(temperature_c<86);
always @(posedge clk) begin
  rst_n<=1;
  if (!rst_n) ref_state<=N;
  else if (inject_fault) ref_state<=F;
  else case (ref_state)
    N: if (trip) ref_state<=TRIP1;
    TRIP1, RETRIP: if (trip) ref_state<=TRIP2; else if(released) ref_state<=R1;
    TRIP2: if (trip) ref_state<=F; else if(released) ref_state<=R1;
    R1: if(trip) ref_state<=RETRIP; else if(released) ref_state<=R2;
    R2: if(trip) ref_state<=RETRIP; else if(released) ref_state<=R3;
    R3: if(trip) ref_state<=RETRIP; else if(released) ref_state<=N;
    F: if(clear_fault && released) ref_state<=R1;
  endcase
end

// mode | command | persistence | recovery
reg [25:0] expected;
always @* begin
  case(ref_state)
    N:      expected={2'd0,8'd255,8'd0,8'd0};
    TRIP1:  expected={2'd1,8'd128,8'd1,8'd0};
    RETRIP: expected={2'd1,8'd64, 8'd1,8'd0};
    TRIP2:  expected={2'd1,8'd64, 8'd2,8'd0};
    R1:     expected={2'd2,8'd64, 8'd0,8'd1};
    R2:     expected={2'd2,8'd128,8'd0,8'd2};
    R3:     expected={2'd2,8'd192,8'd0,8'd3};
    F:      expected={2'd3,8'd0,  8'd3,8'd0};
  endcase
end
wire registers_differ={state,current_limit_q8,observed_bad,observed_good}!=expected;
wire alarms_differ=(low!=droop_alarm)||(hot!=thermal_alarm)||((ref_state==F)!=fault_latched);
assign mismatch=rst_n && (registers_differ||alarms_differ);
endmodule
`default_nettype wire
