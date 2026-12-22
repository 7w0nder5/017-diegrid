# 多层封装热扩散模型

`src/thermal.mjs` 是一个使用 SI 单位的三维有限体积热模型。默认封装横向尺寸为 24 mm × 24 mm，8 × 8 个横向控制体积，包含 silicon、TIM、spreader 和 cooling 四层，共 256 个温度未知量。默认四颗芯粒按左上、右上、左下、右下排列。

该模型用于在浏览器和 Node.js 中快速研究功率分布、局部热点、冷却不均匀及电热耦合。它不是有限元签核工具，也不是硬件测量或制造保证。

## 方程与单位

每个控制体积求解

```text
Cᵢ dTᵢ/dt = Pᵢ - Σⱼ Gᵢⱼ(Tᵢ-Tⱼ) - Hᵢ(Tᵢ-Tambient)
```

- 长度为 m，时间为 s，功率为 W，热容为 J/K，热导为 W/K。
- 层内相邻单元热导为 `k × thickness × faceWidth / distance`。
- 层间热导使用两个半控制体积热阻的串联值。
- 顶面与底面分别用 `topH`、`bottomH` 表示 W/(m²·K) 的对流边界。
- 侧壁为绝热边界。
- 稳态矩阵为对称正定矩阵，使用稠密 Cholesky 求解。
- 瞬态使用后向 Euler。它对任意正时间步保持线性稳定；时间步仍控制数值耗散和精度，不能仅依据“稳定”选择时间分辨率。

默认材料常数是明确的工程假设，不是特定封装的实测参数。可以通过 `thermalModel` 整体替换层厚、导热率、密度和比热。

## 稳定 API

```js
import { packageTemperatures, simulateTransient, solveSteady, thermalModel, thermalState, thermalStep } from './src/thermal.mjs'
```

### 简化稳态接口

```js
const temperatures = packageTemperatures([4, 5, 6, 7], 25)
```

输入是四颗芯粒的热功率 W 和环境温度 °C。返回值是严格的普通 `Array(4)`，顺序为左上、右上、左下、右下。

### 完整稳态接口

```js
const model = thermalModel()
const result = solveSteady(model, [8, 2, 1, 3], 25, {
  coolingScale: [2, 1, 0.7, 1.4],
  hotspots: [{chiplet: 0, x: 0.2, y: 0.2, fraction: 0.5}]
})
```

`coolingScale` 可以是一个正数或四个正数。它缩放顶面各芯粒象限的对流热导。`hotspots` 将指定芯粒总功率的一部分集中到最近的 silicon 单元；同一芯粒的 `fraction` 总和不得超过 1。`x`、`y` 是芯粒局部的 0–1 坐标。

结果包含：

- `chipletC`：四个 silicon 象限的平均温度 °C。
- `chipletPeakC`：四个象限的最高温度 °C。
- `peakC`：全模型最高温度 °C。
- `fieldC`：按层、行、列排列的 `Float64Array`。
- `boundaryW`：上下表面散出的热量 W。
- `energyResidualW`：输入功率减边界热流的残差 W。

### 逐步电热耦合

```js
let state = thermalState(model, 25)
state = thermalStep(model, state, [4, 5, 6, 7], 0.001, 25)
```

`thermalStep` 不修改输入状态，并返回新的 `fieldC`、`timeS`、四芯粒温度和离散能量残差。同一模型、时间步和冷却设置会复用已分解的隐式矩阵，适合逐拍电气功耗汇总后的低频热步进。

### 固定功率瞬态

```js
const run = simulateTransient(model, [2, 4, 6, 8], 25, {
  durationS: 0.2,
  steps: 100,
  recordEvery: 10,
  hotspots: [{chiplet: 3, x: 0.75, y: 0.25, fraction: 0.35}]
})
```

默认交互模型的一次稳态和 100 步瞬态在自动测试环境中合计约 30 ms；测试只要求低于 1.5 s，以容纳较慢的浏览器和共享主机。

## 数值验证

```text
node --test tests/thermal.test.mjs
python validation/thermal.py
```

JavaScript 的 17 项测试覆盖三维网格、四芯粒接口、对称性、线性、能量守恒、冷却强度、非均匀冷却、热点、零功率、逐步瞬态、单调升温、时间步收敛、网格收敛、非法输入和交互运行时间。

`validation/thermal.py` 不使用第三方库。它以 Python 标准库独立组装 4 × 4 × 4 有限体积矩阵、执行稠密 Cholesky、复算四个稳态案例和一个 40 步瞬态案例。`validation/thermal.json` 保存：

- JavaScript、工具和 Python 脚本的 SHA-256；
- Node、Python 版本及开始/结束 UTC；
- 每个案例的最大场温差、芯粒温差和峰值温差；
- 瞬态场最大温差和最大能量残差。

当前记录的独立复算上界为：

- 稳态全场最大差 `2.49e-14 °C`；
- 瞬态全场最大差 `4.98e-14 °C`；
- 芯粒平均温度最大差 `1.78e-14 °C`；
- JavaScript 与 Python 所有案例的最大绝对能量残差 `1.95e-12 W`。

这些差异只证明两个实现对所记录离散方程的一致性，不证明材料参数、边界条件或结构几何与真实封装一致。

## 适用边界

模型没有覆盖界面接触热阻的空间随机性、辐射、自然对流流场、热应力、温度相关材料系数、硅通孔细节、微流道压力损失、封装翘曲或硅上晶体管级热点。默认稠密求解适合交互网格，不适合把网格扩大到生产级有限元规模。真实设计应使用提取几何、测得材料和冷却参数，并与专用热签核工具或热测试结构交叉校准。

