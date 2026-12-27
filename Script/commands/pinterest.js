const axios = require("axios");

const API_CONFIG_URL = "https://raw.githubusercontent.com/xalmandevv/xalmanx210/refs/heads/main/apis.json";

const apiKey = () => "xalman-hub";
const FALLBACK = () => "https://xalman-apis.vercel.app";

const PER_PAGE = 12;

let apiBaseUrl = null;
let apiConfigRequest = null;

async function getApiBaseUrl() {
  if (apiBaseUrl) return apiBaseUrl;

  if (!apiConfigRequest) {
    apiConfigRequest = axios
      .get(API_CONFIG_URL, { timeout: 15000 })
      .then(({ data }) => {
        const baseUrl = data?.[apiKey()];

        if (typeof baseUrl !== "string" || !baseUrl.trim()) {
          throw new Error("Invalid API configuration.");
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
    name: "pinterest",
    aliases: ["pin", "pinimg"],
    version: "9.1",
    author: "Inno Alt",
    countDown: 5,
    role: 0,

    shortDescription: {
      en: "Pinterest Image Search"
    },

    longDescription: {
      en: "Search Pinterest images."
    },

    category: "image",

    guide: {
      en: "{pn} <query>"
    }
  },

  onStart: async function ({ api, event, args, message }) {
    const query = args.join(" ").trim();

    if (!query) {
      return message.reply("✦ Enter something to search.");
    }

    api.setMessageReaction("🔍", event.messageID, () => {}, true);

    try {
      const response = await axios.get(
        `${await getApiBaseUrl()}/api/pinimg`,
        {
          params: {
            search: query,
            count: 60
          },
          timeout: 30000
        }
      );

      const results = response.data?.result;

      const urls = [...new Set(
        (Array.isArray(results) ? results : []).filter(url =>
          typeof url === "string" &&
          /^https?:\/\//i.test(url)
        )
      )].slice(0, PER_PAGE);

      if (!response.data?.status || !urls.length) {
        api.setMessageReaction("❌", event.messageID, () => {}, true);
        return message.reply("✦ No images found.");
      }

      return this.sendPage({
        api,
        event,
        message,
        query,
        urls
      });

    } catch (error) {
      console.error("[Pinterest]", error.message);

      api.setMessageReaction("❌", event.messageID, () => {}, true);

      return message.reply("✦ Search unavailable. Try again later.");
    }
  },

  sendPage: async function ({
    api,
    event,
    message,
    query,
    urls
  }) {
    const attachments = [];

    for (const url of urls.slice(0, PER_PAGE)) {
      try {
        const stream = await global.utils.getStreamFromURL(url);
        if (stream) attachments.push(stream);
      } catch (error) {
        console.error("[Pinterest Image]", error.message);
      }
    }

    if (!attachments.length) {
      return message.reply("✦ Unable to load images.");
    }

    api.setMessageReaction("✅", event.messageID, () => {}, true);

    return message.reply({
      body: `✦ ${query.toUpperCase()}`,
      attachment: attachments
    });
  }
};