
const profileRoutes = {
    kenchie: "kenchie.html",
    kyu: "kyu.html",
};

const form = document.getElementById("profile-form");
const input = document.getElementById("profile-input");
const message = document.getElementById("terminal-message");
const preview = document.querySelector(".typed-preview");
const promptLine = document.getElementById("prompt-line");


const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function playTerminalIntro() {
    const lines = [...document.querySelectorAll(".terminal-line[data-typing]")];
    for (const line of lines) {
        const text = line.dataset.typing;
        line.classList.add("is-typing");
        for (const character of text) {
            line.textContent += character;
            await sleep(24);
        }
        line.classList.remove("is-typing");
        await sleep(170);
    }
    promptLine.classList.add("is-ready");
    input.focus();
}
playTerminalIntro();

input.addEventListener("input", () => {
    preview.textContent = input.value.trim() || "...";
    message.textContent = " ";
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const requestedProfile = input.value.trim().toLowerCase();

    if (!requestedProfile) {
        message.textContent = "enter a profile name to continue";
        input.focus();
        return;
    }

    const destination = profileRoutes[requestedProfile];
    if (destination) {
        input.disabled = true;
        message.classList.remove("is-error");
        message.classList.add("is-success");
        message.textContent = "";
        const acceptedText = "ACCESS ACCEPTED...";
        for (const character of acceptedText) {
            message.textContent += character;
            await sleep(45);
        }
        await sleep(420);
        document.body.classList.add("page-leaving");
        await sleep(620);
        window.location.href = destination;
    } else {
        message.classList.remove("is-success");
        message.classList.add("is-error");
        message.textContent = `profile not found: ${requestedProfile}`;
        input.select();
    }
});
