/**
 * 音效配置。
 * - ambient: 长现场录音，循环打底（听感更丰满）
 * - bursts: 短音效随机叠加
 * 后期可加新类型，或接「上传本地音频」。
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
      description: "长现场氛围 + 升空炸开，像夜空烟花大会。",
      ambient: [
        "assets/sounds/ambient-chinese-ny.mp3",
        "assets/sounds/ambient-fireworks-field.mp3",
      ],
      ambientGain: 0.72,
      bursts: [
        "assets/sounds/fireworks-whoosh.mp3",
        "assets/sounds/fireworks-whoosh-bangs.mp3",
        "assets/sounds/fireworks-whistle.mp3",
        "assets/sounds/fireworks-whistling.mp3",
        "assets/sounds/fireworks-rockets.mp3",
        "assets/sounds/fireworks-large.mp3",
        "assets/sounds/fireworks-multi.mp3",
        "assets/sounds/fireworks-echo.mp3",
        "assets/sounds/fireworks-several.mp3",
        "assets/sounds/fireworks-clear.mp3",
        "assets/sounds/fireworks-sparkle.mp3",
      ],
      burstGain: 0.95,
      minGapMs: 900,
      maxGapMs: 2800,
      maxConcurrent: 2,
    },
    {
      id: "firecrackers",
      name: "放炮",
      description: "春节现场噼啪打底，再叠加连珠炮，更热闹。",
      ambient: [
        "assets/sounds/ambient-chinese-ny.mp3",
        "assets/sounds/firecrackers-group.mp3",
      ],
      ambientGain: 0.8,
      bursts: [
        "assets/sounds/firecrackers-group.mp3",
        "assets/sounds/fireworks-pops.mp3",
        "assets/sounds/fireworks-sparkle.mp3",
        "assets/sounds/fireworks-clear.mp3",
        "assets/sounds/fireworks-multi.mp3",
        "assets/sounds/fireworks-several.mp3",
      ],
      burstGain: 1,
      minGapMs: 120,
      maxGapMs: 520,
      maxConcurrent: 3,
    },
  ],
};
