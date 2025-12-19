/**
 * SERENE AUDIO CORE - SREE PLAYER LOGIC
 * Handles searching, queue management, and playback using the JioSaavn API.
 */

const API_URL = "https://jiosaavn-api.vercel.app/search?query=";

// DOM Elements
const input = document.getElementById("searchInput");
const btn = document.getElementById("searchBtn");
const statusText = document.getElementById("status");
const queueList = document.getElementById("queueList");
const emptyMsg = document.getElementById("emptyMsg");
const clearBtn = document.getElementById("clearBtn");

const playerBar = document.getElementById("playerBar");
const audioPlayer = document.getElementById("audioPlayer");
const playerTitle = document.getElementById("playerTitle");
const playerArtist = document.getElementById("playerArtist");
const playerCover = document.getElementById("playerCover");

let queue = [];
let currentIndex = -1;

// Initialize App
window.onload = () => {
    const saved = localStorage.getItem("songQueue");
    if (saved) {
        queue = JSON.parse(saved);
        if (queue.length > 0) {
            emptyMsg.style.display = "none";
            renderQueue();
        }
    }
};

// Search Event Listeners
btn.onclick = search;
input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") search();
});

/**
 * Searches for a song and adds the top result to the queue
 */
async function search() {
    const query = input.value.trim();
    if (!query) return;

    updateStatus("Searching...", "yellow");

    try {
        const response = await fetch(API_URL + encodeURIComponent(query));
        const data = await response.json();
        const results = data.results;

        if (!results || results.length === 0) {
            updateStatus("Not found", "red");
            return;
        }

        const song = results[0];
        
        // Map API data to our format
        addToQueue(
            song.title,
            song.more_info.singers || "Unknown Artist",
            song.image[2], // High-quality image
            song.more_info.vlink // Audio link
        );

        updateStatus("Added to Queue ✔", "green");
        input.value = ""; // Clear input after success
    } catch (error) {
        console.error("Search Error:", error);
        updateStatus("Connection Error ❌", "red");
    }
}

/**
 * Adds a song object to the queue and updates storage
 */
function addToQueue(title, artist, img, url) {
    emptyMsg.style.display = "none";

    const newSong = { title, artist, img, url };
    queue.push(newSong);

    localStorage.setItem("songQueue", JSON.stringify(queue));
    renderQueue();
}

/**
 * Renders the stylish grid of songs in the queue
 */
function renderQueue() {
    queueList.innerHTML = "";

    queue.forEach((song, i) => {
        const card = document.createElement("div");
        
        // Modern card styling with hover effects
        card.className = "song-card flex items-center gap-4 bg-white/5 p-4 rounded-[1.5rem] border border-white/5 cursor-pointer group animate-in fade-in duration-300";
        
        card.innerHTML = `
            <div class="relative overflow-hidden rounded-xl w-16 h-16 flex-shrink-0">
                <img src="${song.img}" alt="${song.title}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
                <div class="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
                </div>
            </div>
            <div class="flex-1 min-w-0">
                <p class="font-bold text-base text-zinc-100 truncate mb-0.5">${song.title}</p>
                <p class="text-xs text-zinc-500 font-medium truncate">${song.artist}</p>
            </div>
            <div class="text-zinc-600 group-hover:text-yellow-400 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v4l3 3"></path></svg>
            </div>
        `;

        card.onclick = () => playSong(i);
        queueList.appendChild(card);
    });
}

/**
 * Updates the Sree Player bar and starts playback
 */
function playSong(index) {
    if (index < 0 || index >= queue.length) return;

    currentIndex = index;
    const song = queue[index];

    // Update UI elements in the player bar
    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;
    playerCover.src = song.img;
    
    // Smooth fade in for the player cover
    playerCover.classList.add('opacity-0');
    setTimeout(() => playerCover.classList.remove('opacity-0'), 50);

    audioPlayer.src = song.url;
    audioPlayer.play();

    updateStatus(`Playing: ${song.title}`, "yellow");
}

/**
 * Professional Auto-Play Next Logic
 */
audioPlayer.onended = () => {
    if (currentIndex + 1 < queue.length) {
        playSong(currentIndex + 1);
    } else {
        updateStatus("Playlist ended", "zinc");
    }
};

/**
 * Clear Queue functionality
 */
clearBtn.onclick = () => {
    queue = [];
    currentIndex = -1;
    localStorage.removeItem("songQueue");

    queueList.innerHTML = "";
    emptyMsg.style.display = "flex";

    // Stop player
    audioPlayer.pause();
    audioPlayer.src = "";
    playerTitle.textContent = "Sree Player";
    playerArtist.textContent = "Queue cleared";
    playerCover.src = "";

    updateStatus("Queue cleared ✔", "red");
};

/**
 * Helper to update the UI status text with colors
 */
function updateStatus(text, colorClass) {
    statusText.textContent = text;
    // Map colors to Zinc/Yellow system
    if (colorClass === "yellow") statusText.className = "text-xs text-yellow-500 font-bold";
    else if (colorClass === "red") statusText.className = "text-xs text-red-500 font-bold";
    else if (colorClass === "green") statusText.className = "text-xs text-emerald-500 font-bold";
    else statusText.className = "text-xs text-zinc-400";
}