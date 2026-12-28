# DieGrid 1.0 使用手册

[在线工作台](https://7w0nder5.github.io/017-diegrid/) · [工程文件](../examples/reversal.json) · [电路方法](electrical.md) · [验证记录](validation.md)

## 多断一个焊点，会改变布局选择吗

在 [八焊点布局](https://7w0nder5.github.io/017-diegrid/#pads) 中，保持温度、负载和铜层不变。分别运行 `node cli.mjs place pads` 和 `node cli.mjs place-two pads`。第二条命令同时检查完好、一个断点和两个断点。至少要有三个焊点才能做这项比较。

| 优化目标 | 选中的焊点 | 完好峰值 | 最坏双断点 | 双断点峰值 |
| --- | --- | ---: | --- | ---: |
| 容忍一处开路 | 1, 2, 4, 5, 7, 9, 11, 13 | 36.929 mV | 2, 7 | 61.709 mV |
| 容忍两处开路 | 1, 2, 4, 5, 6, 9, 10, 11 | 40.655 mV | 4, 9 | 60.127 mV |

换掉两个焊点后，最坏双断点压降减少 1.583 mV，完好压降增加 3.726 mV。选型时还要看正常运行的电压预算。此处没有给故障分配概率。

固定工况下，只要剩余焊点集合相同，节点方程就相同。用 16 位掩码记录该集合。共 `C(16,8) × (1 + 8 + 28) = 476190` 个工况，只需求解 `C(16,8) + C(16,7) + C(16,6) = 32318` 个不同系统。切换工程后重建缓存。在 `tests/assembly.test.mjs` 中可分别用单点秩一更新和完整节点解交叉核对。

## 第一次实验

1. 在线打开工作台，或解压离线包后用 Microsoft Edge 打开 `DieGrid.html`。离线工作台无需服务器、Node.js、Python 或外部字体。右上角可在中文和英文之间切换。
2. 保持默认工程“加电容后越限”。切换“同步”和“去耦”，记录峰值上界与直流压降。依次点选计算 A、计算 B、存储和 I/O。结构图上的数值是各端口采样峰值，顶部卡片显示全端口连续峰值上界。
3. 打开“峰值判定”，比较上下界和 80 mV 预算。再切到 [采样漏判](https://7w0nder5.github.io/017-diegrid/#miss) 和 [采样误报](https://7w0nder5.github.io/017-diegrid/#reject)，观察细分怎样改变判定。
4. 重回默认工程，在“去耦选型”中查看面积预算与最坏压降。或直接打开 [两颗 48 nF 重布](https://7w0nder5.github.io/017-diegrid/#redesign)，查看改善后的波形。工程报告可打印或导出 JSON。

波形图可用指针读数。聚焦图表后，左右键逐点移动，Shift 加方向键移动十点，Home 和 End 跳到两端。窄屏使用左上方菜单，宽表可横向滚动。

## 25 个视图

| 入口 | 可执行的实验 | 判读提示 |
| --- | --- | --- |
| 01 封装总览 | 切换四种激励和观测端 | 结构示意图不按物理尺寸绘制 |
| 02 参数编辑 | 修改电容、R、L、连接位置和时序，载入或粘贴 JSON | 重新生成种子将替换电源轨电路 |
| 03 工程报告 | 汇总当前工程和导出结果 | 外部 CSV 要单独保存 |
| 04 瞬态波形 | 缩放波形，查看支路电流 | 负压降表示端口高于理想电源电位 |
| 05 峰值判定 | 关注门限附近的样本间峰值 | 上下界跨过门限时需要继续细分 |
| 06 时序搜索 | 滚动排名，导出当前顺序波形 | 以采样峰值排序，时序选择不改原始脉冲 |
| 07 阻抗扫频 | 比较自阻抗和转移阻抗 | 频率单位 MHz，阻抗单位 mΩ |
| 08 耦合矩阵 | 选取一个观测端和驱动端 | 对角元为自阻抗 |
| 09 相位合成 | 比较同相与对齐观测端相位 | 使用指定频率的正弦稳态 |
| 10 谐波重建 | 改变截断阶数，与直接解比较 | 分别观察周期假设和首尾修正 |
| 11 去耦选型 | 比较标称、九角和面积，应用元件 | 选型时保留当前是否错峰 |
| 12 供电平面 | 切换焊点，检查局部高压降 | 静态页使用环境温度 |
| 13 焊点布局 | 搜索同数量的所有布局 | 比较完好和单点开路的最坏值 |
| 14 单点开路 | 逐一断开供电位置 | 每次只移除一处 |
| 15 分层热图 | 改变热点、查看四层 | 颜色范围随当前图变化，比较时看数值 |
| 16 温升过程 | 调节观察时长 | 瞬态与热稳态的峰值可不同 |
| 17 电热平衡 | 检查温漂、漏电和迭代残差 | 注意模型越界和迭代未收敛状态 |
| 18 闭环保护 | 相同工况下开关限流 | 动态满足率计量控制码加权的请求电荷 |
| 19 数字保护器 | 逐帧检查锁存与恢复 | 可导出 RTL 输入与预期输出 |
| 20 测温反演 | 改变测温层、失效、平滑和噪声 | 区分求解误差与相对真实输入的重建误差 |
| 21 EV6 功耗 | 查看并送入闭环 | 送入时关闭注入和断点，漏电设为零，活动系数设为 1 |
| 22 电流回放 | 导入等间隔四端口 CSV | 初态由首行电流的直流解给出 |
| 23 阻抗反演 | 导入复阻抗并查看留出误差 | 只对含两颗外接电容的网络拟合 |
| 24 SPICE 复算 | 导出网表，导入瞬态输出 | 工具在本机另行运行 |
| 25 验证记录 | 重放种子、布局、闭环和时序，导出汇总 | 固定批量结果与当前参数计算分开展示 |

## 保存和恢复

地址片段使用 `#示例ID/视图ID`，如 [保护器逐帧检查](https://7w0nder5.github.io/017-diegrid/#fault/guard)。浏览器前进与后退可在视图间导航。链接只定位内置示例和页面。星号标识改动。刷新、重置、切换预设之前，请先导出工程 JSON。导入工程会清空外部对照数据。

工程版本为 `diegrid/1`，必须同时包含 `schema`、`draw`、`plant`、`focus`。建议以 [示例文件](../examples/protect.json) 为模板，保留字段名和结构。编辑器拒绝非法字段、重复焊点、负阻值、未对齐的时序和超过观察窗的脉冲。临时选项如波形缩放、时序排名、测温层、正则化系数、噪声设置和外部文件不写入工程。若要重现实验，另存该页输出与选项。报告格式为 `diegrid-report/1`，工程在其 `source` 字段。

## 数据接口

输入使用 UTF-8 文本、英文逗号和十进制数，可用科学计数法。表头必须完全一致，每行仅含数值。浏览器对工程、CSV 和 SPICE 瞬态输出分别设置 65,536 字节、2,000,000 字节和 12,000,000 字节的文件上限。工程文本长度须小于 65,536 个字符。

**四路电流**使用 [currents.csv](../examples/currents.csv) 的格式。

```csv
ps,A0,A1,A2,A3
0,2,2,1,1
20,2.1,2,1,1
40,2.2,2,1,1
```

共 2 至 16,385 行数据。从 0 ps 起等间隔采样，步长为 1 至 200 的整数 ps，电流为 0 至 25 A。相邻点线性插值，报告的峰值来自样本时刻。输入是已给定的四路电流，切换“错峰”不会额外移动这些数据。含去耦与否由当前网络选项决定。

**复阻抗**使用 [impedance.csv](../examples/impedance.csv) 的格式。表头为 `MHz,sense,drive,re_mOhm,im_mOhm`。需要 10 至 2,048 行且至少五个不同频率。范围为 0 至 5,000 MHz，端口编号为 0 至 3。同一频率、观测端和驱动端的组合只能出现一次。实部和虚部单位均为 mΩ。合成示例的本底和噪声均可复查，导入自测数据时需自行核对参考面、端口顺序与电流方向。

**ngspice** 使用空目录保存导出的网表，命名为 `test.cir`。执行 `ngspice -n -b test.cir`。它会生成或替换 `diegrid_tran.txt` 和 `diegrid_ac.txt`。工作台导入第一个文件，要求时间从 0 至 20.48 ns，五列为秒和四路绝对电压 V。工作台将其线性插值至 20 ps 后与矩阵指数解比较。网表改变后旧对照自动移除。交流文件用于批量复核。命令解释见 [瞬态分析手册](https://nmg.gitlab.io/ngspice-manual/analysesandoutputcontrol_batchmode/analyses/tran_transientanalysis.html) 和 [wrdata 手册](https://nmg.gitlab.io/ngspice-manual/interactiveinterpreter/commands/wrdata_writedatatoafile_simpletable.html)。

## 命令行

在解压目录或仓库根目录使用 Node.js 22 及以上版本。无需安装 npm 包。工程参数可写内置 ID 或本地 JSON 路径。标准输出为 JSON、CSV、网表或 RTL 十六进制文本。旧版 Windows PowerShell 重定向可能写为 UTF-16，保存导入文件时请使用 UTF-8。

```sh
node cli.mjs --help
node cli.mjs list
node cli.mjs rails reversal
node cli.mjs bound miss
node cli.mjs report examples/redesign.json
node cli.mjs parts budget
node cli.mjs schedule recover
node cli.mjs place pads
node cli.mjs faults open
node cli.mjs fit extract examples/impedance.csv
node cli.mjs replay capture examples/currents.csv
node cli.mjs sensors ev6
node cli.mjs spice reversal
node cli.mjs vectors fault
node cli.mjs expected fault
```

批量实验使用独立入口，复现步骤见 [验证记录](validation.md)。
