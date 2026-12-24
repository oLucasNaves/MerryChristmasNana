const journey = document.getElementById("journey");
const map = document.getElementById("journey-map");
const canvas = document.getElementById("journey-trail");
const ctx = canvas.getContext("2d");
const plane = document.getElementById("journey-plane");
const traveler = document.getElementById("traveler");
const destination = document.getElementById("destination");
const heart = document.getElementById("arrival-heart");
const button = document.getElementById("journey-button");
const status = document.getElementById("journey-status");
const nextCard = document.getElementById("christmas-card");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const music = document.getElementById("musica");
const musicToggle = document.getElementById("music-toggle");

function updateMusicButton() {
    const playing = !music.paused;
    const label = playing ? "Musik pausieren" : "Musik abspielen";
    musicToggle.textContent = playing ? "♫ Ⅱ" : "♫ ▶";
    musicToggle.setAttribute("aria-label", label);
    musicToggle.title = label;
}

function startMusic() {
    musicToggle.hidden = false;
    music.volume = 0.3;
    // Initiated on the click, not after the animation, for mobile browsers.
    music.play().catch(updateMusicButton);
}

music.addEventListener("play", updateMusicButton);
music.addEventListener("pause", updateMusicButton);
musicToggle.addEventListener("click", () => {
    if (music.paused) startMusic();
    else music.pause();
});

let progress = 0;
let moving = false;

// Quadratic curve above the ocean; coordinates are proportional to the image.
const start = { x: .175, y: .608 };
const destinationPoint = { x: .905, y: .177 };
const control = { x: .42, y: .06 };
function finishPoint() {
    // Position Lucas next to Ana Laura without covering her portrait.
    const width = map.clientWidth || 1;
    const travelerWidth = traveler.getBoundingClientRect().width;
    const destinationWidth = destination.getBoundingClientRect().width;
    const gap = Math.max(4, width * .012);
    const separation = (travelerWidth / 2 + destinationWidth / 2 + gap) / width;
    return { x: destinationPoint.x - separation, y: destinationPoint.y };
}

function point(t, finish) {
    const u = 1 - t;
    return {
        x: u * u * start.x + 2 * u * t * control.x + t * t * finish.x,
        y: u * u * start.y + 2 * u * t * control.y + t * t * finish.y
    };
}

function draw(t) {
    const finish = finishPoint();
    const width = map.clientWidth;
    const height = map.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
    }
    if (ctx) {
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.lineCap = "round";
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = "#f4d28a";
        ctx.setLineDash([2, 8]);
        ctx.beginPath();
        ctx.moveTo(start.x * width, start.y * height);
        for (let i = 1; i <= 150; i++) {
            const p = point(t * i / 150, finish);
            ctx.lineTo(p.x * width, p.y * height);
        }
        ctx.stroke();
    }
    const p = point(t, finish);
    traveler.style.left = (p.x * 100) + "%";
    traveler.style.top = (p.y * 100) + "%";
    heart.style.left = ((finish.x + destinationPoint.x) / 2 * 100) + "%";
    heart.style.top = Math.max(6, (destinationPoint.y - traveler.getBoundingClientRect().height / (2 * height) - .04) * 100) + "%";
}

window.addEventListener("resize", () => { if (moving) draw(progress); });
button.addEventListener("click", () => {
    if (moving) return;
    startMusic();
    moving = true;
    button.disabled = true;
    button.textContent = "Ich bin unterwegs...";
    status.textContent = "Mein Herz ist auf dem Weg zu dir.";
    traveler.classList.add("traveling");
    plane.classList.add("flying");
    const duration = 10000;
    const started = performance.now();
    function frame(now) {
        progress = Math.min((now - started) / duration, 1);
        draw(progress);
        if (progress < 1) {
            requestAnimationFrame(frame);
        } else {
            plane.classList.remove("flying");
            heart.classList.add("visible");
            status.textContent = "Endlich bei dir! ❤️";
            button.textContent = "Frohe Weihnachten!";
            setTimeout(() => {
                journey.classList.add("departing");
                setTimeout(() => {
                    journey.hidden = true;
                    nextCard.hidden = false;
                    window.scrollTo(0, 0);
                }, reduceMotion ? 0 : 650);
            }, reduceMotion ? 200 : 2200);
        }
    }
    requestAnimationFrame(frame);
});
