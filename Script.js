let currentSong = new Audio();
let songs = [];
let currFolder = "";

// Format time
function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

// Get songs from folder
async function getSongs(folder) {

    currFolder = `songs/${folder}`;

    let a = await fetch(`http://127.0.0.1:3000/${currFolder}/`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let as = div.getElementsByTagName("a");

    songs = [];

    for (let element of as) {

        if (element.href.endsWith(".mp3")) {

            let cleanUrl = decodeURIComponent(element.href)
                .replaceAll("\\", "/")
                .replaceAll("%5C", "/");

            let file = cleanUrl.split("/").pop();

            songs.push(file);
        }
    }

    // Show all songs in playlist
    let songUL = document.querySelector(".songList ul");

    songUL.innerHTML = "";

    for (const song of songs) {

        songUL.innerHTML += `
        <li>
            <img class="invert" src="icon/music.svg" alt="">

            <div class="info">
                <div>${song}</div>
                <div>Aman Singh</div>
            </div>

            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="icon/play.svg" alt="">
            </div>
        </li>`;
    }

    // Attach click listener to songs
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach((e) => {

        e.addEventListener("click", () => {

            let track = e.querySelector(".info").firstElementChild.innerHTML.trim();

            playMusic(track);
        });
    });

    return songs;
}

// Play music
const playMusic = (track, pause = false) => {

    currentSong.src = `${currFolder}/${track}`;

    if (!pause) {
        currentSong.play();
        play.src = "icon/pause.svg";
    }

    document.querySelector(".songinfo").innerHTML = decodeURIComponent(track);

    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
};

// Display albums
async function displayAlbums() {

    let a = await fetch("http://127.0.0.1:3000/songs/");
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let anchors = div.getElementsByTagName("a");

    let cardContainer = document.querySelector(".cardContainer");

    cardContainer.innerHTML = "";

    let folders = [];

    // Extract valid folders
    for (let e of anchors) {

        let href = e.getAttribute("href");

        // Skip invalid links
        if (!href || href === "../") continue;

        // Example href => Trending/
        if (href.includes("songs")) {

            // Decode URL
            let cleanHref = decodeURIComponent(href);

            // Convert backslashes to forward slashes
            cleanHref = cleanHref.replaceAll("\\", "/");

            let parts = cleanHref.split("/").filter(e => e.trim() !== "");

            let folder = parts[parts.length - 1];

            if (folder && !folders.includes(folder)) {

                folders.push(folder);
            }
        }
    }

    // Create cards
    for (let folder of folders) {

        try {

            let a = await fetch(`http://127.0.0.1:3000/songs/${folder}/info.json`);

            let response = await a.json();

            cardContainer.innerHTML += `
            <div data-folder="${folder}" class="card">

                <div class="play">
                    <svg class="play-btn" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 75 75">
                        <circle class="play-bg" cx="37.5" cy="37.5" r="28" />
                        <path class="play-icon" d="M32 27v21l16-10.5-16-10.5z" />
                    </svg>
                </div>

                <img src="songs/${folder}/cover.jpg" alt="">

                <h2>${response.title}</h2>

                <p>${response.description}</p>

            </div>`;
        }

        catch (error) {
        }
    }

    // Card click listeners
    Array.from(document.getElementsByClassName("card")).forEach((card) => {

        card.addEventListener("click", async (item) => {

            let folder = item.currentTarget.dataset.folder;

            songs = await getSongs(folder);

            playMusic(songs[0]);
        });
    });
}

// Main function
async function main() {

    // Load default songs
    await getSongs("Hits");

    playMusic(songs[0], true);

    // Display albums
    await displayAlbums();

    // Play / Pause
    play.addEventListener("click", () => {

        if (currentSong.paused) {

            currentSong.play();

            play.src = "icon/pause.svg";

        } else {

            currentSong.pause();

            play.src = "icon/play.svg";
        }
    });

    // Update seekbar
    currentSong.addEventListener("timeupdate", () => {

        document.querySelector(".songtime").innerHTML =
            `${formatTime(currentSong.currentTime)} / ${formatTime(currentSong.duration)}`;

        document.querySelector(".circle").style.left =
            (currentSong.currentTime / currentSong.duration) * 100 + "%";
    });

    // Seekbar click
    document.querySelector(".seekbar").addEventListener("click", (e) => {

        let percent =
            (e.offsetX / e.target.getBoundingClientRect().width) * 100;

        document.querySelector(".circle").style.left = percent + "%";

        currentSong.currentTime =
            (currentSong.duration * percent) / 100;
    });

    // Hamburger menu
    document.querySelector(".hamburger").addEventListener("click", () => {

        document.querySelector(".left").style.left = "0";
    });

    // Close sidebar
    document.querySelector(".close").addEventListener("click", () => {

        document.querySelector(".left").style.left = "-122%";
    });

    // Previous song
    previous.addEventListener("click", () => {

        let currentFile = decodeURIComponent(currentSong.src.split("/").pop());

        let index = songs.indexOf(currentFile);

        if ((index - 1) >= 0) {

            playMusic(songs[index - 1]);
        }
    });

    // Next song
    next.addEventListener("click", () => {

        let currentFile = decodeURIComponent(currentSong.src.split("/").pop());

        let index = songs.indexOf(currentFile);

        if ((index + 1) < songs.length) {

            playMusic(songs[index + 1]);
        }
    });

    // Volume control
    document.querySelector(".range input").addEventListener("change", (e) => {

        currentSong.volume = parseInt(e.target.value) / 100;
    });

    // add EventListener to mute
    document.querySelector(".volume>img").addEventListener("click", e=>{
        if(e.target.src.includes("icon/volume.svg")){
            e.target.src = e.target.src.replace ("icon/volume.svg", "icon/mute.svg")
            currentSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        }else{
            e.target.src = e.target.src.replace ("icon/mute.svg", "icon/volume.svg")
            currentSong.volume = .10;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }
    })
}

// Start app
main();