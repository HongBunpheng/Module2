    const apps = ["Instagram", "Gaming", "Study", "Music"];

    const COLORS = {
    Instagram: "#8B5CF6",
    Gaming: "#c663f1ff",
    Study: "#2DD4BF",
    Music: "#F59E0B",
    };

    const sessions = [];
    let currentTracker = null;

    const appsContainer = document.getElementById("apps");
    const activeText = document.querySelector(".active");
    const timerText = document.querySelector(".timer");
    const stopBtn = document.getElementById("stopBtn");
    const historyList = document.getElementById("history");
    const totalText = document.querySelector(".total");
    const canvas = document.getElementById("chart");
    const ctx = canvas.getContext("2d");
    const legend = document.getElementById("legend");

    const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
    };

    const formatClock = (date) =>
    date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });

    const createTracker = (app) => {
    let seconds = 0;
    let interval = null;
    const start = new Date();

    return {
        start() {
        interval = setInterval(() => {
            seconds++;
            timerText.textContent = formatTime(seconds);
        }, 1000);
        },
        stop() {
        clearInterval(interval);
        return { app, seconds, start, end: new Date() };
        },
    };
    };

    const resizeCanvas = () => {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const renderTimeline = () => {
    historyList.innerHTML = "";
    sessions.forEach((s) => {
        const li = document.createElement("li");
        li.innerHTML = `
        <span>${s.app}</span>
        <span>${formatClock(s.start)} → ${formatClock(s.end)}</span>
        `;
        historyList.appendChild(li);
    });
    };

    const calculateTotal = () => {
    const total = sessions.reduce((sum, s) => sum + s.seconds, 0);
    totalText.textContent = `Total today: ${formatTime(total)}`;
    };

    const renderLegend = () => {
    legend.innerHTML = "";
    apps.forEach((app) => {
        const total = sessions.reduce(
        (sum, s) => (s.app === app ? sum + s.seconds : sum),
        0
        );
        if (total === 0) return;

        const item = document.createElement("div");
        item.className = "legend-item";
        item.innerHTML = `
        <span class="legend-dot" style="background:${COLORS[app]}"></span>
        <span>${app}</span>
        `;
        legend.appendChild(item);
    });
    };

    const renderChart = () => {
    resizeCanvas();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const totals = {};
    apps.forEach((a) => (totals[a] = 0));
    sessions.forEach((s) => (totals[s.app] += s.seconds));

    const totalTime = Object.values(totals).reduce((a, b) => a + b, 0);
    if (totalTime === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const cx = canvas.width / (2 * dpr);
    const cy = canvas.height / (2 * dpr);
    const radius = Math.min(cx, cy) - 12;
    const innerRadius = radius * 0.65;

    let angle = -Math.PI / 2;

    Object.entries(totals).forEach(([app, value]) => {
        if (value === 0) return;
        const slice = (value / totalTime) * Math.PI * 2;

        ctx.beginPath();
        ctx.arc(cx, cy, radius, angle, angle + slice);
        ctx.arc(cx, cy, innerRadius, angle + slice, angle, true);
        ctx.closePath();
        ctx.fillStyle = COLORS[app];
        ctx.fill();

        angle += slice;
    });

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#1c1c1e";
    ctx.font = "600 14px Inter, system-ui";
    ctx.fillText("Usage", cx, cy - 8);

    ctx.fillStyle = "#6b6b75";
    ctx.font = "12px Inter, system-ui";
    ctx.fillText(formatTime(totalTime), cx, cy + 10);

    renderLegend();
    };

    const setActiveUI = (app) => {
    document.querySelectorAll(".app-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.textContent === app);
    });
    };

    const clearActiveUI = () => {
    document.querySelectorAll(".app-btn").forEach((btn) => {
        btn.classList.remove("active");
    });
    };

    apps.forEach((app) => {
    const btn = document.createElement("button");
    btn.className = "app-btn";
    btn.textContent = app;
    btn.onclick = () => startTracking(app);
    appsContainer.appendChild(btn);
    });

    const startTracking = (app) => {
    if (currentTracker) {
        sessions.unshift(currentTracker.stop());
    }

    currentTracker = createTracker(app);
    activeText.textContent = `Tracking: ${app}`;
    timerText.textContent = "00:00";
    stopBtn.disabled = false;

    setActiveUI(app);
    currentTracker.start();

    renderTimeline();
    calculateTotal();
    renderChart();
    };

    stopBtn.onclick = () => {
    if (!currentTracker) return;

    sessions.unshift(currentTracker.stop());
    currentTracker = null;

    activeText.textContent = "No app running";
    timerText.textContent = "00:00";
    stopBtn.disabled = true;

    clearActiveUI();
    renderTimeline();
    calculateTotal();
    renderChart();
    };

    const title = document.querySelector(".history h2");
    if (title) {
    title.textContent = new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "short",
        day: "numeric",
    });
    }

    resizeCanvas();
    renderChart();

    window.addEventListener("resize", () => {
    resizeCanvas();
    renderChart();
    });
