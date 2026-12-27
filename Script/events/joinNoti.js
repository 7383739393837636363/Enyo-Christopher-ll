const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");
const moment = require("moment-timezone");

module.exports.config = {
  name: "joinnoti",
  eventType: ["log:subscribe"],
  version: "7.4.0",
  credits: "Inno Alt",
  description: "Premium Join Notification System"
};

const VIP_UID = ["100075454605535"];

const CACHE_DIR = path.join(__dirname, "cache");
const DAILY_FILE = path.join(CACHE_DIR, "dailyJoin.json");
const FRAME_FILE = path.join(CACHE_DIR, "frame.json");

const AVATAR_URL = (uid) =>
  `https://graph.facebook.com/${uid}/picture?width=512&height=512`;

const cooldowns = new Map();
const COOLDOWN_TIME = 30 * 1000;

/* ==================== STORAGE ==================== */

function ensureFile(file, defaultData = {}) {
  try {
    fs.ensureDirSync(path.dirname(file));

    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, JSON.stringify(defaultData, null, 2));
    }
  } catch (err) {
    console.error("[joinnoti] File error:", err.message);
  }
}

function loadJSON(file, fallback = {}) {
  try {
    ensureFile(file, fallback);
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    console.error("[joinnoti] JSON load error:", err.message);
    return fallback;
  }
}

function saveJSON(file, data) {
  try {
    ensureFile(file);
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("[joinnoti] JSON save error:", err.message);
  }
}

function loadFrame() {
  return loadJSON(FRAME_FILE, { index: 0 });
}

function saveFrame(index) {
  saveJSON(FRAME_FILE, { index });
}

/* ==================== DAILY COUNTER ==================== */

function loadData() {
  const today = moment().tz("Asia/Dhaka").format("YYYY-MM-DD");
  let data = loadJSON(DAILY_FILE, {
    date: today,
    count: 0
  });

  if (data.date !== today) {
    data = {
      date: today,
      count: 0
    };

    saveJSON(DAILY_FILE, data);
  }

  return data;
}

function saveData(data) {
  saveJSON(DAILY_FILE, data);
}

/* ==================== AVATAR ==================== */

async function getAvatar(uid) {
  try {
    if (!uid) return null;

    await fs.ensureDir(CACHE_DIR);

    const avatarPath = path.join(
      CACHE_DIR,
      `join_${uid}.jpg`
    );

    const response = await axios.get(AVATAR_URL(uid), {
      responseType: "arraybuffer",
      timeout: 10000
    });

    if (!response.data) return null;

    await fs.writeFile(avatarPath, response.data);

    return avatarPath;
  } catch (err) {
    console.error("[joinnoti] Avatar error:", err.message);
    return null;
  }
}

/* ==================== USER NAME ==================== */

async function getUserName(api, uid) {
  try {
    if (!uid) return "Someone";

    const info = await api.getUserInfo(uid);

    if (info && info[uid]) {
      return info[uid].name || "Someone";
    }

    return "Someone";
  } catch (err) {
    return "Someone";
  }
}

/* ==================== COOLDOWN ==================== */

function isOnCooldown(threadID) {
  const now = Date.now();
  const lastUsed = cooldowns.get(threadID) || 0;

  if (now - lastUsed < COOLDOWN_TIME) {
    return true;
  }

  cooldowns.set(threadID, now);
  return false;
}

/* ==================== EVENT RUN ==================== */

module.exports.run = async function ({
  api,
  event,
  Users,
  Threads
}) {
  try {
    const threadID = event.threadID;
    const botID = api.getCurrentUserID();

    const addedParticipants =
      event.logMessageData?.addedParticipants || [];

    if (!addedParticipants.length) return;

    if (isOnCooldown(threadID)) return;

    const data = loadData();
    const addedCount = addedParticipants.length;

    data.count += addedCount;
    saveData(data);

    const adderID = event.author;
    const adderName = await getUserName(api, adderID);

    /* ==================== BOT JOIN ==================== */

    const botJoined = addedParticipants.some(
      (user) => user.userFbId === botID
    );

    if (botJoined) {
      const prefix = global.config?.PREFIX || "/";

      const message =
`⚡ SYSTEM ONLINE

Ayo, we're in. 💀
Bot's up and running.
Commands are ready.
Let the chaos begin. 🗿

Prefix: ${prefix}
Status: ONLINE`;

      return api.sendMessage(message, threadID);
    }

    /* ==================== MEMBER DETAILS ==================== */

    const firstMember = addedParticipants[0];
    const firstUID = firstMember.userFbId;

    const memberName = await getUserName(api, firstUID);

    const isVIP = addedParticipants.some(
      (user) => VIP_UID.includes(user.userFbId)
    );

    const avatarPath = await getAvatar(firstUID);

    let message = "";

    /* ==================== VIP JOIN ==================== */

    if (isVIP) {
      message =
`👑 VIP JUST PULLED UP. 💀

Different level, different energy.
VIP status unlocked.
No basic shit here. 🗿

Added by: ${adderName}
Daily arrivals: ${data.count}

Respect the presence. 🥀`;
    }

    /* ==================== MASS JOIN ==================== */

    else if (addedCount >= 5) {
      message =
`🚨 THE WHOLE SQUAD PULLED UP. 💀

${addedCount} new faces just entered.
Group's getting crowded real quick. 🗿

Added by: ${adderName}
Daily arrivals: ${data.count}

More people, more chaos.
Keep your shit together. 🥀`;
    }

    /* ==================== NORMAL JOIN ==================== */

    else {
      message =
`⚡ AYOO, WHICH MF LET YOU COOK? 💀

${memberName} just slid the fvck in.
Bro spawned outta nowhere. 😭
Welcome to this unhinged shitshow. 🗿

Added by: ${adderName}
Daily arrivals: ${data.count}

No lame-ass energy.
No goofy ahh behavior.
Don't be a cringe NPC.
Lock tf in or get clowned. 💀🥀`;
    }

    /* ==================== FRAME COUNTER ==================== */

    const frameData = loadFrame();
    frameData.index = (frameData.index || 0) + 1;
    saveFrame(frameData.index);

    /* ==================== SEND MESSAGE ==================== */

    if (avatarPath && fs.existsSync(avatarPath)) {
      return api.sendMessage(
        {
          body: message,
          attachment: fs.createReadStream(avatarPath)
        },
        threadID,
        (err) => {
          if (err) {
            console.error(
              "[joinnoti] Attachment send error:",
              err.message
            );

            api.sendMessage(message, threadID);
          }
        }
      );
    }

    return api.sendMessage(message, threadID);

  } catch (err) {
    console.error("[joinnoti] Main error:", err);

    try {
      api.sendMessage(
        "⚠️ Join notification failed. Something went wrong.",
        event.threadID
      );
    } catch (e) {
      console.error("[joinnoti] Fallback error:", e.message);
    }
  }
};