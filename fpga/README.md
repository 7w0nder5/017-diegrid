# DieGrid · iCEBreaker v1.0e · 四通道保护逻辑

**离线实现，未烧录、未上板。** [实现记录](implementation.json)包含输入文件摘要、串口帧与位流摘要。器件为 iCE40UP5K-SG48，时钟 12 MHz。按 [IceStorm 的参考约束](https://github.com/YosysHQ/icestorm/blob/main/examples/icebreaker/icebreaker.pcf)只接入 CLK 35 和 TX 9。板卡版本和接线必须先与实物核对。

在 128 个连续时钟内轮换四个通道，覆盖 720 mV、95 °C 触发边界、760 mV、85 °C 释放边界、连续异常、相邻通道强制故障和恢复。每条 64 位，位 58–52 为周期序号，低 52 位沿用 packGuardOutput。组合告警单独打一拍，对齐状态和限流值。输入是预设的数字刺激。

同一周期的四路输出全部核对，合计 512 个通道周期。ROM 中的毫伏和摄氏度是数字输入，无法证明传感器精度、实际电源瞬态或保护反应时间。

| 目标频率 | 布线后静态估计 | 逻辑单元 | 4 Kbit RAM | 串口记录 |
| --- | --- | --- | --- | --- |
| 12 MHz | 35.58 MHz | 894 / 5280 | 9 / 30 | 128 |

**Offline implementation. No physical board was programmed or measured.** Frequency is a static timing estimate for the selected part and seed. RTL and synthesized functional simulations do not include routed delays.

128 consecutive cycles rotate faults across four lanes, covering trip, hysteresis, recovery and forced faults. Bits 58–52 of each 64-bit word hold the cycle index. The low 52 bits match packGuardOutput. The combinational alarms are registered alongside the state transition.

All 512 lane-cycles use synthetic digital inputs. No rail voltage, temperature or real protection latency was measured.

## 参数边界 / Counter limits

在仓库根目录用 Icarus Verilog 运行 [计数器测试](../rtl/counter_tb.sv)。持续时间 k 从 2 到 255，恢复时间取 257−k。254 对参数覆盖两种计数器的每种合法长度，未穷举配对组合。每对检查 767 拍，覆盖故障锁存、清除、欠压及过热释放。默认配置的位流回放与参数仿真分别核对。

The 254 pairs cover each supported length once per counter, with 767 checked cycles per pair. They exercise recovery from both a latched fault and a transient trip. The bitstream uses the default lengths.

~~~sh
iverilog -g2012 -s counter_tb -o counters.vvp rtl/diegrid_guard.v rtl/counter_tb.sv
vvp counters.vvp
~~~

## 复现 / Reproduce

从仓库根目录执行，使用新的输出目录。Node.js 22 或 24、Python 3.11+、Icarus Verilog 12、Yosys 0.33、nextpnr-ice40 0.11.1 和 IceStorm。若未安装 yosys-config，可将 YOSYS_DATDIR 指向包含 ice40/cells_sim.v 的 Yosys 数据目录。本站记录使用 YoWASP nextpnr 和 icepack，在 route 后加 `--yowasp`。使用原生工具时省略此选项。

Run from the repository root with a new build directory. Set YOSYS_DATDIR to the Yosys data directory if yosys-config is unavailable. Omit `--yowasp` for native nextpnr and icepack.

~~~sh
python -B fpga/test_bench.py
python -B fpga/bench.py prepare out/ice
python -B fpga/bench.py rtl out/ice
python -B fpga/bench.py synth out/ice
python -B fpga/bench.py gates out/ice
python -B fpga/bench.py route out/ice --yowasp
~~~

软件预期值仅交给主机端核对。测试台从 TX 线上按位解码，比较首帧全部 128 条记录，再检查下一帧的帧头。RTL 与综合后仿真均保留额外 8 字节帧头。位流在 `out/ice/design.bin`，布线报告在 `out/ice/route.json`。生成命令不会连接设备。

The testbench decodes TX at the centre of each bit and checks a full frame followed by the next header. The FPGA design never reads expected.bin. The build writes design.bin and route.json without accessing hardware.

## 后续实物核对 / Future bench check

实物验证需要确认板卡版本、电源和约束，按板卡官方流程载入位流，再从实际串口读回。安装 pyserial 后，使用 `python -B fpga/bench.py capture out/ice capture.bin --port PORT`，PORT 替换为实际端口。保留板卡版本、工具版本、位流摘要、原始文件和采集时间。捕获不会覆盖已有文件。已保存的单帧用 `python -B fpga/bench.py compare out/ice capture.bin` 复核。文件一致只证明内容相符，不能认证来源。

UART uses 1,000,000 baud, 8N1, header `DG17v001`, then 128 big-endian records of 8 bytes each. Bytes travel least significant bit first. Capture synchronizes on a header and checks the next boundary, then saves just one frame. Preserve the raw bytes and acquisition metadata independently. A match cannot authenticate the source. No capture from a physical board is included.
