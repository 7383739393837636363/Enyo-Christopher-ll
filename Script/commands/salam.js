// ══════════════════════════════════════════════
// ENYO SAAN  /  SALAM SYSTEM
// Credit : Inno Alt
// ══════════════════════════════════════════════

module.exports.config = {
name: "salam",
version: "9.2",
hasPermssion: 0,
credits: "Inno Alt",
description: "Salam auto-reply and spelling guidance",
commandCategory: "noprefix",
usages: "assalamu alaikum",
cooldowns: 5
};

// ══════════════════════════════════════════════
// SALAM EVENT HANDLER
// ══════════════════════════════════════════════

module.exports.handleEvent = async function ({ api, event, Users }) {
const { threadID, messageID, senderID, body } = event;

if (!body || senderID === api.getCurrentUserID()) return;

const msg = body.toLowerCase().trim();

// ────────────────────────────────────────────
// CORRECT SALAM
// ────────────────────────────────────────────

const correctSalam = [
"assalamu alaikum",
"assalamualaikum",
"আসসালামু আলাইকুম",
"আসসালামুআলাইকুম"
];

// ────────────────────────────────────────────
// INCORRECT SALAM
// ────────────────────────────────────────────

const wrongSalam = [
"assalamu alaikom",
"assalamu alaikm",
"assalam o alaikum",
"asalamu alaikum",
"asalam alaikum",
"asalamualaikum",
"assalam alaikum",
"assalamu alaikummm",
"assalamualaikom",
"সালাম আলাইকুম",
"আসালামু আলাইকুম",
"আসসালাম আলাইকুম",
"আসসালামু আলাইকোম",
"আসসালামু আলাইকুমু",
"আসসালামু আলাইখুম"
];

const hasCorrect = correctSalam.some(
word => msg.includes(word.toLowerCase())
);

// ────────────────────────────────────────────
// WRONG SALAM NOTICE
// ────────────────────────────────────────────

if (!hasCorrect) {
const matchedWrong = wrongSalam.find(
word => msg.includes(word.toLowerCase())
);

if (matchedWrong) {
  const name = await Users.getNameUser(senderID)
    .catch(() => "there");

  const notice =

`SALAM SPELLING NOTICE

${name}

Your message:
"${matchedWrong}"

Preferred spelling:
Assalamu Alaikum

Meaning:
Peace be upon you.

A small correction, nothing more.
Keep it respectful.

ENYO SAAN  /  COMMUNITY`;

  return api.sendMessage(notice, threadID, messageID);
}

}

// Ignore unrelated messages
if (!hasCorrect) return;

// ────────────────────────────────────────────
// CORRECT SALAM REPLY
// ────────────────────────────────────────────

try {
const name = await Users.getNameUser(senderID)
.catch(() => "Friend");

const tips = [
  "Spread peace. A simple Salam can strengthen bonds.",

  "Return a greeting with something better or at least equally good. (Quran 4:86)",

  "The best people are those who begin with Salam.",

  "Salam is more than a greeting; it is a prayer for peace.",

  "Make Salam a habit, not just a formality."
];

const tip = tips[Math.floor(Math.random() * tips.length)];

const replyMsg =

`WA ALAIKUM ASSALAM

${name}

May peace, mercy and blessings
be upon you as well.

━━━━━━━━━━━━━━━━━━
A REMINDER

${tip}
━━━━━━━━━━━━━━━━━━

ENYO SAAN  /  COMMUNITY`;

return api.sendMessage(replyMsg, threadID, messageID);

} catch (err) {
console.error("[SALAM ERROR]", err.message);
}
};

// ══════════════════════════════════════════════
// COMMAND EXECUTION
// ══════════════════════════════════════════════

module.exports.run = () => {};