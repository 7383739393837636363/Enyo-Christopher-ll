// ═══════════════════════════════════════════════════
// CPT — SAVAGE MEME ENGINE
// Author : Inno Alt
// Edition: UNFILTERED
// ═══════════════════════════════════════════════════

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const CREDIT_HASH = "0bffb78812612b15a64afcc299bfd4e0fbaad31882ef21a04acf09f375cdf184";

module.exports.config = {
  name: "cpt",
  version: "6.0.0",
  hasPermssion: 0,
  credits: "Inno Alt",
  description: "Random savage meme images",
  commandCategory: "Entertainment",
  usages: "Just type the bot prefix",
  prefixOnly: true,
  cooldowns: 1
};

const creditOK = () =>
  crypto.createHash("sha256")
    .update(String(module.exports.config.credits))
    .digest("hex") === CREDIT_HASH;

// ═══════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════

const API = "https://meme-api.com/gimme/";

const SUBREDDITS = [
  "dankmemes",
  "memes",
  "me_irl"
];

const CACHE_DIR = path.join(__dirname, "cache", "cpt");

try {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
} catch (_) {}

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36",
  "Accept": "application/json,image/*,*/*"
};

const tryRequire = (name) => {
  try {
    return require(name);
  } catch (_) {}

  try {
    return global.nodemodule && global.nodemodule[name];
  } catch (_) {}

  return null;
};

// ═══════════════════════════════════════════════════
// HTTP ENGINE
// ═══════════════════════════════════════════════════

async function httpGet(url, options = {}) {
  const axios = tryRequire("axios");

  if (axios) {
    const res = await axios.get(url, {
      timeout: options.timeout || 12000,
      headers: HEADERS,
      responseType: options.responseType || "json",
      maxRedirects: 5,
      validateStatus: status => status >= 200 && status < 300
    });

    return res.data;
  }

  const request = tryRequire("request");

  if (!request) {
    throw new Error("HTTP module unavailable");
  }

  return new Promise((resolve, reject) => {
    request({
      url,
      timeout: options.timeout || 12000,
      headers: HEADERS,
      encoding: options.responseType === "arraybuffer" ? null : "utf8"
    }, (err, response, body) => {
      if (err) return reject(err);

      if (!response || response.statusCode !== 200) {
        return reject(new Error("HTTP request failed"));
      }

      if (options.responseType === "arraybuffer") {
        return resolve(body);
      }

      try {
        resolve(JSON.parse(body));
      } catch (_) {
        reject(new Error("Invalid API response"));
      }
    });
  });
}

// ═══════════════════════════════════════════════════
// MEME DISCOVERY ENGINE
// ═══════════════════════════════════════════════════

function validImageURL(url) {
  if (!url || typeof url !== "string") return false;

  try {
    const parsed = new URL(url);

    if (!["https:", "http:"].includes(parsed.protocol)) {
      return false;
    }

    return /\.(jpg|jpeg|png|webp)$/i.test(parsed.pathname);
  } catch (_) {
    return false;
  }
}

async function getRandomMeme() {
  const shuffled = [...SUBREDDITS].sort(() => Math.random() - 0.5);

  for (const subreddit of shuffled) {
    try {
      const data = await httpGet(
        API + encodeURIComponent(subreddit),
        { timeout: 10000 }
      );

      if (!data || !data.url) continue;

      if (data.nsfw || data.spoiler) continue;

      if (!validImageURL(data.url)) continue;

      return {
        url: data.url,
        title: data.title || "Random Meme",
        subreddit: data.subreddit || subreddit
      };

    } catch (err) {
      console.log("[CPT] Meme source failed:", subreddit);
    }
  }

  return null;
}

// ═══════════════════════════════════════════════════
// IMAGE DOWNLOAD ENGINE
// ═══════════════════════════════════════════════════

async function downloadMeme(url) {
  const axios = tryRequire("axios");

  let buffer;

  if (axios) {
    const response = await axios.get(url, {
      responseType: "arraybuffer",
      timeout: 15000,
      headers: HEADERS,
      maxRedirects: 5
    });

    buffer = Buffer.from(response.data);
  } else {
    buffer = await httpGet(url, {
      timeout: 15000,
      responseType: "arraybuffer"
    });
  }

  if (!buffer || buffer.length < 2000) {
    throw new Error("Invalid meme image");
  }

  // 12 MB safety limit
  if (buffer.length > 12 * 1024 * 1024) {
    throw new Error("Image too large");
  }

  const signature = buffer.subarray(0, 12);

  const isImage =
    signature[0] === 0xFF && signature[1] === 0xD8 ||
    signature[0] === 0x89 && signature[1] === 0x50 ||
    signature.toString("ascii", 0, 4) === "RIFF" ||
    signature.toString("ascii", 0, 4) === "ftyp";

  if (!isImage) {
    throw new Error("Invalid image format");
  }

  return buffer;
}

// ═══════════════════════════════════════════════════
// TEMPORARY IMAGE STORAGE
// ═══════════════════════════════════════════════════

function saveMeme(buffer) {
  const filename = `meme_${Date.now()}_${crypto.randomBytes(4).toString("hex")}.jpg`;

  const filepath = path.join(CACHE_DIR, filename);

  fs.writeFileSync(filepath, buffer);

  return filepath;
}

function cleanupCache() {
  try {
    const files = fs.readdirSync(CACHE_DIR);

    for (const file of files) {
      const filepath = path.join(CACHE_DIR, file);

      try {
        const stat = fs.statSync(filepath);

        if (Date.now() - stat.mtimeMs > 30 * 60 * 1000) {
          fs.unlinkSync(filepath);
        }
      } catch (_) {}
    }
  } catch (_) {}
}

// ═══════════════════════════════════════════════════
// DUPLICATE PROTECTION
// ═══════════════════════════════════════════════════

const recent = new Map();

const DEDUP_MS = 5000;

function isDupe(messageID) {
  if (!messageID) return false;

  const now = Date.now();

  for (const [key, time] of recent) {
    if (now - time > DEDUP_MS) {
      recent.delete(key);
    }
  }

  if (recent.has(messageID)) return true;

  recent.set(messageID, now);

  return false;
}

// ═══════════════════════════════════════════════════
// ANTI-SPAM SYSTEM
// ═══════════════════════════════════════════════════

const COOLDOWN_MS = 60 * 1000;
const BAN_AT = 5;
const NOTICE_DELETE_MS = 2000;

const spam = new Map();
const localBans = new Set();

const cleaner = setInterval(() => {
  const now = Date.now();

  for (const [id, data] of spam) {
    if (now - data.start > COOLDOWN_MS * 5) {
      spam.delete(id);
    }
  }
}, 5 * 60 * 1000);

if (cleaner.unref) cleaner.unref();

function isAdmin(id) {
  const cfg = global.config || {};

  return []
    .concat(cfg.ADMINBOT || [], cfg.DEVELOPER || [], cfg.OPERATOR || [])
    .map(String)
    .includes(String(id));
}

function isBanned(id) {
  if (localBans.has(id)) return true;

  try {
    return !!(
      global.data &&
      global.data.userBanned &&
      global.data.userBanned.has(id)
    );
  } catch (_) {
    return false;
  }
}

async function banUser(Users, id) {
  const reason = "CPT spam";

  const dateAdded = new Date().toLocaleString("en-US", {
    timeZone: "Asia/Dhaka"
  });

  let saved = false;

  try {
    if (
      Users &&
      typeof Users.getData === "function" &&
      typeof Users.setData === "function"
    ) {
      const data = ((await Users.getData(id)) || {}).data || {};

      data.banned = 1;
      data.reason = reason;
      data.dateAdded = dateAdded;

      await Users.setData(id, { data });

      saved = true;
    }

    if (
      global.data &&
      global.data.userBanned &&
      typeof global.data.userBanned.set === "function"
    ) {
      global.data.userBanned.set(id, {
        reason,
        dateAdded
      });

      saved = true;
    }
  } catch (err) {
    console.log("[CPT] Ban save error:", err.message);
  }

  if (!saved) localBans.add(id);
}

function flash(api, text, threadID, messageID) {
  return api.sendMessage(text, threadID, (err, info) => {
    if (err || !info || !info.messageID) return;

    setTimeout(() => {
      try {
        api.unsendMessage(info.messageID);
      } catch (_) {}
    }, NOTICE_DELETE_MS);
  }, messageID);
}

// ═══════════════════════════════════════════════════
// LOAD
// ═══════════════════════════════════════════════════

module.exports.onLoad = function () {
  console.log(
    `[CPT] SAVAGE MEME ENGINE v${module.exports.config.version} ONLINE`
  );

  cleanupCache();
};

// ═══════════════════════════════════════════════════
// MAIN EXECUTION
// ═══════════════════════════════════════════════════

module.exports.run = async function ({ api, event, Users }) {
  const { threadID, messageID, senderID } = event;

  if (isDupe(messageID)) return;

  if (!creditOK()) {
    console.log("[CPT] Credit verification failed.");
    return;
  }

  const uid = String(senderID);

  // ADMIN BYPASS
  if (!isAdmin(uid)) {
    if (isBanned(uid)) return;

    const now = Date.now();

    let user = spam.get(uid);

    if (!user || now - user.start >= COOLDOWN_MS) {
      spam.set(uid, {
        start: now,
        count: 1
      });
    } else {
      user.count++;

      if (user.count >= BAN_AT) {
        spam.delete(uid);

        await banUser(Users, uid);

        console.log(`[CPT] User banned for spam: ${uid}`);

        return api.sendMessage(
          "You've been banned for excessive spam. Contact an administrator if you believe this was a mistake.",
          threadID,
          messageID
        );
      }

      const left = Math.ceil(
        (COOLDOWN_MS - (now - user.start)) / 1000
      );

      return flash(
        api,
        `Slow down. Your next drop unlocks in ${left}s.`,
        threadID,
        messageID
      );
    }
  }

  // ═══════════════════════════════════════════════
  // MEME DELIVERY
  // ═══════════════════════════════════════════════

  try {
    const meme = await getRandomMeme();

    if (!meme) {
      console.log("[CPT] No meme available.");

      return api.sendMessage(
        "Meme supply is temporarily cooked. Try again later.",
        threadID,
        messageID
      );
    }

    const buffer = await downloadMeme(meme.url);

    const filepath = saveMeme(buffer);

    cleanupCache();

    console.log(
      `[CPT] Meme delivered | Source: ${meme.subreddit} | ${buffer.length} bytes`
    );

    return api.sendMessage(
      {
        attachment: fs.createReadStream(filepath)
      },
      threadID,
      (err) => {
        if (err) {
          console.log("[CPT] Delivery error:", err.message || err);

          try {
            fs.unlinkSync(filepath);
          } catch (_) {}
        } else {
          setTimeout(() => {
            try {
              fs.unlinkSync(filepath);
            } catch (_) {}
          }, 60000);
        }
      },
      messageID
    );

  } catch (err) {
    console.log("[CPT] Meme engine error:", err.message || err);

    return api.sendMessage(
      "The meme pipeline just crashed. Give it another shot.",
      threadID,
      messageID
    );
  }
};