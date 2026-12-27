module.exports.config = {
  name: "leave",
  eventType: ["log:unsubscribe"],
  version: "5.1.0",
  credits: "Inno Alt",
  description: "Minimal member departure notification",
  dependencies: {
    "fs-extra": "",
    "path": ""
  }
};

const fs = require("fs-extra");
const path = require("path");

const cooldown = new Map();

module.exports.run = async function ({ api, event, Users }) {
  try {
    const { threadID, author, logMessageData } = event;
    const leftID = logMessageData?.leftParticipantFbId;

    if (!leftID || String(leftID) === String(api.getCurrentUserID())) return;

    const isKick = Boolean(
      author && String(author) !== String(leftID)
    );

    const lastTime = cooldown.get(threadID) || 0;

    if (Date.now() - lastTime < 20000) return;

    cooldown.set(threadID, Date.now());

    const getName = async (uid) => {
      const id = String(uid);

      // 1. Global user cache
      try {
        const cached =
          global.data?.userName?.get(id) ||
          global.data?.userName?.get(uid);

        if (cached && !/^facebook user$/i.test(cached)) {
          return cached;
        }
      } catch (e) {}

      // 2. Users database
      try {
        const dbName = await Users.getNameUser(id);

        if (dbName && !/^facebook user$/i.test(dbName)) {
          global.data?.userName?.set(id, dbName);
          return dbName;
        }
      } catch (e) {}

      // 3. Facebook user info through API
      try {
        const info = await api.getUserInfo(id);
        const apiName = info?.[id]?.name;

        if (apiName && !/^facebook user$/i.test(apiName)) {
          global.data?.userName?.set(id, apiName);
          return apiName;
        }
      } catch (e) {}

      // 4. UID fallback
      return `Unknown User (${id})`;
    };

    const member = await getName(leftID);
    const admin = isKick ? await getName(author) : null;

    const message = isKick
      ? `💀 ${member} got kicked.
Bro got packed up by ${admin}. 🗿`
      : `🚪 ${member} dipped.
Aight, nobody's chasing you. 💀`;

    const gifPath = path.join(
      __dirname,
      "cache",
      "leaveGif",
      "leave.gif"
    );

    if (fs.existsSync(gifPath)) {
      try {
        return api.sendMessage({
          body: message,
          attachment: fs.createReadStream(gifPath)
        }, threadID);
      } catch (e) {
        console.log("[LEAVE] GIF error:", e.message);
      }
    }

    return api.sendMessage(message, threadID);

  } catch (error) {
    console.error("[LEAVE]", error);
  }
};