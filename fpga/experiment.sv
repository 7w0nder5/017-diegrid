module experiment(input wire clk, input wire run, output reg valid, output wire [63:0] result);
  reg [95:0] events [0:127];
  initial $readmemh("events.hex", events);
  reg [95:0] stimulus;
  reg [6:0] index;
  reg [6:0] previous;
  reg [3:0] low, hot;
  wire [3:0] droop, thermal, fault;
  wire [31:0] limits;
  wire [7:0] state;
  always @(posedge clk) begin
    stimulus <= events[run ? index + 7'd1 : 7'd0];
    index <= run ? index + 1'b1 : 0;
    previous <= index;
    // The alarms are combinational. Align them with the registered response.
    low <= droop;
    hot <= thermal;
    valid <= run;
  end
  diegrid_guard guard(.clk(clk), .rst_n(run), .supply_mv(stimulus[47:0]),
    .temperature_c(stimulus[87:48]), .inject_fault(stimulus[91:88]),
    .clear_fault(stimulus[95:92]), .current_limit_q8(limits), .state(state),
    .droop_alarm(droop), .thermal_alarm(thermal), .fault_latched(fault));
  assign result = {5'd0, previous, fault, hot, low, state, limits};
endmodule
