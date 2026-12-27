module.exports.config = {
  name: "adminonly",
  version: "2.0",
  hasPermssion: 2,
  credits: "Inno Alt",
  description: "Admin only mode on/off",
  commandCategory: "Admin",
  usages: "adminonly [on | off | status]",
  cooldowns: 5,
  dependencies: {
    "fs-extra": ""
  }
};

const fs = require("fs-extra");
const { resolve } = require("path");

const dataPath = resolve(__dirname, "cache", "data.json");

// IMPORTANT: use require() so we share the SAME cached object that the
// bot's main handler (handleCommand) reads. We change it in memory
// (takes effect instantly) and also save it to disk (survives restart).
function loadData() {
  fs.ensureDirSync(resolve(__dirname, "cache"));
  if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(dataPath, JSON.stringify({ adminbox: {} }, null, 4), "utf8");
  }
  let data;
  try {
    data = require(dataPath);
  } catch (e) {
    fs.writeFileSync(dataPath, JSON.stringify({ adminbox: {} }, null, 4), "utf8");
    delete require.cache[require.resolve(dataPath)];
    data = require(dataPath);
  }
  if (typeof data.adminbox !== "object" || data.adminbox === null) data.adminbox = {};
  return data;
}

function saveData(data) {
  fs.ensureDirSync(resolve(__dirname, "cache"));
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 4), "utf8");
}

function ui(title, status, desc) {
  return `ADMIN ONLY MODE\n\n${title}\nStatus: ${status}\n${desc}\n\nENYO SAAN`;
}

module.exports.onLoad = function () {
  const data = loadData();
  saveData(data);
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID } = event;

  const data = loadData();
  const { adminbox } = data;
  const current = adminbox[threadID] === true;
  const option = (args[0] || "").toLowerCase();

  // Status only
  if (option === "status") {
    return api.sendMessage(
      ui(
        "Current status",
        current ? "ON" : "OFF",
        current
          ? "Only bot admins can use commands in this group."
          : "Command access is open to everyone in this group."
      ),
      threadID,
      messageID
    );
  }

  // Decide new state: on / off / toggle
  let next;
  if (option === "on") next = true;
  else if (option === "off") next = false;
  else next = !current;

  adminbox[threadID] = next;

  try {
    saveData(data);
  } catch (err) {
    return api.sendMessage(
      "SAVE FAILED · Could not persist the setting.\n" + err.message,
      threadID,
      messageID
    );
  }

  if (next) {
    return api.sendMessage(
      ui(
        "Mode enabled",
        "ON",
        "Admin-only access is active. Regular users are locked out."
      ),
      threadID,
      messageID
    );
  }

  return api.sendMessage(
    ui(
      "Mode disabled",
      "OFF",
      "Access is open. Everyone can use the bot again."
    ),
    threadID,
    messageID
  );
};
