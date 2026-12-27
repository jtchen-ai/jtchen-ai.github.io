/* ==========================================================================
   Jingtang Chen — Structured Publications, Competitions & Capabilities Data
   Strictly grounded in verified CV, resume, PMLR, and GitHub records.
   ========================================================================== */

window.PROFILE_DATA = {
  publications: [
    {
      id: "adascope",
      categories: ["first", "vision-rl"],
      firstAuthor: true,
      accepted: false,
      venueEn: "Submitting to IEEE TGRS",
      venueZh: "投稿 IEEE TGRS",
      roleEn: "First Author",
      roleZh: "第一作者",
      title: "AdaScope: Beyond the Sparsity Assumption — Arbitrary-Distribution Infrared Small Target Detection",
      authorsHtml: "<strong>Jingtang Chen</strong>, Zhu Liu, Mingjian Fu, Yimian Dai*",
      takeawayEn: "Formalizes Arbitrary-Distribution IRSTD and Cluster Degree; decouples spatial existence classification (GEDM) from GRPO-based observation scope refinement (ARFR), reaching 0.602 mAP50 and 0.732 Recall50 on DenseSIRST with 125+ GitHub stars.",
      takeawayZh: "首次形式化任意分布红外小目标检测任务并提出聚集度（Cluster Degree），以 GEDM 存在性分类与 ARFR 强化学习感受野细化解耦定位与上下文分配，在 DenseSIRST 上取得 0.602 mAP50 与 0.732 Recall50，开源获 125+ Stars。",
      links: [
        { labelEn: "Project Page", labelZh: "项目主页", url: "https://grokcv.github.io/AdaScope/" },
        { labelEn: "GitHub (125★)", labelZh: "GitHub (125★)", url: "https://github.com/GrokCV/AdaScope" }
      ],
      bibtex: `@article{chen2026adascope,
  title   = {Beyond the Sparsity Assumption: Arbitrary-Distribution Infrared Small Target Detection},
  author  = {Chen, Jingtang and Liu, Zhu and Fu, Mingjian and Dai, Yimian},
  journal = {Submitting to IEEE Transactions on Geoscience and Remote Sensing (TGRS)},
  year    = {2026},
  url     = {https://github.com/GrokCV/AdaScope}
}`
    },
    {
      id: "drive-mla",
      categories: ["first", "driving"],
      firstAuthor: true,
      accepted: false,
      venueEn: "Submitting to ICML",
      venueZh: "投稿 ICML",
      roleEn: "First Author",
      roleZh: "第一作者",
      title: "Drive-MLA: A Safe Reinforcement Learning Framework for Autonomous Driving Based on Multi-Sensory Language Models",
      authorsHtml: "<strong>Jingtang Chen</strong>, Yuanlong Yu*",
      takeawayEn: "Introduces Lightweight Cross-Modal Focusing (LCMF, 1.5× inference FPS) and Instruction Generation & Dynamic Retrieval (IGDR) VLM semantic rewards, lifting CARLA route completion by 45% with zero-collision evaluation.",
      takeawayZh: "提出跨模态轻量聚焦模块（LCMF，推理帧率提升 1.5 倍）与基于 VLM 的动态语义奖励机制（IGDR），在 CARLA 仿真中实现零碰撞并将路线完成率（RC）提升 45%。",
      links: [],
      bibtex: `@article{chen2026drivemla,
  title   = {Drive-MLA: A Safe Reinforcement Learning Framework for Autonomous Driving Based on Multi-Sensory Language Models},
  author  = {Chen, Jingtang and Yu, Yuanlong},
  journal = {Submitting to ICML},
  year    = {2026}
}`
    },
    {
      id: "dsmop-drive",
      categories: ["driving"],
      firstAuthor: false,
      accepted: true,
      venueEn: "IJCNN Accepted",
      venueZh: "IJCNN 录用",
      roleEn: "Second Author",
      roleZh: "第二作者",
      title: "DSMOP-Drive: A Deep Reinforcement Learning Framework for Autonomous Driving with Decoupled Safety and Multi-Objective Optimization",
      authorsHtml: "Zhilin Chen, <strong>Jingtang Chen</strong>, Mingjian Fu*",
      takeawayEn: "Resolves optimization conflicts among safety, efficiency, and comfort in autonomous driving via decoupled safety constraints and multi-objective conflict resolution, reaching 96.25% success in high-density traffic.",
      takeawayZh: "通过解耦安全约束与多目标冲突消解策略缓解安全性、效率与舒适度之间的优化冲突，在高密度交通流场景中取得 96.25% 成功率。",
      links: [],
      bibtex: `@inproceedings{chen2026dsmop,
  title     = {DSMOP-Drive: A Deep Reinforcement Learning Framework for Autonomous Driving with Decoupled Safety and Multi-Objective Optimization},
  author    = {Chen, Zhilin and Chen, Jingtang and Fu, Mingjian},
  booktitle = {International Joint Conference on Neural Networks (IJCNN)},
  year      = {2026}
}`
    },
    {
      id: "space-gain",
      categories: ["first", "vision-rl"],
      firstAuthor: true,
      accepted: true,
      venueEn: "ICSTTE 2025 · Oral & Excellent Presentation",
      venueZh: "ICSTTE 2025 · 口头报告 & 优秀报告奖",
      roleEn: "First Author",
      roleZh: "第一作者",
      title: "Space-GAIN: A Framework for Deflection Data Restoration Based on Generative Adversarial Imputation Networks",
      authorsHtml: "<strong>Jingtang Chen</strong>, Liyuan Wang, Mingjian Fu*, Rujie Zhuo",
      takeawayEn: "Combines convolutional local encoding with self-attention global dependency modeling (ST-ACB) inside GAIN for structural health monitoring deflection restoration.",
      takeawayZh: "将时空注意力卷积模块（ST-ACB）引入生成对抗插补网络，融合局部卷积与全局自注意力机制实现桥梁挠度监测数据高精度修复。",
      links: [],
      bibtex: `@inproceedings{chen2025spacegain,
  title     = {Space-GAIN: A Framework for Deflection Data Restoration Based on Generative Adversarial Imputation Networks},
  author    = {Chen, Jingtang and Wang, Liyuan and Fu, Mingjian and Zhuo, Rujie},
  booktitle = {Proceedings of the 3rd International Conference on SmartRail, Traffic and Transportation Engineering (ICSTTE)},
  year      = {2025}
}`
    },
    {
      id: "urat",
      categories: ["first", "vision-rl"],
      firstAuthor: true,
      accepted: true,
      venueEn: "MLIC 2025 · PMLR Vol. 278 (EI Indexed)",
      venueZh: "MLIC 2025 · PMLR 第 278 卷（EI 检索）",
      roleEn: "First Author",
      roleZh: "第一作者",
      title: "URAT: Universal Regularized Adversarial Training in Robust Reinforcement Learning",
      authorsHtml: "<strong>Jingtang Chen</strong>, Haoxiang Chen, Zilin Niu, Yi Zhu",
      takeawayEn: "Proposes a universal regularized adversarial training objective that stabilizes reinforcement learning policies under real-world state and environment perturbations.",
      takeawayZh: "提出通用正则化对抗训练框架，显著提升强化学习策略在复杂状态扰动与不确定环境下的鲁棒稳定性。",
      links: [
        { labelEn: "PMLR Page", labelZh: "PMLR 论文页", url: "https://proceedings.mlr.press/v278/chen25b.html" },
        { labelEn: "PDF", labelZh: "PDF 全文", url: "https://raw.githubusercontent.com/mlresearch/v278/main/assets/chen25b/chen25b.pdf" }
      ],
      bibtex: `@inproceedings{pmlr-v278-chen25b,
  title     = {URAT: Universal Regularized Adversarial Training in Robust Reinforcement Learning},
  author    = {Chen, Jingtang and Chen, Haoxiang and Niu, Zilin and Zhu, Yi},
  booktitle = {Proceedings of Machine Learning Research (MLIC)},
  volume    = {278},
  pages     = {461--475},
  year      = {2025},
  publisher = {PMLR},
  url       = {https://proceedings.mlr.press/v278/chen25b.html}
}`
    },
    {
      id: "didrive",
      categories: ["driving"],
      firstAuthor: false,
      accepted: false,
      venueEn: "arXiv Preprint",
      venueZh: "arXiv 预印本",
      roleEn: "Co-Author",
      roleZh: "合作作者",
      title: "DiDrive: Risk-Aware Hierarchical Diffusion Framework for Safe Offline Reinforcement Learning in Autonomous Driving",
      authorsHtml: "Co-authored with RLID Lab (<strong>Jingtang Chen</strong> et al.)",
      takeawayEn: "Integrates feature filtering and out-of-distribution action suppression into a hierarchical diffusion policy, reaching 83% success among 60 dynamic vehicles.",
      takeawayZh: "将特征过滤与分布外动作抑制融入分层扩散策略网络，在含 60 辆动态车辆的高复杂场景中达到 83% 成功率。",
      links: [],
      bibtex: `@article{didrive2026,
  title   = {DiDrive: Risk-Aware Hierarchical Diffusion Framework for Safe Offline Reinforcement Learning in Autonomous Driving},
  author  = {Chen, Jingtang and others},
  journal = {arXiv preprint},
  year    = {2026}
}`
    },
    {
      id: "dynamic-td3",
      categories: ["vision-rl"],
      firstAuthor: false,
      accepted: false,
      venueEn: "arXiv Preprint",
      venueZh: "arXiv 预印本",
      roleEn: "Co-Author",
      roleZh: "合作作者",
      title: "Dynamic-TD3: A Framework for UAV Path Planning with Adversarial Environment",
      authorsHtml: "Co-authored with RLID Lab (<strong>Jingtang Chen</strong> et al.)",
      takeawayEn: "Introduces a Physics-Aware Gated Kalman Filter (PAG-KF) fusing kinematic priors with neural estimates to counter non-stationary sensor noise, cutting mission time from 247.42s to 139.79s.",
      takeawayZh: "设计物理感知门控卡尔曼滤波器（PAG-KF），融合运动学先验与神经网络抑制非平稳噪声，在强对抗无人机导航中将任务耗时从 247.42s 降至 139.79s。",
      links: [],
      bibtex: `@article{dynamictd32026,
  title   = {Dynamic-TD3: A Framework for UAV Path Planning with Adversarial Environment},
  author  = {Chen, Jingtang and others},
  journal = {arXiv preprint},
  year    = {2026}
}`
    }
  ],

  awards: [
    {
      top: true,
      rankEn: "Finalist (Top 1% Globally)",
      rankZh: "特等奖提名 (全球前 1%)",
      nameEn: "Mathematical Contest in Modeling / Interdisciplinary Contest in Modeling (MCM/ICM)",
      nameZh: "美国大学生数学建模竞赛（MCM/ICM）",
      subEn: "COMAP International Competition, 2025",
      subZh: "COMAP 国际大学生数学建模竞赛，2025",
      linkUrl: "https://github.com/jtchen-ai/COMAP-MCM-ICM-2025",
      linkEn: "Open-Source Solution (50★)",
      linkZh: "开源方案 (50★)"
    },
    {
      top: true,
      rankEn: "Bronze Award",
      rankZh: "华东赛区铜奖",
      nameEn: "Huawei Ascend AI Innovation Contest",
      nameZh: "华为 Ascend AI 创新大赛",
      subEn: "East China Division",
      subZh: "华东赛区"
    },
    {
      top: false,
      rankEn: "Third Prize",
      rankZh: "华东赛区三等奖",
      nameEn: "China Collegiate Computing Contest (C4) — AI Creative Competition",
      nameZh: "中国高校计算机大赛人工智能创意赛",
      subEn: "East China Division",
      subZh: "华东赛区"
    },
    {
      top: false,
      rankEn: "Third Prize",
      rankZh: "东部赛区三等奖",
      nameEn: "China Students Service Outsourcing Innovation & Entrepreneurship Competition",
      nameZh: "中国大学生服务外包创新创业大赛",
      subEn: "Eastern Region",
      subZh: "东部赛区"
    },
    {
      top: false,
      rankEn: "Second Prize",
      rankZh: "福建省二等奖",
      nameEn: "China Computing Design Competition",
      nameZh: "中国大学生计算机设计大赛",
      subEn: "Fujian Province",
      subZh: "福建赛区"
    },
    {
      top: false,
      rankEn: "Third Prize",
      rankZh: "三等奖",
      nameEn: "Strait University Students Artificial Intelligence Innovation Competition",
      nameZh: "海峡两岸大学生人工智能创新大赛",
      subEn: "Regional Final",
      subZh: "区域决赛"
    },
    {
      top: false,
      rankEn: "Third Prize",
      rankZh: "福建省三等奖",
      nameEn: "Cross-Strait and Hong Kong-Macao College Student Computer Innovation Competition",
      nameZh: "海峡两岸暨港澳大学生计算机创新作品赛",
      subEn: "Fujian Province",
      subZh: "福建赛区"
    },
    {
      top: false,
      rankEn: "Scholarships & Campus",
      rankZh: "校级荣誉与奖学金",
      nameEn: "Fuzhou University Comprehensive Scholarship (Multiple) & Software Design Competition Third Prize",
      nameZh: "福州大学综合奖学金三等奖（多次）及软件设计竞赛三等奖",
      subEn: "Fuzhou University",
      subZh: "福州大学"
    }
  ],

  skills: [
    {
      catEn: "Agent & Memory Architecture",
      catZh: "Agent 与记忆架构",
      itemsEn: "VLM / VLA Harness, ReAct, MCP Tooling, A2A 1.0 Delegation, Skill Retrieval, RAG, Prefix Cache, Hierarchical Working & Long-Term Memory",
      itemsZh: "VLM / VLA Agent Harness、ReAct、MCP 工具规范、A2A 1.0 异步委派、Skill 检索、RAG、Prefix Cache、分层记忆上下文管理"
    },
    {
      catEn: "Multimodal Cockpit & Audio",
      catZh: "多模态座舱与语音",
      itemsEn: "Full-Duplex Voice Interaction, Silero VAD, Streaming ASR / TTS, 4-Zone Cockpit Concurrency, HTTP / SSE",
      itemsZh: "全双工语音交互、Silero VAD、ASR / TTS 流式合成、四音区协同并发调度、HTTP / SSE"
    },
    {
      catEn: "RL & Computer Vision",
      catZh: "强化学习与计算机视觉",
      itemsEn: "PPO, SAC, GRPO, TRPO, Safe Offline RL & Diffusion Policies, Infrared Small Target Detection, Visual Saliency, Kinematic Trajectory Correction",
      itemsZh: "PPO、SAC、GRPO、TRPO、安全离线强化学习与扩散策略、红外小目标检测、视觉显著性感知、运动学轨迹修正"
    },
    {
      catEn: "Engineering & Simulation",
      catZh: "工程与仿真开发",
      itemsEn: "Python, TypeScript, C / C++, PyTorch, MMDetection, Stable-Baselines3, OpenCV, CARLA Simulator, Linux, SQLite, LaTeX",
      itemsZh: "Python、TypeScript、C / C++、PyTorch、MMDetection、Stable-Baselines3、OpenCV、CARLA 仿真平台、Linux、SQLite、LaTeX"
    }
  ]
};
