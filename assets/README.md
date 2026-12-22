# 资产讨论索引

每一行可以开一个独立对话。目录表示讨论范围，不代表首版必须制作。见 [玩法](../GAMEPLAY.md) 和 [阶段](../STATUS.md)。

复制给新 Agent 时替换路径即可。

> 在 ProjectJet 中只讨论 assets/j35/cockpit/controls。先读根目录 AGENTS.md、STATUS.md、本索引和该目录 README.md，结合 GAMEPLAY.md 已确认约束，从本话题的未决问题开始。把结论和待协调事项只写回本目录，暂不建模。

| 入口 | 负责范围 |
|---|---|
| [歼-35 外形](j35/airframe/README.md) | 机身、机翼、舵面、座舱外缘和僚机复用模型 |
| [座舱空间与视野](j35/cockpit/layout/README.md) | 驾驶员眼位、舱内结构、面板分区、座舱盖及开合空间 |
| [座舱按钮与拉杆](j35/cockpit/controls/README.md) | 可点击件、脚本操纵件、活动轴、命中区与反馈事件 |
| [仪表和显示](j35/cockpit/displays/README.md) | 屏幕、指示灯、平视显示与通电反馈，不定义物理算法 |
| [起落架与舱门](j35/landing-gear/README.md) | 轮组、减震、收放、机侧牵引连接部件 |
| [发动机外观](j35/propulsion/README.md) | 进气道可见面、喷口结构与形变，不含尾流特效 |
| [福建舰舰体](fujian/hull/README.md) | 舰体总体轮廓、甲板外缘基准、舷侧、水线与远景 |
| [飞行甲板](fujian/deck/README.md) | 铺面、标线、系留点和静态甲板设施，预留弹射装置区域 |
| [舰岛与上层设施](fujian/island/README.md) | 舰岛外观、天线和可见上层结构 |
| [电磁弹射装置](fujian/catapult/README.md) | 甲板侧可见轨道、连接件与相关活动设施，不负责飞机动力学 |
| [海面与舰船尾迹](world/ocean/README.md) | 海面、浪花、舰艏破浪和尾迹 |
| [天空、云层与光照](world/sky/README.md) | 时段、天气、云层、大气、环境光与全局视觉参考 |
| [甲板地勤](people/deck-crew/README.md) | 地勤角色外观、有限动作和信号可读性 |
| [飞行员可见部分](people/pilot/README.md) | 座舱内可见身体与僚机驾驶员，是否制作待定，不含登机 |
| [局部视觉特效](effects/README.md) | 尾流、热扭曲等局部效果，海浪归海面，云雾归天空 |
| [声音与无线电](audio/README.md) | 环境、机械、发动机、舱盖隔音和语音提示 |

## 如何交接

涉及光照、材质或天气时先读 [共享场景预设](world/README.md)。首版只做晴朗正午。

- 一次对话认领一个叶目录。跨目录需求写到本地「待协调」，列出对方路径、需要的输入和影响。由路线规划者汇总冲突并更新公共决定。不同话题无需互相等待才能讨论。
- 当前只讨论与记录。P2 再补 SPEC.md、REFERENCES.md、范围和预算，P3 按需添加 source/、generator/、tests/、previews/、REPORT.md。大文件先记来源和本地位置，未确认可分发前不纳入发布包。
- 共享尺寸、挂点、事件暂未确认时标为假设。歼-35 机内允许原创设计。灰盒不依赖完整人物动画。僚机复用主机模型作为建议，编队轨迹归玩法与物理。全局下载预算按完整试玩合计。
- 多个 Agent 同时写入时，各自只提交自己目录中的文件，避免全量暂存、切换共享工作区分支或覆盖他人改动。
