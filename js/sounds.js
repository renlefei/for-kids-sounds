/**
 * 音效配置。素材来自 Mixkit（可免费用于个人项目，无需署名）。
 * 后期可在这里加新类型，或接「上传本地音频」。
 */
window.KIDS_SOUNDS = {
  siteName: "放烟花小站",
  tagline: "选好声音和时长，一直放到你按停止。",

  presets: [
    { label: "1 分钟", minutes: 1 },
    { label: "3 分钟", minutes: 3 },
    { label: "5 分钟", minutes: 5 },
    { label: "10 分钟", minutes: 10 },
    { label: "30 分钟", minutes: 30 },
  ],

  soundTypes: [
    {
      id: "fireworks",
      name: "烟花",
      description: "升空、炸开，间隔大一点，像夜空放烟花。",
      // 随机抽这些片段循环播；可重叠 1～2 路
      clips: [
        "assets/sounds/fireworks-multi.mp3",
        "assets/sounds/fireworks-whoosh.mp3",
        "assets/sounds/fireworks-whistle.mp3",
        "assets/sounds/fireworks-clear.mp3",
        "assets/sounds/fireworks-sparkle.mp3",
      ],
      minGapMs: 600,
      maxGapMs: 2200,
      maxConcurrent: 2,
    },
    {
      id: "firecrackers",
      name: "放炮",
      description: "噼里啪啦更密，像一串鞭炮在响。",
      clips: [
        "assets/sounds/fireworks-pops.mp3",
        "assets/sounds/fireworks-sparkle.mp3",
        "assets/sounds/fireworks-clear.mp3",
        "assets/sounds/fireworks-multi.mp3",
      ],
      minGapMs: 80,
      maxGapMs: 420,
      maxConcurrent: 3,
    },
  ],
};
