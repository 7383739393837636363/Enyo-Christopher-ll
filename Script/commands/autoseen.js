module.exports.config = {
    name: "autoseen",
    version: "4.0.0",
    hasPermssion: 1,
    credits: "Inno Alt",
    description: "Auto Seen (বট চালু হলে সবসময় অফ থাকবে)",
    commandCategory: "tools",
    usages: "on / on 10m / off",
    cooldowns: 3
};

// ---------- বট চালু হলে সবসময় OFF ----------
// global ব্যবহার করায় কমান্ড রিলোড করলে স্টেট থাকবে, কিন্তু বট রিস্টার্ট দিলে আবার OFF
if (!global.autoSeenState) {
    global.autoSeenState = { status: false, expiry: null, lastRun: 0 };
}
const state = global.autoSeenState;

function checkExpiry() {
    if (state.status && state.expiry && Date.now() > state.expiry) {
        state.status = false;
        state.expiry = null;
        console.log("⏰ AutoSeen expired, turned OFF");
    }
}

// ---------- Compact status output ----------
function buildFrame(title, lines) {
    return `AUTO SEEN  /  ${title.toUpperCase()}\n\n${lines.join("\n")}\n\nENYO SAAN`;
}

function remainingText() {
    const remaining = Math.max(0, Math.floor((state.expiry - Date.now()) / 1000));
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    return `Expires in ${mins}m ${secs}s`;
}

// ---------- Event handler ----------
module.exports.handleEvent = async ({ api }) => {
    try {
        checkExpiry();
        if (!state.status) return;

        const now = Date.now();
        if (now - state.lastRun < 5000) return;
        state.lastRun = now;

        await api.markAsReadAll();
    } catch (e) {
        console.log("AutoSeen Error:", e);
    }
};

// ---------- Command ----------
module.exports.run = async ({ api, event, args }) => {
    checkExpiry();
    const cmd = (args[0] || "").toLowerCase();

    // ===== ON =====
    if (cmd === "on") {
        let expiry = null;
        const timeArg = args[1];

        if (timeArg) {
            const match = timeArg.match(/^(\d+)([smh])$/);
            if (!match) {
                return api.sendMessage(
                    "INVALID DURATION · Use: on 10s, on 5m or on 2h.",
                    event.threadID,
                    event.messageID
                );
            }
            const num = parseInt(match[1]);
            const unit = match[2];
            const mult = unit === "s" ? 1000 : unit === "m" ? 60000 : 3600000;
            expiry = Date.now() + num * mult;
        }

        state.status = true;
        state.expiry = expiry;

        const lines = ["Status: ACTIVE"];
        lines.push(expiry ? remainingText() : "Duration: Until restart");
        return api.sendMessage(buildFrame("ACTIVE", lines), event.threadID, event.messageID);
    }

    // ===== OFF =====
    if (cmd === "off") {
        state.status = false;
        state.expiry = null;
        return api.sendMessage(
            buildFrame("DISABLED", ["Status: OFF", "Auto-seen is disabled."]),
            event.threadID,
            event.messageID
        );
    }

    // ===== STATUS =====
    const lines = ["Status: " + (state.status ? "ACTIVE" : "OFF")];
    if (state.status && state.expiry) lines.push(remainingText());
    else if (state.status) lines.push("Duration: Until restart");
    lines.push("on · Enable until restart");
    lines.push("on 10m · Enable for a limited time");
    lines.push("off · Disable");
    return api.sendMessage(buildFrame("STATUS", lines), event.threadID, event.messageID);
};
