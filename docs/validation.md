# 数值实验与复核

[工作台记录页](https://7w0nder5.github.io/017-diegrid/#reversal/evidence) · [验证入口](../validation/audit.mjs) · [原始记录校验](../validation/endurance-check.mjs)

除注明的上游仿真负载外，工况、器件和测量均由脚本合成。以下比例只描述相应输入分布。各项研究使用不同的观测量、积分器和判定规则，不能合并计算通过率。多项实验与七小时主测同时运行，时长不相加。

## 主测的记录方式

[主程序](../validation/endurance.mjs) 从种子 17000001 开始，四种方案复用同一组电路参数和负载。每组完成四条 20 ps 隐式中点轨迹，每遇种子能被 16 整除，再做四条 10 ps 对照。主测记录的是观察窗内的采样峰值。额外的连续峰值实验单独统计。

每分钟写一次累计工作量、UTC、单调计时、CPU 消耗、内存高水位、残差与通过计数。校验要求每分钟有新输入且 CPU 消耗增加至少 30 秒，总 CPU 时间达到运行时长的 85%，UTC 和单调计时相差不到 5 秒。起点、步长、文件摘要、计数恒等式、直流一致性、守恒、配对表、分布总数和极值种子重放均纳入检查。摘要和日志是可复算记录，未经外部时间戳服务签名。

## 采样是否会误判

[首轮结果](../validation/resolution/summary.json) 对 1,048,576 个输入各算四种方案，将 20 ps 隐式中点法与分段矩阵指数的连续峰值范围比较。首轮最多细分到 0.625 ps。两个未决样本通过 [追加重放](../validation/threshold/summary.json) 找回。脚本依据细分一次所需的最少额外区间数筛选分钟块，再对七个块做 109,620 次重放。两例细分到 0.15625 ps 时均通过。表中计入了追加结果。

| 策略 | 20 ps 漏判 | 20 ps 误报 |
| --- | ---: | ---: |
| 同步 | 30 | 22 |
| 错峰 | 35 | 29 |
| 去耦 | 177 | 149 |
| 联合 | 198 | 264 |
| 合计 | 440 | 464 |

[Decimal 复核](../validation/decimal.json) 独立重算两例及两个常见误判方向的样本。联合方式种子 17049347 约为 79.9999988578 mV，错峰方式种子 17962337 约为 79.9999943496 mV。数字差异远小于此模型可宣称的物理准确度。两种计算精度接近只说明数值结果可重复。

## 独立求解器与电路仿真

| 工具与数据 | 覆盖范围 | 核对内容 |
| --- | --- | --- |
| [SciPy](../validation/reference.json) | 24 条时域轨迹、132 个复数矩阵、60 个供电网格 | 独立状态空间、复导纳和稀疏直解 |
| [ngspice 47](../validation/spice/summary.json) | 512 组设计、2,048 份网表 | 时域四端口 8,396,800 个电压值，最大差 0.001093 mV 以内 |
| 同一组网表的 AC 分析 | 794,624 个复阻抗值 | 最大差 2.24 × 10⁻¹² mΩ 以内 |
| [Python 标准库](../validation/thermal.json) | 四个稳态案例、40 步瞬态 | 4 × 4 × 4 网格，场温差小于 5 × 10⁻¹⁴ °C |
| [SciPy 广义特征值与 SVD](../validation/probe.json) | 256 个热节点、24 组 400 维功率估计 | 见 [测温反演](workload.md) |

网表使用理想 0.8 V 供电、串联 R 和 L、对地电容以及分段线性电流源。ngspice 以不超过 1 ps 的自适应步长推进，输出插值至 20 ps 后与矩阵指数解逐点比较。每份网表另选一个交流驱动端，以 1 A 小信号吸收电流，取 `−1000 V` 得到 mΩ。四端口输出各比较 97 个频点。网表源自相同的电路假设，只验证求解方法和单位转换。

## 反演能否预测未参与拟合的瞬态

[盲测](../validation/metrology/summary.json) 每组使用 36 个频率共 144 条复阻抗数据，实部和虚部加标准差 0.025 mΩ 的合成噪声。116 条用于拟合，28 条按整组频率留出。参考峰值、原始预测和校准预测均使用 10 ps 中点法。两行共享 65,536 组种子，第二行在六组缩放之外再给各元件独立的 ±4% 偏差。

| 隐藏网络 | 校准前误判 | 校准后误判 | 校准后漏判 | 校准后绝对峰值误差 P95 |
| --- | ---: | ---: | ---: | ---: |
| 六组缩放 | 6,168 | 34 | 21 | 0.0531 mV 以内 |
| 额外独立偏差 | 6,277 | 1,690 | 873 | 2.625 mV 以内 |

拟合后的频率误差与门限两侧的时域分类需要分别看。结构失配时，更多频率样本无法替代缺失的独立参数。

## 固定元件与供电布局

[元件选型](../validation/parts/summary.json) 每个标称网络在 151 个方案和九个角点中选型。设定同步启动。随后固定器件和位置，在同样的 256 组独立元件偏差下比较三个方案。共 8,192 个网络，每种方法 2,097,152 次复测。

| 选型规则 | 独立复测超过 80 mV | 九角全通过的设计 | 其中至少一次复测越限 |
| --- | ---: | ---: | ---: |
| 无外接电容 | 1,993,502 | 28 | 0 |
| 标称最优 | 212,582 | 4,393 | 49 |
| 九角最坏值最小 | 231,985 | 4,704 | 54 |

九角最优使 404 个设计的越限次数减少，772 个增加，7,016 个持平。种子 17002682 少 64 次，17004942 多 190 次。角点中同类元件一起偏移。改变偏差结构和损失函数后，排序也会改变。

[焊点研究](../validation/layouts/summary.json) 为 16,384 组训练工况逐一比较全部 12,870 种八焊点布局。固定结果后换用 65,536 组工况。每个布局评估完好和八个单点开路状态，共计 1,900,707,840 个状态。331,776 次直接求解对照的峰值差小于 5.48 × 10⁻¹² mV。

| 目标 | 八个位置 | 完好越限 | 最坏单点开路越限 | 开路最大压降 mV |
| --- | --- | ---: | ---: | ---: |
| 参照 | 0 2 5 7 8 10 13 15 | 11 | 5,182 | 114.366 |
| 完好均值与完好最大值 | 0 1 3 5 6 8 11 13 | 0 | 1,759 | 114.441 |
| 开路均值 | 1 2 4 5 7 9 11 13 | 13 | 1,120 | 107.444 |
| 开路最大值 | 0 2 4 5 6 7 9 14 | 5 | 1,356 | 105.411 |

两个完好目标选中了同一布局，计算工作量仍按各自独立评分计入。开路均值目标的越限次数最少，开路最大值目标则给出更低的最坏压降。

## 启动时序在偏差下能否保留收益

[时序记录](../validation/timing/summary.json) 对 65,536 个标称网络分别检查无外接电容和接入两颗电容两种情况。每种情况搜索一次同步启动和 576 种错峰方案，固定排序首项后再施加 12 组独立元件偏差。每次均与使用相同实际元件的同步启动配对。判定使用矩阵指数推进的 20 ps 格点。

| 网络 | 配对次数 | 同步通过 | 固定时序通过 | 越限变通过 | 通过变越限 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 无外接电容 | 786,432 | 34,410 | 74,785 | 40,793 | 418 |
| 两颗外接电容 | 786,432 | 449,242 | 612,369 | 163,838 | 711 |

共评分 75,628,544 种时序，直接重放 3,276,800 次。标称最优解的平移叠加峰值与直接重放最大相差 3.26 × 10⁻¹¹ mV 以内，配对相对电荷差小于 9.89 × 10⁻¹⁵。验证页可重放两种网络各自的首次反转和最大改善。例子中，标称网络 81000057 接入两颗电容，元件偏差种子 82000679。按 1 → 0 → 3 → 2 顺序、间隔 480 ps 启动，峰值从同步的 79.7502 mV 升至 80.9410 mV。

## 电热反馈与感知

[限流实验](../validation/control/summary.json) 在 65,536 组工况下比较只观测和启用限流。环境、散热、漏电、铜阻、活动系数、热点和单点断开均配对。每个分支计算 160 帧，每帧 25 ms，合计 20,971,520 帧。全部完成，没有超过 150 °C 的截断案例。

| 指标 | 只观测 | 闭环限流 |
| --- | ---: | ---: |
| 压降 > 80 mV 的工况数 | 51,133 | 38,662 |
| 压降 > 80 mV 的帧数 | 2,673,692 | 42,643 |
| 温度 ≥ 95 °C 的帧数 | 207,655 | 55 |
| 平均动态请求满足率 | 100% | 88.59% |
| 平均输入能量 | 261.26 J | 232.11 J |

每帧按两种越限的并集计数，51,188 组工况的越限帧减少，未观察到增加。满足率最低的种子 61042693 仅为 56.53%。满足率以请求电荷加权，不是指令吞吐量。控制器观察取整的电压和温度，限流指令在下一帧应用。一次冲击触发保护之前就能越限。

[测温批量实验](../validation/inverse/summary.json) 在四层、两种布点目标、两种测点状态、三种真实散热和三种平滑权重下各运行 8,192 组噪声，共 1,179,648 次反演。相同种子在 16 个测点共享噪声场。采用容错布局、失去关键测点、标称散热、冷却层读数时，功率 RMSE 的第 95 百分位在 λ 为 0、0.0005、0.005 时分别约为 479.23、1.36、1.06 W。相邻帧平滑大幅抑制了噪声，不能据此推断它能保留所有快速变化。

## 数字保护器

[独立测试](../validation/guard.json) 对 4,096 拍输入逐拍核对 Python、JavaScript 和四路 Icarus Verilog 输出。[工程回放](../validation/device.json) 将 23 个示例的相同封装输入合并成 9 组，另核对 1,380 拍，均无不一致。Yosys 对默认参数的单路 RTL 做 12 步有界 SAT 和时序归纳，另做综合。形式验证直接观察两个内部计数器，警告会触发失败。三份改动了阈值、持续次数、恢复长度的故障变体全部被检出。详见 [证明范围](guard.md)。

## 复现与重跑

从项目根目录运行。已保存的记录不需要下载外部依赖即可复核。下列短测写入一个尚不存在的新目录。

```sh
node --test
node validation/check.mjs
node validation/audit.mjs
node validation/endurance.mjs --draws 64 smoke-run
node validation/check.mjs smoke-run smoke
```

独立批量研究的参数如下。输出目录不可复用。`threshold.mjs` 读取随包附带的 `validation/resolution`，`decimal_peak.py` 读取随包附带的 `validation/threshold`。全量运行会持续数小时。按时长运行时，输入数量随机器吞吐变化。若希望重跑相同数量的输入，可用主测汇总中的 `draws` 传给 `--draws`，再以 `smoke` 模式核对。固定数量重放不构成时长验证。

```sh
node validation/endurance.mjs --seconds 25260 long-run
node validation/check.mjs long-run
node validation/resolution.mjs resolution-run 1048576
node validation/threshold.mjs threshold-run
node validation/metrology.mjs metrology-run 65536
node validation/layouts.mjs layout-run 16384 65536
node validation/parts-study.mjs parts-run 8192 256
node validation/control-study.mjs control-run 65536
node validation/inverse-study.mjs inverse-run 8192
node validation/timing-study.mjs timing-run 65536 12
node validation/spice-study.mjs spice-run 512
```

最后一项需要 ngspice，可用 `DIEGRID_SPICE` 指定可执行文件。下列交叉验证在 Python 3.12 环境运行。`reference.py` 和 `probe_reference.py` 需要 NumPy 和 SciPy。数字验证需要 Icarus Verilog 和 YoWASP Yosys。`thermal.py`、`guard.py` 直接更新本地记录，请在独立副本中执行。浏览器检查依赖 Python Playwright 和 Microsoft Edge，可用 `DIEGRID_EDGE` 指向 Edge 程序。公开站检查需要网络。

```sh
python validation/reference.py ref-check.json
python validation/decimal_peak.py decimal-check.json
python validation/probe_reference.py probe-check.json
python validation/thermal.py
python validation/guard.py
node validation/device.mjs device-check.json
python validation/browser.py
python validation/public.py
```

只在需要重新生成分发物时运行以下步骤。修改证据后，旧浏览器截图与网页摘要需要重新验证。打包程序在临时目录重新解压，运行完整门禁并重建示例、证据与网页，检查逐字节一致后才输出 ZIP 和校验文件。

```sh
node tools/examples.mjs
node tools/evidence.mjs
node tools/build.mjs
python tools/package.py dist
```
