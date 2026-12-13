(() => {
  const config = window.KIDS_SOUNDS;

  const state = {
    soundTypeId: config.soundTypes[0].id,
    durationMinutes: config.presets[2].minutes,
    volume: 0.85,
    playing: false,
    endsAt: 0,
    ambientAudio: null,
    burstAudios: new Set(),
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

  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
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

  function ambientVolume() {
    const soundType = getSoundType();
    return state.volume * (soundType.ambientGain ?? 0.75);
  }

  function burstVolume() {
    const soundType = getSoundType();
    return Math.min(1, state.volume * (soundType.burstGain ?? 1));
  }

  function applyVolumes() {
    if (state.ambientAudio) {
      state.ambientAudio.volume = ambientVolume();
    }
    state.burstAudios.forEach((audio) => {
      audio.volume = burstVolume();
    });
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

  function stopAmbient() {
    if (!state.ambientAudio) {
      return;
    }
    state.ambientAudio.onended = null;
    state.ambientAudio.pause();
    state.ambientAudio.src = "";
    state.ambientAudio = null;
  }

  function stopBursts() {
    state.burstAudios.forEach((audio) => {
      audio.onended = null;
      audio.pause();
      audio.src = "";
    });
    state.burstAudios.clear();
  }

  function stopAllAudio() {
    stopAmbient();
    stopBursts();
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
      }
    } catch (_error) {
      // ignore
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

  function startAmbient() {
    const soundType = getSoundType();
    const ambientClips = soundType.ambient || [];
    if (ambientClips.length === 0) {
      return;
    }

    stopAmbient();
    const audio = new Audio(pickRandom(ambientClips));
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = ambientVolume();
    state.ambientAudio = audio;
    audio.play().catch(() => {
      if (state.ambientAudio === audio) {
        state.ambientAudio = null;
      }
    });
  }

  function playOneBurst() {
    if (!state.playing) {
      return;
    }

    if (Date.now() >= state.endsAt) {
      stopPlayback("时间到啦，已自动停止。");
      return;
    }

    const soundType = getSoundType();
    const bursts = soundType.bursts || [];
    if (bursts.length === 0) {
      return;
    }

    if (state.burstAudios.size >= (soundType.maxConcurrent || 2)) {
      return;
    }

    const audio = new Audio(pickRandom(bursts));
    audio.volume = burstVolume();
    audio.preload = "auto";
    state.burstAudios.add(audio);

    audio.onended = () => {
      state.burstAudios.delete(audio);
    };
    audio.onerror = () => {
      state.burstAudios.delete(audio);
    };

    audio.play().catch(() => {
      state.burstAudios.delete(audio);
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

    playOneBurst();

    const soundType = getSoundType();
    if (soundType.id === "firecrackers" && Math.random() > 0.4) {
      window.setTimeout(() => playOneBurst(), randomBetween(40, 180));
    }
    if (
      (soundType.id === "pets" || soundType.id === "drums") &&
      Math.random() > 0.55
    ) {
      window.setTimeout(() => playOneBurst(), randomBetween(120, 450));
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
    startAmbient();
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

  function switchSoundType(soundTypeId) {
    if (soundTypeId === state.soundTypeId) {
      return;
    }

    state.soundTypeId = soundTypeId;

    if (!state.playing) {
      updateUi();
      return;
    }

    // 播放中切换：换主题并重新开始倒计时
    if (state.scheduleTimer) {
      clearTimeout(state.scheduleTimer);
      state.scheduleTimer = null;
    }
    stopAllAudio();
    state.endsAt = Date.now() + state.durationMinutes * 60 * 1000;
    startAmbient();
    scheduleNextBurst();
    updateUi();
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
      button.addEventListener("click", () => switchSoundType(soundType.id));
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
      applyVolumes();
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
