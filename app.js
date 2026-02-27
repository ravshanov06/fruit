// the link to your model provided by Teachable Machine export panel
const MODEL_URL = "./TicTacToe_new/";

let model, webcam, labelContainer, maxPredictions;
let isStarted = true; // Auto-start scanning

const startBtn = document.getElementById('start-btn');
const loadingScreen = document.getElementById('loading-screen');
const resultsPanel = document.getElementById('results-panel');
const topResultEl = document.getElementById('top-result');

async function init() {
    try {
        const modelURL = MODEL_URL + "model.json";
        const metadataURL = MODEL_URL + "metadata.json";

        // 1. Load the model
        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();

        // 2. Setup webcam
        const flip = true;
        // Using optimized settings for mobile
        webcam = new tmImage.Webcam(400, 400, flip);
        await webcam.setup(); // request access to the webcam
        await webcam.play();

        // 3. Setup UI
        document.getElementById("webcam-container").appendChild(webcam.canvas);
        labelContainer = document.getElementById("label-container");

        // Create progress bars for each class
        for (let i = 0; i < maxPredictions; i++) {
            const item = document.createElement("div");
            item.className = "label-item";

            const name = document.createElement("span");
            name.className = "label-name";

            const barBg = document.createElement("div");
            barBg.className = "confidence-bg";

            const bar = document.createElement("div");
            bar.className = "confidence-bar";

            barBg.appendChild(bar);
            item.appendChild(name);
            item.appendChild(barBg);
            labelContainer.appendChild(item);
        }

        // 4. Hide loading screen and show results
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.style.display = 'none';
            resultsPanel.style.display = 'block';
        }, 500);

        // Start loop
        window.requestAnimationFrame(loop);
    } catch (error) {
        console.error("Initialization failed:", error);
        alert("Could not access camera or load model. Please ensure you are on HTTPS and have given camera permissions.");
    }
}

async function loop() {
    if (isStarted) {
        webcam.update();
        await predict();
    }
    window.requestAnimationFrame(loop);
}

async function predict() {
    const prediction = await model.predict(webcam.canvas);

    // Sort to find the top prediction
    const sortedPredictions = [...prediction].sort((a, b) => b.probability - a.probability);
    const top = sortedPredictions[0];

    // Update Top Result Display
    if (top.probability > 0.3) {
        topResultEl.querySelector('.fruit-name').textContent = top.className;
        topResultEl.querySelector('.prob').textContent = `${(top.probability * 100).toFixed(0)}% Confidence`;
    }

    // Update Individual Bars
    for (let i = 0; i < maxPredictions; i++) {
        const p = prediction[i];
        const item = labelContainer.childNodes[i];
        item.querySelector('.label-name').textContent = p.className;
        item.querySelector('.confidence-bar').style.width = (p.probability * 100) + "%";
    }
}

startBtn.addEventListener('click', () => {
    if (!isStarted) {
        isStarted = true;
        startBtn.textContent = "Scanning...";
        startBtn.style.opacity = "0.7";
        resultsPanel.style.display = "block";
    }
});

// Auto-init on load
window.addEventListener('DOMContentLoaded', init);
