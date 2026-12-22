const scenes = [...document.querySelectorAll(".scene")];
const music = document.getElementById("birthdayMusic");
const musicToggle = document.getElementById("musicToggle");
let currentPage = 0;
let audioContext;
let analyser;
let micStream;
let micFrame;
let blowStartedAt = 0;
let candlesOut = false;

function showScene(id) {
  scenes.forEach(scene => {
    const active = scene.id === id;
    scene.classList.toggle("active", active);
    scene.setAttribute("aria-hidden", String(!active));
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

musicToggle.addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();
      musicToggle.innerHTML = "♫ <span>Pause music</span>";
      musicToggle.setAttribute("aria-label", "Pause background music");
    } else {
      music.pause();
      musicToggle.innerHTML = "♫ <span>Play music</span>";
      musicToggle.setAttribute("aria-label", "Play background music");
    }
  } catch {
    alert("Add your music file at assets/audio/background-music.mp3 first.");
  }
});

document.getElementById("openLetter").addEventListener("click", event => {
  event.currentTarget.classList.add("opening-out");
  setTimeout(() => showScene("letterScene"), 850);
});

document.getElementById("closeLetter").addEventListener("click", () => {
  showScene("albumScene");
  renderPage();
});

const pages = [
  `<p class="eyebrow">A little introduction</p><h3>Some people make life<br><em>a little brighter.</em></h3><p>This album is a small celebration of you, the moments we remember, and the person you continue to become.</p>`,
  `<p class="eyebrow">A moment worth keeping</p><img class="album-photo" src="assets/images/anna-01.jpg" alt="A favourite photograph of Anna" onerror="this.style.display='none'"><p class="photo-caption">A little sass, a lot of confidence, and a personality that deserves its own spotlight.</p>`,
  `<p class="eyebrow">Another page, another memory</p><img class="album-photo" src="assets/images/anna-02.jpg" alt="Another favourite photograph of Anna" onerror="this.style.display='none'"><p class="photo-caption">A little elegance, a little mischief, and a whole lot of Anna. Some moments don't need words.</p>`,
  `<p class="eyebrow">A wish for your next chapter</p><h3>Keep becoming.</h3><p>May your ambition keep finding room to grow, may kindness find its way back to you, and may life surprise you with beautiful possibilities.</p><button class="primary-button" id="toFinale">Turn to your birthday surprise →</button>`
];

function renderPage() {
  document.getElementById("pageContent").innerHTML = pages[currentPage];
  document.getElementById("pageNumber").textContent = `${String(currentPage + 1).padStart(2, "0")} / 04`;
  document.getElementById("prevPage").disabled = currentPage === 0;
  document.getElementById("nextPage").textContent = currentPage === pages.length - 1 ? "✓" : "›";
  const finaleButton = document.getElementById("toFinale");
  if (finaleButton) finaleButton.addEventListener("click", () => showScene("finaleScene"));
}
function turnPage(direction) {
  const next = currentPage + direction;
  if (next < 0) return;
  if (next >= pages.length) {
    showScene("finaleScene");
    return;
  }
  currentPage = next;
  const page = document.getElementById("albumPage");
  page.animate([{ opacity: 1, transform: "rotateY(0)" }, { opacity: .25, transform: `rotateY(${direction > 0 ? -12 : 12}deg)` }, { opacity: 1, transform: "rotateY(0)" }], { duration: 420, easing: "ease-in-out" });
  renderPage();
}
document.getElementById("prevPage").addEventListener("click", () => turnPage(-1));
document.getElementById("nextPage").addEventListener("click", () => turnPage(1));

let touchStartX = 0;
const albumPage = document.getElementById("albumPage");
albumPage.addEventListener("touchstart", e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
albumPage.addEventListener("touchend", e => {
  const delta = e.changedTouches[0].screenX - touchStartX;
  if (Math.abs(delta) > 45) turnPage(delta < 0 ? 1 : -1);
}, { passive: true });

function extinguishCandles() {
  if (candlesOut) return;
  candlesOut = true;
  document.getElementById("flames").classList.add("out");
  document.getElementById("wishPrompt").textContent = "Your wish is yours to keep. ♡";
  document.getElementById("candleActions").hidden = true;
  document.getElementById("micStatus").textContent = "";
  document.getElementById("finalMessage").hidden = false;
  stopMicrophone();
}

async function startMicrophone() {
  const status = document.getElementById("micStatus");
  if (!navigator.mediaDevices?.getUserMedia) {
    status.textContent = "Microphone access isn't available here. Use the button instead.";
    return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(micStream);
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 1024;
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    status.textContent = "Microphone ready. Blow gently towards your phone.";
    const detect = () => {
      if (candlesOut || !analyser) return;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const value of data) sum += Math.abs(value - 128);
      const average = sum / data.length;
      if (average > 12) {
        if (!blowStartedAt) blowStartedAt = Date.now();
        if (Date.now() - blowStartedAt > 650) {
          extinguishCandles();
          return;
        }
      } else {
        blowStartedAt = 0;
      }
      micFrame = requestAnimationFrame(detect);
    };
    detect();
  } catch {
    status.textContent = "Microphone permission was not granted. You can use the button instead.";
    stopMicrophone();
  }
}

function stopMicrophone() {
  if (micFrame) cancelAnimationFrame(micFrame);
  if (micStream) micStream.getTracks().forEach(track => track.stop());
  if (audioContext && audioContext.state !== "closed") audioContext.close();
  micStream = null;
  analyser = null;
  audioContext = null;
}
document.getElementById("micButton").addEventListener("click", startMicrophone);
document.getElementById("blowButton").addEventListener("click", extinguishCandles);
window.addEventListener("pagehide", stopMicrophone);
