(() => {
  const PLAYER_ORIGIN = /^https:\/\/[a-z0-9-]+\.tv\.pandavideo\.com\.br$/i;
  const BLOCK_SECONDS = 5;
  const SEND_EVERY_MS = 30000;
  const lessons = new Map();

  function lessonFor(id) {
    if (!lessons.has(id)) {
      lessons.set(id, { segments: new Set(), seconds: 0, position: 0, duration: 0, time: null, clock: 0 });
    }
    return lessons.get(id);
  }

  async function send(id) {
    const lesson = lessons.get(id);
    if (!client || !lesson || (!lesson.segments.size && lesson.seconds < 1)) return;

    const segments = [...lesson.segments];
    const seconds = Math.floor(lesson.seconds);
    lesson.segments = new Set();
    lesson.seconds -= seconds;

    const { error } = await client.rpc("registrar_aula", {
      p_material_id: id,
      p_segments: segments,
      p_seconds: seconds,
      p_position: Math.floor(lesson.position),
      p_duration: Math.round(lesson.duration)
    });

    if (error) {
      segments.forEach(segment => lesson.segments.add(segment));
      lesson.seconds += seconds;
    }
  }

  function sendAll() {
    lessons.forEach((_, id) => send(id).catch(() => {}));
  }

  window.addEventListener("message", event => {
    if (!PLAYER_ORIGIN.test(event.origin)) return;
    const frame = [...document.querySelectorAll("iframe[data-lesson-id]")]
      .find(item => item.contentWindow === event.source);
    if (!frame) return;

    const id = frame.dataset.lessonId;
    const data = event.data || {};
    const lesson = lessonFor(id);

    if (data.message === "panda_allData") {
      lesson.duration = Number(data.playerData?.duration) || lesson.duration;
    } else if (data.message === "panda_timeupdate") {
      const time = Number(data.currentTime);
      if (!Number.isFinite(time)) return;
      const now = Date.now();
      const step = lesson.time === null ? 0 : time - lesson.time;
      if (step > 0 && step <= 3) {
        lesson.segments.add(Math.floor(time / BLOCK_SECONDS));
        lesson.seconds += Math.min((now - lesson.clock) / 1000, 3);
      }
      lesson.time = time;
      lesson.clock = now;
      lesson.position = time;
    } else if (data.message === "panda_pause" || data.message === "panda_ended") {
      lesson.time = null;
      send(id).catch(() => {});
    }
  });

  setInterval(sendAll, SEND_EVERY_MS);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) sendAll();
  });
  window.addEventListener("pagehide", sendAll);
  window.addEventListener("hashchange", sendAll);
})();
