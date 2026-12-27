// ══════════════════════════════════════════════
// Credit : Inno Alt
// ══════════════════════════════════════════════

const silent = require("../../includes/silent");

module.exports.config = {
  name: "silent",
  version: "2.0.1",
  hasPermssion: 2,
  credits: "Inno Alt",
  description: "Controls Silent Mode for the current group.",
  commandCategory: "Admin",
  usages: "on / off / status",
  cooldowns: 2
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;

  const reply = msg =>
    silent.runAsAdmin(() =>
      api.sendMessage(msg, threadID, messageID)
    );

  // Admin verification
  if (!silent.isAdmin(senderID)) {
    return reply(
      "⛔ ACCESS DENIED\n" +
      "━━━━━━━━━━━━━━━━━━\n" +
      "Only authorized bot administrators can use this command."
    );
  }

  const mode = String(args[0] || "").toLowerCase();

  // ENABLE SILENT MODE
  if (mode === "on") {
    if (silent.isEnabled(threadID)) {
      return reply("⚠️ Silent Mode is already enabled in this group.");
    }

    silent.set(threadID, true, senderID);

    return reply(
      "🔇 SILENT MODE ACTIVATED\n" +
      "━━━━━━━━━━━━━━━━━━\n" +
      "Bot activity is now restricted in this group.\n\n" +
      "• Member commands — DISABLED\n" +
      "• Auto-replies — DISABLED\n" +
      "• Join/Leave events — DISABLED\n" +
      "• Reactions — DISABLED\n\n" +
      "Administrator access remains active.\n\n" +
      "To restore activity: silent off"
    );
  }

  // DISABLE SILENT MODE
  if (mode === "off") {
    if (!silent.isEnabled(threadID)) {
      return reply("⚠️ Silent Mode is already disabled in this group.");
    }

    silent.set(threadID, false, senderID);

    return reply(
      "🔊 SILENT MODE DEACTIVATED\n" +
      "━━━━━━━━━━━━━━━━━━\n" +
      "All normal bot operations have been restored.\n\n" +
      "SYSTEM STATUS: OPERATIONAL"
    );
  }

  // CHECK STATUS
  if (mode === "status" || mode === "") {
    const enabled = silent.isEnabled(threadID);

    return reply(
      "◈ SILENT MODE STATUS\n" +
      "━━━━━━━━━━━━━━━━━━\n" +
      "GROUP STATUS : " + (enabled ? "RESTRICTED 🔇" : "ACTIVE 🔊") +
      "\nMODE         : " + (enabled ? "ENABLED" : "DISABLED") +
      "\n\nUSAGE\n" +
      "silent on  — Enable Silent Mode\n" +
      "silent off — Disable Silent Mode\n" +
      "silent status — Check Current Status"
    );
  }

  // INVALID ARGUMENT
  return reply(
    "⚠️ INVALID ARGUMENT\n" +
    "━━━━━━━━━━━━━━━━━━\n" +
    "Usage: silent on | silent off | silent status"
  );
};