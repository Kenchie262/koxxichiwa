
const PROFILE_CONFIG = {
  discordUserId: "444393598621057054",
  displayName: "",
  coverTitle: "",
  bannerImage: "https://file.garden/avfrhhNmL46cQZyA/ujasjajssaj.gif",
  profileTag: "PROFILE / ONLINE",
  bio: "when I go by",
  quote: "destiny called me",

  playlist: [
    {
      title: "Shut It Down",
      artist: "Drake",
      src: "https://file.garden/avfrhhNmL46cQZyA/Shut%20It%20Down.mp3",
      albumArt: "https://file.garden/avfrhhNmL46cQZyA/images.jpg",
      credits: "This track is currently playing as the background music.",
      youtubeUrl: "https://youtu.be/AYrrK0FhW14?si=U3hXqUSbYjmJhsHu",
      
    },
    {
      title: "Hold On We're Going Home",
      artist: "Drake",
      src: "https://file.garden/avfrhhNmL46cQZyA/Hold%20On%2C%20We're%20Going%20Home%20(feat.%20Majid%20Jordan).mp3",
      albumArt: "https://file.garden/avfrhhNmL46cQZyA/holdon.jpg",
      credits: "This track is currently playing as the background music.",
      youtubeUrl: "https://youtu.be/GxgqpCdOKak?si=QBgR4hQo7iuM9k9ihttps://youtu.be/GxgqpCdOKak?si=QBgR4hQo7iuM9k9i",
    }
  ],
  socials: {
    discord: "https://discord.gg/nEPFkChbR", instagram: "https://www.instagram.com/k0xx.z7", tiktok: "https://www.tiktok.com/@raiyukench", facebook: "https://www.facebook.com/kenchie.pablo.triad"
  },
  websites: [
    { name: "KONNICHIWA", tag: "MAIN", description: "website description", url: "https://konnichiwa.vercel.app/", image: "https://file.garden/avfrhhNmL46cQZyA/konchris.png" },
    { name: "KENCHIE COF", tag: "WEB", description: "website description", url: "https://kenchie-xi.vercel.app/", image: "https://file.garden/avfrhhNmL46cQZyA/LOGOKENCHIE.png" },
    { name: "CHAVEZ", tag: "COMMUNITY", description: "website description", url: "https://chavezzz.vercel.app/", image: "https://file.garden/avfrhhNmL46cQZyA/chavezlogo.gif" },
    { name: "AL-FARSI", tag: "♱", description: "website description", url: "https://al-farsi.vercel.app/", image: "https://file.garden/avfrhhNmL46cQZyA/ALFARSI%20BG.png" }
  ]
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

let currentTrackIndex = 0;
let playlistReady = false;
function setupPlaylist() {
  if (playlistReady) return;
  const tracks = (PROFILE_CONFIG.playlist || []).filter(track => track && typeof track === "object");
  if (!tracks.length) return;
  playlistReady = true;

  const player = $("profile-audio");
  const card = $("audio-card");
  const previousButton = $("previous-track");
  const nextButton = $("next-track");
  const youtube = $("youtube-link");
  let switchingTrack = false;

  function updateNavigation() {
    const unavailable = tracks.length < 2;
    previousButton.disabled = unavailable;
    nextButton.disabled = unavailable;
    previousButton.setAttribute("aria-disabled", String(unavailable));
    nextButton.setAttribute("aria-disabled", String(unavailable));
  }

  function showTrack(index, autoplay = false) {
    if (!tracks.length) return;
    currentTrackIndex = ((index % tracks.length) + tracks.length) % tracks.length;
    const track = tracks[currentTrackIndex];
    switchingTrack = true;

    $("track-title").textContent = track.title || "Untitled track";
    $("track-artist").textContent = track.artist || "Unknown artist";
    $("credit-title").textContent = track.title || "Untitled track";
    $("credit-artist").textContent = track.artist || "Unknown artist";
    $("track-credits").textContent = track.credits || "No additional credits provided for this track.";

    const artUrl = normalizeImageUrl(track.albumArt);
    const art = $("track-art");
    art.replaceChildren();
    if (artUrl) {
      const image = document.createElement("img");
      image.src = artUrl;
      image.alt = "Album artwork";
      image.onerror = () => { image.remove(); if (!art.childElementCount) art.textContent = "♪"; };
      art.appendChild(image);
    } else {
      art.textContent = "♪";
    }

    const youtubeUrl = String(track.youtubeUrl || "").trim();
    youtube.hidden = !/^https?:\/\//i.test(youtubeUrl);
    youtube.href = youtube.hidden ? "#" : youtubeUrl;

    player.pause();
    player.removeAttribute("src");
    const audioUrl = String(track.src || "").trim();
    if (audioUrl) {
      player.src = audioUrl;
      player.load();
    }
    $("current-time").textContent = "0:00";
    $("duration").textContent = "0:00";
    $("seek").value = "0";
    updateNavigation();

    if (autoplay && audioUrl) {
      player.play().catch(() => {
        // Browsers may block playback until the user interacts with the page.
      });
    }
    switchingTrack = false;
  }

  previousButton.addEventListener("click", event => {
    event.stopPropagation();
    if (tracks.length > 1) showTrack(currentTrackIndex - 1, true);
  });
  nextButton.addEventListener("click", event => {
    event.stopPropagation();
    if (tracks.length > 1) showTrack(currentTrackIndex + 1, true);
  });
  player.addEventListener("ended", () => {
    if (!switchingTrack && tracks.length > 1) showTrack(currentTrackIndex + 1, true);
  });
  showTrack(0, false);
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
  setupPlaylist();
  document.querySelectorAll("[data-social]").forEach(link => {
    const url = PROFILE_CONFIG.socials[link.dataset.social] || "#";
    link.href = url;
    if (url === "#") link.addEventListener("click", e => e.preventDefault());
  });
  $("server-list").innerHTML = PROFILE_CONFIG.websites.map((website, index) => {
    const url = website.url || "#";
    const isConfigured = url !== "#";
    return `
    <a class="glass server-card website-card${isConfigured ? " is-configured" : " is-placeholder"}" href="${escapeAttr(url)}" ${isConfigured ? 'target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"'}>
      <div class="server-icon">${normalizeImageUrl(website.image) ? `<img src="${escapeAttr(normalizeImageUrl(website.image))}" alt="" loading="lazy" onerror="this.remove()">` : String(index + 1).padStart(2,"0")}</div>
      <div class="server-copy"><strong>${escapeHTML(website.name)} <em>${escapeHTML(website.tag)}</em></strong><small>${escapeHTML(website.description)}</small></div>
      <span class="join">OPEN</span>
    </a>`;
  }).join("");
  $("server-list").querySelectorAll(".website-card.is-placeholder").forEach(card => card.addEventListener("click", event => event.preventDefault()));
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
audio.addEventListener("play", () => document.querySelector(".audio-card")?.classList.add("is-playing"));
audio.addEventListener("pause", () => document.querySelector(".audio-card")?.classList.remove("is-playing"));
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
audio.loop = false;
syncVolumeIcon();


function toggleAudioCredits() {
  const card = $("audio-card");
  const flipped = card.classList.toggle("is-flipped");
  document.querySelector(".audio-front").setAttribute("aria-hidden", String(flipped));
  document.querySelector(".audio-back").setAttribute("aria-hidden", String(!flipped));
}


$("audio-card").addEventListener("click", event => {
  if (event.target.closest("button, a, input, audio, label")) return;
  toggleAudioCredits();
});
document.querySelectorAll("[data-audio-flip]").forEach(button => {
  button.addEventListener("click", event => {
    event.stopPropagation();
    toggleAudioCredits();
  });
});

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
