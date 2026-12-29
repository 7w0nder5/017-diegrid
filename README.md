# DieGrid · 多芯粒供电与热耦合实验台

[打开在线工作台](https://7w0nder5.github.io/017-diegrid/) · [离线发行包](https://github.com/7w0nder5/017-diegrid/releases/latest) · [中文手册](docs/manual.md) · [English](README.en.md)

**给封装多接两颗去耦电容，供电就会更稳吗？** 在默认实验里，四个端口的负载电荷完全相同，直流压降也几乎不变。接入电容后，瞬态压降却从约 77.91 mV 升至 85.80 mV，超过了 80 mV 预算。重新选型并改变接入位置后，峰值降到约 53.71 mV。

DieGrid 让你从这条波形出发，追查端口耦合、比较时序与器件、断开供电焊点，再查看限流保护对温升和有效请求的影响。浏览器内提供 25 个中英文视图和 23 个可编辑工程。计算在本地完成。

**[温度升高 2 °C，为什么一个布局都不剩？](https://7w0nder5.github.io/017-diegrid/#pads)** 四个区域合计请求 68 A。给正常供电、至多一处开路、至多两处开路分别留出 40、50、61 mV。35 °C 下，12,870 种八焊点布局中只有一种达标。把环境温度改为 37 °C，最坏双开路压降升至 61.1820 mV，此时换布局也无法满足三档预算。

运行 `node cli.mjs place-limit pads 40 50 61`，查看筛选过程和选中布局的 37 次独立节点复算。这里的限值是示例，临界温度 36.2015 °C 仅适用于固定电流、均匀温度和线性电阻温漂的直流模型。[操作与反例](docs/manual.md) · [独立枚举测试](tests/placement.test.mjs)

**总电流同为 68 A，能沿用这套焊点吗？** 在[焊点布局](https://7w0nder5.github.io/017-diegrid/#pads)把 2 A 从计算 A 移到计算 B。原负载有 1 种布局达标，新负载有 5 种，交集为空。原布局只能转移约 0.3291 A，继续移动会在 P2 和 P6 同时开路时越过 61 mV。若把 2 A 移到 I/O，原布局可以覆盖整段变化。

运行 `node cli.mjs place-pair pads 40 50 61 22 23 14 9`，再把末四项改为 `22 21 14 11`。两次都在同一组焊点上检查三个限值，报告包含各档最坏负载、断点、节点和余量。[原理和适用条件](docs/manual.md) · [独立枚举两组负载的 952,380 个工况](tests/placement.test.mjs)

**如果调度器能在四区之间任意迁移负载呢？** 保持总电流 68 A，在[焊点布局](https://7w0nder5.github.io/017-diegrid/#pads)点“计算全方向余量”。40、50、61 mV 预算下，计算 B 向存储区转移约 **0.290223 A** 就会让焊点完好时的节点 240 达到 40 mV，比先前指定方向更早触限。

把双开路上限改为 62 mV，运行 `node cli.mjs place-shift pads 40 50 62`。11 个布局在原负载下达标。以原负载的预算占用率选址仍只能保证 0.290223 A。换一处焊点后，任意方向的安全转移量可达 0.340090 A，提升约 17.2%。[定义与复算](docs/manual.md) · [逐布局、逐方向验证](tests/placement.test.mjs)

[![四芯粒供电与电源轨波形](docs/overview.png)](https://7w0nder5.github.io/017-diegrid/#reversal)

**[iCEBreaker 四路保护逻辑](fpga/README.md)** · 对照欠压、过热、故障锁存与恢复。128 拍共 512 个通道周期的 RTL 和综合后网表输出均与参考模型一致。已生成位流，尚未上板。外部逐周期记录可用 `node tools/guard-capture.mjs capture.json` [核对](tests/guard-measurement.test.mjs)。一致、失配和无效输入的退出码分别为 0、1、2。

外部记录按 [两拍样例](tests/guard-measurement.test.mjs) 填写。命令行一次读取一个文件，最多 16 MiB、32,768 拍，第一拍从复位释放后开始。硬件记录须填原始采集文件的 `evidence.sha256`。公开记录还须填 `license`、HTTPS `authorizationUrl` 和获取日 `retrieved`（YYYY-MM-DD）。工具校验字段格式并保留来源，复核者要另行比对原件和许可。

**[修复限流值回绕](rtl/counter_tb.sv)** · 扩展恢复时间时，第 4 拍的 64 × 4 原本会在 8 位寄存器中变成 0。对齐软件模型后，6 拍恢复的完整序列是 128、64、128、192、224、224、255。对两种计数器的 2–255 拍长度做 254 组配对仿真，逐组检查 767 拍。

**[同一留出集上的阻抗对照](validation/public-capacitor.json)** · 使用 Kareem 与 Hur 的 [2,200 µF 铝电解电容扫频](https://data.mendeley.com/datasets/92d7z8wxrj/1)。频率分组后每 5 组留出 1 组。在 4 Hz–8 MHz 的同一批 2,140 个观测上，只把串联电阻从中位数改为按训练集阻抗幅值平方倒数加权的均值，幅值 MAPE 从 93.99% 降至 6.04%，平均绝对误差从 73.55 降至 39.42 mΩ。同时对电抗加权时 MAPE 为 8.52%，平均绝对误差反升至 150.68 mΩ。

再把 200 kHz 以上的 7,800 个观测全部留出，基准、仅电阻加权、两项加权的 MAPE 分别为 7.75%、7.73%、16.01%。邻近频点上的优势没有延续到高频外推。这项分析无法标定封装 nF 支路。

`python validation/public_capacitor.py --archive sweep.zip --download` 按 CC BY 4.0 来源下载校验并复算，已有数据时省略 `--download`。若下载受限，从上方数据页选择 Download All，保留原 ZIP 并传给 `--archive`。

三个文件名均含 3.3V，10,703 行的 `DC Bias (V)` 列却均为 1 V。报告按原始列值记录，实际施加的偏压尚未确认。这里只比较频率与阻抗，不推断偏压效应。

**[复算仿真](tests/droop-interaction.test.mjs)** · `node --test tests/droop-interaction.test.mjs`

把接入电容与错峰开关拆成 2×2 对照。核对四组负载电荷和直流压降，计算两个因素共同作用时额外增加的峰值压降。

在[网页版](https://7w0nder5.github.io/017-diegrid/)，按 `/` 或点放大镜，用中文、英文或编号查找。用方向键选择，按 `Enter` 打开。切换视图会保留当前数据，内置示例会另开标签页。

## 为什么命令行里有两个峰值？

运行 `node cli.mjs rails reversal`，检查 `bank` 这一行。`midpoint` 给出约 85.73 mV，连续峰值区间为 85.798–85.805 mV。两者都超过 80 mV。若预算落在 `lower` 与 `upper` 之间，应先细化时间步。

[电路输入](examples/reversal.json) · [瞬态求解](src/pulse.mjs) · [峰值上下界](src/enclosure.mjs) · [交叉验证](docs/electrical.md)

## 三条实验路线

| 问题 | 操作 | 观察量 |
| --- | --- | --- |
| 一条看似合格的波形会在采样点之间越限吗 | 从 [采样漏判](https://7w0nder5.github.io/017-diegrid/#miss) 切到 [采样误报](https://7w0nder5.github.io/017-diegrid/#reject)，再看 [窗口振荡](https://7w0nder5.github.io/017-diegrid/#ring) | 连续峰值上下界、时间步、端点修正 |
| 有限面积应该放在哪里 | 比较 [去耦选型](https://7w0nder5.github.io/017-diegrid/#budget)、[八焊点布局](https://7w0nder5.github.io/017-diegrid/#pads) 和 [单点断开](https://7w0nder5.github.io/017-diegrid/#open) | 九角最坏值、独立偏差、故障压降 |
| 控温和供电保护要付出什么代价 | 在 [闭环保护](https://7w0nder5.github.io/017-diegrid/#protect) 开关限流，查看 [数字保护器](https://7w0nder5.github.io/017-diegrid/#fault) 和 [测温反演](https://7w0nder5.github.io/017-diegrid/#ev6/sensors) | 越限帧数、动态请求满足率、温度与重建误差 |

| 供电平面 | 电热反馈 |
| --- | --- |
| [![供电平面与局部负载](docs/plane.png)](https://7w0nder5.github.io/017-diegrid/#crowding) | [![限流保护与动态请求](docs/feedback.png)](https://7w0nder5.github.io/017-diegrid/#protect) |

## 使用

下载 [DieGrid 1.0.0 离线包](https://github.com/7w0nder5/017-diegrid/releases/download/v1.0.0/DieGrid-1.0.0-offline.zip)，解压后用 Microsoft Edge 打开 `DieGrid.html`。源码目录直接打开 [docs/index.html](docs/index.html)。无需服务器、账号或额外运行库。用右上角“导出”保存工程与报告。页面链接只保存内置示例和视图，外部 CSV 与临时显示选项请另存。

命令行使用 Node.js 22 或更高版本，无需安装 npm 包。以下命令可在仓库或解压目录中执行。

```sh
node cli.mjs --help
node cli.mjs rails reversal
node cli.mjs schedule recover
node cli.mjs fit extract examples/impedance.csv
node cli.mjs replay capture examples/currents.csv
node cli.mjs report examples/protect.json
node --test
node validation/audit.mjs
```

## 验证中发现了什么

**7 小时 1 分钟连续主测**完成 9,855,322 组配对输入、41,885,116 次求解和 45,413,318,656 个时间步。按 20 ps 采样判定，接入两颗去耦电容让 5,584,696 组同步启动的电路从越限变为通过，同时让 5,882 组从通过变为越限。默认工程展示了后一种情形。

- **采样分辨率会改变判定。** 1,048,576 组电路各比较四种策略，20 ps 中点法共有 440 次漏判、464 次误报。两条特别接近门限的轨迹还用 [Decimal 独立复算](validation/decimal.json) 核对。
- **工艺角最优并不保证独立偏差下越限最少。** 在每种方法 2,097,152 次配对复测中，标称选型越限 212,582 次，按九角最坏值选型越限 231,985 次。[元件记录](validation/parts/summary.json)
- **单点容错有代价。** 固定布局后，在 65,536 个新工况中，将最坏断点的平均压降作为目标，开路越限由 5,182 组降至 1,120 组，完好越限由 11 组升至 13 组。[布局记录](validation/layouts/summary.json)
- **限流能缩短持续越限。** 65,536 组电热工况中，压降超过 80 mV 的帧数从 2,673,692 降到 42,643，平均动态请求满足率从 100% 降至 88.59%。[闭环记录](validation/control/summary.json)

[验证记录页](https://7w0nder5.github.io/017-diegrid/#reversal/evidence) 可重放极值样本并导出汇总。[完整实验说明](docs/validation.md) 列出七小时主测、独立研究的样本数、计时、误差与复现命令。可用 [逐分钟日志](validation/seven-hours/minutes.jsonl) 和 [最终汇总](validation/seven-hours/summary.json) 核对主测。

## 模型与边界

| 模块 | 实现与复核 |
| --- | --- |
| [电源完整性](docs/electrical.md) | 四端口 RLC、隐式中点、分段矩阵指数、曲率界、频域端点修正、寄生反演、ngspice 交叉验证 |
| [封装与温度](docs/thermal.md) | 16 × 16 电阻网格、单点开路、四层 256 单元有限体积、温漂与漏电反馈 |
| [测温反演](docs/workload.md) | EV6 功率映射、六点选址、单测点失效、100 帧卷积反演、独立 SVD 复核 |
| [数字保护器](docs/guard.md) | 四路可综合 RTL、逐拍对照、单路默认参数的有界 SAT 与时序归纳 |

纳秒 RLC 网络与供电平面分别计算。直流平面通过损耗和温度与热模型耦合，两个模型的压降不能相加。输入为合成工况和 [UVA HotSpot 示例](https://github.com/uvahotspot/HotSpot/tree/f18831e48cef5d62580585cca0d7fab6c71bc3cc/examples/example1) 的几何聚合，见 [来源许可](NOTICE-HotSpot.txt)。实验适合教学、方法比较与仿真复核。缺少具体封装的寄生提取和实测校准，不能据此进行流片签核或推断量产良率。


---

[全部项目](https://github.com/7w0nder5)　·　[持续集成](https://github.com/7w0nder5/017-diegrid/actions)
