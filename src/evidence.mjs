// Generated from validation records by tools/evidence.mjs
export const evidence={
 "notice": "LICENSE\n-------\n\nLICENSE TERMS\n\nCopyright (c)2003-2015. All rights reserved.\n\nPermission is hereby granted, without written agreement and without license or\nroyalty fees, to use, copy, modify, and distribute this software and its\ndocumentation for any purpose, provided that the above copyright notice and the\nfollowing four paragraphs appear in all copies of this software, whether in\nbinary form or not.\n\nIN NO EVENT SHALL THE AUTHORS, THE UNIVERSITY OF VIRGINIA, OR THE STATE OF\nVIRGINIA BE LIABLE TO ANY PARTY FOR DIRECT, INDIRECT, SPECIAL, INCIDENTAL, OR\nCONSEQUENTIAL DAMAGES ARISING OUT OF THE USE OF THIS SOFTWARE AND ITS\nDOCUMENTATION, EVEN IF THEY HAVE BEEN ADVISED OF THE POSSIBILITY OF SUCH\nDAMAGE.\n\nTHE AUTHORS, THE UNIVERSITY OF VIRGINIA, AND THE STATE OF VIRGINIA SPECIFICALLY\nDISCLAIM ANY WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES\nOF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE. THE SOFTWARE PROVIDED\nHEREUNDER IS ON AN \"AS IS\" BASIS, AND THE AUTHORS HAVE NO OBLIGATION TO PROVIDE\nMAINTENANCE, SUPPORT, UPDATES, ENHANCEMENTS, OR MODIFICATIONS.\n\nNEITHER THE NAME OF ANY VIRGINIA ENTITY NOR THE NAMES OF THE CONTRIBUTORS MAY\nBE USED TO ENDORSE OR PROMOTE PRODUCTS DERIVED FROM THIS SOFTWARE WITHOUT\nSPECIFIC PRIOR WRITTEN PERMISSION.\n\nIf you use this software or a modified version of it, we would appreciate it if\nyou would cite one of the following papers:\n\n1) K. Skadron, M. R. Stan, W. Huang, S. Velusamy, D.  Tarjan, and K.\n   Sankaranarayanan, \"Temperature-Aware Microarchitecture.\" In Proceedings of\n   the 30th International Symposium on Computer Architecture, June 2003\n\n2) W. Huang, M. R. Stan, K. Skadron, K. Sankaranarayanan, S. Ghosh, and\n   S. Velusamy, \"Compact Thermal Modeling for Temperature-Aware Design.\"\n   In Proceedings of the 41st Design Automation Conference, June 2004.\n\n3) K. Sankaranarayanan, S. Velusamy, M. R. Stan, and K. Skadron, \"A Case\n   for Thermal-Aware Floorplanning at the Microarchitectural Level.\",\n   Journal of Instruction-Level Parallelism, June 2005.\n\n4) W. Huang, K. Sankaranarayanan, R. J. Ribando, M. R. Stan, and K. Skadron,\n   \"Accurate, Pre-RTL Temperature-Aware Processor Design Using a Parameterized,\n   Geometric Thermal Model Considerations.\" IEEE Transactions on Computers,\n   57(9):1277-88, September 2008.\n\n5) W. Huang, K. Skadron, S. Gurumurthi, R. J. Ribando, and M. R. Stan,\n   \"Differentiating the Roles of IR Measurement and Simulation of Power and\n   Temperature-Aware Design\" In Proceedings of the 2009 IEEE International\n   Symposium on Performance Analysis of Systems and Software (ISPASS).\n   April. 2009\n\n6) R. Zhang, M. R. Stan, and K. Skadron, \"HotSpot 6.0: Validation,\n   Acceleration and Extension.\" University of Virginia, Tech. Report\n   CS-2015-04\n",
 "reference": {
  "startUtc": "2026-12-22T06:11:11.339+00:00",
  "inputs": {
   "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
   "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
   "src/enclosure.mjs": "336018ea05c4177e6e9d3994e2fa3433037fb576ec67c6e56483eb909c823505",
   "src/impedance.mjs": "ab221e4ae5c64cb1a35e789ec7529ded9d8843b300992668c402b571a6952b49",
   "src/mesh.mjs": "4f70dc7313814e737ca3cbf91d702e41e0fcd2a1b08773a5c2bab2f3bd0a569b",
   "validation/fixture.mjs": "2e94c8e89062c01cce6648b6d2a65b40b196b611d98564f46257ee31f6ccfc58",
   "validation/reference.py": "92c8d04fdab5f1d0da1bc5bfa24bd996efcced9b574422ebcfc105d767faa574"
  },
  "scipy": "1.18.1",
  "numpy": "2.5.3",
  "python": "3.12.12",
  "node": "v24.22.0",
  "utc": "2026-12-22T06:11:14.874+00:00",
  "seconds": 3.530801799999608,
  "rows": [
   {
    "seed": 17000001,
    "exactMv": 1.2799983295508355e-11,
    "boundExcessMv": 1.2799983295508355e-11,
    "midpointMvOrA": 3.623767952376511e-12,
    "acMohm": 5.899704678254165e-14,
    "plateMv": 9.521272659185342e-13
   },
   {
    "seed": 17000018,
    "exactMv": 1.3272938303998671e-11,
    "boundExcessMv": 7.695177828281885e-12,
    "midpointMvOrA": 1.8189894035458565e-12,
    "acMohm": 2.3832327871173822e-14,
    "plateMv": 1.4424017535930034e-12
   },
   {
    "seed": 17000022,
    "exactMv": 3.495870259939693e-11,
    "boundExcessMv": 3.495870259939693e-11,
    "midpointMvOrA": 1.5774048733874224e-12,
    "acMohm": 2.7553722503388797e-13,
    "plateMv": 1.0444978215673473e-12
   },
   {
    "seed": 17000527,
    "exactMv": 1.8109069799265853e-11,
    "boundExcessMv": 1.8109069799265853e-11,
    "midpointMvOrA": 2.9345414986892138e-12,
    "acMohm": 1.726290775522309e-13,
    "plateMv": 3.197442310920451e-13
   },
   {
    "seed": 17001382,
    "exactMv": 1.1674217148538446e-11,
    "boundExcessMv": 6.4499516838623094e-12,
    "midpointMvOrA": 2.6503244043851737e-12,
    "acMohm": 4.524412602953126e-13,
    "plateMv": 1.0231815394945443e-12
   },
   {
    "seed": 17654321,
    "exactMv": 2.962963208119618e-11,
    "boundExcessMv": 2.962963208119618e-11,
    "midpointMvOrA": 2.62545540863357e-12,
    "acMohm": 5.329544192306678e-13,
    "plateMv": 8.810729923425242e-13
   }
  ],
  "subdivisions": 8,
  "transients": 24,
  "matrices": 132,
  "meshes": 60
 },
 "thermal": {
  "schema": 1,
  "startUtc": "2026-12-22T06:06:26.621573+00:00",
  "utc": "2026-12-22T06:06:26.824858+00:00",
  "seconds": 0.2033690000025672,
  "inputs": {
   "src/thermal.mjs": "290da0a7e38916c51ab94e787b78b279466a521bad27d7d1427a142e8af61a02",
   "tools/thermal.mjs": "f7aacac102881e3dcac1daeef13cb633f46839a917c5bdef741b85a8719fd824",
   "validation/thermal.py": "e95558ded6d636f823e35cf63584d557e052cb4212a38c3a9de8728cab26f284"
  },
  "node": "v24.22.0",
  "python": "3.12.12",
  "implementation": "Python standard library dense Cholesky",
  "cases": [
   {
    "name": "uniform",
    "maxFieldErrorC": 2.4868995751603507e-14,
    "maxChipletErrorC": 1.7763568394002505e-14,
    "peakErrorC": 7.105427357601002e-15
   },
   {
    "name": "asymmetric",
    "maxFieldErrorC": 2.1316282072803006e-14,
    "maxChipletErrorC": 1.4210854715202004e-14,
    "peakErrorC": 0
   },
   {
    "name": "hotspot",
    "maxFieldErrorC": 1.4210854715202004e-14,
    "maxChipletErrorC": 7.105427357601002e-15,
    "peakErrorC": 1.4210854715202004e-14
   },
   {
    "name": "cooled",
    "maxFieldErrorC": 1.4210854715202004e-14,
    "maxChipletErrorC": 7.105427357601002e-15,
    "peakErrorC": 1.4210854715202004e-14
   }
  ],
  "transient": {
   "steps": 40,
   "durationS": 0.2,
   "maxFieldErrorC": 4.973799150320701e-14
  },
  "maximumSteadyFieldErrorC": 2.4868995751603507e-14,
  "maximumChipletErrorC": 1.7763568394002505e-14,
  "maximumEnergyResidualW": 1.9468870959826745e-12
 },
 "guard": {
  "startUtc": "2026-12-25T08:22:14.383550+00:00",
  "utc": "2026-12-25T08:22:20.550796+00:00",
  "seconds": 6.167428000015207,
  "node": "v24.22.0",
  "python": "3.12.12",
  "iverilog": "Icarus Verilog version 13.0 (stable) (v13_0)",
  "yosys": "Yosys 0.72 (git sha1 fef57373c, Release, Clang /workspace/YoWASP/yosys/wasi-sdk-33.0-x86_64-linux/share/cmake/../..//bin/clang++ 22.1.0)",
  "tools": {
   "iverilog": "iverilog.exe",
   "vvp": "vvp.exe",
   "yosys": "yowasp-yosys.exe"
  },
  "sources": {
   "src/guard.mjs": "4d7bb7e33169ded7ab6f6b8ff52b6ccf15355ffd8b2252e65d74119cdc186027",
   "tools/guard.mjs": "b7ff0decd9a29b48d9baf4bf23edea7d408f501321afbd31a9bb709dcef5f85c",
   "rtl/diegrid_guard.v": "1df25d1ea06a4e182649da5d30f4db4b3df3f8c00dc26a45fe7a9712098e3663",
   "rtl/guard_tb.sv": "65720193a0f927d0a5306e20e1908bc419b51812c88a5de8a490f3f0d42d6e79",
   "rtl/guard_formal.sv": "650c38dcc3e69e3fdc43e021398fa4982e4acf0cb5f10a3426b5f347ce970223",
   "tests/guard.test.mjs": "4385bd2b98d79f90c613bf5c2b776d699e1eb305bb49858bc7c4bb4fc6615d67",
   "validation/guard.py": "f66ac8ff45a604669b5bca647fb2fe8f37f52390c591103185667bd4935cd7f2",
   "docs/guard.md": "d12caa348f55ff874579e246e2d25f6f9ba98e798fb3fdfe5fd46ad06b0bce06"
  },
  "seed": 17017,
  "vectors": 4096,
  "cyclesCompared": 4096,
  "pythonMismatch": 0,
  "rtlMismatch": 0,
  "parameterCoverage": {
   "recoveryCycles": 6,
   "cyclesCompared": 7,
   "rtlMismatch": 0,
   "limitQ8Lane0": [
    128,
    64,
    128,
    192,
    224,
    224,
    255
   ]
  },
  "proof": {
   "engine": "yowasp-yosys sat",
   "bound": 12,
   "passed": true,
   "warnings": 0,
   "temporalInduction": true,
   "states": 8,
   "mutationsDetected": [
    "droop threshold",
    "persistence",
    "recovery"
   ]
  },
  "synthesis": {
   "engine": "yowasp-yosys synth",
   "top": "diegrid_guard",
   "passed": true
  },
  "thresholds": {
   "nominalMv": 800,
   "droopLimitMv": 80,
   "tripMv": 720,
   "releaseMv": 760,
   "tripC": 95,
   "releaseC": 85
  }
 },
 "device": {
  "inputs": {
   "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
   "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
   "src/project.mjs": "1304c26eeca843f44bb9da5b09d1b059ba798251dbc919f01f9891e102e24407",
   "src/thermal.mjs": "290da0a7e38916c51ab94e787b78b279466a521bad27d7d1427a142e8af61a02",
   "src/coupling.mjs": "3d3d864f3fd421ff7ed15a43806ee2c53cb1ccc62b4c7344d5c95f6238d6b569",
   "src/hardware.mjs": "a1a0ee8473d0947b7ed2a06dcee524f076898e785f7ace40bcc8232c467148c7",
   "src/data.mjs": "2f0868c8e9fe90ed60a14d9fb752dbffd0e8b25d7e93888796d2063d0d781620",
   "src/enclosure.mjs": "336018ea05c4177e6e9d3994e2fa3433037fb576ec67c6e56483eb909c823505",
   "src/mesh.mjs": "4f70dc7313814e737ca3cbf91d702e41e0fcd2a1b08773a5c2bab2f3bd0a569b",
   "src/ev6.mjs": "935bf4d8760120951cf84be79f3d7e49c6e88b97dd36deaa1256d8ab014b6dec",
   "src/guard.mjs": "4d7bb7e33169ded7ab6f6b8ff52b6ccf15355ffd8b2252e65d74119cdc186027",
   "src/parts.mjs": "7d32fabf8b7d880b2e6b366669048779bbb08e68df791c4cd574dda5c103c2d9",
   "validation/device.mjs": "23e73a9ea6855b367d2cdcaa65b665b168a76830b27d13ab0334fb3f8b260287",
   "rtl/diegrid_guard.v": "1df25d1ea06a4e182649da5d30f4db4b3df3f8c00dc26a45fe7a9712098e3663",
   "rtl/guard_tb.sv": "65720193a0f927d0a5306e20e1908bc419b51812c88a5de8a490f3f0d42d6e79"
  },
  "startUtc": "2026-12-25T08:27:54.728Z",
  "utc": "2026-12-25T08:27:56.234Z",
  "seconds": 1.5059627,
  "node": "v24.22.0",
  "iverilog": "Icarus Verilog version 13.0 (stable) (v13_0)",
  "rows": [
   {
    "examples": [
     "reversal",
     "rescue",
     "miss",
     "reject",
     "skew",
     "recover",
     "transfer",
     "matrix",
     "align",
     "ring",
     "extract",
     "budget",
     "redesign",
     "pads",
     "capture"
    ],
    "cycles": 160,
    "limitedLaneFrames": 0,
    "latchedLaneFrames": 0,
    "peakC": 56.803009111586356,
    "peakMv": 55.89713385329622
   },
   {
    "examples": [
     "crowding"
    ],
    "cycles": 160,
    "limitedLaneFrames": 0,
    "latchedLaneFrames": 0,
    "peakC": 82.19138658262584,
    "peakMv": 69.25398249303049
   },
   {
    "examples": [
     "open"
    ],
    "cycles": 160,
    "limitedLaneFrames": 0,
    "latchedLaneFrames": 0,
    "peakC": 56.45576196454973,
    "peakMv": 67.6867543064669
   },
   {
    "examples": [
     "hot"
    ],
    "cycles": 160,
    "limitedLaneFrames": 0,
    "latchedLaneFrames": 0,
    "peakC": 73.79889293175476,
    "peakMv": 62.81433228863864
   },
   {
    "examples": [
     "cool"
    ],
    "cycles": 160,
    "limitedLaneFrames": 0,
    "latchedLaneFrames": 0,
    "peakC": 83.8426524650782,
    "peakMv": 68.95069060991364
   },
   {
    "examples": [
     "leak"
    ],
    "cycles": 160,
    "limitedLaneFrames": 0,
    "latchedLaneFrames": 0,
    "peakC": 75.07260429430634,
    "peakMv": 75.65769650532064
   },
   {
    "examples": [
     "protect"
    ],
    "cycles": 160,
    "limitedLaneFrames": 121,
    "latchedLaneFrames": 0,
    "peakC": 92.337043207691,
    "peakMv": 81.28888255263733
   },
   {
    "examples": [
     "fault"
    ],
    "cycles": 160,
    "limitedLaneFrames": 71,
    "latchedLaneFrames": 68,
    "peakC": 54.711253068745066,
    "peakMv": 53.53422297274675
   },
   {
    "examples": [
     "ev6"
    ],
    "cycles": 100,
    "limitedLaneFrames": 0,
    "latchedLaneFrames": 0,
    "peakC": 48.258149390986276,
    "peakMv": 53.270860655504514
   }
  ],
  "cycles": 1380,
  "mismatches": 0
 },
 "decimal": {
  "startUtc": "2026-12-28T22:43:47.940+00:00",
  "python": "3.12.12",
  "inputs": {
   "validation/decimal_peak.py": "b61616f270e315a1cc48a5dfb847ba467819199b768ed849bb8f74755dff3d0e",
   "validation/threshold/summary.json": "43407270e9c4faccc0a699f663215c35cebc2ef08e20a6f79ae8988e807c1ff8",
   "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
   "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
   "src/project.mjs": "1304c26eeca843f44bb9da5b09d1b059ba798251dbc919f01f9891e102e24407",
   "cli.mjs": "e43ea00c33d3316f781ff75d3f771dba829ba4a39351f6c854158fb5393e7b0c"
  },
  "seconds": 10.412601700008963,
  "utc": "2026-12-28T22:43:58.353+00:00",
  "rows": [
   {
    "seed": 17049347,
    "strategy": "both",
    "lower": "79.99999885777605935560984360242629998522218245072374",
    "upper": "79.99999885777605943633137234917921849921428334060748",
    "site": 3,
    "whenPs": "1935.4297387599945068359375",
    "decision": "pass",
    "change": "2.31974694887029646348522218245072374E-15",
    "splits": 52
   },
   {
    "seed": 17962337,
    "strategy": "spread",
    "lower": "79.99999434959484456096648702595654756913348387814198",
    "upper": "79.99999434959484463008825766329761013920805929668493",
    "site": 0,
    "whenPs": "10039.6801221370697021484375",
    "decision": "pass",
    "change": "8.5298655415297135616913348387814198E-16",
    "splits": 58
   },
   {
    "seed": 17003448,
    "strategy": "bank",
    "lower": "79.99699609655160392760829462192920932176305201638387",
    "upper": "79.99699609655160398515811400611374561157449454658621",
    "site": 2,
    "whenPs": "2056.652467250823974609375",
    "decision": "pass",
    "change": "7.001203847126169322176305201638387E-17",
    "splits": 111
   },
   {
    "seed": 17003714,
    "strategy": "bank",
    "lower": "80.00646283056486964769974961597550240706107867716305",
    "upper": "80.00646283056486970579458138240553270996341440188590",
    "site": 0,
    "whenPs": "3446.1092865467071533203125",
    "decision": "fail",
    "change": "1.1049553643341450960706107867716305E-16",
    "splits": 72
   }
  ],
  "precisions": [
   36,
   52
  ],
  "orders": [
   24,
   32
  ]
 },
 "probe": {
  "startUtc": "2026-12-22T08:37:31.754+00:00",
  "utc": "2026-12-22T08:37:36.706+00:00",
  "seconds": 4.952966500000912,
  "inputs": {
   "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
   "src/thermal.mjs": "290da0a7e38916c51ab94e787b78b279466a521bad27d7d1427a142e8af61a02",
   "src/probes.mjs": "84216d33a1e09d8ff9cc242ebdf8e7ed567251f02880effc3b33f724f32de934",
   "src/ev6.mjs": "935bf4d8760120951cf84be79f3d7e49c6e88b97dd36deaa1256d8ab014b6dec",
   "src/refinement.mjs": "00ac4f6d6a0aa8ef51f927b3327f7172e4d6fc5a44114db27a937993eac0e0d2",
   "validation/probe-fixture.mjs": "edba595828935ebaee69ac8667b29d73596fb75838dc6a9f3610acc3d16d76a9",
   "validation/probe_reference.py": "e0ee3603b870fac4e23440e86020e8052f20401b63d7dd5a590c742b4f45d682"
  },
  "node": "v24.22.0",
  "python": "3.12.12",
  "numpy": "2.5.3",
  "scipy": "1.18.1",
  "rows": [
   {
    "layer": 0,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0,
    "rank": 400,
    "condition": 10.96042231187568,
    "gainError": 1.3811174426336947e-13,
    "scoreError": 2.2026824808563106e-13,
    "forwardErrorK": 8.144596108650148e-13,
    "rawErrorW": 2.0969892489119957e-12,
    "fitErrorW": 2.0876633755051444e-12
   },
   {
    "layer": 0,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0.0005,
    "rank": 400,
    "condition": 8.746587141898107,
    "gainError": 1.3811174426336947e-13,
    "scoreError": 2.2026824808563106e-13,
    "forwardErrorK": 8.144596108650148e-13,
    "rawErrorW": 2.0903279107642447e-12,
    "fitErrorW": 2.0903279107642447e-12
   },
   {
    "layer": 0,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0.005,
    "rank": 400,
    "condition": 6.551473910731625,
    "gainError": 1.3811174426336947e-13,
    "scoreError": 2.2026824808563106e-13,
    "forwardErrorK": 8.144596108650148e-13,
    "rawErrorW": 2.065014825802791e-12,
    "fitErrorW": 2.065014825802791e-12
   },
   {
    "layer": 0,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0,
    "rank": 400,
    "condition": 1118.8486561833683,
    "gainError": 1.3811174426336947e-13,
    "scoreError": 2.2026824808563106e-13,
    "forwardErrorK": 1.1102230246251565e-12,
    "rawErrorW": 4.651962370871843e-9,
    "fitErrorW": 2.9743318918917794e-11
   },
   {
    "layer": 0,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0.0005,
    "rank": 400,
    "condition": 107.65950516908705,
    "gainError": 1.3811174426336947e-13,
    "scoreError": 2.2026824808563106e-13,
    "forwardErrorK": 1.1102230246251565e-12,
    "rawErrorW": 1.2494894008341362e-11,
    "fitErrorW": 1.2494894008341362e-11
   },
   {
    "layer": 0,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0.005,
    "rank": 400,
    "condition": 57.337134284288254,
    "gainError": 1.3811174426336947e-13,
    "scoreError": 2.2026824808563106e-13,
    "forwardErrorK": 1.1102230246251565e-12,
    "rawErrorW": 2.476241434123949e-12,
    "fitErrorW": 2.476241434123949e-12
   },
   {
    "layer": 1,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0,
    "rank": 400,
    "condition": 19.271117479581463,
    "gainError": 1.376676550535194e-13,
    "scoreError": 1.0480505352461478e-13,
    "forwardErrorK": 8.002487561498128e-13,
    "rawErrorW": 3.723243935382925e-12,
    "fitErrorW": 2.355893258254582e-12
   },
   {
    "layer": 1,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0.0005,
    "rank": 400,
    "condition": 12.357026638524038,
    "gainError": 1.376676550535194e-13,
    "scoreError": 1.0480505352461478e-13,
    "forwardErrorK": 8.002487561498128e-13,
    "rawErrorW": 2.490452288839151e-12,
    "fitErrorW": 2.490452288839151e-12
   },
   {
    "layer": 1,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0.005,
    "rank": 400,
    "condition": 9.024088041844118,
    "gainError": 1.376676550535194e-13,
    "scoreError": 1.0480505352461478e-13,
    "forwardErrorK": 8.002487561498128e-13,
    "rawErrorW": 2.3097079804301757e-12,
    "fitErrorW": 2.3097079804301757e-12
   },
   {
    "layer": 1,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0,
    "rank": 400,
    "condition": 1732.2018260069976,
    "gainError": 1.376676550535194e-13,
    "scoreError": 1.0480505352461478e-13,
    "forwardErrorK": 1.7195134205394424e-12,
    "rawErrorW": 1.7561177401148598e-8,
    "fitErrorW": 4.410338760862942e-11
   },
   {
    "layer": 1,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0.0005,
    "rank": 400,
    "condition": 102.7054309715153,
    "gainError": 1.376676550535194e-13,
    "scoreError": 1.0480505352461478e-13,
    "forwardErrorK": 1.7195134205394424e-12,
    "rawErrorW": 1.0533796057643485e-11,
    "fitErrorW": 1.0533796057643485e-11
   },
   {
    "layer": 1,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0.005,
    "rank": 400,
    "condition": 53.54658434420055,
    "gainError": 1.376676550535194e-13,
    "scoreError": 1.0480505352461478e-13,
    "forwardErrorK": 1.7195134205394424e-12,
    "rawErrorW": 2.5210944443188055e-12,
    "fitErrorW": 2.5210944443188055e-12
   },
   {
    "layer": 2,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0,
    "rank": 400,
    "condition": 126.13613776180057,
    "gainError": 1.3677947663381929e-13,
    "scoreError": 1.7763568394002505e-14,
    "forwardErrorK": 7.7982065249671e-13,
    "rawErrorW": 1.3021406175539596e-10,
    "fitErrorW": 2.9416469260468148e-12
   },
   {
    "layer": 2,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0.0005,
    "rank": 400,
    "condition": 28.726377725343813,
    "gainError": 1.3677947663381929e-13,
    "scoreError": 1.7763568394002505e-14,
    "forwardErrorK": 7.7982065249671e-13,
    "rawErrorW": 7.44648787076585e-12,
    "fitErrorW": 7.44648787076585e-12
   },
   {
    "layer": 2,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0.005,
    "rank": 400,
    "condition": 17.18661186096019,
    "gainError": 1.3677947663381929e-13,
    "scoreError": 1.7763568394002505e-14,
    "forwardErrorK": 7.7982065249671e-13,
    "rawErrorW": 2.5845992013273644e-12,
    "fitErrorW": 2.5845992013273644e-12
   },
   {
    "layer": 2,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0,
    "rank": 400,
    "condition": 3796.60607200777,
    "gainError": 1.3677947663381929e-13,
    "scoreError": 1.7763568394002505e-14,
    "forwardErrorK": 1.7328360968349443e-12,
    "rawErrorW": 8.419814889748523e-8,
    "fitErrorW": 8.424194675171748e-11
   },
   {
    "layer": 2,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0.0005,
    "rank": 400,
    "condition": 96.96136402050512,
    "gainError": 1.3677947663381929e-13,
    "scoreError": 1.7763568394002505e-14,
    "forwardErrorK": 1.7328360968349443e-12,
    "rawErrorW": 1.4037881967965404e-11,
    "fitErrorW": 1.4037881967965404e-11
   },
   {
    "layer": 2,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0.005,
    "rank": 400,
    "condition": 49.65863832947254,
    "gainError": 1.3677947663381929e-13,
    "scoreError": 1.7763568394002505e-14,
    "forwardErrorK": 1.7328360968349443e-12,
    "rawErrorW": 3.326672270986819e-12,
    "fitErrorW": 3.326672270986819e-12
   },
   {
    "layer": 3,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0,
    "rank": 400,
    "condition": 845.6425473191244,
    "gainError": 1.340039190722564e-13,
    "scoreError": 2.6201263381153694e-14,
    "forwardErrorK": 7.478462293875054e-13,
    "rawErrorW": 5.173451000928253e-9,
    "fitErrorW": 1.2290390927205408e-11
   },
   {
    "layer": 3,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0.0005,
    "rank": 400,
    "condition": 47.473081769532335,
    "gainError": 1.340039190722564e-13,
    "scoreError": 2.6201263381153694e-14,
    "forwardErrorK": 7.478462293875054e-13,
    "rawErrorW": 8.418155061917787e-12,
    "fitErrorW": 8.418155061917787e-12
   },
   {
    "layer": 3,
    "sensors": 6,
    "cooling": 1,
    "penalty": 0.005,
    "rank": 400,
    "condition": 24.397982077138263,
    "gainError": 1.340039190722564e-13,
    "scoreError": 2.6201263381153694e-14,
    "forwardErrorK": 7.478462293875054e-13,
    "rawErrorW": 2.8421709430404007e-12,
    "fitErrorW": 2.8421709430404007e-12
   },
   {
    "layer": 3,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0,
    "rank": 400,
    "condition": 16708.507056775743,
    "gainError": 1.340039190722564e-13,
    "scoreError": 2.6201263381153694e-14,
    "forwardErrorK": 1.7150725284409418e-12,
    "rawErrorW": 0.000002291628675266111,
    "fitErrorW": 5.211404641158879e-10
   },
   {
    "layer": 3,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0.0005,
    "rank": 400,
    "condition": 104.6475319923471,
    "gainError": 1.340039190722564e-13,
    "scoreError": 2.6201263381153694e-14,
    "forwardErrorK": 1.7150725284409418e-12,
    "rawErrorW": 8.11817280066407e-12,
    "fitErrorW": 8.11817280066407e-12
   },
   {
    "layer": 3,
    "sensors": 5,
    "cooling": 0.8,
    "penalty": 0.005,
    "rank": 400,
    "condition": 51.08220394731472,
    "gainError": 1.340039190722564e-13,
    "scoreError": 2.6201263381153694e-14,
    "forwardErrorK": 1.7150725284409418e-12,
    "rawErrorW": 2.851940905657102e-12,
    "fitErrorW": 2.851940905657102e-12
   }
  ]
 },
 "metrology": {
  "config": {
   "first": 51000001,
   "draws": 65536,
   "noise": 0.025,
   "points": 36,
   "threshold": 80,
   "node": "v24.22.0",
   "startUtc": "2026-12-22T06:43:03.171Z",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "validation/runlog.mjs": "e2326c663fbbfbdd84c19f99d55b018d4adb725328302daf665c7b8116916430",
    "src/impedance.mjs": "ab221e4ae5c64cb1a35e789ec7529ded9d8843b300992668c402b571a6952b49",
    "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
    "src/identify.mjs": "d4da672819f6a26a361e4119ff240d9d80ca6f6595314361154da5201efe8adc",
    "validation/metrology.mjs": "695dce861430d226d51d4d3efa7900f177489cef03532ea2b994cbeca7471aa1"
   }
  },
  "seconds": 1229.1357526,
  "utc": "2026-12-22T07:03:32.311Z",
  "cpuSeconds": 1271.359,
  "draws": 65536,
  "results": [
   {
    "name": "matched",
    "variation": 0,
    "fullRank": 65536,
    "converged": 65532,
    "bounded": 3,
    "beforeFail": 6168,
    "afterFail": 34,
    "beforeMiss": 3421,
    "afterMiss": 21,
    "initial": {
     "mean": 3.716783122887389,
     "median": 2.751921864063789,
     "p95": 9.924789519895919,
     "p99": 15.38123939177889,
     "max": 32.75228068668342
    },
    "test": {
     "mean": 0.03683684394912325,
     "median": 0.035882092497743205,
     "p95": 0.04206812161418044,
     "p99": 0.04554488584666947,
     "max": 20.465613753813432
    },
    "before": {
     "mean": 3.3791093424004,
     "median": 2.498892105351871,
     "p95": 9.51478107353293,
     "p99": 17.310426178750035,
     "max": 51.487932882941465
    },
    "after": {
     "mean": 0.021575071108471722,
     "median": 0.01602395884391683,
     "p95": 0.05303928569843208,
     "p99": 0.07592005902561993,
     "max": 27.66960227591224
    },
    "better": 65249,
    "worstIncrease": {
     "seed": 51006030,
     "scale": [
      0.8402285057585687,
      1.0085973067674787,
      0.9609902307856828,
      0.9103237363044173,
      0.8160683328751475,
      0.8778742488939315
     ],
     "estimated": [
      0.8281713005136817,
      0.8046133599281203,
      2.06059033571791,
      4,
      2.132160650716167,
      0.849534049345111
     ],
     "expected": 99.23698432048982,
     "before": 88.06401396739832,
     "after": 71.56738204457758,
     "delta": 16.49663192282074,
     "rmse": 2.5338730977014428
    },
    "largestGain": {
     "seed": 51009034,
     "scale": [
      0.8136463014874608,
      0.8308099161367863,
      0.8011151240672917,
      1.000279392907396,
      1.1917486622463913,
      0.8331371068488806
     ],
     "estimated": [
      0.8136650736260121,
      0.830391836737585,
      0.8012571803593342,
      1.0006150883919334,
      1.1903884995287817,
      0.8329034700403416
     ],
     "expected": 136.11799374023335,
     "before": 187.6059266231748,
     "after": 136.11640048925946,
     "delta": -51.48633963196758,
     "rmse": 0.03221099800959279
    }
   },
   {
    "name": "mismatched",
    "variation": 0.04,
    "fullRank": 65536,
    "converged": 65525,
    "bounded": 3,
    "beforeFail": 6277,
    "afterFail": 1690,
    "beforeMiss": 3499,
    "afterMiss": 873,
    "initial": {
     "mean": 3.7780678413531303,
     "median": 2.8043135907127374,
     "p95": 10.02435929121038,
     "p99": 15.528691639524398,
     "max": 37.60831174343625
    },
    "test": {
     "mean": 0.6703664408714637,
     "median": 0.48796809401807595,
     "p95": 1.760038781293092,
     "p99": 3.1065891622749593,
     "max": 18.28929245477457
    },
    "before": {
     "mean": 3.4310077465128948,
     "median": 2.536637473832954,
     "p95": 9.594789618181167,
     "p99": 17.419161809803512,
     "max": 49.34263983103074
    },
    "after": {
     "mean": 0.9192656407690901,
     "median": 0.6653365514062557,
     "p95": 2.624779422487677,
     "p99": 4.194681819353619,
     "max": 25.741149589051503
    },
    "better": 53940,
    "worstIncrease": {
     "seed": 51006030,
     "scale": [
      0.8402285057585687,
      1.0085973067674787,
      0.9609902307856828,
      0.9103237363044173,
      0.8160683328751475,
      0.8778742488939315
     ],
     "estimated": [
      0.8056713071798021,
      0.8133630425021178,
      1.9891889917398924,
      4,
      2.3121281969342378,
      0.8686023264664624
     ],
     "expected": 98.71378885292532,
     "before": 88.06401396739832,
     "after": 72.97263926387382,
     "delta": 15.091374703524508,
     "rmse": 2.562637568032403
    },
    "largestGain": {
     "seed": 51049492,
     "scale": [
      0.8002094583120197,
      0.872616444947198,
      1.0241643780376763,
      1.1793119341600686,
      0.8112204260658473,
      1.175752003537491
     ],
     "estimated": [
      0.793110940805568,
      0.8897626529477075,
      0.9918365173943056,
      1.1818305846869104,
      0.8647162260919492,
      1.1702721806030103
     ],
     "expected": 132.4271260907123,
     "before": 83.51860132962419,
     "after": 133.40478648062208,
     "delta": -47.930864371178345,
     "rmse": 0.6637995117284909
    }
   }
  ]
 },
 "spice": {
  "config": {
   "version": "** ngspice-47 : Circuit level simulation program",
   "first": 71000001,
   "seeds": [
    17001382,
    17003448,
    17003714,
    17000527,
    17000411,
    17000022,
    17000018
   ],
   "draws": 512,
   "stepPs": 1,
   "strategies": [
    "sync",
    "spread",
    "bank",
    "both"
   ],
   "node": "v24.22.0",
   "startUtc": "2026-12-22T07:27:12.063Z",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "validation/runlog.mjs": "e2326c663fbbfbdd84c19f99d55b018d4adb725328302daf665c7b8116916430",
    "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
    "src/impedance.mjs": "ab221e4ae5c64cb1a35e789ec7529ded9d8843b300992668c402b571a6952b49",
    "src/enclosure.mjs": "336018ea05c4177e6e9d3994e2fa3433037fb576ec67c6e56483eb909c823505",
    "src/spice.mjs": "94eb21449d1bba796bd00483f1545c93b1cf21bea4c7772080240fc15468e9d0",
    "src/project.mjs": "1304c26eeca843f44bb9da5b09d1b059ba798251dbc919f01f9891e102e24407",
    "src/coupling.mjs": "3d3d864f3fd421ff7ed15a43806ee2c53cb1ccc62b4c7344d5c95f6238d6b569",
    "src/parts.mjs": "7d32fabf8b7d880b2e6b366669048779bbb08e68df791c4cd574dda5c103c2d9",
    "src/mesh.mjs": "4f70dc7313814e737ca3cbf91d702e41e0fcd2a1b08773a5c2bab2f3bd0a569b",
    "src/guard.mjs": "4d7bb7e33169ded7ab6f6b8ff52b6ccf15355ffd8b2252e65d74119cdc186027",
    "src/ev6.mjs": "935bf4d8760120951cf84be79f3d7e49c6e88b97dd36deaa1256d8ab014b6dec",
    "src/thermal.mjs": "290da0a7e38916c51ab94e787b78b279466a521bad27d7d1427a142e8af61a02",
    "validation/spice-study.mjs": "8dbd317d11c4617798f4655a612cfc951fddc51a469db76ad75e69ac62d97072"
   }
  },
  "seconds": 792.0671608,
  "utc": "2026-12-22T07:40:24.126Z",
  "cpuSeconds": 153.751,
  "draws": 512,
  "circuits": 2048,
  "adaptivePoints": 42140556,
  "sampleCount": 8396800,
  "acCoefficients": 794624,
  "worstMv": 0.001092318741198639,
  "worstMohm": 2.239776774397029e-12,
  "worstPeak": 0.00016312530571838124,
  "timeCase": {
   "seed": 71000075,
   "strategy": "both",
   "drive": 0,
   "err": 0.001092318741198639,
   "port": 1,
   "when": 17940,
   "fError": 5.245518885116027e-13,
   "spicePeak": 109.10299819601066,
   "ps": 14934.38699863294,
   "lower": 109.09580274007662,
   "upper": 109.10776229543978,
   "peakError": 0
  },
  "acCase": {
   "seed": 71000150,
   "strategy": "sync",
   "drive": 0,
   "err": 0.0002537159383635412,
   "port": 0,
   "when": 5340,
   "fError": 2.239776774397029e-12,
   "spicePeak": 127.98313927615301,
   "ps": 9439.499999999958,
   "lower": 127.98330240145873,
   "upper": 127.98846251097254,
   "peakError": 0.00016312530571838124
  },
  "peakCase": {
   "seed": 71000150,
   "strategy": "sync",
   "drive": 0,
   "err": 0.0002537159383635412,
   "port": 0,
   "when": 5340,
   "fError": 2.239776774397029e-12,
   "spicePeak": 127.98313927615301,
   "ps": 9439.499999999958,
   "lower": 127.98330240145873,
   "upper": 127.98846251097254,
   "peakError": 0.00016312530571838124
  },
  "records": [
   {
    "seed": 17001382,
    "strategy": "sync",
    "drive": 0,
    "err": 0.00012925571995481278,
    "port": 1,
    "when": 11580,
    "fError": 3.041670708086598e-13,
    "spicePeak": 77.91330886351867,
    "ps": 2023.499999999993,
    "lower": 77.91224030681595,
    "upper": 77.92064094188933,
    "peakError": 0
   },
   {
    "seed": 17001382,
    "strategy": "spread",
    "drive": 1,
    "err": 0.0001931229916412036,
    "port": 3,
    "when": 12260,
    "fError": 3.33936483148021e-13,
    "spicePeak": 88.62981384037316,
    "ps": 2307.499999999991,
    "lower": 88.62456485900623,
    "upper": 88.63920145784888,
    "peakError": 0
   },
   {
    "seed": 17001382,
    "strategy": "bank",
    "drive": 2,
    "err": 0.00020784604657109185,
    "port": 3,
    "when": 13880,
    "fError": 1.6479240474680055e-13,
    "spicePeak": 85.7983476399935,
    "ps": 12901.49999999989,
    "lower": 85.79833013327762,
    "upper": 85.80478271619339,
    "peakError": 0
   },
   {
    "seed": 17001382,
    "strategy": "both",
    "drive": 3,
    "err": 0.0002681760766901353,
    "port": 0,
    "when": 14780,
    "fError": 2.4993031412579906e-13,
    "spicePeak": 97.74194668685243,
    "ps": 13210.49999999996,
    "lower": 97.72958334333572,
    "upper": 97.75299050185782,
    "peakError": 0
   },
   {
    "seed": 17003448,
    "strategy": "sync",
    "drive": 1,
    "err": 0.00014846728571171752,
    "port": 1,
    "when": 8780,
    "fError": 4.913746267805357e-13,
    "spicePeak": 108.70642958225262,
    "ps": 2261.499999999985,
    "lower": 108.70625990767549,
    "upper": 108.72392431625194,
    "peakError": 0
   },
   {
    "seed": 17003448,
    "strategy": "spread",
    "drive": 2,
    "err": 0.00017982881854550214,
    "port": 1,
    "when": 8760,
    "fError": 4.983229089353094e-13,
    "spicePeak": 110.98797228625968,
    "ps": 2437.4999999999923,
    "lower": 110.9870939947758,
    "upper": 111.00059945027006,
    "peakError": 0
   },
   {
    "seed": 17003448,
    "strategy": "bank",
    "drive": 3,
    "err": 0.00014414133289619713,
    "port": 1,
    "when": 2280,
    "fError": 1.6202867315927533e-13,
    "spicePeak": 79.99701069702192,
    "ps": 2056.500000000071,
    "lower": 79.99684286016854,
    "upper": 80.00827404876608,
    "peakError": 0
   },
   {
    "seed": 17003448,
    "strategy": "both",
    "drive": 0,
    "err": 0.00019075983738048308,
    "port": 1,
    "when": 2280,
    "fError": 6.28539212249071e-14,
    "spicePeak": 85.09359824684259,
    "ps": 1812.500000000083,
    "lower": 85.08711446732664,
    "upper": 85.10280949837366,
    "peakError": 0
   },
   {
    "seed": 17003714,
    "strategy": "sync",
    "drive": 2,
    "err": 0.00027348915836711285,
    "port": 2,
    "when": 17280,
    "fError": 1.1137700720795299e-13,
    "spicePeak": 172.0767200241674,
    "ps": 16336.500000000018,
    "lower": 172.0749926892858,
    "upper": 172.08914200984015,
    "peakError": 0
   },
   {
    "seed": 17003714,
    "strategy": "spread",
    "drive": 3,
    "err": 0.000195429356239174,
    "port": 2,
    "when": 17560,
    "fError": 2.0964820869857247e-13,
    "spicePeak": 155.9338262899198,
    "ps": 16578.50000000029,
    "lower": 155.9335988906927,
    "upper": 155.94094144481966,
    "peakError": 0
   },
   {
    "seed": 17003714,
    "strategy": "bank",
    "drive": 0,
    "err": 0.000449155864405526,
    "port": 2,
    "when": 17800,
    "fError": 1.1677519780705455e-13,
    "spicePeak": 80.00644481836494,
    "ps": 3446.499999999921,
    "lower": 80.00472984494277,
    "upper": 80.01447003961333,
    "peakError": 0
   },
   {
    "seed": 17003714,
    "strategy": "both",
    "drive": 1,
    "err": 0.00023046492034239918,
    "port": 2,
    "when": 18060,
    "fError": 1.6982565970688937e-13,
    "spicePeak": 76.25549083796513,
    "ps": 3638.499999999984,
    "lower": 76.25528518457489,
    "upper": 76.26326609683446,
    "peakError": 0
   },
   {
    "seed": 17000527,
    "strategy": "sync",
    "drive": 3,
    "err": 0.0002575006278888736,
    "port": 1,
    "when": 16220,
    "fError": 1.5864368351803722e-13,
    "spicePeak": 94.39627050401711,
    "ps": 1947.4999999999989,
    "lower": 94.38953325437696,
    "upper": 94.40693990893804,
    "peakError": 0
   },
   {
    "seed": 17000527,
    "strategy": "spread",
    "drive": 0,
    "err": 0.0002472029106890261,
    "port": 1,
    "when": 16660,
    "fError": 1.648474460313335e-13,
    "spicePeak": 87.6334982141641,
    "ps": 2176.499999999998,
    "lower": 87.63245702411677,
    "upper": 87.64403881845358,
    "peakError": 0
   },
   {
    "seed": 17000527,
    "strategy": "bank",
    "drive": 1,
    "err": 0.00032035379479111725,
    "port": 2,
    "when": 19980,
    "fError": 1.0967475134601394e-13,
    "spicePeak": 117.54259466458127,
    "ps": 13531.49999999964,
    "lower": 117.53232199919131,
    "upper": 117.5539058684501,
    "peakError": 0
   },
   {
    "seed": 17000527,
    "strategy": "both",
    "drive": 2,
    "err": 0.00027964511329159336,
    "port": 3,
    "when": 14840,
    "fError": 7.16874024558629e-14,
    "spicePeak": 105.24079851417933,
    "ps": 13893.431422064019,
    "lower": 105.23393483047404,
    "upper": 105.24884378012243,
    "peakError": 0
   },
   {
    "seed": 17000411,
    "strategy": "sync",
    "drive": 0,
    "err": 0.00031154565027691206,
    "port": 1,
    "when": 15660,
    "fError": 6.073374165213778e-13,
    "spicePeak": 263.0136428466189,
    "ps": 16463.35343054878,
    "lower": 263.01234868151846,
    "upper": 263.01873396180224,
    "peakError": 0
   },
   {
    "seed": 17000411,
    "strategy": "spread",
    "drive": 1,
    "err": 0.00038366794346700317,
    "port": 1,
    "when": 8660,
    "fError": 5.99303941838785e-13,
    "spicePeak": 247.98699578704142,
    "ps": 16928.5000000003,
    "lower": 247.97566156713216,
    "upper": 248.00157805231245,
    "peakError": 0
   },
   {
    "seed": 17000411,
    "strategy": "bank",
    "drive": 2,
    "err": 0.0004043147063583774,
    "port": 0,
    "when": 8080,
    "fError": 1.1196685896180316e-13,
    "spicePeak": 96.03837406189596,
    "ps": 1696.500000000076,
    "lower": 96.03674277534385,
    "upper": 96.05072007318387,
    "peakError": 0
   },
   {
    "seed": 17000411,
    "strategy": "both",
    "drive": 3,
    "err": 0.0006230588034590312,
    "port": 0,
    "when": 10120,
    "fError": 1.7977442094469288e-13,
    "spicePeak": 100.11393140102743,
    "ps": 2482.419750078049,
    "lower": 100.11288137862542,
    "upper": 100.12176669901214,
    "peakError": 0
   },
   {
    "seed": 17000022,
    "strategy": "sync",
    "drive": 1,
    "err": 0.00023857204920929576,
    "port": 0,
    "when": 15080,
    "fError": 5.57831379191344e-13,
    "spicePeak": 93.37860182978719,
    "ps": 2573.499999999994,
    "lower": 93.37597155823094,
    "upper": 93.38945556985246,
    "peakError": 0
   },
   {
    "seed": 17000022,
    "strategy": "spread",
    "drive": 2,
    "err": 0.0005202857828976448,
    "port": 0,
    "when": 7100,
    "fError": 5.28430332822992e-13,
    "spicePeak": 97.93899481581082,
    "ps": 2962.5,
    "lower": 97.93766387868698,
    "upper": 97.94407835109833,
    "peakError": 0
   },
   {
    "seed": 17000022,
    "strategy": "bank",
    "drive": 3,
    "err": 0.00030657884892804077,
    "port": 2,
    "when": 18720,
    "fError": 2.5174179168710785e-13,
    "spicePeak": 80.0896394145213,
    "ps": 12350.49999999959,
    "lower": 80.07914679958607,
    "upper": 80.10220541165145,
    "peakError": 0
   },
   {
    "seed": 17000022,
    "strategy": "both",
    "drive": 0,
    "err": 0.0004897324696138128,
    "port": 0,
    "when": 7060,
    "fError": 5.429959962425187e-13,
    "spicePeak": 79.23122904660617,
    "ps": 2287.499999999991,
    "lower": 79.22116787047996,
    "upper": 79.23913697040614,
    "peakError": 0
   },
   {
    "seed": 17000018,
    "strategy": "sync",
    "drive": 2,
    "err": 0.00011001776979924216,
    "port": 1,
    "when": 15780,
    "fError": 7.80539689883125e-14,
    "spicePeak": 129.2427052698566,
    "ps": 15741.499999999998,
    "lower": 129.24214095855945,
    "upper": 129.24991369622907,
    "peakError": 0
   },
   {
    "seed": 17000018,
    "strategy": "spread",
    "drive": 3,
    "err": 0.0002135215492040654,
    "port": 3,
    "when": 13820,
    "fError": 1.0179625165487781e-13,
    "spicePeak": 131.947563660028,
    "ps": 15960.500000000251,
    "lower": 131.9475273454818,
    "upper": 131.9582646264068,
    "peakError": 0
   },
   {
    "seed": 17000018,
    "strategy": "bank",
    "drive": 0,
    "err": 0.00025060229956963553,
    "port": 2,
    "when": 17540,
    "fError": 8.948838350958004e-14,
    "spicePeak": 72.15692987780164,
    "ps": 2710.5000000000023,
    "lower": 72.15368639048847,
    "upper": 72.16484809150286,
    "peakError": 0
   },
   {
    "seed": 17000018,
    "strategy": "both",
    "drive": 1,
    "err": 0.0003225935404032043,
    "port": 1,
    "when": 14640,
    "fError": 1.7593108445425902e-13,
    "spicePeak": 84.69907141853928,
    "ps": 2235.023542643539,
    "lower": 84.69563434564438,
    "upper": 84.70726647093537,
    "peakError": 0
   }
  ]
 },
 "resolution": {
  "config": {
   "first": 17000001,
   "draws": 1048576,
   "maxSplit": 32,
   "limitMv": 80,
   "stepPs": 20,
   "strategies": [
    "sync",
    "spread",
    "bank",
    "both"
   ],
   "node": "v24.22.0",
   "startUtc": "2026-12-22T06:05:52.611Z",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "validation/runlog.mjs": "e2326c663fbbfbdd84c19f99d55b018d4adb725328302daf665c7b8116916430",
    "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
    "src/enclosure.mjs": "336018ea05c4177e6e9d3994e2fa3433037fb576ec67c6e56483eb909c823505",
    "validation/resolution.mjs": "e100e8a91054adf794ca51bb38f3be529f2073254f316e05869d94d9e49ee6ce"
   }
  },
  "seconds": 8045.343368,
  "utc": "2026-12-22T08:19:57.951Z",
  "cpuSeconds": 8177.937,
  "draws": 1048576,
  "steps": 4294967296,
  "intervals": 4298475520,
  "rows": [
   {
    "strategy": "sync",
    "pass": 51548,
    "fail": 997028,
    "open": 0,
    "refined": 67,
    "coarsePass": 51556,
    "falsePass": 30,
    "falseReject": 22,
    "openCoarsePass": 0,
    "firstFalsePass": {
     "seed": 17003827,
     "approx": 79.99613002518589,
     "lower": 80.00600364406877,
     "upper": 80.01105706848412,
     "step": 20,
     "site": 3
    },
    "firstFalseReject": {
     "seed": 17062951,
     "approx": 80.00101332721027,
     "lower": 79.99352708799405,
     "upper": 79.99880587815949,
     "step": 10,
     "site": 3
    },
    "largestMiss": {
     "seed": 18039130,
     "approx": 185.1251962660775,
     "lower": 185.40798852320012,
     "upper": 185.41684749886414,
     "step": 20,
     "site": 0,
     "delta": 0.28279225712262246
    },
    "largestExcess": {
     "seed": 17286368,
     "approx": 111.37067407440702,
     "lower": 111.11700794238028,
     "upper": 111.1191701809814,
     "step": 20,
     "site": 0,
     "delta": 0.2515038934256211
    },
    "largestArc": {
     "seed": 17756225,
     "delta": 0.0969919429705044
    }
   },
   {
    "strategy": "spread",
    "pass": 38975,
    "fail": 1009600,
    "open": 1,
    "refined": 74,
    "coarsePass": 38982,
    "falsePass": 35,
    "falseReject": 29,
    "openCoarsePass": 1,
    "firstFalsePass": {
     "seed": 17004531,
     "approx": 79.97813926078395,
     "lower": 80.02727351997422,
     "upper": 80.05850133253226,
     "step": 20,
     "site": 0
    },
    "firstFalseReject": {
     "seed": 17020242,
     "approx": 80.00433501255304,
     "lower": 79.96709203958939,
     "upper": 79.9819685878045,
     "step": 20,
     "site": 1
    },
    "largestMiss": {
     "seed": 17685653,
     "approx": 193.04072259220962,
     "lower": 193.48961789603055,
     "upper": 193.57479141169568,
     "step": 20,
     "site": 0,
     "delta": 0.4488953038209331
    },
    "largestExcess": {
     "seed": 17929106,
     "approx": 187.036907824055,
     "lower": 186.60373159055223,
     "upper": 186.6126389863807,
     "step": 20,
     "site": 1,
     "delta": 0.4242688376743047
    },
    "largestArc": {
     "seed": 17166810,
     "delta": 0.09654154831815731
    }
   },
   {
    "strategy": "bank",
    "pass": 645338,
    "fail": 403238,
    "open": 0,
    "refined": 349,
    "coarsePass": 645366,
    "falsePass": 177,
    "falseReject": 149,
    "openCoarsePass": 0,
    "firstFalsePass": {
     "seed": 17003714,
     "approx": 79.99991912077456,
     "lower": 80.00472984494277,
     "upper": 80.01447003961333,
     "step": 20,
     "site": 0
    },
    "firstFalseReject": {
     "seed": 17003448,
     "approx": 80.00286306916963,
     "lower": 79.99684286016938,
     "upper": 79.99992063175041,
     "step": 10,
     "site": 2
    },
    "largestMiss": {
     "seed": 17973089,
     "approx": 90.14021944459871,
     "lower": 90.69581866286981,
     "upper": 90.7054050631478,
     "step": 20,
     "site": 0,
     "delta": 0.555599218271098
    },
    "largestExcess": {
     "seed": 17929106,
     "approx": 116.6963086589271,
     "lower": 116.14629342782153,
     "upper": 116.15090961206593,
     "step": 20,
     "site": 0,
     "delta": 0.5453990468611636
    },
    "largestArc": {
     "seed": 17220610,
     "delta": 0.10896619396471863
    }
   },
   {
    "strategy": "both",
    "pass": 577801,
    "fail": 470774,
    "open": 1,
    "refined": 351,
    "coarsePass": 577736,
    "falsePass": 198,
    "falseReject": 263,
    "openCoarsePass": 0,
    "firstFalsePass": {
     "seed": 17004611,
     "approx": 79.99135196402312,
     "lower": 80.01009299363153,
     "upper": 80.0131676015733,
     "step": 20,
     "site": 0
    },
    "firstFalseReject": {
     "seed": 17006906,
     "approx": 80.00125733748061,
     "lower": 79.99616283285607,
     "upper": 79.99991181024912,
     "step": 10,
     "site": 1
    },
    "largestMiss": {
     "seed": 17973089,
     "approx": 101.15265509005988,
     "lower": 101.91759660890303,
     "upper": 101.98688356217092,
     "step": 20,
     "site": 0,
     "delta": 0.7649415188431448
    },
    "largestExcess": {
     "seed": 17581746,
     "approx": 94.46659254758634,
     "lower": 93.83713595182724,
     "upper": 93.85741632476976,
     "step": 20,
     "site": 1,
     "delta": 0.6091762228165862
    },
    "largestArc": {
     "seed": 17627974,
     "delta": 0.11880806852256853
    }
   }
  ]
 },
 "threshold": {
  "config": {
   "strategies": [
    "spread",
    "both"
   ],
   "original": 32,
   "maxSplit": 128,
   "node": "v24.22.0",
   "startUtc": "2026-12-22T08:21:52.434Z",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "validation/runlog.mjs": "e2326c663fbbfbdd84c19f99d55b018d4adb725328302daf665c7b8116916430",
    "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
    "src/enclosure.mjs": "336018ea05c4177e6e9d3994e2fa3433037fb576ec67c6e56483eb909c823505",
    "validation/threshold.mjs": "3fc7601d82f40bb3d6d8db61eb9e063ba938bfc3967ee957255fd89b722246d4",
    "validation/resolution/config.json": "ac9093721a75eeb2a2c9f92059c6fd4d2b3efdc65156d655a423102bafb2a244",
    "validation/resolution/minutes.jsonl": "90376a1160860a4d951cabbcb80c596fe76f4a0ea2a8bc1b0977f0ebd63b5152",
    "validation/resolution/summary.json": "f4f10d1d75fe4d4015132b5020850e99c5ddb127bcfa7de36e8a52d5b5557156"
   }
  },
  "seconds": 232.0430883,
  "utc": "2026-12-22T08:25:44.472Z",
  "cpuSeconds": 225.546,
  "blocks": [
   {
    "first": 17047184,
    "count": 7870,
    "extra": 78
   },
   {
    "first": 17125383,
    "count": 7871,
    "extra": 80
   },
   {
    "first": 17572949,
    "count": 7838,
    "extra": 78
   },
   {
    "first": 17713774,
    "count": 7816,
    "extra": 86
   },
   {
    "first": 17745083,
    "count": 7827,
    "extra": 86
   },
   {
    "first": 17799877,
    "count": 7821,
    "extra": 80
   },
   {
    "first": 17955507,
    "count": 7767,
    "extra": 76
   }
  ],
  "replays": 109620,
  "result": [
   {
    "seed": 17049347,
    "strategy": "both",
    "approx": 80.00953258388955,
    "history": [
     {
      "h": 20,
      "lower": 79.99710173676661,
      "upper": 80.00519277579292,
      "site": 3,
      "when": 1940,
      "gap": 0.008091039026311364
     },
     {
      "h": 10,
      "lower": 79.9971017367666,
      "upper": 80.00163885981095,
      "site": 3,
      "when": 1940,
      "gap": 0.004537123044357827
     },
     {
      "h": 5,
      "lower": 79.99997311643888,
      "upper": 80.0002210854739,
      "site": 3,
      "when": 1935,
      "gap": 0.0002479690350156716
     },
     {
      "h": 2.5,
      "lower": 79.99997311643719,
      "upper": 80.00007183216638,
      "site": 3,
      "when": 1935,
      "gap": 0.00009871572919450955
     },
     {
      "h": 1.25,
      "lower": 79.99997311642791,
      "upper": 80.00002285154272,
      "site": 3,
      "when": 1935,
      "gap": 0.00004973511481409787
     },
     {
      "h": 0.625,
      "lower": 79.99999354665644,
      "upper": 80.00000465889393,
      "site": 3,
      "when": 1935.625,
      "gap": 0.000011112237487509447
     },
     {
      "h": 0.3125,
      "lower": 79.99999694246343,
      "upper": 80.00000039415724,
      "site": 3,
      "when": 1935.3125,
      "gap": 0.0000034516938143269726
     },
     {
      "h": 0.15625,
      "lower": 79.9999986457691,
      "upper": 79.99999919043445,
      "site": 3,
      "when": 1935.46875,
      "gap": 5.446653545959634e-7
     }
    ],
    "decision": "pass"
   },
   {
    "seed": 17962337,
    "strategy": "spread",
    "approx": 79.99880899934152,
    "history": [
     {
      "h": 20,
      "lower": 79.99998770369415,
      "upper": 80.00557765922083,
      "site": 0,
      "when": 10040,
      "gap": 0.005589955526687618
     },
     {
      "h": 10,
      "lower": 79.99998770369433,
      "upper": 80.00144298966019,
      "site": 0,
      "when": 10040,
      "gap": 0.001455285965860753
     },
     {
      "h": 5,
      "lower": 79.99998770369339,
      "upper": 80.00038335485067,
      "site": 0,
      "when": 10040,
      "gap": 0.00039565115727668854
     },
     {
      "h": 2.5,
      "lower": 79.99998770370055,
      "upper": 80.00010377944196,
      "site": 0,
      "when": 10040,
      "gap": 0.00011607574140271026
     },
     {
      "h": 1.25,
      "lower": 79.99998770365687,
      "upper": 80.00002636693289,
      "site": 0,
      "when": 10040,
      "gap": 0.00003866327601542707
     },
     {
      "h": 0.625,
      "lower": 79.999988303369,
      "upper": 80.00000323285215,
      "site": 0,
      "when": 10039.375,
      "gap": 0.000014929483157288814
     },
     {
      "h": 0.3125,
      "lower": 79.99999434597909,
      "upper": 79.99999573105033,
      "site": 0,
      "when": 10039.6875,
      "gap": 0.000001385071243475977
     },
     {
      "h": 0.15625,
      "lower": 79.9999943460248,
      "upper": 79.99999471522466,
      "site": 0,
      "when": 10039.6875,
      "gap": 3.6919985291206103e-7
     }
    ],
    "decision": "pass"
   }
  ]
 },
 "layouts": {
  "config": {
   "first": 19000001,
   "other": 20000001,
   "budget": 8,
   "training": 16384,
   "holdout": 65536,
   "limitMv": 80,
   "node": "v24.22.0",
   "startUtc": "2026-12-22T06:09:59.627Z",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "validation/runlog.mjs": "e2326c663fbbfbdd84c19f99d55b018d4adb725328302daf665c7b8116916430",
    "src/mesh.mjs": "4f70dc7313814e737ca3cbf91d702e41e0fcd2a1b08773a5c2bab2f3bd0a569b",
    "validation/layouts.mjs": "0e1f33bc5f4f624e7e7e762a1a93efbbf83b1899ec30f1df5e1cabfe131a8084"
   }
  },
  "seconds": 8854.6637797,
  "utc": "2026-12-22T08:37:34.289Z",
  "cpuSeconds": 9048.922,
  "training": 16384,
  "holdout": 65536,
  "combinations": 12870,
  "evals": 211189760,
  "states": 1900707840,
  "directSolves": 331776,
  "error": 5.4711790653527714e-12,
  "locked": {
   "reference": {
    "pads": [
     0,
     2,
     5,
     7,
     8,
     10,
     13,
     15
    ],
    "peakMax": 78.5758694641796,
    "worstMax": 108.29415478104002,
    "peakSum": 782318.9435521063,
    "worstSum": 1051603.2063450536
   },
   "mean": {
    "pads": [
     0,
     1,
     3,
     5,
     6,
     8,
     11,
     13
    ],
    "peakMax": 72.82767343778858,
    "worstMax": 99.234596594505,
    "peakSum": 743999.0777027579,
    "worstSum": 993243.9597357004
   },
   "minimax": {
    "pads": [
     0,
     1,
     3,
     5,
     6,
     8,
     11,
     13
    ],
    "peakMax": 72.82767343778858,
    "worstMax": 99.234596594505,
    "peakSum": 743999.0777027579,
    "worstSum": 993243.9597357004
   },
   "faultMean": {
    "pads": [
     1,
     2,
     4,
     5,
     7,
     9,
     11,
     13
    ],
    "peakMax": 79.29403254091189,
    "worstMax": 96.52950101318854,
    "peakSum": 756982.515361679,
    "worstSum": 966711.7384683114
   },
   "faultMinimax": {
    "pads": [
     0,
     2,
     4,
     5,
     6,
     7,
     9,
     14
    ],
    "peakMax": 76.0164715862518,
    "worstMax": 94.49206136013237,
    "peakSum": 781200.2233896243,
    "worstSum": 985208.9686627159
   }
  },
  "rows": [
   {
    "name": "reference",
    "pads": [
     0,
     2,
     5,
     7,
     8,
     10,
     13,
     15
    ],
    "over": 11,
    "faultOver": 5182,
    "max": 114.36576352564046,
    "worstSeed": 20051980,
    "missing": 0,
    "improved": 0,
    "peak": {
     "mean": 47.75335527041625,
     "median": 47.37804936829748,
     "p95": 61.38148741934684,
     "p99": 67.36597918998632,
     "max": 89.9496738824613
    },
    "fault": {
     "mean": 64.19347114166548,
     "median": 63.60821147835725,
     "p95": 82.77377125956534,
     "p99": 91.30305068665021,
     "max": 114.36576352564046
    }
   },
   {
    "name": "mean",
    "pads": [
     0,
     1,
     3,
     5,
     6,
     8,
     11,
     13
    ],
    "over": 0,
    "faultOver": 1759,
    "max": 114.44126251878568,
    "worstSeed": 20002599,
    "missing": 3,
    "improved": 48071,
    "peak": {
     "mean": 45.42300762257587,
     "median": 45.082191048394165,
     "p95": 57.620715043796146,
     "p99": 62.85628054273735,
     "max": 77.13250503081437
    },
    "fault": {
     "mean": 60.64863448549661,
     "median": 60.15784480431345,
     "p95": 77.11806392990412,
     "p99": 84.36776418359645,
     "max": 114.44126251878568
    }
   },
   {
    "name": "minimax",
    "pads": [
     0,
     1,
     3,
     5,
     6,
     8,
     11,
     13
    ],
    "over": 0,
    "faultOver": 1759,
    "max": 114.44126251878568,
    "worstSeed": 20002599,
    "missing": 3,
    "improved": 48071,
    "peak": {
     "mean": 45.42300762257587,
     "median": 45.082191048394165,
     "p95": 57.620715043796146,
     "p99": 62.85628054273735,
     "max": 77.13250503081437
    },
    "fault": {
     "mean": 60.64863448549661,
     "median": 60.15784480431345,
     "p95": 77.11806392990412,
     "p99": 84.36776418359645,
     "max": 114.44126251878568
    }
   },
   {
    "name": "faultMean",
    "pads": [
     1,
     2,
     4,
     5,
     7,
     9,
     11,
     13
    ],
    "over": 13,
    "faultOver": 1120,
    "max": 107.4438985825711,
    "worstSeed": 20002599,
    "missing": 2,
    "improved": 61506,
    "peak": {
     "mean": 46.20017763436051,
     "median": 45.77972399542968,
     "p95": 59.134000153338604,
     "p99": 65.37123971944976,
     "max": 87.65945140265623
    },
    "fault": {
     "mean": 59.01624019917855,
     "median": 58.56788026221296,
     "p95": 75.04389378296419,
     "p99": 82.35485422499362,
     "max": 107.4438985825711
    }
   },
   {
    "name": "faultMinimax",
    "pads": [
     0,
     2,
     4,
     5,
     6,
     7,
     9,
     14
    ],
    "over": 5,
    "faultOver": 1356,
    "max": 105.41057276351842,
    "worstSeed": 20002599,
    "missing": 2,
    "improved": 52117,
    "peak": {
     "mean": 47.73116125861675,
     "median": 47.36893106881196,
     "p95": 60.515544434163466,
     "p99": 66.31273227127483,
     "max": 86.5149310718041
    },
    "fault": {
     "mean": 60.18612464765696,
     "median": 59.791397911373906,
     "p95": 75.90829485960039,
     "p99": 82.86924316520566,
     "max": 105.41057276351842
    }
   }
  ]
 },
 "parts": {
  "config": {
   "draws": 8192,
   "trials": 256,
   "first": 17000001,
   "other": 39000001,
   "budget": 12,
   "designs": 151,
   "corners": [
    [
     1,
     1,
     1
    ],
    [
     0.85,
     0.9,
     0.8
    ],
    [
     0.85,
     0.9,
     1.2
    ],
    [
     0.85,
     1.25,
     0.8
    ],
    [
     0.85,
     1.25,
     1.2
    ],
    [
     1.15,
     0.9,
     0.8
    ],
    [
     1.15,
     0.9,
     1.2
    ],
    [
     1.15,
     1.25,
     0.8
    ],
    [
     1.15,
     1.25,
     1.2
    ]
   ],
   "node": "v24.22.0",
   "startUtc": "2026-12-22T06:12:33.426Z",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "validation/runlog.mjs": "e2326c663fbbfbdd84c19f99d55b018d4adb725328302daf665c7b8116916430",
    "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
    "src/parts.mjs": "7d32fabf8b7d880b2e6b366669048779bbb08e68df791c4cd574dda5c103c2d9",
    "validation/parts-study.mjs": "18d0b9fb2602ab74db56b3da1860c0eef1dfaee2fb65983e37d6e1adc7ef2ee0"
   }
  },
  "seconds": 10522.665352600001,
  "utc": "2026-12-22T09:07:56.096Z",
  "cpuSeconds": 10443.017,
  "draws": 8192,
  "trials": 256,
  "runs": 17424384,
  "totals": [
   {
    "method": "baseline",
    "fail": 1993502,
    "max": 325.8015211565669,
    "sum": 1010617.6418026823,
    "area": 0,
    "frequency": {
     "bare": 8192
    },
    "cornerPass": 28,
    "cornerMiss": 0
   },
   {
    "method": "nominal",
    "fail": 212582,
    "max": 135.23357300303516,
    "sum": 548090.0810165124,
    "area": 84640,
    "frequency": {
     "0C82-1D48": 124,
     "0C82-1C82": 941,
     "0C82-3C82": 1238,
     "0C48-3C48": 531,
     "0C82-3D48": 303,
     "0C82-3C48": 533,
     "0C48-1C48": 245,
     "1D82-2C48": 19,
     "1D82-2C82": 31,
     "0D48-3C48": 100,
     "0C48-3C24": 38,
     "1D48-2C82": 43,
     "1C48-2C48": 413,
     "1D48-2C48": 64,
     "1C48-3C48": 29,
     "1C82-2C82": 902,
     "1C82-3D48": 33,
     "1C48-2D48": 49,
     "0D82-1D48": 5,
     "2C82-3D48": 8,
     "2C48-3C82": 9,
     "0C82-2C48": 96,
     "0C82-2C82": 259,
     "1C82-2D48": 186,
     "0C82-1C48": 108,
     "1C82-3C48": 50,
     "0C82-3D82": 50,
     "2C82-3C82": 43,
     "0D48-1C82": 96,
     "0D82-3C82": 35,
     "0C48-3D48": 67,
     "1D82-3C82": 5,
     "0D48-1C48": 64,
     "0C24-1D48": 8,
     "0C48-2C48": 77,
     "0C24-1C48": 34,
     "0C24-3C48": 15,
     "0C48-1C24": 46,
     "1C82-2C48": 303,
     "0C24-2C48": 8,
     "1C82-3C82": 137,
     "0C24-3C24": 14,
     "1C82-2D82": 33,
     "1D48-2C24": 12,
     "0D48-2C48": 38,
     "0D48-3D48": 15,
     "0D48-3C24": 10,
     "0D48-1D48": 16,
     "0C48-1C82": 70,
     "0C48-1D48": 52,
     "1D48-2D82": 3,
     "1C24-2D48": 3,
     "2C48-3C48": 12,
     "1C48-2C82": 38,
     "1D48-3D82": 2,
     "0C48-3C82": 43,
     "1D82-2D48": 5,
     "0C24-1C24": 21,
     "0D48-3C82": 39,
     "1C48-2C24": 23,
     "0D82-3C48": 29,
     "0C48-2C82": 13,
     "0C48-2C24": 9,
     "0D48-1D82": 3,
     "0C82-2D48": 64,
     "0C82-1D82": 31,
     "0D48-2D48": 4,
     "0D82-1C82": 31,
     "2C82-3C48": 8,
     "1C24-2C48": 9,
     "0D48-2C82": 18,
     "0C82-2D82": 19,
     "1D48-3D48": 1,
     "0C48-3D82": 2,
     "0D82-2D48": 3,
     "0C24-3D48": 4,
     "1C48-3C82": 5,
     "0D82-3D48": 7,
     "0D82-3D82": 4,
     "1C24-2C82": 1,
     "1D48-3C82": 8,
     "0D82-2C48": 4,
     "0C48-2D48": 6,
     "1D48-3C48": 9,
     "0D82-1C48": 6,
     "0D48-3D82": 3,
     "0C48-1D82": 5,
     "1C48-2D82": 5,
     "1C24-2C24": 5,
     "0D82-2C82": 17,
     "0C82-2C24": 2,
     "0D82-2D82": 2,
     "0D82-1D82": 1,
     "0C24-1C82": 2,
     "2D48-3D48": 1,
     "1C48-3C24": 2,
     "2D48-3C82": 3,
     "0D48-2D82": 1,
     "1C82-3D82": 4,
     "1C24-3C24": 2,
     "0C48-2D82": 2,
     "1D48-2D48": 13,
     "1C48-3D48": 1,
     "0C24-2C24": 6,
     "0D48-1C24": 6,
     "0C82-3C24": 2,
     "0C82-1C24": 4,
     "1D82-3D48": 1,
     "0D48-2C24": 1,
     "2C24-3C24": 1,
     "2C48-3D48": 1,
     "1C24-3C48": 1,
     "1D82-2D82": 3,
     "1C24-3D48": 1,
     "0C24-2C82": 1,
     "2C82-3D82": 1
    },
    "cornerPass": 4393,
    "cornerMiss": 49
   },
   {
    "method": "robust",
    "fail": 231985,
    "max": 135.23357300303516,
    "sum": 551220.8036143666,
    "area": 84082,
    "frequency": {
     "0C82-1D48": 167,
     "0C82-1C82": 766,
     "0C82-3C82": 735,
     "0C48-3C48": 439,
     "0C82-3C48": 598,
     "0C48-1C48": 248,
     "1D82-2C48": 29,
     "1C82-3D48": 43,
     "0C82-3D48": 394,
     "0D82-1C82": 101,
     "0D48-3C48": 127,
     "1D48-2C82": 51,
     "1C82-2C82": 504,
     "1C48-2C48": 318,
     "1D48-2C48": 76,
     "1C48-3C48": 23,
     "0D82-3C82": 118,
     "1D48-3C82": 15,
     "1C48-2D48": 57,
     "2C82-3C82": 18,
     "0C48-1D48": 63,
     "0D82-1D48": 3,
     "0C48-3C82": 46,
     "1C82-2D82": 145,
     "2C82-3C48": 15,
     "1C82-2C48": 328,
     "0C82-2C48": 126,
     "0D82-2D82": 5,
     "0C82-1D82": 145,
     "0D48-1C82": 133,
     "1C82-2D48": 278,
     "0C82-1C48": 130,
     "1C82-3C48": 78,
     "1C82-3C82": 92,
     "0C48-3D48": 71,
     "0D48-1D48": 24,
     "0C82-3D82": 216,
     "0C24-1C82": 4,
     "0C48-2C48": 69,
     "1D82-2C82": 100,
     "0C24-3C48": 15,
     "0D82-3C48": 48,
     "0C82-2C82": 182,
     "1C24-2C48": 8,
     "0C48-1C82": 97,
     "1D82-3D82": 1,
     "0C24-3C24": 9,
     "1C48-2C82": 40,
     "1D48-2C24": 12,
     "0D48-2C48": 50,
     "0D48-3D48": 18,
     "2D82-3C82": 3,
     "0C82-3C24": 3,
     "0D48-1C48": 78,
     "0C82-2D48": 99,
     "1C24-2D48": 3,
     "2C48-3C48": 13,
     "1D82-2D48": 7,
     "0C24-1C48": 26,
     "0C48-3C24": 38,
     "0D48-3C24": 10,
     "0D82-2C82": 35,
     "1D82-3C48": 1,
     "0D48-2C82": 23,
     "0C82-2D82": 50,
     "0D48-3C82": 55,
     "0C48-1C24": 33,
     "0C48-2C82": 20,
     "0D82-3D82": 21,
     "0C48-2C24": 7,
     "0D48-2D48": 4,
     "2C48-3C82": 12,
     "0C24-3D82": 1,
     "1C48-2C24": 22,
     "1D48-3C48": 10,
     "1D82-2D82": 12,
     "0C48-3D82": 7,
     "1C82-3D82": 15,
     "0D82-3D48": 10,
     "2C82-3D48": 12,
     "1C48-3C82": 6,
     "0C24-1D48": 9,
     "1D82-3C82": 19,
     "0C24-2C48": 11,
     "0D82-2C48": 6,
     "2D48-3C82": 6,
     "0D82-1D82": 18,
     "0C24-1C24": 10,
     "0D48-1C24": 5,
     "0D82-1C48": 7,
     "1C24-2C82": 1,
     "0D48-1D82": 3,
     "0C48-2D48": 9,
     "0C24-2D48": 1,
     "0D48-3D82": 3,
     "1C48-2D82": 3,
     "1C24-2C24": 2,
     "0C82-2C24": 1,
     "0C48-1D82": 4,
     "1D82-3D48": 2,
     "0D82-2D48": 3,
     "2D48-3D48": 2,
     "1D48-2D82": 3,
     "2C82-3D82": 5,
     "0D48-2D82": 1,
     "1D48-3D48": 1,
     "1C24-3C48": 1,
     "1C48-3C24": 1,
     "0C48-2D82": 1,
     "1D48-2D48": 26,
     "0C24-3D48": 2,
     "0C82-1C24": 3,
     "1C24-3C24": 1,
     "0D48-2C24": 1,
     "2C24-3C24": 1,
     "2D48-3C48": 2,
     "0C24-2C24": 1,
     "1C48-3D48": 1,
     "1D48-3D82": 1,
     "0C24-2C82": 1
    },
    "cornerPass": 4704,
    "cornerMiss": 54
   }
  ],
  "comparison": {
   "same": 5291,
   "lessFail": 404,
   "moreFail": 772,
   "tied": 7016,
   "betterP95": 1110,
   "worseP95": 1791,
   "maxAvoided": {
    "seed": 17002682,
    "start": 39686337,
    "nominal": "1C48-2C24",
    "robust": "0C48-1C48",
    "avoided": 64,
    "gain": 4.513230169459206,
    "values": [
     {
      "id": "bare",
      "max": 190.55464827959673,
      "seed": 39686472,
      "mean": 157.41182870027367,
      "fail": 256,
      "p95": 176.01058003597853
     },
     {
      "id": "1C48-2C24",
      "max": 91.12095879384178,
      "seed": 39686507,
      "mean": 81.85813687417622,
      "fail": 184,
      "p95": 87.85915844178629
     },
     {
      "id": "0C48-1C48",
      "max": 85.28409652684017,
      "seed": 39686472,
      "mean": 79.67791760391974,
      "fail": 120,
      "p95": 83.34592827232709
     }
    ]
   },
   "maxAdded": {
    "seed": 17004942,
    "start": 40264897,
    "nominal": "0C82-3C82",
    "robust": "0C82-3D48",
    "avoided": -190,
    "gain": -6.987190958219955,
    "values": [
     {
      "id": "bare",
      "max": 157.2655405844523,
      "seed": 40265091,
      "mean": 135.87686752075305,
      "fail": 256,
      "p95": 147.09560554021084
     },
     {
      "id": "0C82-3C82",
      "max": 94.61071398364605,
      "seed": 40264915,
      "mean": 77.22497255870972,
      "fail": 43,
      "p95": 82.95489709127472
     },
     {
      "id": "0C82-3D48",
      "max": 92.76968369660167,
      "seed": 40265026,
      "mean": 84.43972838228403,
      "fail": 233,
      "p95": 89.94208804949467
     }
    ]
   },
   "maxGain": {
    "seed": 17001389,
    "start": 39355329,
    "nominal": "0C82-3C48",
    "robust": "0C82-3D48",
    "avoided": 22,
    "gain": 11.029308290544648,
    "values": [
     {
      "id": "bare",
      "max": 174.25937607391302,
      "seed": 39355513,
      "mean": 147.17629266613517,
      "fail": 256,
      "p95": 165.03182986710607
     },
     {
      "id": "0C82-3C48",
      "max": 93.4538887104274,
      "seed": 39355561,
      "mean": 69.80727688497649,
      "fail": 22,
      "p95": 82.13057950316536
     },
     {
      "id": "0C82-3D48",
      "max": 72.01507026607914,
      "seed": 39355449,
      "mean": 67.74973608435015,
      "fail": 0,
      "p95": 71.10127121262072
     }
    ]
   },
   "maxPenalty": {
    "seed": 17006913,
    "start": 40769473,
    "nominal": "1C82-3D48",
    "robust": "1C82-3C48",
    "avoided": -73,
    "gain": -12.057677771159447,
    "values": [
     {
      "id": "bare",
      "max": 276.5992085425952,
      "seed": 40769618,
      "mean": 230.6540336262292,
      "fail": 256,
      "p95": 258.9807088096927
     },
     {
      "id": "1C82-3D48",
      "max": 88.15721048009482,
      "seed": 40769649,
      "mean": 80.60643003403275,
      "fail": 144,
      "p95": 84.97111384470882
     },
     {
      "id": "1C82-3C48",
      "max": 104.94048759318311,
      "seed": 40769649,
      "mean": 84.85301625146236,
      "fail": 217,
      "p95": 97.02879161586827
     }
    ]
   }
  }
 },
 "timing": {
  "config": {
   "draws": 65536,
   "trials": 12,
   "first": 81000001,
   "other": 82000001,
   "capPs": 480,
   "stepPs": 20,
   "node": "v24.22.0",
   "startUtc": "2026-12-22T07:42:06.464Z",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "validation/runlog.mjs": "e2326c663fbbfbdd84c19f99d55b018d4adb725328302daf665c7b8116916430",
    "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
    "src/schedule.mjs": "300bc2a3933362aaee0f1949608f25193111b2092234b0fa6c156552b8ddb869",
    "src/parts.mjs": "7d32fabf8b7d880b2e6b366669048779bbb08e68df791c4cd574dda5c103c2d9",
    "src/enclosure.mjs": "336018ea05c4177e6e9d3994e2fa3433037fb576ec67c6e56483eb909c823505",
    "validation/timing-study.mjs": "f1380a046bb52855068d83226b87bf84446906ea0c1ff74232b5f8feac22080a"
   }
  },
  "seconds": 14405.893727,
  "utc": "2026-12-22T11:42:12.356Z",
  "cpuSeconds": 14316.813,
  "draws": 65536,
  "trials": 12,
  "schedules": 75628544,
  "replays": 3276800,
  "worstCharge": 9.888368750993313e-15,
  "worstShift": 3.250022473366698e-11,
  "rows": [
   {
    "bank": false,
    "orders": {
     "1023": 596,
     "1032": 1964,
     "1203": 3022,
     "1230": 9907,
     "1302": 2569,
     "1320": 2962,
     "2013": 233,
     "2031": 2004,
     "2103": 1325,
     "2130": 4075,
     "2301": 1867,
     "2310": 944,
     "3012": 1315,
     "3021": 2470,
     "3102": 226,
     "3120": 2424,
     "3201": 558,
     "3210": 2174,
     "0231": 2963,
     "0321": 10231,
     "0123": 2565,
     "0312": 4909,
     "0213": 3093,
     "0132": 1140
    },
    "spacing": [
     24,
     264,
     370,
     375,
     295,
     231,
     196,
     176,
     145,
     134,
     150,
     159,
     173,
     186,
     246,
     285,
     334,
     358,
     494,
     650,
     874,
     1255,
     1737,
     2564,
     53861
    ],
    "nominal": {
     "basePass": 3177,
     "bestPass": 7397,
     "alwaysPass": 735,
     "gainSum": 973445.9691703804,
     "maxGain": {
      "seed": 81053521,
      "best": {
       "order": [
        2,
        1,
        3,
        0
       ],
       "gap": 480,
       "peak": 273.8873319578083,
       "site": 0,
       "when": 15100
      },
      "normal": {
       "order": [
        0,
        1,
        2,
        3
       ],
       "gap": 0,
       "peak": 352.7073969641858,
       "site": 2,
       "when": 14420
      },
      "delta": 78.82006500637749
     }
    },
    "holdout": {
     "basePass": 34410,
     "chosenPass": 74785,
     "rescued": 40793,
     "regressed": 418,
     "better": 768285,
     "worse": 17859,
     "same": 288,
     "gainSum": 10378352.719651934,
     "worstCost": {
      "seed": 81012710,
      "trial": 82152512,
      "x": 159.69030085579462,
      "y": 197.33663323608192,
      "gain": -37.646332380287305,
      "order": [
       3,
       2,
       1,
       0
      ],
      "gap": 480
     },
     "largestBenefit": {
      "seed": 81053417,
      "trial": 82641000,
      "x": 278.05731508503,
      "y": 195.2172188963035,
      "gain": 82.84009618872648,
      "order": [
       0,
       3,
       2,
       1
      ],
      "gap": 480
     },
     "firstRegression": {
      "seed": 81000226,
      "trial": 82002704,
      "x": 79.81619064699437,
      "y": 80.10884006259171,
      "gain": -0.2926494155973387,
      "order": [
       0,
       3,
       2,
       1
      ],
      "gap": 80
     }
    }
   },
   {
    "bank": true,
    "orders": {
     "1023": 357,
     "1032": 1686,
     "1203": 1725,
     "1230": 5868,
     "1302": 1396,
     "1320": 1182,
     "2013": 369,
     "2031": 4504,
     "2103": 1971,
     "2130": 6282,
     "2301": 4866,
     "2310": 1599,
     "3012": 2120,
     "3021": 4788,
     "3102": 263,
     "3120": 4388,
     "3201": 1227,
     "3210": 3913,
     "0321": 7084,
     "0312": 2938,
     "0213": 2340,
     "0123": 2526,
     "0132": 542,
     "0231": 1602
    },
    "spacing": [
     9,
     229,
     379,
     451,
     412,
     311,
     260,
     239,
     213,
     196,
     204,
     237,
     270,
     347,
     376,
     467,
     633,
     848,
     1135,
     1642,
     2196,
     2929,
     4038,
     5310,
     42205
    ],
    "nominal": {
     "basePass": 40091,
     "bestPass": 54934,
     "alwaysPass": 22495,
     "gainSum": 584235.5729913623,
     "maxGain": {
      "seed": 81045197,
      "best": {
       "order": [
        1,
        2,
        3,
        0
       ],
       "gap": 480,
       "peak": 124.79683143479096,
       "site": 3,
       "when": 12820
      },
      "normal": {
       "order": [
        0,
        1,
        2,
        3
       ],
       "gap": 0,
       "peak": 193.64709131358603,
       "site": 3,
       "when": 12320
      },
      "delta": 68.85025987879507
     }
    },
    "holdout": {
     "basePass": 449242,
     "chosenPass": 612369,
     "rescued": 163838,
     "regressed": 711,
     "better": 768026,
     "worse": 18298,
     "same": 108,
     "gainSum": 6229465.884889212,
     "worstCost": {
      "seed": 81045196,
      "trial": 82542350,
      "x": 84.75492135516056,
      "y": 103.81362547874191,
      "gain": -19.05870412358135,
      "order": [
       2,
       1,
       3,
       0
      ],
      "gap": 420
     },
     "largestBenefit": {
      "seed": 81041715,
      "trial": 82500574,
      "x": 139.64015773076014,
      "y": 75.22202685922213,
      "gain": 64.41813087153801,
      "order": [
       0,
       1,
       2,
       3
      ],
      "gap": 480
     },
     "firstRegression": {
      "seed": 81000057,
      "trial": 82000679,
      "x": 79.75015318819348,
      "y": 80.94101264032345,
      "gain": -1.1908594521299705,
      "order": [
       1,
       0,
       3,
       2
      ],
      "gap": 480
     }
    }
   }
  ]
 },
 "control": {
  "config": {
   "draws": 65536,
   "first": 61000001,
   "frames": 160,
   "dt": 0.025,
   "node": "v24.22.0",
   "startUtc": "2026-12-22T07:06:15.077Z",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "validation/runlog.mjs": "e2326c663fbbfbdd84c19f99d55b018d4adb725328302daf665c7b8116916430",
    "src/mesh.mjs": "4f70dc7313814e737ca3cbf91d702e41e0fcd2a1b08773a5c2bab2f3bd0a569b",
    "src/guard.mjs": "4d7bb7e33169ded7ab6f6b8ff52b6ccf15355ffd8b2252e65d74119cdc186027",
    "src/thermal.mjs": "290da0a7e38916c51ab94e787b78b279466a521bad27d7d1427a142e8af61a02",
    "src/ev6.mjs": "935bf4d8760120951cf84be79f3d7e49c6e88b97dd36deaa1256d8ab014b6dec",
    "src/coupling.mjs": "3d3d864f3fd421ff7ed15a43806ee2c53cb1ccc62b4c7344d5c95f6238d6b569",
    "validation/control-study.mjs": "c8d1b4560970bc58dc89b3e811504bc0e6f4dbcca8a6319c252f5f80f6a47aeb"
   }
  },
  "seconds": 9482.719395200002,
  "utc": "2026-12-22T09:44:17.803Z",
  "cpuSeconds": 9495,
  "draws": 65536,
  "frames": 20971520,
  "paired": 65536,
  "maxBalance": 4.078515303262975e-11,
  "off": {
   "guard": false,
   "cutoff": 0,
   "overC": 8158,
   "overMv": 51133,
   "overCFrames": 207655,
   "overMvFrames": 2673692,
   "peakCSum": 5437704.827223702,
   "peakMvSum": 6187640.555477319,
   "serviceSum": 65536,
   "energySum": 17121906.43964153,
   "lossSum": 1310086.1550102013,
   "latchObserved": 51598
  },
  "on": {
   "guard": true,
   "cutoff": 0,
   "overC": 55,
   "overMv": 38662,
   "overCFrames": 55,
   "overMvFrames": 42643,
   "peakCSum": 5136389.407516727,
   "peakMvSum": 5452016.306373957,
   "serviceSum": 58055.89406084769,
   "energySum": 15211492.048465954,
   "lossSum": 963360.8006127012,
   "latchObserved": 88
  },
  "anyThrottle": 51858,
  "higherDrop": 0,
  "hotter": 0,
  "fewerViolations": 51188,
  "moreViolations": 0,
  "saved": {
   "seed": 61000450,
   "settings": {
    "ambient": 51.50907192961313,
    "cooling": 0.26453189642867075,
    "scale": 1.3413688144064508,
    "leakage": 0.10296954286866822,
    "slope": 0.0166094866321655,
    "sheet": 1.931188848358579,
    "contact": 3.0171292127110063,
    "currents": [
     22.22231085319072,
     22.41750407984946,
     15.023546410026029,
     9.42114292269107
    ],
    "opened": 2,
    "hotspots": [
     {
      "chiplet": 0,
      "x": 0.22085338982287794,
      "y": 0.0793403215939179,
      "fraction": 0.04929499600664712
     },
     {
      "chiplet": 1,
      "x": 0.05419603979680687,
      "y": 0.03480963397305459,
      "fraction": 0.10361636723508126
     },
     {
      "chiplet": 2,
      "x": 0.7009157572174445,
      "y": 0.14334286970552057,
      "fraction": 0.08715458136401139
     },
     {
      "chiplet": 3,
      "x": 0.8954042555997148,
      "y": 0.825427774223499,
      "fraction": 0.07230774760362692
     }
    ]
   },
   "off": {
    "peakC": 108.132021978899,
    "peakMv": 139.45016573250996,
    "service": 1,
    "latched": 488,
    "lossJ": 29.436014392132307,
    "overC": 81,
    "overMv": 95,
    "violating": 136
   },
   "on": {
    "peakC": 94.74608992385733,
    "peakMv": 81.19658018202668,
    "service": 0.7428764830802447,
    "latched": 0,
    "lossJ": 15.410215246378975,
    "overC": 0,
    "overMv": 1,
    "violating": 1
   },
   "dV": -58.25358555048328,
   "dT": -13.385932055041678,
   "dF": -135
  },
  "dropCost": null,
  "temperatureCost": null,
  "lowestService": {
   "seed": 61042693,
   "settings": {
    "ambient": 47.32391835958697,
    "cooling": 0.2707030678750016,
    "scale": 1.4269919801154174,
    "leakage": 0.11798938682419248,
    "slope": 0.016709740352467636,
    "sheet": 1.9008336621103807,
    "contact": 3.5552159206010403,
    "currents": [
     26.208635886199772,
     20.52076006180141,
     15.220577170746402,
     9.266781104891562
    ],
    "opened": 0,
    "hotspots": [
     {
      "chiplet": 0,
      "x": 0.34175774978939444,
      "y": 0.35356677032541484,
      "fraction": 0.08874877492315136
     },
     {
      "chiplet": 1,
      "x": 0.30197598633822054,
      "y": 0.10448387952055782,
      "fraction": 0.078197571298806
     },
     {
      "chiplet": 2,
      "x": 0.39634701248724014,
      "y": 0.34513298620004207,
      "fraction": 0.14180570797878317
     },
     {
      "chiplet": 3,
      "x": 0.886074313079007,
      "y": 0.0283617953537032,
      "fraction": 0.15353234898182563
     }
    ]
   },
   "off": {
    "peakC": 111.69981767208044,
    "peakMv": 186.77825976444478,
    "service": 1,
    "latched": 536,
    "lossJ": 42.274069015893076,
    "overC": 84,
    "overMv": 96,
    "violating": 136
   },
   "on": {
    "peakC": 86.30727265595468,
    "peakMv": 96.87190273943516,
    "service": 0.5652893913204338,
    "latched": 18,
    "lossJ": 13.845914786529093,
    "overC": 0,
    "overMv": 3,
    "violating": 3
   },
   "dV": -89.90635702500963,
   "dT": -25.392545016125766,
   "dF": -133
  }
 },
 "inverse": {
  "config": {
   "trials": 8192,
   "first": 91000001,
   "sigma": 0.04,
   "cooling": [
    0.8,
    1,
    1.2
   ],
   "penalties": [
    0,
    0.0005,
    0.005
   ],
   "layers": [
    0,
    1,
    2,
    3
   ],
   "node": "v24.22.0",
   "startUtc": "2026-12-22T08:02:33.394Z",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "validation/runlog.mjs": "e2326c663fbbfbdd84c19f99d55b018d4adb725328302daf665c7b8116916430",
    "src/thermal.mjs": "290da0a7e38916c51ab94e787b78b279466a521bad27d7d1427a142e8af61a02",
    "src/probes.mjs": "84216d33a1e09d8ff9cc242ebdf8e7ed567251f02880effc3b33f724f32de934",
    "src/ev6.mjs": "935bf4d8760120951cf84be79f3d7e49c6e88b97dd36deaa1256d8ab014b6dec",
    "validation/inverse-study.mjs": "c6410891f3a1c151b3ce54626d8a6c3246986734826a5aa4245e917932e172e8"
   }
  },
  "seconds": 2465.2897521,
  "utc": "2026-12-22T08:43:38.681Z",
  "cpuSeconds": 2423.578,
  "trials": 8192,
  "frames": 100,
  "fits": 1179648,
  "convolutionError": 3.019806626980426e-14,
  "results": [
   {
    "layer": 0,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     2,
     3,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 0.7071529482526782,
    "negativeTraces": 66,
    "max": 3.022320343383761,
    "p95": 0.7304350360891895
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     2,
     3,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 0.6615001125287995,
    "negativeTraces": 2,
    "max": 2.9478125129383557,
    "p95": 0.6786926721620807
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     2,
     3,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 0.7612320912654853,
    "negativeTraces": 0,
    "max": 4.40441625802573,
    "p95": 0.7735432504641224
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     2,
     3,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 0.4777373442125239,
    "negativeTraces": 168,
    "max": 2.75360839251423,
    "p95": 0.5101625204120709
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     2,
     3,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 0.40729527569636914,
    "negativeTraces": 3,
    "max": 2.2071186981868927,
    "p95": 0.4320788712955924
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     2,
     3,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.5553025316851318,
    "negativeTraces": 0,
    "max": 4.4000760773320415,
    "p95": 0.5693610627983309
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     2,
     3,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 0.6777892786920886,
    "negativeTraces": 819,
    "max": 3.0892317620736964,
    "p95": 0.7016066162953221
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     2,
     3,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 0.6301135847906619,
    "negativeTraces": 31,
    "max": 2.8784864162488297,
    "p95": 0.6478983066331245
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     2,
     3,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 0.7347003572206439,
    "negativeTraces": 0,
    "max": 4.395825378106181,
    "p95": 0.7472181633020321
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     2,
     3,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 543379.1451972139,
    "negativeTraces": 8192,
    "max": 5476889.280688569,
    "p95": 653479.982262115
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     2,
     3,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 1.7201021710069015,
    "negativeTraces": 8021,
    "max": 16.129261062023733,
    "p95": 2.682730126244238
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     2,
     3,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 1.4142143704207868,
    "negativeTraces": 6761,
    "max": 8.481291515084637,
    "p95": 2.0132012472484364
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     2,
     3,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 543379.1455761078,
    "negativeTraces": 8192,
    "max": 5476890.26968423,
    "p95": 653479.991502022
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     2,
     3,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.234621643370261,
    "negativeTraces": 5243,
    "max": 14.791009759356902,
    "p95": 2.26660711896847
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     2,
     3,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.8055860256207981,
    "negativeTraces": 1257,
    "max": 6.210147209465381,
    "p95": 1.2394712195244408
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     2,
     3,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 543379.1452837691,
    "negativeTraces": 8192,
    "max": 5476891.116675313,
    "p95": 653479.8824268462
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     2,
     3,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 1.6622005620063478,
    "negativeTraces": 2977,
    "max": 16.309506980594126,
    "p95": 2.6369785242586423
   },
   {
    "layer": 0,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     2,
     3,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 1.3452720915049938,
    "negativeTraces": 78,
    "max": 7.807890165761,
    "p95": 1.9422136441855598
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": false,
    "ids": [
     1,
     4,
     6,
     9,
     11,
     14
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 0.6949623035829162,
    "negativeTraces": 45,
    "max": 3.4061878308471734,
    "p95": 0.7199506580998638
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": false,
    "ids": [
     1,
     4,
     6,
     9,
     11,
     14
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 0.6678877519925237,
    "negativeTraces": 1,
    "max": 3.6059660298187524,
    "p95": 0.6887298192553563
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": false,
    "ids": [
     1,
     4,
     6,
     9,
     11,
     14
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 0.8239520566538258,
    "negativeTraces": 0,
    "max": 5.462119220689679,
    "p95": 0.8367529584389906
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": false,
    "ids": [
     1,
     4,
     6,
     9,
     11,
     14
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 0.4845172131228499,
    "negativeTraces": 94,
    "max": 2.8831794262804835,
    "p95": 0.5172063976861085
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": false,
    "ids": [
     1,
     4,
     6,
     9,
     11,
     14
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 0.4450706808166638,
    "negativeTraces": 2,
    "max": 3.5776412589426094,
    "p95": 0.47232894169191314
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": false,
    "ids": [
     1,
     4,
     6,
     9,
     11,
     14
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.6570426409878488,
    "negativeTraces": 0,
    "max": 5.431785382020255,
    "p95": 0.6703032196636892
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": false,
    "ids": [
     1,
     4,
     6,
     9,
     11,
     14
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 0.6672280001042743,
    "negativeTraces": 623,
    "max": 3.3846597349356564,
    "p95": 0.6925274784956797
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": false,
    "ids": [
     1,
     4,
     6,
     9,
     11,
     14
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 0.6392492128371308,
    "negativeTraces": 18,
    "max": 3.5504170360543377,
    "p95": 0.6603744823624265
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": false,
    "ids": [
     1,
     4,
     6,
     9,
     11,
     14
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 0.8016667702385758,
    "negativeTraces": 0,
    "max": 5.402621438228252,
    "p95": 0.8145550876663691
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": true,
    "ids": [
     1,
     4,
     9,
     11,
     14
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 26.853812221020586,
    "negativeTraces": 8192,
    "max": 270.28896125167034,
    "p95": 30.861364924416737
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": true,
    "ids": [
     1,
     4,
     9,
     11,
     14
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 1.2569008402636523,
    "negativeTraces": 1,
    "max": 13.270677453610531,
    "p95": 1.3942506292332943
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": true,
    "ids": [
     1,
     4,
     9,
     11,
     14
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 1.152092981079354,
    "negativeTraces": 0,
    "max": 11.452860444882763,
    "p95": 1.2225270162914172
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": true,
    "ids": [
     1,
     4,
     9,
     11,
     14
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 26.84567159275328,
    "negativeTraces": 8192,
    "max": 269.0564732717685,
    "p95": 30.859963371628087
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": true,
    "ids": [
     1,
     4,
     9,
     11,
     14
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.0787104730127497,
    "negativeTraces": 2,
    "max": 13.318443179893642,
    "p95": 1.2085902248590865
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": true,
    "ids": [
     1,
     4,
     9,
     11,
     14
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.9549823435241114,
    "negativeTraces": 0,
    "max": 11.571774154110425,
    "p95": 0.9952263908870335
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": true,
    "ids": [
     1,
     4,
     9,
     11,
     14
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 26.852638821292402,
    "negativeTraces": 8192,
    "max": 267.90248924078867,
    "p95": 30.871597591392213
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": true,
    "ids": [
     1,
     4,
     9,
     11,
     14
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 1.243536507837204,
    "negativeTraces": 10,
    "max": 13.366250251612417,
    "p95": 1.3904258617913423
   },
   {
    "layer": 0,
    "name": "robust",
    "failed": true,
    "ids": [
     1,
     4,
     9,
     11,
     14
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 1.1357319440006661,
    "negativeTraces": 0,
    "max": 11.690076577128142,
    "p95": 1.2095682818904319
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 1.0701943754211725,
    "negativeTraces": 7814,
    "max": 5.07028991640401,
    "p95": 1.122820369850493
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 0.8488432261074064,
    "negativeTraces": 69,
    "max": 4.25625429010822,
    "p95": 0.8763795780561924
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 0.9546257096575987,
    "negativeTraces": 0,
    "max": 6.059216354047813,
    "p95": 0.9688362689716219
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 0.8960782760818224,
    "negativeTraces": 8132,
    "max": 5.071544521992424,
    "p95": 0.9572008491216141
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 0.615458953734178,
    "negativeTraces": 192,
    "max": 4.141534544230051,
    "p95": 0.6502647731414102
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.7556371669396305,
    "negativeTraces": 0,
    "max": 6.0650546893270025,
    "p95": 0.7697936605861587
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 1.045310062012795,
    "negativeTraces": 8190,
    "max": 5.3945102669801095,
    "p95": 1.0986773116792992
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 0.81770432639661,
    "negativeTraces": 1193,
    "max": 4.135019642906439,
    "p95": 0.8452555454904339
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 0.9282394258530331,
    "negativeTraces": 1,
    "max": 6.070786020047244,
    "p95": 0.9424701355408014
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 542984.5533202647,
    "negativeTraces": 8192,
    "max": 5421473.698616871,
    "p95": 654123.7838362242
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 2.2701098906078085,
    "negativeTraces": 8167,
    "max": 18.45727609933557,
    "p95": 3.3814240192225826
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 2.0207587325998255,
    "negativeTraces": 7913,
    "max": 10.215869143571444,
    "p95": 2.8273150664490565
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 542984.5680086978,
    "negativeTraces": 8192,
    "max": 5421470.628142024,
    "p95": 654130.766310062
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.3937918825328568,
    "negativeTraces": 5451,
    "max": 15.819248907123386,
    "p95": 2.4829863153674685
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.9942204682695728,
    "negativeTraces": 1371,
    "max": 6.82739422155503,
    "p95": 1.4303823514618086
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 542984.5857579386,
    "negativeTraces": 8192,
    "max": 5421467.855547399,
    "p95": 654137.5207449425
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 2.1735776596720267,
    "negativeTraces": 6975,
    "max": 18.454416149171998,
    "p95": 3.230479258681133
   },
   {
    "layer": 1,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 1.9144019502597858,
    "negativeTraces": 628,
    "max": 9.25669897832956,
    "p95": 2.6886507351065227
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 1.067074754866751,
    "negativeTraces": 6478,
    "max": 5.753911687157711,
    "p95": 1.1197439043605848
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 0.8509889513900457,
    "negativeTraces": 37,
    "max": 4.137300471473644,
    "p95": 0.8791692404233673
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 0.9620288713497617,
    "negativeTraces": 0,
    "max": 6.152146523084806,
    "p95": 0.9768699009450433
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 0.8975708654114833,
    "negativeTraces": 7635,
    "max": 5.032721114227028,
    "p95": 0.9593726426536405
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 0.6258222831800353,
    "negativeTraces": 111,
    "max": 4.134292964941604,
    "p95": 0.6614094250530443
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.770895525391317,
    "negativeTraces": 0,
    "max": 6.1536815151031306,
    "p95": 0.7852964876462605
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 1.042766354661402,
    "negativeTraces": 8152,
    "max": 5.847446013320929,
    "p95": 1.0964807567168573
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 0.820628690299239,
    "negativeTraces": 851,
    "max": 4.131298963463468,
    "p95": 0.8489797857073678
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 0.9363414526198917,
    "negativeTraces": 1,
    "max": 6.155224019450589,
    "p95": 0.950770529248773
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 43.49349870914427,
    "negativeTraces": 8192,
    "max": 453.34285699489624,
    "p95": 50.226886827276154
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 0.9707808919780909,
    "negativeTraces": 3235,
    "max": 7.986836551858635,
    "p95": 1.1183195875917955
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 0.985756973662536,
    "negativeTraces": 29,
    "max": 6.150060873510519,
    "p95": 1.0274127581248906
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 43.48959203434266,
    "negativeTraces": 8192,
    "max": 453.56088506286716,
    "p95": 50.223888423218185
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 0.7759395528970484,
    "negativeTraces": 3768,
    "max": 8.255869100615172,
    "p95": 0.9554228923443948
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.7971242249419084,
    "negativeTraces": 60,
    "max": 6.152283422143935,
    "p95": 0.8421450894892719
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 43.49292417009453,
    "negativeTraces": 8192,
    "max": 453.7611587199316,
    "p95": 50.22705370079664
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 0.944047899209019,
    "negativeTraces": 4530,
    "max": 8.607265407633184,
    "p95": 1.094787812459094
   },
   {
    "layer": 1,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 0.960377096397538,
    "negativeTraces": 149,
    "max": 6.154504057802736,
    "p95": 1.001808123370681
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 5.5151411023799675,
    "negativeTraces": 8192,
    "max": 30.058168214311998,
    "p95": 5.959135156448056
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 1.2293899313280297,
    "negativeTraces": 690,
    "max": 8.437268280043952,
    "p95": 1.2735663368218253
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 1.1678970778857467,
    "negativeTraces": 0,
    "max": 8.574700130164956,
    "p95": 1.1876904493027367
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 5.473672555985141,
    "negativeTraces": 8192,
    "max": 30.57042418557107,
    "p95": 5.920589229588354
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.0300937342397363,
    "negativeTraces": 1741,
    "max": 8.450080526418443,
    "p95": 1.0798177407209044
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.9571129546775836,
    "negativeTraces": 0,
    "max": 8.594357061169486,
    "p95": 0.9740676902453069
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 5.508549094270774,
    "negativeTraces": 8192,
    "max": 31.024682291542202,
    "p95": 5.9534497874182355
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 1.2029651771797825,
    "negativeTraces": 4235,
    "max": 8.462757557606562,
    "p95": 1.248724655588516
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 1.1415138896635284,
    "negativeTraces": 29,
    "max": 8.613916702235535,
    "p95": 1.1615939717442316
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 631597.8391168608,
    "negativeTraces": 8192,
    "max": 6381825.163751965,
    "p95": 760282.8782358116
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 2.5210252152049155,
    "negativeTraces": 7948,
    "max": 20.18296331209093,
    "p95": 3.9187465483351187
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 2.1108650718031314,
    "negativeTraces": 6953,
    "max": 11.453368008499382,
    "p95": 3.267951850537638
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 631597.84604495,
    "negativeTraces": 8192,
    "max": 6381821.266652302,
    "p95": 760283.0611078326
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.826247263131789,
    "negativeTraces": 6217,
    "max": 17.068686703169167,
    "p95": 3.100184154242339
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 1.2698982192024597,
    "negativeTraces": 1791,
    "max": 8.595581118307077,
    "p95": 1.9354837471635862
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 631597.8528184316,
    "negativeTraces": 8192,
    "max": 6381817.759079679,
    "p95": 760283.2231961421
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 2.4376672599120677,
    "negativeTraces": 7644,
    "max": 19.534919693437722,
    "p95": 3.7776981169459956
   },
   {
    "layer": 2,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 2.007329396447578,
    "negativeTraces": 1930,
    "max": 10.7355161475045,
    "p95": 3.124012508385934
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 5.5436207293016215,
    "negativeTraces": 8192,
    "max": 33.66684267104415,
    "p95": 5.983937002118861
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 1.235429771188937,
    "negativeTraces": 510,
    "max": 8.504519842507463,
    "p95": 1.2813349872157962
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 1.1696008855808138,
    "negativeTraces": 0,
    "max": 8.74776468740566,
    "p95": 1.1903637163611305
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 5.503091959871291,
    "negativeTraces": 8192,
    "max": 32.83285727910574,
    "p95": 5.946684048426844
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.0411304436220372,
    "negativeTraces": 1413,
    "max": 8.512479119317266,
    "p95": 1.0905451442243164
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.9632843066229233,
    "negativeTraces": 0,
    "max": 8.764300203312853,
    "p95": 0.9805676335873798
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 5.5371233960796875,
    "negativeTraces": 8192,
    "max": 32.06241479664413,
    "p95": 5.97946226758337
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 1.2094432424065646,
    "negativeTraces": 3836,
    "max": 8.52042068807345,
    "p95": 1.2556659318682737
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 1.1434837152762671,
    "negativeTraces": 22,
    "max": 8.78082305572267,
    "p95": 1.1635892368280716
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 93.92158865199927,
    "negativeTraces": 8192,
    "max": 1039.8493955372048,
    "p95": 110.05342874516528
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 1.3087896540372506,
    "negativeTraces": 3012,
    "max": 8.561351812037682,
    "p95": 1.4288698314142365
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 1.1865412709209873,
    "negativeTraces": 17,
    "max": 8.712471625136065,
    "p95": 1.2243285073936976
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 93.91916723896995,
    "negativeTraces": 8192,
    "max": 1040.1646643052766,
    "p95": 110.05158503642323
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.1250042008487287,
    "negativeTraces": 4078,
    "max": 8.570112340712193,
    "p95": 1.2610004305217573
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.9818346954008235,
    "negativeTraces": 67,
    "max": 8.730703432540757,
    "p95": 1.0210013056652252
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 93.92121029283857,
    "negativeTraces": 8192,
    "max": 1040.4502298277462,
    "p95": 110.05205960904036
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 1.284263666488713,
    "negativeTraces": 5648,
    "max": 8.578847807482681,
    "p95": 1.4046857277250273
   },
   {
    "layer": 2,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 1.1607623858573652,
    "negativeTraces": 221,
    "max": 8.748888941359986,
    "p95": 1.1993973075998154
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 35.02830977065218,
    "negativeTraces": 8192,
    "max": 209.07606013530574,
    "p95": 38.244924588733646
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 1.3626302168079631,
    "negativeTraces": 952,
    "max": 9.645689600537338,
    "p95": 1.4269947770459075
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 1.245147269469159,
    "negativeTraces": 0,
    "max": 9.095435503650265,
    "p95": 1.2724804879567446
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 35.0200010166673,
    "negativeTraces": 8192,
    "max": 209.49305267239265,
    "p95": 38.23840371093792
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.1331687168328293,
    "negativeTraces": 2151,
    "max": 9.742929570752487,
    "p95": 1.201220206588894
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.9911105814843523,
    "negativeTraces": 3,
    "max": 9.218196022026724,
    "p95": 1.011543378752272
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 35.02696092422083,
    "negativeTraces": 8192,
    "max": 209.86713742599395,
    "p95": 38.24574506382262
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 1.3327280880439134,
    "negativeTraces": 4302,
    "max": 9.839568582243956,
    "p95": 1.3993929642874
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": false,
    "ids": [
     0,
     1,
     3,
     7,
     12,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 1.2149273157155767,
    "negativeTraces": 63,
    "max": 9.340122096643473,
    "p95": 1.2438722076379736
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 2034385.2675442104,
    "negativeTraces": 8192,
    "max": 20808679.173684407,
    "p95": 2469777.55715368
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 2.693952030187773,
    "negativeTraces": 7614,
    "max": 21.74632382865505,
    "p95": 4.379350885539177
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 2.210501710300191,
    "negativeTraces": 6102,
    "max": 13.119639388772777,
    "p95": 3.7445780000602773
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 2034385.2815406793,
    "negativeTraces": 8192,
    "max": 20808686.967247695,
    "p95": 2469775.3100321507
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 2.058680879821762,
    "negativeTraces": 6425,
    "max": 19.042432985977143,
    "p95": 3.5247721824165152
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 1.4493942318646855,
    "negativeTraces": 2234,
    "max": 10.151932235972316,
    "p95": 2.4540834538313745
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 2034385.2852124462,
    "negativeTraces": 8192,
    "max": 20808693.901985615,
    "p95": 2469775.0254272856
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 2.6101600695125464,
    "negativeTraces": 7510,
    "max": 19.618167275921532,
    "p95": 4.2672193571648815
   },
   {
    "layer": 3,
    "name": "nominal",
    "failed": true,
    "ids": [
     0,
     1,
     3,
     7,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 2.0809701919876837,
    "negativeTraces": 2578,
    "max": 12.327940926245818,
    "p95": 3.531214834163981
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 35.31968552869283,
    "negativeTraces": 8192,
    "max": 209.47122218723567,
    "p95": 38.43606025366263
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 1.3666092517660993,
    "negativeTraces": 849,
    "max": 9.767901427353628,
    "p95": 1.4317149394090418
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 1.2459675976861657,
    "negativeTraces": 0,
    "max": 9.204358293774753,
    "p95": 1.2753279850000072
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 35.3115225897345,
    "negativeTraces": 8192,
    "max": 209.88974298312823,
    "p95": 38.427422682675534
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.141154604207273,
    "negativeTraces": 1980,
    "max": 9.861378512268843,
    "p95": 1.2085242504165883
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 0.9958331340082549,
    "negativeTraces": 5,
    "max": 9.32572944767853,
    "p95": 1.0163834110341303
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 35.31830092148761,
    "negativeTraces": 8192,
    "max": 210.26524442933012,
    "p95": 38.43588078636128
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 1.3369109311412113,
    "negativeTraces": 4182,
    "max": 9.954373260516974,
    "p95": 1.4023289886773977
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": false,
    "ids": [
     0,
     2,
     7,
     8,
     13,
     15
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 1.2159035403703669,
    "negativeTraces": 55,
    "max": 9.446329845055185,
    "p95": 1.245297604525502
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 0.8,
    "lambda": 0,
    "mean": 404.5551341269281,
    "negativeTraces": 8192,
    "max": 4287.964236483721,
    "p95": 479.22488778626473
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 0.8,
    "lambda": 0.0005,
    "mean": 1.4324471149287363,
    "negativeTraces": 2859,
    "max": 9.81368660261397,
    "p95": 1.5594566159248417
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 0.8,
    "lambda": 0.005,
    "mean": 1.2621609794700024,
    "negativeTraces": 16,
    "max": 9.213943235083544,
    "p95": 1.3040746531025842
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1,
    "lambda": 0,
    "mean": 404.554402279775,
    "negativeTraces": 8192,
    "max": 4288.325132830275,
    "p95": 479.22559789258185
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1,
    "lambda": 0.0005,
    "mean": 1.2171053587200205,
    "negativeTraces": 4171,
    "max": 9.908489024468096,
    "p95": 1.358657364960316
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1,
    "lambda": 0.005,
    "mean": 1.0141898574377959,
    "negativeTraces": 73,
    "max": 9.337526608058045,
    "p95": 1.0562259979957493
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1.2,
    "lambda": 0,
    "mean": 404.55499886985416,
    "negativeTraces": 8192,
    "max": 4288.648610071603,
    "p95": 479.2272270472376
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1.2,
    "lambda": 0.0005,
    "mean": 1.4040250136333416,
    "negativeTraces": 5757,
    "max": 10.00278498934938,
    "p95": 1.533021553319143
   },
   {
    "layer": 3,
    "name": "robust",
    "failed": true,
    "ids": [
     0,
     2,
     7,
     8,
     13
    ],
    "actual": 1.2,
    "lambda": 0.005,
    "mean": 1.2325485310323523,
    "negativeTraces": 276,
    "max": 9.460270119455018,
    "p95": 1.2753285028248795
   }
  ]
 },
 "minutes": [
  [
   25689,
   60.0004573,
   60.094,
   55,
   1292,
   989,
   15867,
   14160
  ],
  [
   51428,
   120.0010857,
   120.125,
   66,
   2522,
   1915,
   31585,
   28345
  ],
  [
   76204,
   180.0018686,
   179.828,
   66,
   3751,
   2827,
   46756,
   41888
  ],
  [
   101978,
   240.0020999,
   239.985,
   67,
   5039,
   3795,
   62593,
   56010
  ],
  [
   127772,
   300.00055660000004,
   300.094,
   68,
   6342,
   4774,
   78396,
   70181
  ],
  [
   153567,
   360.001853,
   360.328,
   86,
   7637,
   5734,
   94338,
   84332
  ],
  [
   179347,
   420.001947,
   420.422,
   88,
   8909,
   6698,
   110171,
   98457
  ],
  [
   205116,
   480.00108889999996,
   480.531,
   88,
   10169,
   7622,
   126010,
   112667
  ],
  [
   230887,
   540.0001829,
   540.547,
   88,
   11445,
   8592,
   141871,
   126821
  ],
  [
   256646,
   600.0006863,
   600.657,
   89,
   12720,
   9552,
   157710,
   140983
  ],
  [
   282376,
   660.0000574000001,
   660.656,
   89,
   14000,
   10538,
   173619,
   155305
  ],
  [
   308111,
   720.0012125999999,
   720.734,
   89,
   15239,
   11482,
   189282,
   169347
  ],
  [
   333844,
   780.0000372999999,
   780.969,
   89,
   16544,
   12499,
   205260,
   183719
  ],
  [
   359571,
   840.0020599999999,
   841.063,
   89,
   17831,
   13468,
   221054,
   197963
  ],
  [
   385292,
   900.0020519,
   901,
   89,
   19074,
   14398,
   236845,
   212097
  ],
  [
   410990,
   960.0006091,
   961.031,
   124,
   20348,
   15353,
   252655,
   226276
  ],
  [
   435222,
   1020.0020203,
   1020.688,
   125,
   21525,
   16207,
   267468,
   239623
  ],
  [
   460969,
   1080.0011359,
   1080.844,
   126,
   22818,
   17177,
   283313,
   253821
  ],
  [
   486699,
   1140.0016413,
   1141.016,
   127,
   24094,
   18134,
   299263,
   268146
  ],
  [
   512432,
   1200.0003050000003,
   1201.125,
   127,
   25346,
   19098,
   315091,
   282344
  ],
  [
   538151,
   1260.0002062,
   1261.281,
   128,
   26588,
   20059,
   330973,
   296539
  ],
  [
   563872,
   1320.0046589,
   1321.438,
   129,
   27842,
   20973,
   346792,
   310675
  ],
  [
   589598,
   1380.0012466000003,
   1381.516,
   130,
   29102,
   21937,
   362523,
   324786
  ],
  [
   615325,
   1440.0012466000003,
   1441.719,
   130,
   30395,
   22918,
   378392,
   339062
  ],
  [
   641039,
   1500.0009774000002,
   1501.86,
   130,
   31645,
   23858,
   394162,
   353075
  ],
  [
   666784,
   1560.0001001,
   1561.985,
   130,
   32907,
   24828,
   410080,
   367253
  ],
  [
   692536,
   1620.0001194000001,
   1622.125,
   132,
   34190,
   25782,
   425941,
   381470
  ],
  [
   718288,
   1680.0028260000001,
   1682.234,
   132,
   35467,
   26769,
   441830,
   395658
  ],
  [
   744035,
   1740.0004287000002,
   1742.391,
   133,
   36763,
   27781,
   457781,
   409887
  ],
  [
   769782,
   1800.0001134000001,
   1802.469,
   133,
   38009,
   28731,
   473693,
   424198
  ],
  [
   795530,
   1860.0011203000001,
   1862.594,
   134,
   39263,
   29673,
   489625,
   438416
  ],
  [
   821280,
   1920.0007369000002,
   1922.813,
   134,
   40563,
   30660,
   505317,
   452474
  ],
  [
   847045,
   1980.000434,
   1982.922,
   135,
   41807,
   31610,
   521195,
   466640
  ],
  [
   872795,
   2040.0021022,
   2043.079,
   136,
   43062,
   32543,
   537034,
   480808
  ],
  [
   898539,
   2100.0004433999998,
   2103.282,
   136,
   44293,
   33496,
   552834,
   494952
  ],
  [
   924294,
   2160.0006390999997,
   2163.453,
   136,
   45544,
   34429,
   568795,
   509167
  ],
  [
   950043,
   2220.0000357,
   2223.468,
   138,
   46765,
   35363,
   584566,
   523321
  ],
  [
   975782,
   2280.0013135,
   2283.609,
   138,
   47978,
   36278,
   600453,
   537528
  ],
  [
   1001509,
   2340.0017061999997,
   2343.813,
   210,
   49204,
   37189,
   616318,
   551764
  ],
  [
   1027268,
   2400.0003693,
   2403.953,
   210,
   50533,
   38186,
   632233,
   566005
  ],
  [
   1053017,
   2460.0013237000003,
   2464.172,
   210,
   51772,
   39150,
   648080,
   580141
  ],
  [
   1078766,
   2520.0019671,
   2524.328,
   210,
   53006,
   40102,
   663771,
   594213
  ],
  [
   1104528,
   2580.0057604999997,
   2584.532,
   211,
   54234,
   41047,
   679648,
   608432
  ],
  [
   1130280,
   2640.0009935999997,
   2644.657,
   211,
   55535,
   42031,
   695554,
   622699
  ],
  [
   1156015,
   2700.0003865999997,
   2704.781,
   211,
   56832,
   43029,
   711358,
   636871
  ],
  [
   1181736,
   2760.0019243,
   2765.032,
   211,
   58040,
   43947,
   727126,
   650961
  ],
  [
   1207456,
   2820.0015066,
   2825.141,
   211,
   59331,
   44932,
   742895,
   665022
  ],
  [
   1233165,
   2880.0013644999995,
   2885.203,
   211,
   60663,
   45909,
   758757,
   679213
  ],
  [
   1258909,
   2940.0012142999994,
   2945.313,
   211,
   61918,
   46902,
   774591,
   693352
  ],
  [
   1284611,
   3000.0019543999997,
   3005.375,
   211,
   63123,
   47844,
   790467,
   707555
  ],
  [
   1310330,
   3060.0018868999996,
   3065.437,
   211,
   64393,
   48804,
   806264,
   721654
  ],
  [
   1336059,
   3120.0001976,
   3125.563,
   211,
   65685,
   49782,
   822063,
   735791
  ],
  [
   1361839,
   3180.0009114,
   3185.766,
   211,
   66984,
   50768,
   838001,
   750069
  ],
  [
   1387584,
   3240.003699,
   3246,
   212,
   68235,
   51738,
   853890,
   764318
  ],
  [
   1413338,
   3300.0008040999996,
   3306.125,
   212,
   69523,
   52739,
   869851,
   778668
  ],
  [
   1439085,
   3360.0018441999996,
   3366.312,
   212,
   70785,
   53721,
   885706,
   792919
  ],
  [
   1464830,
   3420.0015691999997,
   3426.516,
   212,
   72078,
   54672,
   901589,
   806989
  ],
  [
   1490564,
   3480.0019982,
   3486.657,
   212,
   73398,
   55665,
   917622,
   821368
  ],
  [
   1516300,
   3540.0008175,
   3546.813,
   212,
   74668,
   56586,
   933344,
   835431
  ],
  [
   1542016,
   3600.0030242,
   3607.016,
   212,
   75995,
   57586,
   949281,
   849678
  ],
  [
   1567796,
   3660.00076,
   3667.219,
   212,
   77303,
   58559,
   965105,
   863854
  ],
  [
   1593536,
   3720.0020108999997,
   3727.406,
   212,
   78618,
   59540,
   981021,
   878033
  ],
  [
   1619284,
   3780.0018992,
   3787.641,
   212,
   79892,
   60498,
   997055,
   892279
  ],
  [
   1645040,
   3840.0020003,
   3847.704,
   212,
   81102,
   61440,
   1012922,
   906539
  ],
  [
   1670816,
   3900.0021555,
   3907.906,
   212,
   82341,
   62397,
   1028777,
   920693
  ],
  [
   1696576,
   3960.0030125,
   3968.094,
   212,
   83636,
   63352,
   1044549,
   934729
  ],
  [
   1722299,
   4020.0017745,
   4028.172,
   212,
   84913,
   64335,
   1060366,
   948927
  ],
  [
   1748055,
   4080.0018652,
   4088.234,
   212,
   86162,
   65281,
   1076255,
   963147
  ],
  [
   1773799,
   4140.0004343,
   4148.281,
   212,
   87408,
   66278,
   1092153,
   977451
  ],
  [
   1799531,
   4200.0013512,
   4208.407,
   212,
   88679,
   67226,
   1107971,
   991543
  ],
  [
   1825277,
   4260.0008323,
   4268.531,
   213,
   89973,
   68173,
   1123841,
   1005761
  ],
  [
   1851009,
   4320.0020619,
   4328.734,
   213,
   91225,
   69092,
   1139709,
   1019885
  ],
  [
   1876742,
   4380.0001733,
   4388.876,
   213,
   92468,
   70025,
   1155487,
   1033980
  ],
  [
   1902486,
   4440.0005843,
   4448.954,
   214,
   93718,
   70964,
   1171459,
   1048216
  ],
  [
   1928218,
   4500.0013567,
   4509.031,
   215,
   94941,
   71895,
   1187349,
   1062466
  ],
  [
   1953980,
   4560.0010755,
   4569.125,
   216,
   96175,
   72853,
   1203218,
   1076706
  ],
  [
   1979725,
   4620.0012186,
   4629.328,
   216,
   97497,
   73882,
   1219150,
   1090865
  ],
  [
   2005472,
   4680.004829099999,
   4689.468,
   217,
   98714,
   74825,
   1234872,
   1104842
  ],
  [
   2031209,
   4740.0011794,
   4749.547,
   217,
   99966,
   75808,
   1250744,
   1119001
  ],
  [
   2056944,
   4800.0044966000005,
   4809.547,
   218,
   101279,
   76794,
   1266564,
   1133180
  ],
  [
   2082563,
   4860.0017995,
   4869.594,
   218,
   102527,
   77716,
   1282249,
   1147156
  ],
  [
   2108310,
   4920.0009258,
   4929.735,
   219,
   103832,
   78691,
   1298163,
   1161329
  ],
  [
   2134019,
   4980.001719999999,
   4989.828,
   220,
   105067,
   79612,
   1314054,
   1175512
  ],
  [
   2159697,
   5040.001893299999,
   5050,
   220,
   106349,
   80587,
   1329950,
   1189684
  ],
  [
   2185424,
   5100.0054611,
   5110.187,
   221,
   107595,
   81545,
   1345801,
   1203873
  ],
  [
   2211166,
   5160.0017259999995,
   5170.437,
   222,
   108897,
   82528,
   1361672,
   1218023
  ],
  [
   2236878,
   5220.0019972,
   5230.547,
   222,
   110172,
   83492,
   1377645,
   1232330
  ],
  [
   2262549,
   5280.000416299999,
   5290.656,
   222,
   111441,
   84458,
   1393363,
   1246399
  ],
  [
   2288232,
   5340.001588499999,
   5350.828,
   223,
   112705,
   85397,
   1409242,
   1260634
  ],
  [
   2313937,
   5400.0014163999995,
   5410.859,
   224,
   113967,
   86348,
   1425062,
   1274814
  ],
  [
   2339616,
   5460.0020036,
   5470.89,
   225,
   115194,
   87293,
   1440624,
   1288783
  ],
  [
   2365280,
   5520.002837499999,
   5530.984,
   225,
   116508,
   88304,
   1456391,
   1302910
  ],
  [
   2390900,
   5580.001204300001,
   5591.188,
   226,
   117829,
   89288,
   1472243,
   1317118
  ],
  [
   2416601,
   5640.000731599999,
   5651.328,
   227,
   119048,
   90240,
   1488062,
   1331288
  ],
  [
   2442315,
   5700.0001035000005,
   5711.437,
   227,
   120236,
   91158,
   1503868,
   1345415
  ],
  [
   2468017,
   5760.0005604,
   5771.516,
   227,
   121512,
   92095,
   1519602,
   1359570
  ],
  [
   2493713,
   5820.000964,
   5831.625,
   228,
   122757,
   93083,
   1535408,
   1373706
  ],
  [
   2519440,
   5880.0029395,
   5891.813,
   229,
   124023,
   94079,
   1551203,
   1387767
  ],
  [
   2545150,
   5940.0004543000005,
   5952.078,
   229,
   125299,
   95070,
   1566964,
   1401831
  ],
  [
   2570876,
   6000.001546699999,
   6012.234,
   230,
   126513,
   95961,
   1582911,
   1416075
  ],
  [
   2596608,
   6060.0003103,
   6072.422,
   231,
   127777,
   96938,
   1598621,
   1430161
  ],
  [
   2622359,
   6120.0005947,
   6132.64,
   231,
   129055,
   97890,
   1614376,
   1444178
  ],
  [
   2648072,
   6180.001526499999,
   6192.828,
   232,
   130337,
   98833,
   1630140,
   1458220
  ],
  [
   2673766,
   6240.0010581999995,
   6252.985,
   233,
   131562,
   99790,
   1645995,
   1472413
  ],
  [
   2699482,
   6300.0015338,
   6313.094,
   234,
   132856,
   100777,
   1661777,
   1486524
  ],
  [
   2725184,
   6360.0031415,
   6373.297,
   234,
   134139,
   101777,
   1677806,
   1500903
  ],
  [
   2750915,
   6420.0009967,
   6433.469,
   234,
   135444,
   102758,
   1693560,
   1514981
  ],
  [
   2776637,
   6480.0019434000005,
   6493.578,
   235,
   136833,
   103815,
   1709513,
   1529313
  ],
  [
   2802353,
   6540.001032499999,
   6553.578,
   235,
   138036,
   104722,
   1725331,
   1543485
  ],
  [
   2828091,
   6600.000124300001,
   6613.626,
   236,
   139310,
   105708,
   1741171,
   1557693
  ],
  [
   2853792,
   6660.002448799999,
   6673.828,
   237,
   140556,
   106643,
   1756956,
   1571891
  ],
  [
   2879512,
   6720.0008283,
   6733.859,
   237,
   141815,
   107569,
   1772707,
   1585990
  ],
  [
   2905217,
   6780.0010892,
   6794.063,
   238,
   143095,
   108518,
   1788672,
   1600264
  ],
  [
   2930928,
   6840.0039554,
   6854.329,
   239,
   144395,
   109488,
   1804553,
   1614480
  ],
  [
   2956568,
   6900.0017809,
   6914.329,
   239,
   145710,
   110499,
   1820367,
   1628566
  ],
  [
   2979656,
   6960.0037039,
   6971.75,
   240,
   146871,
   111394,
   1834625,
   1641235
  ],
  [
   3005179,
   7020.001139499999,
   7031.969,
   240,
   148136,
   112358,
   1850268,
   1655278
  ],
  [
   3030876,
   7080.0016218,
   7092.219,
   241,
   149408,
   113296,
   1866062,
   1669437
  ],
  [
   3056580,
   7140.0003817,
   7152.5,
   241,
   150641,
   114248,
   1881727,
   1683467
  ],
  [
   3082279,
   7200.0019708,
   7212.594,
   242,
   151939,
   115257,
   1897531,
   1697559
  ],
  [
   3107971,
   7260.0013523,
   7272.75,
   243,
   153151,
   116164,
   1913313,
   1711741
  ],
  [
   3133703,
   7320.000389899999,
   7332.891,
   243,
   154453,
   117159,
   1929127,
   1725910
  ],
  [
   3159408,
   7380.0040687,
   7393.016,
   244,
   155730,
   118136,
   1944953,
   1740094
  ],
  [
   3185117,
   7440.0018893999995,
   7453.234,
   244,
   157011,
   119122,
   1960804,
   1754235
  ],
  [
   3210723,
   7500.0007943,
   7513.406,
   245,
   158222,
   120038,
   1976542,
   1768208
  ],
  [
   3236445,
   7560.0005636999995,
   7573.5,
   246,
   159533,
   121036,
   1992423,
   1782400
  ],
  [
   3262158,
   7620.000405499999,
   7633.531,
   247,
   160846,
   122016,
   2008312,
   1796631
  ],
  [
   3287855,
   7680.0002158,
   7693.594,
   247,
   162107,
   122966,
   2024159,
   1810843
  ],
  [
   3313416,
   7740.0004761,
   7753.703,
   248,
   163409,
   123918,
   2039932,
   1825010
  ],
  [
   3339070,
   7800.0002755,
   7813.828,
   248,
   164654,
   124912,
   2055795,
   1839200
  ],
  [
   3364618,
   7860.0007209000005,
   7873.89,
   248,
   165905,
   125826,
   2071436,
   1853227
  ],
  [
   3390105,
   7920.0015237,
   7933.954,
   250,
   167190,
   126803,
   2087094,
   1867313
  ],
  [
   3415491,
   7980.0009739,
   7994.047,
   250,
   168469,
   127760,
   2102685,
   1881241
  ],
  [
   3441144,
   8040.0005813,
   8054.172,
   251,
   169705,
   128691,
   2118437,
   1895299
  ],
  [
   3466619,
   8100.0013223000005,
   8114.266,
   252,
   170999,
   129657,
   2134254,
   1909411
  ],
  [
   3491673,
   8160.0006195999995,
   8174.375,
   252,
   172294,
   130602,
   2149649,
   1923210
  ],
  [
   3516536,
   8220.0005547,
   8234.516,
   253,
   173479,
   131490,
   2164899,
   1936850
  ],
  [
   3541680,
   8280.0049547,
   8294.609,
   253,
   174677,
   132389,
   2180396,
   1950712
  ],
  [
   3566636,
   8340.001122399999,
   8354.751,
   254,
   175983,
   133376,
   2195731,
   1964532
  ],
  [
   3592119,
   8400.0001645,
   8414.797,
   255,
   177212,
   134317,
   2211347,
   1978438
  ],
  [
   3615644,
   8460.003001000001,
   8474.797,
   255,
   178361,
   135171,
   2225808,
   1991465
  ],
  [
   3639170,
   8520.0005926,
   8534.391,
   255,
   179506,
   136028,
   2240271,
   2004410
  ],
  [
   3658920,
   8580.0018641,
   8592.703,
   256,
   180490,
   136768,
   2252335,
   2015169
  ],
  [
   3678655,
   8640.0002942,
   8650.656,
   256,
   181409,
   137489,
   2264539,
   2026102
  ],
  [
   3696819,
   8700.003615900001,
   8709.062,
   256,
   182307,
   138177,
   2275624,
   2036008
  ],
  [
   3713634,
   8760.000382199998,
   8766.14,
   257,
   183121,
   138778,
   2285987,
   2045319
  ],
  [
   3732188,
   8820.0002146,
   8824.515,
   257,
   184027,
   139480,
   2297415,
   2055595
  ],
  [
   3751257,
   8880.0012663,
   8883.719,
   257,
   185020,
   140237,
   2309180,
   2066058
  ],
  [
   3770195,
   8940.0007238,
   8942.875,
   257,
   185952,
   140954,
   2320713,
   2076404
  ],
  [
   3788524,
   9000.0027783,
   9001.484,
   257,
   186875,
   141660,
   2331936,
   2086463
  ],
  [
   3807095,
   9060.0046062,
   9059.578,
   257,
   187815,
   142342,
   2343410,
   2096759
  ],
  [
   3825635,
   9120.001875599999,
   9118.328,
   257,
   188718,
   143011,
   2354762,
   2106911
  ],
  [
   3843717,
   9180.001518300001,
   9177.063,
   257,
   189651,
   143724,
   2365864,
   2116838
  ],
  [
   3861953,
   9240.0017984,
   9235.703,
   257,
   190520,
   144383,
   2377225,
   2126987
  ],
  [
   3880405,
   9300.0013532,
   9294.703,
   257,
   191444,
   145088,
   2388639,
   2137136
  ],
  [
   3897987,
   9360.002126599999,
   9353.25,
   257,
   192285,
   145738,
   2399289,
   2146740
  ],
  [
   3915472,
   9420.000780199998,
   9412.094,
   257,
   193179,
   146410,
   2410061,
   2156386
  ],
  [
   3933756,
   9480.002762299999,
   9470.828,
   257,
   194055,
   147073,
   2421344,
   2166532
  ],
  [
   3952184,
   9540.0024299,
   9529.36,
   257,
   194969,
   147758,
   2432770,
   2176710
  ],
  [
   3971744,
   9600.0016566,
   9588.531,
   257,
   195968,
   148496,
   2444760,
   2187396
  ],
  [
   3990026,
   9660.0002139,
   9646.532,
   257,
   196890,
   149167,
   2455977,
   2197475
  ],
  [
   4009798,
   9720.0000557,
   9704.594,
   257,
   197824,
   149869,
   2468011,
   2208324
  ],
  [
   4029010,
   9780.0017238,
   9763.203,
   257,
   198768,
   150602,
   2479861,
   2218961
  ],
  [
   4048728,
   9840.0001622,
   9822.469,
   257,
   199700,
   151299,
   2491985,
   2229729
  ],
  [
   4070153,
   9900.0028648,
   9881.562,
   257,
   200815,
   152103,
   2505285,
   2241623
  ],
  [
   4091632,
   9960.0024592,
   9940.344,
   257,
   201864,
   152919,
   2518508,
   2253456
  ],
  [
   4113502,
   10020.002221899998,
   9999.453,
   257,
   202891,
   153704,
   2531913,
   2265445
  ],
  [
   4135419,
   10080.000264900002,
   10058.438,
   257,
   203965,
   154514,
   2545326,
   2277448
  ],
  [
   4156997,
   10140.0002501,
   10117.438,
   257,
   205030,
   155325,
   2558615,
   2289338
  ],
  [
   4179120,
   10200.004670299999,
   10176.672,
   257,
   206122,
   156116,
   2572270,
   2301584
  ],
  [
   4201247,
   10260.001923,
   10236.125,
   257,
   207180,
   156902,
   2585919,
   2313744
  ],
  [
   4223488,
   10320.0039619,
   10295.563,
   257,
   208272,
   157733,
   2599653,
   2326000
  ],
  [
   4245622,
   10380.001895500001,
   10355.063,
   257,
   209351,
   158552,
   2613304,
   2338171
  ],
  [
   4267838,
   10440.0009603,
   10414.219,
   257,
   210477,
   159435,
   2627020,
   2350381
  ],
  [
   4290061,
   10500.001929099999,
   10473.454,
   257,
   211629,
   160321,
   2640639,
   2362582
  ],
  [
   4312329,
   10560.0023022,
   10532.625,
   257,
   212753,
   161176,
   2654351,
   2374887
  ],
  [
   4334593,
   10620.0009594,
   10591.797,
   257,
   213832,
   162005,
   2667992,
   2387040
  ],
  [
   4356803,
   10680.0013158,
   10650.906,
   257,
   214838,
   162768,
   2681691,
   2399285
  ],
  [
   4379051,
   10740.001659399999,
   10710.39,
   257,
   215945,
   163579,
   2695369,
   2411511
  ],
  [
   4401270,
   10800.0015936,
   10769.453,
   257,
   217019,
   164398,
   2709103,
   2423788
  ],
  [
   4423576,
   10860.0010979,
   10829,
   257,
   218106,
   165200,
   2722805,
   2436016
  ],
  [
   4447480,
   10920.0018752,
   10888.672,
   257,
   219300,
   166068,
   2737524,
   2449136
  ],
  [
   4471760,
   10980.002734400001,
   10948.626,
   257,
   220526,
   166980,
   2752340,
   2462364
  ],
  [
   4492391,
   11040.0024772,
   11007.704,
   257,
   221592,
   167809,
   2765103,
   2473796
  ],
  [
   4512975,
   11100.003025900001,
   11067.234,
   257,
   222614,
   168615,
   2777722,
   2485125
  ],
  [
   4533931,
   11160.0028036,
   11126.657,
   257,
   223664,
   169410,
   2790571,
   2496617
  ],
  [
   4555287,
   11220.0006207,
   11186.125,
   257,
   224737,
   170228,
   2803714,
   2508333
  ],
  [
   4576624,
   11280.0001257,
   11245.579,
   257,
   225798,
   171056,
   2816890,
   2520142
  ],
  [
   4598522,
   11340.000730900001,
   11305.125,
   257,
   226826,
   171821,
   2830388,
   2532135
  ],
  [
   4620601,
   11400.001984999999,
   11364.578,
   257,
   227920,
   172629,
   2843960,
   2544267
  ],
  [
   4642833,
   11460.0019223,
   11424.359,
   257,
   229027,
   173414,
   2857509,
   2556463
  ],
  [
   4664722,
   11520.000512499999,
   11484.016,
   257,
   230104,
   174277,
   2870865,
   2568464
  ],
  [
   4686889,
   11580.0019258,
   11543.547,
   257,
   231211,
   175123,
   2884471,
   2580620
  ],
  [
   4709007,
   11640.000102499998,
   11603.125,
   257,
   232257,
   175941,
   2898111,
   2592762
  ],
  [
   4731190,
   11700.0015033,
   11662.953,
   257,
   233374,
   176805,
   2911713,
   2604838
  ],
  [
   4753340,
   11760.002362199999,
   11722.672,
   257,
   234486,
   177661,
   2925402,
   2617101
  ],
  [
   4775449,
   11820.0008974,
   11782.485,
   257,
   235549,
   178427,
   2938987,
   2629256
  ],
  [
   4797572,
   11880.0003776,
   11842.235,
   257,
   236587,
   179206,
   2952532,
   2641380
  ],
  [
   4819880,
   11940.002935100001,
   11902.172,
   257,
   237693,
   180070,
   2966252,
   2653567
  ],
  [
   4842137,
   12000.0004869,
   11961.86,
   257,
   238748,
   180868,
   2980007,
   2665847
  ],
  [
   4864369,
   12060.0011241,
   12021.828,
   257,
   239856,
   181718,
   2993585,
   2677960
  ],
  [
   4886597,
   12120.0019784,
   12081.531,
   257,
   240971,
   182581,
   3007420,
   2690335
  ],
  [
   4908831,
   12180.0024344,
   12141.297,
   257,
   242101,
   183421,
   3021031,
   2702466
  ],
  [
   4931085,
   12240.0017796,
   12201.062,
   257,
   243161,
   184236,
   3034781,
   2714893
  ],
  [
   4953308,
   12300.000904999999,
   12260.641,
   257,
   244245,
   185073,
   3048515,
   2727112
  ],
  [
   4975458,
   12360.0007481,
   12320.141,
   257,
   245402,
   185932,
   3062139,
   2739257
  ],
  [
   4997623,
   12420.001838099999,
   12379.969,
   257,
   246544,
   186781,
   3075903,
   2751570
  ],
  [
   5019741,
   12480.000445900001,
   12439.484,
   257,
   247682,
   187629,
   3089544,
   2763737
  ],
  [
   5041924,
   12540.0015431,
   12499.234,
   257,
   248810,
   188449,
   3103058,
   2775825
  ],
  [
   5064087,
   12600.0028403,
   12558.891,
   257,
   249884,
   189240,
   3116707,
   2788024
  ],
  [
   5086288,
   12660.0057707,
   12618.641,
   257,
   250969,
   190071,
   3130295,
   2800175
  ],
  [
   5108443,
   12720.000522600001,
   12678.375,
   257,
   252059,
   190890,
   3143989,
   2812385
  ],
  [
   5130559,
   12780.001285,
   12737.985,
   257,
   253111,
   191682,
   3157642,
   2824629
  ],
  [
   5152698,
   12840.0018704,
   12797.547,
   257,
   254231,
   192546,
   3171276,
   2836810
  ],
  [
   5174936,
   12900.0001432,
   12857.078,
   257,
   255344,
   193386,
   3184933,
   2849069
  ],
  [
   5197110,
   12960.002081800001,
   12916.859,
   257,
   256412,
   194208,
   3198622,
   2861321
  ],
  [
   5219196,
   13020.0008843,
   12976.625,
   257,
   257514,
   195042,
   3212217,
   2873497
  ],
  [
   5241313,
   13080.0004309,
   13036.406,
   257,
   258595,
   195879,
   3225828,
   2885694
  ],
  [
   5263418,
   13140.0015959,
   13096.172,
   257,
   259672,
   196687,
   3239423,
   2897818
  ],
  [
   5285585,
   13200.0011671,
   13156.047,
   257,
   260746,
   197522,
   3253030,
   2910046
  ],
  [
   5307772,
   13260.0033385,
   13215.829,
   257,
   261870,
   198410,
   3266590,
   2922245
  ],
  [
   5329924,
   13320.0004004,
   13275.515,
   257,
   262950,
   199220,
   3280169,
   2934327
  ],
  [
   5352048,
   13380.0026149,
   13335.344,
   257,
   264008,
   200008,
   3293749,
   2946478
  ],
  [
   5374240,
   13440.0008462,
   13394.969,
   257,
   265086,
   200837,
   3307338,
   2958612
  ],
  [
   5396857,
   13500.0006571,
   13454.86,
   257,
   266199,
   201660,
   3321226,
   2971120
  ],
  [
   5419665,
   13560.001017999999,
   13514.562,
   257,
   267329,
   202516,
   3335353,
   2983743
  ],
  [
   5442510,
   13620.0026185,
   13574.391,
   257,
   268470,
   203394,
   3349430,
   2996274
  ],
  [
   5465187,
   13680.001199999999,
   13634.141,
   257,
   269571,
   204225,
   3363311,
   3008696
  ],
  [
   5487583,
   13740.0007635,
   13693.781,
   257,
   270660,
   205031,
   3377095,
   3021092
  ],
  [
   5509932,
   13800.001277000001,
   13753.313,
   257,
   271775,
   205882,
   3391045,
   3033587
  ],
  [
   5532404,
   13860.001543400002,
   13812.906,
   257,
   272894,
   206756,
   3404930,
   3045980
  ],
  [
   5555133,
   13920.0003786,
   13872.672,
   257,
   273992,
   207568,
   3418930,
   3058399
  ],
  [
   5577607,
   13980.0015877,
   13932.141,
   257,
   275114,
   208418,
   3432776,
   3070853
  ],
  [
   5600392,
   14040.001553,
   13991.938,
   257,
   276268,
   209319,
   3446700,
   3083228
  ],
  [
   5623117,
   14100.0019617,
   14051.781,
   257,
   277388,
   210167,
   3460748,
   3095850
  ],
  [
   5645971,
   14160.000648199999,
   14111.563,
   257,
   278568,
   211053,
   3474865,
   3108544
  ],
  [
   5668806,
   14220.0023649,
   14171.359,
   257,
   279714,
   211918,
   3488962,
   3121198
  ],
  [
   5691687,
   14280.0015529,
   14231.297,
   257,
   280854,
   212755,
   3503004,
   3133753
  ],
  [
   5714476,
   14340.0005504,
   14291.016,
   257,
   282016,
   213640,
   3517130,
   3146363
  ],
  [
   5736740,
   14400.0007269,
   14350.61,
   257,
   283093,
   214461,
   3530717,
   3158554
  ],
  [
   5759610,
   14460.000963199998,
   14410.407,
   257,
   284253,
   215372,
   3544589,
   3171068
  ],
  [
   5782452,
   14520.00195,
   14470.203,
   257,
   285352,
   216243,
   3558710,
   3183609
  ],
  [
   5805457,
   14580.000723699999,
   14529.984,
   257,
   286444,
   217104,
   3572880,
   3196311
  ],
  [
   5828453,
   14640.0009879,
   14589.718,
   257,
   287635,
   218043,
   3587089,
   3209083
  ],
  [
   5851279,
   14700.0021786,
   14649.422,
   257,
   288731,
   218860,
   3601143,
   3221575
  ],
  [
   5874190,
   14760.001012499999,
   14709.328,
   257,
   289871,
   219739,
   3615283,
   3234302
  ],
  [
   5897122,
   14820.0006422,
   14769.032,
   257,
   291055,
   220659,
   3629473,
   3247026
  ],
  [
   5920032,
   14880.0004931,
   14828.828,
   257,
   292200,
   221536,
   3643579,
   3259678
  ],
  [
   5943008,
   14940.0036366,
   14888.626,
   257,
   293363,
   222433,
   3657731,
   3272300
  ],
  [
   5965937,
   15000.001287699999,
   14948.453,
   257,
   294518,
   223341,
   3671838,
   3284905
  ],
  [
   5988830,
   15060.000570699998,
   15008.312,
   257,
   295698,
   224219,
   3685858,
   3297374
  ],
  [
   6011765,
   15120.0005709,
   15068.078,
   257,
   296796,
   225113,
   3700035,
   3310061
  ],
  [
   6034744,
   15180.001149599999,
   15127.968,
   257,
   297912,
   225927,
   3714112,
   3322644
  ],
  [
   6057712,
   15240.002660499998,
   15187.766,
   257,
   299047,
   226797,
   3728288,
   3335216
  ],
  [
   6080689,
   15300.0007995,
   15247.625,
   257,
   300173,
   227659,
   3742460,
   3347854
  ],
  [
   6103648,
   15360.000512,
   15307.5,
   257,
   301312,
   228506,
   3756582,
   3360436
  ],
  [
   6126667,
   15420.0020668,
   15367.266,
   257,
   302408,
   229335,
   3770800,
   3373143
  ],
  [
   6149532,
   15480.0014503,
   15427.047,
   257,
   303543,
   230210,
   3784931,
   3385797
  ],
  [
   6172496,
   15540.0037318,
   15486.907,
   257,
   304643,
   231037,
   3798991,
   3398441
  ],
  [
   6195451,
   15600.002077500001,
   15546.782,
   257,
   305818,
   231902,
   3813048,
   3411080
  ],
  [
   6218523,
   15660.000745899999,
   15606.437,
   257,
   306949,
   232763,
   3827164,
   3423752
  ],
  [
   6241483,
   15720.001704600001,
   15666.297,
   257,
   308077,
   233641,
   3841279,
   3436353
  ],
  [
   6264419,
   15780.000833799999,
   15726.172,
   257,
   309209,
   234512,
   3855482,
   3449118
  ],
  [
   6287368,
   15840.0020616,
   15785.938,
   257,
   310336,
   235358,
   3869657,
   3461829
  ],
  [
   6310334,
   15900.0015832,
   15845.766,
   257,
   311502,
   236255,
   3883705,
   3474449
  ],
  [
   6333232,
   15960.0024969,
   15905.547,
   257,
   312664,
   237146,
   3897685,
   3486982
  ],
  [
   6356207,
   16020.001241799999,
   15965.391,
   257,
   313838,
   238051,
   3911721,
   3499609
  ],
  [
   6379020,
   16080.0003306,
   16025.204,
   257,
   314963,
   238890,
   3925767,
   3512175
  ],
  [
   6401862,
   16140.002189300001,
   16085,
   257,
   316091,
   239753,
   3939966,
   3524807
  ],
  [
   6424783,
   16200.0010212,
   16144.735,
   257,
   317200,
   240586,
   3954016,
   3537334
  ],
  [
   6447649,
   16260.0001672,
   16204.516,
   257,
   318335,
   241435,
   3968038,
   3549787
  ],
  [
   6470544,
   16320.0048114,
   16264.391,
   257,
   319453,
   242277,
   3982149,
   3562440
  ],
  [
   6493424,
   16380.001274,
   16324.235,
   257,
   320548,
   243105,
   3996264,
   3575067
  ],
  [
   6516305,
   16440.0014587,
   16384,
   257,
   321616,
   243916,
   4010353,
   3587642
  ],
  [
   6539209,
   16500.0007621,
   16443.765,
   257,
   322718,
   244743,
   4024410,
   3600222
  ],
  [
   6562109,
   16560.0007755,
   16503.672,
   257,
   323859,
   245624,
   4038531,
   3612849
  ],
  [
   6584987,
   16620.0021261,
   16563.36,
   257,
   324985,
   246466,
   4052543,
   3625309
  ],
  [
   6607847,
   16680.000349500002,
   16623.266,
   257,
   326136,
   247319,
   4066572,
   3637943
  ],
  [
   6630734,
   16740.0014983,
   16683.11,
   257,
   327317,
   248210,
   4080715,
   3650558
  ],
  [
   6653595,
   16800.0022594,
   16743,
   257,
   328492,
   249070,
   4094774,
   3663266
  ],
  [
   6676540,
   16860.0020845,
   16802.797,
   257,
   329613,
   249916,
   4108875,
   3675900
  ],
  [
   6699452,
   16920.0004783,
   16862.515,
   257,
   330755,
   250816,
   4123115,
   3688612
  ],
  [
   6722322,
   16980.0010362,
   16922.234,
   257,
   331904,
   251656,
   4137192,
   3701210
  ],
  [
   6745147,
   17040.000888799997,
   16981.907,
   257,
   333034,
   252511,
   4151198,
   3713713
  ],
  [
   6768025,
   17100.0005689,
   17041.781,
   257,
   334182,
   253381,
   4165309,
   3726358
  ],
  [
   6790837,
   17160.0022942,
   17101.422,
   257,
   335304,
   254260,
   4179448,
   3739027
  ],
  [
   6813770,
   17220.0015808,
   17161.265,
   257,
   336464,
   255146,
   4193493,
   3751717
  ],
  [
   6836685,
   17280.0017451,
   17221.047,
   257,
   337645,
   256054,
   4207559,
   3764277
  ],
  [
   6859669,
   17340.000941799997,
   17280.937,
   257,
   338738,
   256900,
   4221694,
   3776975
  ],
  [
   6882589,
   17400.002111,
   17340.828,
   257,
   339873,
   257747,
   4235893,
   3789674
  ],
  [
   6905467,
   17460.0018701,
   17400.61,
   257,
   340984,
   258607,
   4250004,
   3802333
  ],
  [
   6928442,
   17520.002071199997,
   17460.5,
   257,
   342069,
   259406,
   4264101,
   3815039
  ],
  [
   6951326,
   17580.0013655,
   17520.375,
   257,
   343183,
   260253,
   4278260,
   3827692
  ],
  [
   6974199,
   17640.0009938,
   17580.266,
   257,
   344301,
   261100,
   4292275,
   3840309
  ],
  [
   6997102,
   17700.000101799997,
   17639.906,
   257,
   345408,
   261944,
   4306165,
   3852711
  ],
  [
   7019931,
   17760.0002624,
   17699.703,
   257,
   346454,
   262737,
   4320329,
   3865366
  ],
  [
   7042892,
   17820.0010897,
   17759.5,
   257,
   347630,
   263622,
   4334476,
   3878017
  ],
  [
   7065856,
   17880.0051956,
   17819.343,
   257,
   348721,
   264485,
   4348494,
   3890526
  ],
  [
   7088722,
   17940.002109499997,
   17879.047,
   257,
   349856,
   265317,
   4362572,
   3903124
  ],
  [
   7111440,
   18000.0067663,
   17938.641,
   257,
   350957,
   266135,
   4376622,
   3915636
  ],
  [
   7134254,
   18060.0005414,
   17998.407,
   257,
   352087,
   266999,
   4390603,
   3928197
  ],
  [
   7157039,
   18120.0008041,
   18058.109,
   257,
   353216,
   267870,
   4404600,
   3940643
  ],
  [
   7179936,
   18180.002642900003,
   18118.016,
   257,
   354325,
   268704,
   4418816,
   3953400
  ],
  [
   7202743,
   18240.001235599997,
   18177.781,
   257,
   355525,
   269642,
   4432896,
   3966065
  ],
  [
   7225583,
   18300.001207100002,
   18237.703,
   257,
   356636,
   270490,
   4446930,
   3978617
  ],
  [
   7248461,
   18360.000798,
   18297.515,
   257,
   357747,
   271337,
   4461058,
   3991330
  ],
  [
   7271343,
   18420.0006187,
   18357.188,
   257,
   358837,
   272151,
   4475197,
   4003994
  ],
  [
   7294256,
   18480.0007209,
   18417.093,
   257,
   360037,
   273067,
   4489386,
   4016647
  ],
  [
   7317153,
   18540.000550999997,
   18476.844,
   257,
   361120,
   273877,
   4503452,
   4029210
  ],
  [
   7339919,
   18600.001401,
   18536.562,
   257,
   362244,
   274734,
   4517500,
   4041801
  ],
  [
   7362728,
   18660.0018495,
   18596.438,
   257,
   363405,
   275673,
   4531559,
   4054454
  ],
  [
   7385513,
   18720.0018101,
   18656.125,
   257,
   364555,
   276529,
   4545627,
   4067002
  ],
  [
   7408352,
   18780.0027027,
   18715.844,
   257,
   365706,
   277405,
   4559668,
   4079579
  ],
  [
   7431120,
   18840.001508499998,
   18775.531,
   257,
   366895,
   278299,
   4573611,
   4092047
  ],
  [
   7453938,
   18900.001454999998,
   18835.234,
   257,
   367979,
   279129,
   4587621,
   4104589
  ],
  [
   7476714,
   18960.0019906,
   18895.015,
   257,
   369053,
   279969,
   4601676,
   4117157
  ],
  [
   7499582,
   19020.002152600002,
   18954.719,
   257,
   370209,
   280834,
   4615699,
   4129696
  ],
  [
   7522524,
   19080.002299699998,
   19014.75,
   257,
   371325,
   281656,
   4629785,
   4142261
  ],
  [
   7543760,
   19140.0013372,
   19073.953,
   257,
   372377,
   282486,
   4642776,
   4153874
  ],
  [
   7564674,
   19200.0007537,
   19133.453,
   257,
   373358,
   283230,
   4655580,
   4165351
  ],
  [
   7585878,
   19260.0014324,
   19193.078,
   257,
   374382,
   284015,
   4668776,
   4177174
  ],
  [
   7606998,
   19320.0013937,
   19252.5,
   257,
   375387,
   284783,
   4681662,
   4188675
  ],
  [
   7628270,
   19380.0005797,
   19312.141,
   257,
   376422,
   285563,
   4694841,
   4200418
  ],
  [
   7649383,
   19440.0004162,
   19371.656,
   257,
   377495,
   286399,
   4707862,
   4212042
  ],
  [
   7670845,
   19500.0013765,
   19431.282,
   257,
   378531,
   287199,
   4721002,
   4223822
  ],
  [
   7692495,
   19560.001416400002,
   19490.625,
   257,
   379557,
   287962,
   4734542,
   4236033
  ],
  [
   7714001,
   19620.0016454,
   19550.282,
   257,
   380573,
   288745,
   4747820,
   4247892
  ],
  [
   7734873,
   19680.000303,
   19609.422,
   257,
   381621,
   289502,
   4760613,
   4259434
  ],
  [
   7756476,
   19740.0017376,
   19668.906,
   257,
   382660,
   290298,
   4773909,
   4271250
  ],
  [
   7778058,
   19800.0022351,
   19728.407,
   257,
   383769,
   291141,
   4787287,
   4283131
  ],
  [
   7800686,
   19860.002193599998,
   19788.125,
   257,
   384986,
   292043,
   4801264,
   4295672
  ],
  [
   7824044,
   19920.0027839,
   19847.75,
   257,
   386167,
   292929,
   4815743,
   4308603
  ],
  [
   7848110,
   19980.0001243,
   19907.36,
   257,
   387404,
   293836,
   4830739,
   4322057
  ],
  [
   7869599,
   20040.0005851,
   19966.766,
   257,
   388466,
   294627,
   4843911,
   4333865
  ],
  [
   7891741,
   20100.0020689,
   20026.344,
   257,
   389574,
   295487,
   4857471,
   4346047
  ],
  [
   7913275,
   20160.002356399997,
   20085.938,
   257,
   390635,
   296301,
   4870798,
   4357935
  ],
  [
   7934252,
   20220.0022593,
   20145.406,
   257,
   391692,
   297084,
   4883837,
   4369560
  ],
  [
   7955905,
   20280.0000441,
   20204.922,
   257,
   392782,
   297906,
   4897182,
   4381565
  ],
  [
   7977687,
   20340.0019489,
   20264.422,
   257,
   393925,
   298781,
   4910762,
   4393702
  ],
  [
   7998770,
   20400.002684500003,
   20323.75,
   257,
   394917,
   299544,
   4923601,
   4405221
  ],
  [
   8020229,
   20460.0012394,
   20383.39,
   257,
   396055,
   300375,
   4936864,
   4417153
  ],
  [
   8042078,
   20520.0022971,
   20442.953,
   257,
   397096,
   301213,
   4950198,
   4429224
  ],
  [
   8064149,
   20580.0005125,
   20502.516,
   257,
   398194,
   302018,
   4963817,
   4441465
  ],
  [
   8085503,
   20640.002095199998,
   20561.782,
   257,
   399230,
   302817,
   4976876,
   4453190
  ],
  [
   8107155,
   20700.000394400002,
   20621.25,
   257,
   400259,
   303603,
   4990090,
   4465011
  ],
  [
   8129735,
   20760.000891,
   20680.844,
   257,
   401340,
   304403,
   5003926,
   4477448
  ],
  [
   8152426,
   20820.0026137,
   20740.454,
   257,
   402425,
   305228,
   5017834,
   4489971
  ],
  [
   8174964,
   20880.000291099997,
   20800.188,
   257,
   403558,
   306075,
   5031723,
   4502356
  ],
  [
   8197509,
   20940.003031599997,
   20859.875,
   257,
   404688,
   306904,
   5045577,
   4514826
  ],
  [
   8220382,
   21000.001327399998,
   20919.563,
   257,
   405820,
   307748,
   5059718,
   4527538
  ],
  [
   8243216,
   21060.0034925,
   20979.125,
   257,
   406947,
   308612,
   5073890,
   4540231
  ],
  [
   8266274,
   21120.0008446,
   21038.891,
   257,
   408099,
   309495,
   5088161,
   4553032
  ],
  [
   8288816,
   21180.004137400003,
   21098.61,
   257,
   409222,
   310360,
   5102006,
   4565380
  ],
  [
   8311572,
   21240.0004025,
   21158.109,
   257,
   410319,
   311177,
   5115998,
   4577951
  ],
  [
   8333853,
   21300.0000793,
   21217.797,
   257,
   411441,
   312027,
   5129514,
   4590196
  ],
  [
   8356179,
   21360.0003039,
   21277.328,
   257,
   412528,
   312856,
   5143193,
   4602461
  ],
  [
   8379062,
   21420.001377599998,
   21337.016,
   257,
   413657,
   313713,
   5157224,
   4615035
  ],
  [
   8402042,
   21480.0015662,
   21396.688,
   257,
   414820,
   314591,
   5171415,
   4627753
  ],
  [
   8425372,
   21540.001624200002,
   21456.422,
   257,
   415971,
   315430,
   5185749,
   4640574
  ],
  [
   8448332,
   21600.0016258,
   21516.109,
   257,
   417073,
   316307,
   5199869,
   4653221
  ],
  [
   8470821,
   21660.0005655,
   21575.734,
   257,
   418173,
   317171,
   5213719,
   4665544
  ],
  [
   8493569,
   21720.0003066,
   21635.578,
   257,
   419300,
   318037,
   5227743,
   4678113
  ],
  [
   8516453,
   21780.0006952,
   21695.25,
   257,
   420486,
   318929,
   5241802,
   4690764
  ],
  [
   8539240,
   21840.002222199997,
   21755.016,
   257,
   421661,
   319834,
   5255912,
   4703413
  ],
  [
   8563046,
   21900.0030743,
   21815.078,
   257,
   422812,
   320716,
   5270471,
   4716472
  ],
  [
   8586766,
   21960.0009844,
   21874.703,
   257,
   424008,
   321642,
   5285089,
   4729550
  ],
  [
   8609781,
   22020.000980700002,
   21934.501,
   257,
   425110,
   322486,
   5299182,
   4742110
  ],
  [
   8632442,
   22080.0020584,
   21994.281,
   257,
   426242,
   323306,
   5313118,
   4754526
  ],
  [
   8655299,
   22140.000259300003,
   22054.078,
   257,
   427399,
   324174,
   5327254,
   4767187
  ],
  [
   8678064,
   22200.0028675,
   22113.75,
   257,
   428557,
   325055,
   5341285,
   4779738
  ],
  [
   8701162,
   22260.000361699997,
   22173.579,
   257,
   429702,
   325886,
   5355441,
   4792408
  ],
  [
   8725406,
   22320.0005594,
   22233.406,
   257,
   430934,
   326809,
   5370483,
   4805866
  ],
  [
   8748082,
   22380.0008517,
   22293.141,
   257,
   432097,
   327665,
   5384513,
   4818391
  ],
  [
   8771032,
   22440.0016226,
   22352.687,
   257,
   433209,
   328520,
   5398559,
   4831009
  ],
  [
   8793756,
   22500.0014867,
   22412.406,
   257,
   434364,
   329390,
   5412494,
   4843422
  ],
  [
   8816347,
   22560.0009111,
   22471.938,
   257,
   435481,
   330183,
   5426360,
   4855793
  ],
  [
   8839404,
   22620.0011922,
   22531.688,
   257,
   436626,
   331058,
   5440649,
   4868536
  ],
  [
   8862064,
   22680.0053883,
   22591.219,
   257,
   437705,
   331899,
   5454599,
   4880926
  ],
  [
   8885195,
   22740.000960700003,
   22651.063,
   257,
   438840,
   332777,
   5468805,
   4893612
  ],
  [
   8908725,
   22800.000335700002,
   22710.688,
   257,
   439979,
   333647,
   5483351,
   4906509
  ],
  [
   8931853,
   22860.000067200002,
   22770.313,
   257,
   441134,
   334487,
   5497609,
   4919291
  ],
  [
   8954745,
   22920.001543899998,
   22830.172,
   257,
   442254,
   335332,
   5511709,
   4931838
  ],
  [
   8977468,
   22980.000482900003,
   22889.938,
   257,
   443439,
   336215,
   5525781,
   4944518
  ],
  [
   9001219,
   23040.0019369,
   22949.797,
   257,
   444647,
   337124,
   5540454,
   4957629
  ],
  [
   9023627,
   23100.0004463,
   23009.547,
   257,
   445751,
   337938,
   5554246,
   4970033
  ],
  [
   9046299,
   23160.000322,
   23069.375,
   257,
   446912,
   338805,
   5568234,
   4982496
  ],
  [
   9068720,
   23220.001549399996,
   23129.031,
   257,
   448015,
   339635,
   5582197,
   4994919
  ],
  [
   9093526,
   23280.0014593,
   23188.985,
   257,
   449253,
   340565,
   5597412,
   5008622
  ],
  [
   9116448,
   23340.0003913,
   23248.578,
   257,
   450371,
   341419,
   5611619,
   5021297
  ],
  [
   9139823,
   23400.001895100002,
   23308.234,
   257,
   451509,
   342259,
   5625949,
   5034124
  ],
  [
   9162097,
   23460.003041,
   23367.907,
   257,
   452561,
   343067,
   5639702,
   5046368
  ],
  [
   9184813,
   23520.001880800002,
   23427.75,
   257,
   453579,
   343877,
   5653596,
   5058755
  ],
  [
   9206813,
   23580.0006906,
   23487.219,
   257,
   454671,
   344709,
   5667147,
   5070916
  ],
  [
   9229248,
   23640.0058739,
   23546.969,
   257,
   455830,
   345598,
   5680973,
   5083310
  ],
  [
   9253932,
   23700.0001775,
   23606.812,
   257,
   457047,
   346534,
   5696108,
   5096889
  ],
  [
   9278446,
   23760.0002461,
   23666.61,
   257,
   458263,
   347444,
   5711299,
   5110408
  ],
  [
   9303092,
   23820.001198600003,
   23726.313,
   257,
   459474,
   348388,
   5726419,
   5123952
  ],
  [
   9326277,
   23880.0014574,
   23786.156,
   257,
   460643,
   349258,
   5740554,
   5136692
  ],
  [
   9349712,
   23940.0009077,
   23845.719,
   257,
   461821,
   350161,
   5755072,
   5149577
  ],
  [
   9372099,
   24000.0020268,
   23905.313,
   257,
   462943,
   350993,
   5768893,
   5161994
  ],
  [
   9394356,
   24060.0019515,
   23964.906,
   257,
   464055,
   351845,
   5782622,
   5174333
  ],
  [
   9416624,
   24120.0000735,
   24024.641,
   257,
   465172,
   352681,
   5796296,
   5186599
  ],
  [
   9439217,
   24180.001047600002,
   24084.329,
   257,
   466304,
   353566,
   5810124,
   5199025
  ],
  [
   9461705,
   24240.0007223,
   24143.781,
   257,
   467421,
   354414,
   5823867,
   5211333
  ],
  [
   9484068,
   24300.0015723,
   24203.469,
   257,
   468548,
   355262,
   5837690,
   5223712
  ],
  [
   9506416,
   24360.003529100002,
   24262.953,
   257,
   469613,
   356079,
   5851499,
   5236128
  ],
  [
   9528757,
   24420.0022049,
   24322.86,
   257,
   470667,
   356898,
   5865247,
   5248357
  ],
  [
   9551034,
   24480.0008088,
   24382.516,
   257,
   471786,
   357797,
   5879134,
   5260811
  ],
  [
   9573325,
   24540.0016977,
   24442,
   257,
   472841,
   358632,
   5892709,
   5272966
  ],
  [
   9595513,
   24600.0007473,
   24501.672,
   257,
   474026,
   359483,
   5906270,
   5285034
  ],
  [
   9619242,
   24660.0003597,
   24561.328,
   257,
   475239,
   360394,
   5920870,
   5298148
  ],
  [
   9643892,
   24720.0003093,
   24621.125,
   257,
   476454,
   361325,
   5936074,
   5311688
  ],
  [
   9668466,
   24780.0013504,
   24680.609,
   257,
   477679,
   362273,
   5951191,
   5325135
  ],
  [
   9693348,
   24840.001377700002,
   24740.391,
   257,
   478983,
   363263,
   5966395,
   5338818
  ],
  [
   9718222,
   24900.0005692,
   24799.907,
   257,
   480199,
   364175,
   5981649,
   5352447
  ],
  [
   9742385,
   24960.000336399997,
   24859.562,
   257,
   481412,
   365096,
   5996507,
   5365845
  ],
  [
   9765447,
   25020.0020667,
   24919.016,
   257,
   482589,
   365983,
   6010548,
   5378487
  ],
  [
   9787903,
   25080.0011902,
   24978.297,
   257,
   483655,
   366796,
   6024297,
   5390797
  ],
  [
   9810800,
   25140.0006329,
   25037.219,
   257,
   484690,
   367570,
   6038279,
   5403271
  ],
  [
   9833451,
   25200.0005916,
   25096.453,
   257,
   485827,
   368455,
   6052212,
   5415727
  ],
  [
   9855322,
   25260.001076099998,
   25155.625,
   257,
   486908,
   369264,
   6065722,
   5427854
  ]
 ],
 "seven-hours": {
  "config": {
   "mode": "--seconds",
   "target": 25260,
   "first": 17000001,
   "strategies": [
    "sync",
    "spread",
    "bank",
    "both"
   ],
   "limitMv": 80,
   "stepPs": 20,
   "steps": 1024,
   "refineEvery": 16,
   "node": "v24.22.0",
   "source": {
    "src/network.mjs": "ec3d42ade379e7eca3289ce7d891de61e3f30878c60fb673f253dc40112bfafd",
    "src/pulse.mjs": "edaf66a44bda2a32ed8421e20d56b1107239268465ed3fa3c2de771164778a5a",
    "validation/endurance.mjs": "dcf2946cb5de4138de9012ff6238748d3d7209a4502c968399273ce8df5a4029"
   },
   "startUtc": "2026-12-22T05:59:50.676Z"
  },
  "draws": 9855322,
  "runs": 41885116,
  "steps": 45413318656,
  "fine": 615957,
  "seconds": 25260.0151108,
  "utc": "2026-12-22T13:00:50.696Z",
  "cpuSeconds": 25155.641,
  "rssMiB": 257,
  "peaks": {
   "kcl": 3.0020430585864233e-12,
   "kvl": 2.3650414959774935e-11,
   "energy": 1.930058277554102e-13,
   "chargeRelative": 7.650775509729759e-14,
   "dcDifference": 1.2434497875801753e-13
  },
  "pass": [
   486908,
   369264,
   6065722,
   5427854
  ],
  "rows": [
   {
    "strategy": "sync",
    "pass": 486908,
    "dcPass": 9855322,
    "peakSum": 1219622487.4129705,
    "worst": 402.4458427849287,
    "worstSeed": 21947132,
    "min": 43.37912614110395,
    "site": [
     3479365,
     2752492,
     1827517,
     1795948
    ],
    "hist": [
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     1,
     129,
     1553,
     8433,
     29292,
     72884,
     142737,
     231879,
     331156,
     425589,
     507500,
     573550,
     623935,
     657252,
     671014,
     667715,
     643604,
     604362,
     551979,
     492474,
     431915,
     372337,
     317595,
     269938,
     226281,
     189163,
     156651,
     130093,
     106078,
     86249,
     70318,
     56010,
     44802,
     35402,
     28523,
     22121,
     17197,
     13557,
     10404,
     7984,
     6130,
     4577,
     3682,
     2730,
     2031,
     1599,
     1277,
     932,
     678,
     507,
     383,
     282,
     858
    ],
    "finePass": 30568,
    "changed": 27,
    "maxDifference": 0.2669527446124107,
    "maxDifferenceSeed": 22693008
   },
   {
    "strategy": "spread",
    "pass": 369264,
    "dcPass": 9855322,
    "peakSum": 1217073768.5804727,
    "worst": 409.3763775225813,
    "worstSeed": 21947132,
    "min": 40.15319067822189,
    "site": [
     1772422,
     2308769,
     1757086,
     4017045
    ],
    "hist": [
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     4,
     51,
     757,
     4568,
     17525,
     48851,
     106909,
     190599,
     295514,
     407606,
     514203,
     603618,
     669354,
     708915,
     720603,
     709799,
     675172,
     624404,
     562520,
     495966,
     431015,
     367075,
     310468,
     260935,
     217207,
     179571,
     147606,
     119868,
     97508,
     78911,
     62765,
     50219,
     39534,
     30927,
     24417,
     19048,
     14614,
     11158,
     8562,
     6527,
     5016,
     3811,
     2831,
     2159,
     1699,
     1275,
     973,
     691,
     463,
     401,
     289,
     235,
     606
    ],
    "finePass": 23154,
    "changed": 27,
    "maxDifference": 0.448613708167386,
    "maxDifferenceSeed": 25114400
   },
   {
    "strategy": "bank",
    "pass": 6065722,
    "dcPass": 9855322,
    "peakSum": 763342421.8406137,
    "worst": 215.02218193313877,
    "worstSeed": 17412430,
    "min": 34.99444017833924,
    "site": [
     2578867,
     1730261,
     2902449,
     2643745
    ],
    "hist": [
     0,
     0,
     0,
     0,
     0,
     0,
     1,
     176,
     4221,
     38353,
     173390,
     481408,
     928761,
     1350598,
     1568344,
     1520470,
     1272947,
     945210,
     640183,
     399683,
     235485,
     132481,
     72234,
     39192,
     21657,
     12285,
     7190,
     4315,
     2643,
     1638,
     976,
     571,
     367,
     215,
     146,
     74,
     44,
     27,
     17,
     14,
     2,
     1,
     2,
     1,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0
    ],
    "finePass": 379511,
    "changed": 141,
    "maxDifference": 0.42099609020310425,
    "maxDifferenceSeed": 25429712
   },
   {
    "strategy": "both",
    "pass": 5427854,
    "dcPass": 9855322,
    "peakSum": 782674534.8404721,
    "worst": 222.73780275803466,
    "worstSeed": 20394884,
    "min": 32.412162256471575,
    "site": [
     1564330,
     1832267,
     1768012,
     4690713
    ],
    "hist": [
     0,
     0,
     0,
     0,
     0,
     0,
     2,
     182,
     3503,
     28161,
     126016,
     363837,
     743437,
     1163438,
     1462381,
     1536897,
     1388979,
     1097120,
     775223,
     499602,
     297981,
     166731,
     90739,
     48043,
     26341,
     14852,
     8612,
     5102,
     3126,
     1968,
     1136,
     757,
     462,
     281,
     167,
     102,
     65,
     36,
     17,
     11,
     7,
     0,
     2,
     4,
     2,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0,
     0
    ],
    "finePass": 339733,
    "changed": 216,
    "maxDifference": 0.6472954202718029,
    "maxDifferenceSeed": 26484832
   }
  ],
  "pairs": [
   {
    "x": 0,
    "y": 1,
    "neither": 9315662,
    "both": 316512,
    "onlyX": 170396,
    "onlyY": 52752,
    "worse": 4628543,
    "better": 5226779,
    "equal": 0,
    "maxIncrease": 93.32917962288619,
    "maxIncreaseSeed": 18334089,
    "maxDecrease": 62.01510435377875,
    "maxDecreaseSeed": 20750098,
    "firstRescue": 17000533,
    "firstRegression": 17000069
   },
   {
    "x": 0,
    "y": 2,
    "neither": 3783718,
    "both": 481026,
    "onlyX": 5882,
    "onlyY": 5584696,
    "worse": 62505,
    "better": 9792817,
    "equal": 0,
    "maxIncrease": 74.55971145802923,
    "maxIncreaseSeed": 25965652,
    "maxDecrease": 297.7114630699064,
    "maxDecreaseSeed": 21947132,
    "firstRescue": 17000001,
    "firstRegression": 17001382
   },
   {
    "x": 0,
    "y": 3,
    "neither": 4405130,
    "both": 464570,
    "onlyX": 22338,
    "onlyY": 4963284,
    "worse": 170849,
    "better": 9684473,
    "equal": 0,
    "maxIncrease": 83.52245156908548,
    "maxIncreaseSeed": 20897880,
    "maxDecrease": 290.8106810888969,
    "maxDecreaseSeed": 26259657,
    "firstRescue": 17000001,
    "firstRegression": 17000218
   },
   {
    "x": 1,
    "y": 3,
    "neither": 4423699,
    "both": 365495,
    "onlyX": 3769,
    "onlyY": 5062359,
    "worse": 58388,
    "better": 9796934,
    "equal": 0,
    "maxIncrease": 74.49008927274988,
    "maxIncreaseSeed": 19011821,
    "maxDecrease": 294.11725675264825,
    "maxDecreaseSeed": 21947132,
    "firstRescue": 17000001,
    "firstRegression": 17003490
   },
   {
    "x": 2,
    "y": 3,
    "neither": 3506079,
    "both": 5144333,
    "onlyX": 921389,
    "onlyY": 283521,
    "worse": 6350420,
    "better": 3504902,
    "equal": 0,
    "maxIncrease": 68.88357634550002,
    "maxIncreaseSeed": 20996672,
    "maxDecrease": 53.426215817223905,
    "maxDecreaseSeed": 26550424,
    "firstRescue": 17000022,
    "firstRegression": 17000018
   }
  ]
 }
}
