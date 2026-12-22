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
  "startUtc": "2026-12-22T06:23:20.147369+00:00",
  "utc": "2026-12-22T06:23:23.083535+00:00",
  "seconds": 2.9333043000006,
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
   "rtl/diegrid_guard.v": "4fd4bf2fd5729698db4f1c7aeaf5fd81802ed9b1805369b18c5163576e966dbe",
   "rtl/guard_tb.sv": "adb348b7c5855829d173797ae120e3525de1a4e382494b348b2d0a7bb4ba295c",
   "rtl/guard_formal.sv": "43ab4ad122dcca1f7072554d230e43ba2f11f01a83b21947133905cace1a9939",
   "tests/guard.test.mjs": "5eb9fc92ca22c140f4a2c044c00fa8623623112bb2fd6a9f379b5d0e3123ff86",
   "validation/guard.py": "2a2ca00d62039ba8c500fceb24f6a028335a71671d3bb9a37987df0ac27cf8ca",
   "docs/guard.md": "594384306244a5a5c8a0c56412403ea539bc88f7f3c52dc7c621146990ff52ad"
  },
  "seed": 17017,
  "vectors": 4096,
  "cyclesCompared": 4096,
  "pythonMismatch": 0,
  "rtlMismatch": 0,
  "proof": {
   "engine": "yowasp-yosys sat",
   "bound": 12,
   "passed": true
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
   "validation/device.mjs": "e22bf7b253919b8c41f62ea5e56a5a8435fe38c83d31b6c8662f9f92e47bb898",
   "rtl/diegrid_guard.v": "4fd4bf2fd5729698db4f1c7aeaf5fd81802ed9b1805369b18c5163576e966dbe",
   "rtl/guard_tb.sv": "adb348b7c5855829d173797ae120e3525de1a4e382494b348b2d0a7bb4ba295c"
  },
  "startUtc": "2026-12-22T07:57:01.641Z",
  "utc": "2026-12-22T07:57:03.166Z",
  "seconds": 1.5249537,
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
 }
}
