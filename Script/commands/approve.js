// ══════════════════════════════════════════════
// Credit : Inno Alt
// ══════════════════════════════════════════════
const approval = require("../../includes/approval");

module.exports.config = {
  name: "approve",
  version: "1.1.0",
  hasPermssion: 2,
  credits: "Inno Alt",
  description: "গ্রুপ অনুমোদন: approve | approve <গ্রুপ আইডি> | approve list | approve remove",
  commandCategory: "system",
  usages: "approve | approve <threadID> | approve list | approve remove",
  cooldowns: 3
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;
  const sub = (args[0] || "").toLowerCase();

  // /approve list
  if (sub === "list") {
    const l = approval.list();
    return api.sendMessage(`APPROVED GROUPS · ${l.length}\n\n` + l.slice(0, 40).map((id, i) => `${i + 1}. ${id}`).join("\n"), threadID, messageID);
  }

  // /approve remove
  if (sub === "remove") {
    approval.remove(threadID);
    return api.sendMessage("ACCESS REVOKED · This group is no longer approved.", threadID, messageID);
  }

  // /approve <গ্রুপ আইডি>  (যেকোনো জায়গা থেকে, যেমন আপনার ইনবক্স থেকে)
  if (/^\d{8,}$/.test(sub)) {
    const ok = await approval.approveById(api, sub, senderID);
    return api.sendMessage(
      ok ? `APPROVED · ${sub} is now authorized.` : `APPROVED · ${sub} was saved, but the group notification could not be delivered.`,
      threadID, messageID
    );
  }

  // /approve  (এই গ্রুপেই)
  approval.approve(threadID, senderID);
  return api.sendMessage("GROUP APPROVED · Bot access is now active.", threadID, messageID);
};
