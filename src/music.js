const YOUTUBE_VIDEO_ID = 'zZasH6qkn8M';
const START_SECONDS = 60;

/**
 * YouTube IFrame Player wrapper for "Teri Deewani" (https://youtu.be/zZasH6qkn8M)
 * configured with playsinline=1 and loop=1 for seamless mobile phone playback,
 * plus a lightweight Web Audio sparkle chime for interactive bursts.
 */
export function createSongController(playerElementId, onStatusChange) {
  let ytPlayer = null;
  let isReady = false;
  let wantsPlay = false;
  let isPlaying = false;
  let hasSeekedStart = false;
  let chimeCtx = null;

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) {
      initPlayer();
      return;
    }
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback();
      initPlayer();
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  }

  function initPlayer() {
    if (ytPlayer || !window.YT || !window.YT.Player) return;
    ytPlayer = new window.YT.Player(playerElementId, {
      videoId: YOUTUBE_VIDEO_ID,
      width: '100%',
      height: '100%',
      playerVars: {
        autoplay: 0,
        controls: 1,
        playsinline: 1,
        start: START_SECONDS,
        loop: 1,
        playlist: YOUTUBE_VIDEO_ID,
        rel: 0,
        modestbranding: 1,
      },
      events: {
        onReady() {
          isReady = true;
          if (wantsPlay) {
            startPlayback();
          }
        },
        onStateChange(event) {
          const state = event.data;
          if (state === window.YT.PlayerState.ENDED) {
            ytPlayer.seekTo(START_SECONDS, true);
            ytPlayer.playVideo();
            return;
          }
          isPlaying = state === window.YT.PlayerState.PLAYING;
          if (typeof onStatusChange === 'function') {
            onStatusChange({
              isPlaying,
              isBuffering: state === window.YT.PlayerState.BUFFERING,
              isReady,
            });
          }
        },
      },
    });
  }

  function startPlayback() {
    wantsPlay = true;
    if (!isReady || !ytPlayer) return false;
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(85);
      if (!hasSeekedStart) {
        ytPlayer.seekTo(START_SECONDS, true);
        hasSeekedStart = true;
      }
      ytPlayer.playVideo();
      return true;
    } catch {
      return false;
    }
  }

  function pausePlayback() {
    wantsPlay = false;
    if (!isReady || !ytPlayer) return;
    try {
      ytPlayer.pauseVideo();
    } catch {
      // Ignore if iframe not ready
    }
  }

  loadYouTubeApi();

  return {
    play: startPlayback,
    pause: pausePlayback,
    toggle() {
      if (isPlaying) {
        pausePlayback();
        return false;
      }
      startPlayback();
      return true;
    },
    get playing() {
      return isPlaying;
    },
    playSparkleChime() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!chimeCtx) chimeCtx = new AudioCtx();
        if (chimeCtx.state === 'suspended') chimeCtx.resume();
        const now = chimeCtx.currentTime;
        [587.33, 698.46, 880].forEach((freq, idx) => {
          const osc = chimeCtx.createOscillator();
          const gain = chimeCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
          gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.06 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.06 + 0.35);
          osc.connect(gain);
          gain.connect(chimeCtx.destination);
          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.38);
        });
      } catch {
        // Ignore chime errors on restricted audio contexts
      }
    },
  };
}
