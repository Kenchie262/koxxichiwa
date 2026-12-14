
const PROFILE_CONFIG = {
  discordUserId: "765156012503072788",
  displayName: "",
  coverTitle: "",
  bannerImage: "https://file.garden/avfrhhNmL46cQZyA/1AFE3124-0930-4628-8450-D3B5EA303591.gif",
  profileTag: "PROFILE / ONLINE",
  bio: "",
  quote: "",
  audio: { title: "Grown Woman", artist: "PARTYNEXTDOOR", src: "https://file.garden/avfrhhNmL46cQZyA/Grown%20Woman%20%5BcssJZZBNVLQ%5D.mp3", albumArt: "https://file.garden/avfrhhNmL46cQZyA/dadsadsa.jpg", credits: "", youtubeUrl: "https://youtu.be/cssJZZBNVLQ?si=6-ZMQm7d2IfjzaoK" },
  socials: {
    instagram: "https://www.instagram.com/", tiktok: "https://www.tiktok.com/@", facebook: "https://www.facebook.com/", discord: "https://discord.com/users/765156012503072788"
  },
};

const $ = (id) => document.getElementById(id);
const statusNames = { online: "ONLINE", idle: "IDLE", dnd: "DO NOT DISTURB", offline: "OFFLINE" };

function normalizeImageUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw, window.location.href);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}
function setImageSource(image, value, onError) {
  const url = normalizeImageUrl(value);
  if (!url) return false;
  image.onerror = () => {
    image.removeAttribute("src");
    if (onError) onError();
  };
  image.src = url;
  return true;
}

function applyStaticSettings() {
  $("display-name").textContent = PROFILE_CONFIG.displayName;
  $("cover-title").textContent = PROFILE_CONFIG.coverTitle;
  const banner = $("profile-banner-image");
  if (PROFILE_CONFIG.bannerImage) {
    if (setImageSource(banner, PROFILE_CONFIG.bannerImage)) banner.parentElement.classList.add("has-image");
  }
  $("profile-tag").textContent = PROFILE_CONFIG.profileTag;
  $("profile-bio").textContent = PROFILE_CONFIG.bio;
  $("profile-quote").textContent = PROFILE_CONFIG.quote;
  $("track-title").textContent = PROFILE_CONFIG.audio.title;
  $("track-artist").textContent = PROFILE_CONFIG.audio.artist;
  $("credit-title").textContent = PROFILE_CONFIG.audio.title;
  $("credit-artist").textContent = PROFILE_CONFIG.audio.artist;
  $("track-credits").textContent = PROFILE_CONFIG.audio.credits || "This track is currently playing as the background music.";
  const youtube = $("youtube-link");
  youtube.href = PROFILE_CONFIG.audio.youtubeUrl || "#";
  if (!PROFILE_CONFIG.audio.youtubeUrl || PROFILE_CONFIG.audio.youtubeUrl === "#") youtube.addEventListener("click", event => event.preventDefault());
  if (PROFILE_CONFIG.audio.albumArt) {
    const artUrl = normalizeImageUrl(PROFILE_CONFIG.audio.albumArt);
    if (artUrl) $("track-art").innerHTML = `<img src="${escapeAttr(artUrl)}" alt="Album artwork" onerror="this.remove()">`;
  }
  const player = $("profile-audio");
  player.src = PROFILE_CONFIG.audio.src;
  player.load();
  document.querySelectorAll("[data-social]").forEach(link => {
    const url = PROFILE_CONFIG.socials[link.dataset.social] || "#";
    link.href = url;
    if (url === "#") link.addEventListener("click", e => e.preventDefault());
  });
}
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function escapeAttr(value) { return escapeHTML(value); }
function setStatus(status) {
  const normalized = status || "offline";
  $("status-dot").className = `status-dot ${normalized}`;
  $("profile-tag").textContent = `${PROFILE_CONFIG.profileTag.split("/")[0].trim()} / ${statusNames[normalized] || "OFFLINE"}`;
}
function renderActivity(data, user = {}) {
  const activities = data.activities || [];
  const activity = activities.find(item => item.type !== 4) || activities[0];
  const spotify = data.spotify;
  const avatarExtension = user.avatar?.startsWith("a_") ? "gif" : "png";
  const profileAvatar = user.id && user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${avatarExtension}?size=256`
    : "";
  if (spotify) {
    $("activity-name").textContent = `Listening to ${spotify.song}`;
    $("activity-detail").textContent = `by ${spotify.artist}`;
    $("activity-art").innerHTML = spotify.album_art_url ? `<img src="${escapeAttr(spotify.album_art_url)}" alt="Album art">` : "♫";
  } else if (activity) {
    $("activity-name").textContent = activity.name || "Current activity";
    $("activity-detail").textContent = activity.details || activity.state || "Active now";
    const imageKey = activity.assets?.large_image;
    const appId = activity.application_id;
    const imageUrl = imageKey && imageKey.startsWith("mp:") ? `https://media.discordapp.net/${imageKey.slice(3)}` : (imageKey && appId ? `https://cdn.discordapp.com/app-assets/${appId}/${imageKey}.png` : "");
    $("activity-art").innerHTML = imageUrl ? `<img src="${escapeAttr(imageUrl)}" alt="Activity artwork">` : "DC";
  } else {
    $("activity-name").textContent = data.discord_status === "offline" ? "Currently offline" : "No Current Activity";
    $("activity-detail").textContent = "";
    const art = $("activity-art");
    if (profileAvatar) {
      art.innerHTML = `<img src="${escapeAttr(profileAvatar)}" alt="Discord profile avatar" onerror="this.remove(); this.parentElement.textContent='DC'">`;
    } else {
      art.textContent = "DC";
    }
  }
}
function renderDiscord(data) {
  const user = data.discord_user || {};
  const display = user.global_name || user.display_name || PROFILE_CONFIG.displayName;
  $("display-name").textContent = display;
  $("discord-handle").textContent = user.username ? `@${user.username}` : "Discord profile";
  const decoration = user.avatar_decoration_data?.asset;
  const decorationImage = $("avatar-decoration");
  if (decoration) {
    decorationImage.src = `https://cdn.discordapp.com/avatar-decoration-presets/${decoration}.png?size=256`;
    decorationImage.style.display = "block";
  } else {
    decorationImage.removeAttribute("src");
    decorationImage.style.display = "none";
  }
  if (user.id && user.avatar) {
    $("discord-avatar").src = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=256`;
    $("discord-avatar").style.display = "block";
    $("avatar-fallback").style.display = "none";
  }
  setStatus(data.discord_status);
  renderActivity(data, user);
  $("connection-state").className = "connection connected";
  $("connection-state").innerHTML = "<i></i>";
}
function connectLanyard() {
  if (!/^\d{17,20}$/.test(PROFILE_CONFIG.discordUserId)) {
    $("connection-state").className = "connection error";
    $("connection-state").innerHTML = "<i></i> ADD YOUR DISCORD USER ID IN KENCHIE.JS";
    $("activity-name").textContent = "Discord ID not configured";
    $("activity-detail").textContent = "Edit PROFILE_CONFIG in kenchie.js";
    return;
  }
  let socket, heartbeat;
  const connect = () => {
    socket = new WebSocket("wss://api.lanyard.rest/socket");
    socket.onmessage = event => {
      const packet = JSON.parse(event.data);
      if (packet.op === 1) {
        socket.send(JSON.stringify({ op: 2, d: { subscribe_to_id: PROFILE_CONFIG.discordUserId } }));
        heartbeat = setInterval(() => { if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ op: 3 })); }, packet.d.heartbeat_interval);
      } else if (packet.op === 0 && packet.d) renderDiscord(packet.d);
    };
    socket.onclose = () => { clearInterval(heartbeat); setTimeout(connect, 4000); };
    socket.onerror = () => { socket.close(); };
  };
  connect();
}

const audio = $("profile-audio");
const seek = $("seek");
const formatTime = seconds => {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
};
let autoplayStarted = false;
async function startBackgroundMusic() {
  if (autoplayStarted || !audio.src) return;
  try {
    await audio.play();
    autoplayStarted = true;
    document.querySelector(".audio-card")?.classList.add("is-playing");
  } catch {
  }
}
audio.addEventListener("play", () => document.querySelector(".audio-card")?.classList.add("is-playing"));
audio.addEventListener("pause", () => document.querySelector(".audio-card")?.classList.remove("is-playing"));
window.addEventListener("load", startBackgroundMusic, { once: true });
["pointerdown", "keydown", "touchstart"].forEach(type => {
  window.addEventListener(type, startBackgroundMusic, { once: true, passive: true });
});
audio.addEventListener("loadedmetadata", () => { $("duration").textContent = formatTime(audio.duration); });
audio.addEventListener("timeupdate", () => {
  $("current-time").textContent = formatTime(audio.currentTime);
  $("duration").textContent = formatTime(audio.duration);
  if (Number.isFinite(audio.duration) && audio.duration > 0) seek.value = (audio.currentTime / audio.duration) * 100;
});
seek.addEventListener("input", event => { if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = (Number(event.target.value) / 100) * audio.duration; });
const volumeSlider = $("volume");
const volumeToggle = $("volume-toggle");
const volumeIcon = $("volume-icon");
const volumeOnMarkup = '<path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
const volumeOffMarkup = '<path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';
function syncVolumeIcon() {
  const muted = audio.muted || audio.volume === 0;
  volumeIcon.innerHTML = muted ? volumeOffMarkup : volumeOnMarkup;
  volumeToggle.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
  volumeToggle.title = muted ? "Unmute audio" : "Mute audio";
  volumeToggle.classList.toggle("is-muted", muted);
}
volumeToggle.addEventListener("click", () => {
  if (audio.muted || audio.volume === 0) {
    audio.muted = false;
    if (audio.volume === 0) { audio.volume = 0.65; volumeSlider.value = "0.65"; }
  } else {
    audio.muted = true;
  }
  syncVolumeIcon();
});
volumeSlider.addEventListener("input", event => {
  audio.volume = Number(event.target.value);
  if (audio.volume > 0) audio.muted = false;
  syncVolumeIcon();
});
audio.volume = 0.65;
audio.loop = true;
syncVolumeIcon();


function toggleAudioCredits() {
  const card = $("audio-card");
  const flipped = card.classList.toggle("is-flipped");
  $("audio-card").querySelector(".audio-front").setAttribute("aria-hidden", String(flipped));
  $("audio-card").querySelector(".audio-back").setAttribute("aria-hidden", String(!flipped));
}

// Clicking the card surface toggles the credits; controls and links keep their normal actions.
$("audio-card").addEventListener("click", event => {
  if (event.target.closest("button, a, input, audio, label")) return;
  toggleAudioCredits();
});
document.querySelectorAll("[data-audio-flip]").forEach(button => button.addEventListener("click", event => {
  event.stopPropagation();
  toggleAudioCredits();
}));

window.addEventListener("DOMContentLoaded", () => {
  requestAnimationFrame(() => {
    document.body.classList.remove("page-entering");
    document.body.classList.add("page-entered");
  });
}, { once: true });

applyStaticSettings();
connectLanyard();



(() => {
  const cursor = document.querySelector(".custom-cursor");
  const group = document.querySelector(".layout");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!finePointer || reduceMotion || !group) {
    if (cursor) cursor.hidden = true;
    return;
  }

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let frame = 0;

  function update() {
    frame = 0;
    const nx = (x / Math.max(window.innerWidth, 1) - 0.5) * 2;
    const ny = (y / Math.max(window.innerHeight, 1) - 0.5) * 2;
    group.style.setProperty("--group-x", `${nx * 12}px`);
    group.style.setProperty("--group-y", `${ny * 9}px`);
    group.style.setProperty("--group-tilt-x", `${-ny * 1.8}deg`);
    group.style.setProperty("--group-tilt-y", `${nx * 2.2}deg`);

    if (cursor) {
      cursor.style.left = `${x}px`;
      cursor.style.top = `${y}px`;
      cursor.style.transform = "translate(-50%, -50%)";
    }
  }

  window.addEventListener("pointermove", (event) => {
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(update);
  }, { passive: true });

  window.addEventListener("pointerleave", () => {
    ["--group-x", "--group-y", "--group-tilt-x", "--group-tilt-y"].forEach(name => group.style.setProperty(name, name.includes("tilt") ? "0deg" : "0px"));
    if (cursor) cursor.style.opacity = "0";
  });
  window.addEventListener("pointerenter", () => { if (cursor) cursor.style.opacity = "1"; });
  document.addEventListener("pointerdown", () => cursor?.classList.add("is-down"));
  document.addEventListener("pointerup", () => cursor?.classList.remove("is-down"));
  document.querySelectorAll("a, button, input").forEach((element) => {
    element.addEventListener("pointerenter", () => cursor?.classList.add("is-hover"));
    element.addEventListener("pointerleave", () => cursor?.classList.remove("is-hover"));
  });
  update();
})();
