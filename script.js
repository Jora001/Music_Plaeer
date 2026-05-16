const tracks = [
  {
    title: "Summer Nights",
    artist: "Bensound",
    dur: "2:22",
    emoji: "🌙",
    bg: "linear-gradient(135deg,#1a1a4e,#07031a)",
    src: "./songs",
    fav: false,
  },
  {
    title: "Ukulele",
    artist: "Bensound",
    dur: "2:07",
    emoji: "🎸",
    bg: "linear-gradient(135deg,#1a3020,#050f08)",
    src: "",
    fav: true,
  },
  {
    title: "Tenderness",
    artist: "Bensound",
    dur: "3:02",
    emoji: "🌊",
    bg: "linear-gradient(135deg,#0a2040,#030a18)",
    src: "",
    fav: false,
  },
  {
    title: "Acoustic Breeze",
    artist: "Bensound",
    dur: "2:40",
    emoji: "🍃",
    bg: "linear-gradient(135deg,#3a1a00,#120800)",
    src: "",
    fav: false,
  },
  {
    title: "Creative Minds",
    artist: "Bensound",
    dur: "2:11",
    emoji: "✨",
    bg: "linear-gradient(135deg,#2a0a2a,#0f030f)",
    src: "",
    fav: false,
  },
];

const audio = document.getElementById("audioEl");
let cur = 0,
  playing = false,
  dragSrc = null;

function fmt(s) {
  const m = Math.floor(s / 60),
    ss = String(Math.floor(s % 60)).padStart(2, "0");
  return `${m}:${ss}`;
}

function loadTrack(i, autoplay) {
  cur = i;
  const t = tracks[i];
  audio.src = t.src;
  audio.load();
  document.getElementById("pTitle").textContent = t.title;
  document.getElementById("pArtist").textContent = t.artist;
  document.getElementById("artBg").textContent = t.emoji;
  document.getElementById("artBg").style.background = t.bg;
  document.getElementById("progFill").style.width = "0%";
  document.getElementById("tElapsed").textContent = "0:00";
  document.getElementById("tDuration").textContent = t.dur;
  syncPanelFav();
  if (autoplay) {
    audio.play().catch(() => {});
    setPlaying(true);
  } else {
    setPlaying(false);
  }
  render();
}

function setPlaying(s) {
  playing = s;
  document.getElementById("playIco").innerHTML = s
    ? '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'
    : '<path d="M8 5v14l11-7z"/>';
  const art = document.getElementById("albumArt");
  s ? art.classList.add("playing") : art.classList.remove("playing");
}

function togglePlay() {
  if (playing) {
    audio.pause();
    setPlaying(false);
  } else {
    audio.play().catch(() => {});
    setPlaying(true);
  }
  render();
}
function prev() {
  loadTrack((cur - 1 + tracks.length) % tracks.length, playing);
}
function next() {
  loadTrack((cur + 1) % tracks.length, playing);
}

audio.addEventListener("ended", next);
audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  const p = (audio.currentTime / audio.duration) * 100;
  document.getElementById("progFill").style.width = p + "%";
  document.getElementById("tElapsed").textContent = fmt(audio.currentTime);
  document.getElementById("tDuration").textContent = fmt(audio.duration);
});
document.getElementById("progTrack").addEventListener("click", (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  if (audio.duration)
    audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
});

function toggleCurFav() {
  tracks[cur].fav = !tracks[cur].fav;
  syncPanelFav();
  render();
}
function syncPanelFav() {
  const btn = document.getElementById("panelFavBtn");
  tracks[cur].fav
    ? btn.classList.add("fav-on")
    : btn.classList.remove("fav-on");
}

function onReorderBtn() {
  const btn = document.getElementById("panelReorderBtn");
  btn.classList.toggle("reorder-on");
}

function render() {
  const list = document.getElementById("trackList");
  list.innerHTML = "";
  tracks.forEach((t, i) => {
    const row = document.createElement("div");
    row.className = "tr" + (i === cur ? " active" : "");
    row.draggable = true;
    row.dataset.i = i;

    row.innerHTML = `
      <div class="tr-num">${
        i === cur
          ? `<div class="mini-wave"><span></span><span></span><span></span><span></span></div>`
          : String(i + 1).padStart(2, "0")
      }</div>
      <div class="tr-cover" style="background:${t.bg}">${t.emoji}</div>
      <div class="tr-info">
        <div class="tr-title">${t.title}</div>
        <div class="tr-artist">${t.artist}</div>
      </div>
      <div class="tr-dur">${t.dur}</div>
      <button class="icon-btn fav-btn${t.fav ? " on" : ""}" title="Favorite">
        ${
          t.fav
            ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`
            : `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`
        }
      </button>
      <button class="icon-btn drag-handle" title="Drag to reorder">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>
      </button>
    `;

    row.addEventListener("click", (e) => {
      if (e.target.closest(".fav-btn") || e.target.closest(".drag-handle"))
        return;
      if (i === cur) {
        togglePlay();
        return;
      }
      loadTrack(i, true);
    });

    row.querySelector(".fav-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      tracks[i].fav = !tracks[i].fav;
      if (i === cur) syncPanelFav();
      render();
    });

    row.addEventListener("dragstart", (e) => {
      dragSrc = i;
      e.dataTransfer.effectAllowed = "move";
      setTimeout(() => row.classList.add("dragging"), 0);
    });
    row.addEventListener("dragend", () => {
      row.classList.remove("dragging");
      document
        .querySelectorAll(".tr")
        .forEach((r) => r.classList.remove("drag-over"));
    });
    row.addEventListener("dragover", (e) => {
      e.preventDefault();
      document
        .querySelectorAll(".tr")
        .forEach((r) => r.classList.remove("drag-over"));
      row.classList.add("drag-over");
    });
    row.addEventListener("drop", (e) => {
      e.preventDefault();
      if (dragSrc === null || dragSrc === i) return;
      const moved = tracks.splice(dragSrc, 1)[0];
      tracks.splice(i, 0, moved);
      if (cur === dragSrc) cur = i;
      else if (dragSrc < cur && i >= cur) cur--;
      else if (dragSrc > cur && i <= cur) cur++;
      dragSrc = null;
      syncPanelFav();
      render();
    });

    list.appendChild(row);
  });
  document.getElementById("listCount").textContent = tracks.length + " TRACKS";
}

loadTrack(0, false);
