const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

const API_CONFIG_URL = "https://raw.githubusercontent.com/xalmandevv/xalmanx210/refs/heads/main/apis.json";

const apiKey = () => "xalman-hub";
const FALLBACK = () => "https://xalman-apis.vercel.app";

let apiBaseUrl = null;
let apiConfigRequest = null;

async function getApiBaseUrl() {
  if (apiBaseUrl) return apiBaseUrl;

  if (!apiConfigRequest) {
    apiConfigRequest = axios
      .get(API_CONFIG_URL, { timeout: 15000 })
      .then(({ data }) => {
        const key = apiKey();
        const baseUrl = data?.[key];

        if (typeof baseUrl !== "string" || !baseUrl.trim()) {
          throw new Error(`Missing API key in apis.json: ${key}`);
        }

        apiBaseUrl = baseUrl.replace(/\/+$/, "");
        return apiBaseUrl;
      })
      .catch(() => {
        apiBaseUrl = FALLBACK().replace(/\/+$/, "");
        return apiBaseUrl;
      })
      .finally(() => {
        apiConfigRequest = null;
      });
  }

  return apiConfigRequest;
}

module.exports = {
  config: {
    name: "ytb",
    aliases: ["youtube"],
    version: "12.0",
    author: "Inno Alt",
    countDown: 5,
    role: 0,
    shortDescription: "Direct YouTube Audio/Video Downloader",
    longDescription: "Search and directly download the first YouTube result.",
    category: "MEDIA",
    guide: {
      en: "{pn} -v <song name>\n{pn} -a <song name>\n{pn} <youtube link>"
    }
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID } = event;

    if (!args.length) {
      return api.sendMessage(
        `╭──〔 YOUTUBE DOWNLOADER 〕──╮
│
├─ 🎥 ytb -v believer
├─ 🎵 ytb -a believer
├─ 🔗 ytb <youtube link>
│
╰────────────────────────╯`,
        threadID,
        messageID
      );
    }

    const input = args.join(" ").trim();
    const ytRegex = /(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/[^\s]+/i;

    let mode = "video";
    let videoUrl = input;

    if (args[0] === "-a") {
      mode = "audio";
    }

    if (args[0] === "-v") {
      mode = "video";
    }

    if (args[0].startsWith("-")) {
      const query = args.slice(1).join(" ").trim();

      if (!query) {
        return api.sendMessage(
          "❌ Please enter a search query.",
          threadID,
          messageID
        );
      }

      if (ytRegex.test(query)) {
        videoUrl = query;
      } else {
        api.setMessageReaction("🔍", messageID, () => {}, true);

        try {
          const res = await axios.get(
            `${await getApiBaseUrl()}/api/ytsearch`,
            {
              params: { q: query },
              timeout: 30000
            }
          );

          const results = res.data?.results;

          if (!res.data?.status || !Array.isArray(results) || !results.length) {
            api.setMessageReaction("❌", messageID, () => {}, true);
            return api.sendMessage("❌ No video found.", threadID, messageID);
          }

          videoUrl = results[0].url;

          if (!videoUrl) {
            api.setMessageReaction("❌", messageID, () => {}, true);
            return api.sendMessage("❌ Video URL unavailable.", threadID, messageID);
          }

        } catch (error) {
          console.log("[YTB Search]", error.message);
          api.setMessageReaction("❌", messageID, () => {}, true);
          return api.sendMessage("❌ Search failed. Try again later.", threadID, messageID);
        }
      }
    }

    if (!ytRegex.test(videoUrl)) {
      api.setMessageReaction("🔍", messageID, () => {}, true);

      try {
        const res = await axios.get(
          `${await getApiBaseUrl()}/api/ytsearch`,
          {
            params: { q: videoUrl },
            timeout: 30000
          }
        );

        const results = res.data?.results;

        if (!res.data?.status || !Array.isArray(results) || !results.length) {
          api.setMessageReaction("❌", messageID, () => {}, true);
          return api.sendMessage("❌ No video found.", threadID, messageID);
        }

        videoUrl = results[0].url;

      } catch (error) {
        console.log("[YTB Search]", error.message);
        api.setMessageReaction("❌", messageID, () => {}, true);
        return api.sendMessage("❌ Search failed.", threadID, messageID);
      }
    }

    api.setMessageReaction("⏳", messageID, () => {}, true);

    return downloadMedia(api, threadID, messageID, videoUrl, mode);
  }
};

async function downloadMedia(api, threadID, messageID, url, mode) {
  let waitMsg = null;
  let filePath = null;

  try {
    waitMsg = await api.sendMessage(
      "⏳ Downloading media...",
      threadID
    );

    const cacheDir = path.join(__dirname, "cache");
    await fs.ensureDir(cacheDir);

    const endpoint = mode === "audio"
      ? `${await getApiBaseUrl()}/api/ytmp3?url=${encodeURIComponent(url)}`
      : `${await getApiBaseUrl()}/api/ytdl?url=${encodeURIComponent(url)}`;

    const apiRes = await axios.get(endpoint, {
      timeout: 60000
    });

    const data = apiRes.data;

    if (!(data.status || data.success) || !data.url) {
      throw new Error("Download API returned no media URL.");
    }

    const ext = mode === "audio" ? "mp3" : "mp4";
    filePath = path.join(
      cacheDir,
      `ytb_${Date.now()}_${Math.floor(Math.random() * 10000)}.${ext}`
    );

    const media = await axios({
      method: "GET",
      url: data.url,
      responseType: "stream",
      timeout: 120000,
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept": "*/*"
      }
    });

    await new Promise((resolve, reject) => {
      const writer = fs.createWriteStream(filePath);

      media.data.pipe(writer);

      writer.on("finish", resolve);
      writer.on("error", reject);
      media.data.on("error", reject);
    });

    if (!(await fs.pathExists(filePath))) {
      throw new Error("Downloaded file not found.");
    }

    const stats = await fs.stat(filePath);

    if (!stats.size) {
      throw new Error("Downloaded file is empty.");
    }

    if (waitMsg?.messageID) {
      try {
        await api.unsendMessage(waitMsg.messageID);
      } catch {}
    }

    api.setMessageReaction("✅", messageID, () => {}, true);

    await api.sendMessage(
      {
        body: `╭──〔 DOWNLOAD COMPLETE 〕──╮
│
│ 🎵 ${data.title || "YouTube Media"}
│ 📦 ${mode.toUpperCase()}
│
╰────────────────────────╯`,
        attachment: fs.createReadStream(filePath)
      },
      threadID
    );

  } catch (error) {
    console.log("[YTB Download]", error.message);

    api.setMessageReaction("❌", messageID, () => {}, true);

    if (waitMsg?.messageID) {
      try {
        await api.unsendMessage(waitMsg.messageID);
      } catch {}
    }

    await api.sendMessage(
      "❌ Download failed. Please try again.",
      threadID,
      messageID
    );

  } finally {
    if (filePath) {
      setTimeout(async () => {
        try {
          await fs.remove(filePath);
        } catch {}
      }, 30000);
    }
  }
}
