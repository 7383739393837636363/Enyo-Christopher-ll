module.exports.config = {
  name: "fork",
  version: "2.2.0",
  hasPermssion: 0,
  credits: "Inno Alt",
  description: "Fork repo link and setup video",
  commandCategory: "other",
  usages: "fork",
  cooldowns: 3,
};

const REPOS = [
  { owner: "mrjuwelbot", repo: "MR-JUWEL-CHAT-BOT" },
];

const SETUP_VIDEOS = [
  "https://youtu.be/GFmo9oLn6sI",
];

module.exports.run = async function ({ api, event }) {
  const msg = `ENYO SAAN  /  PROJECT LINKS

Official source and setup walkthrough.
Fork the repository before making your own changes.`;

  const repoLinks = REPOS
    .map((r, i) => `${i + 1}. https://github.com/${r.owner}/${r.repo}`)
    .join("\n");

  const videoLinks = SETUP_VIDEOS
    .map((v, i) => `${i + 1}. ${v}`)
    .join("\n");

  const linkMsg = `SOURCE REPOSITORY\n${repoLinks}\n\nSETUP WALKTHROUGH\n${videoLinks}`;

  return api.sendMessage(msg + "\n" + linkMsg, event.threadID, event.messageID);
};
