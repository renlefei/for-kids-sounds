(() => {
  const config = window.KIDS_SOUNDS;

  const state = {
    soundTypeId: config.soundTypes[0].id,
    durationMinutes: config.presets[2].minutes,
    volume: 0.85,
    playing: false,
    endsAt: 0,
    activeAudios: new Set(),
    scheduleTimer: null,
    tickTimer: null,
    wakeLock: null,
  };

  const elements = {};

  function $(id) {
    return document.getElementById(id);
  }

  function getSoundType() {
    return config.soundTypes.find((item) => item.id === state.soundTypeId) || config.soundTypes[0];
  }

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function pickClip(soundType) {
    const clips = soundType.clips;
    return clips[Math.floor(Math.random() * clips.length)];
  }

  function formatRemaining(ms) {
    const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function setStatus(text) {
    elements.status.textContent = text;
  }

  function updateUi() {
    document.body.classList.toggle("is-playing", state.playing);
    elements.playButton.textContent = state.playing ? "停止" : "开始播放";
    elements.playButton.setAttribute("aria-pressed", state.playing ? "true" : "false");

    document.querySelectorAll("[data-sound-type]").forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        button.dataset.soundType === state.soundTypeId ? "true" : "false"
      );
    });

    document.querySelectorAll("[data-duration]").forEach((button) => {
      const minutes = Number(button.dataset.duration);
      button.setAttribute(
        "aria-pressed",
        minutes === state.durationMinutes ? "true" : "false"
      );
    });

    elements.volumeValue.textContent = `${Math.round(state.volume * 100)}%`;

    if (state.playing) {
      elements.timer.textContent = formatRemaining(state.endsAt - Date.now());
      setStatus(`正在播放「${getSoundType().name}」`);
    } else {
      elements.timer.textContent = formatRemaining(state.durationMinutes * 60 * 1000);
      setStatus("准备好了，点开始即可。");
    }
  }

  function stopAllAudio() {
    state.activeAudios.forEach((audio) => {
      audio.onended = null;
      audio.pause();
      audio.src = "";
    });
    state.activeAudios.clear();
  }

  function clearTimers() {
    if (state.scheduleTimer) {
      clearTimeout(state.scheduleTimer);
      state.scheduleTimer = null;
    }
    if (state.tickTimer) {
      clearInterval(state.tickTimer);
      state.tickTimer = null;
    }
  }

  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator) {
        state.wakeLock = await navigator.wakeLock.request("screen");
        state.wakeLock.addEventListener("release", () => {
          // no-op; may reacquire on visibility change while playing
        });
      }
    } catch (_error) {
      // 浏览器可能拒绝，不影响播放
    }
  }

  async function releaseWakeLock() {
    try {
      await state.wakeLock?.release();
    } catch (_error) {
      // ignore
    }
    state.wakeLock = null;
  }

  function playOneClip() {
    if (!state.playing) {
      return;
    }

    if (Date.now() >= state.endsAt) {
      stopPlayback("时间到啦，已自动停止。");
      return;
    }

    const soundType = getSoundType();
    if (state.activeAudios.size >= soundType.maxConcurrent) {
      return;
    }

    const audio = new Audio(pickClip(soundType));
    audio.volume = state.volume;
    audio.preload = "auto";
    state.activeAudios.add(audio);

    audio.onended = () => {
      state.activeAudios.delete(audio);
    };

    audio.onerror = () => {
      state.activeAudios.delete(audio);
    };

    audio.play().catch(() => {
      state.activeAudios.delete(audio);
    });
  }

  function scheduleNextBurst() {
    if (!state.playing) {
      return;
    }

    if (Date.now() >= state.endsAt) {
      stopPlayback("时间到啦，已自动停止。");
      return;
    }

    playOneClip();

    // 放炮模式更密：有时一次排两发
    const soundType = getSoundType();
    if (soundType.id === "firecrackers" && Math.random() > 0.45) {
      window.setTimeout(() => playOneClip(), randomBetween(40, 160));
    }

    const delay = randomBetween(soundType.minGapMs, soundType.maxGapMs);
    state.scheduleTimer = window.setTimeout(scheduleNextBurst, delay);
  }

  function startPlayback() {
    if (state.playing) {
      return;
    }

    state.playing = true;
    state.endsAt = Date.now() + state.durationMinutes * 60 * 1000;
    updateUi();
    requestWakeLock();
    scheduleNextBurst();

    state.tickTimer = window.setInterval(() => {
      if (!state.playing) {
        return;
      }
      if (Date.now() >= state.endsAt) {
        stopPlayback("时间到啦，已自动停止。");
        return;
      }
      elements.timer.textContent = formatRemaining(state.endsAt - Date.now());
    }, 250);
  }

  function stopPlayback(message) {
    state.playing = false;
    clearTimers();
    stopAllAudio();
    releaseWakeLock();
    updateUi();
    if (message) {
      setStatus(message);
    }
  }

  function togglePlayback() {
    if (state.playing) {
      stopPlayback("已停止。");
    } else {
      startPlayback();
    }
  }

  function renderSoundTypes() {
    elements.soundTypes.innerHTML = "";
    config.soundTypes.forEach((soundType) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-card";
      button.dataset.soundType = soundType.id;
      button.innerHTML = `
        <span class="choice-title">${soundType.name}</span>
        <span class="choice-desc">${soundType.description}</span>
      `;
      button.addEventListener("click", () => {
        state.soundTypeId = soundType.id;
        updateUi();
        if (state.playing) {
          // 切换类型时清空当前片段，下一拍用新池子
          stopAllAudio();
        }
      });
      elements.soundTypes.appendChild(button);
    });
  }

  function renderDurations() {
    elements.durations.innerHTML = "";
    config.presets.forEach((preset) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chip";
      button.dataset.duration = String(preset.minutes);
      button.textContent = preset.label;
      button.addEventListener("click", () => {
        state.durationMinutes = preset.minutes;
        if (state.playing) {
          state.endsAt = Date.now() + state.durationMinutes * 60 * 1000;
        }
        updateUi();
      });
      elements.durations.appendChild(button);
    });
  }

  function bindControls() {
    elements.playButton.addEventListener("click", togglePlayback);

    elements.volume.addEventListener("input", () => {
      state.volume = Number(elements.volume.value);
      state.activeAudios.forEach((audio) => {
        audio.volume = state.volume;
      });
      updateUi();
    });

    document.addEventListener("visibilitychange", async () => {
      if (document.visibilityState === "visible" && state.playing && !state.wakeLock) {
        await requestWakeLock();
      }
    });
  }

  function mount() {
    elements.siteName = $("site-name");
    elements.tagline = $("tagline");
    elements.soundTypes = $("sound-types");
    elements.durations = $("durations");
    elements.playButton = $("play-button");
    elements.timer = $("timer");
    elements.status = $("status");
    elements.volume = $("volume");
    elements.volumeValue = $("volume-value");

    elements.siteName.textContent = config.siteName;
    elements.tagline.textContent = config.tagline;
    document.title = config.siteName;

    renderSoundTypes();
    renderDurations();
    bindControls();
    updateUi();
  }

  window.KidsSoundsApp = { mount };
})();
