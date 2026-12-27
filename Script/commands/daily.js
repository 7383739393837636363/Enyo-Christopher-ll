module.exports.config = {
  name: "daily",
  aliases: ["bonus", "checkin"],
  version: "2.0.0",
  hasPermssion: 0,
  credits: "Inno Alt",
  description: "Claim your daily coins and build your streak.",
  commandCategory: "economy",
  usages: "daily",
  cooldowns: 3
};

const BASE_REWARD = 500;
const STREAK_BONUS = 100;
const MAX_STREAK_BONUS_DAYS = 10;

const CLAIM_WINDOW_MS = 20 * 60 * 60 * 1000;
const STREAK_RESET_MS = 48 * 60 * 60 * 1000;

module.exports.run = async function ({
  api,
  event,
  Currencies
}) {
  const { threadID, messageID, senderID } = event;

  try {
    let cur = await Currencies.getData(senderID);

    if (!cur) {
      await Currencies.createData(senderID, {
        money: 0,
        exp: 0,
        data: {}
      });

      cur = await Currencies.getData(senderID);
    }

    const data = cur.data || {};
    const now = Date.now();

    const last = data.lastDaily || 0;
    const prevStreak = data.dailyStreak || 0;

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // CLAIM COOLDOWN
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━

    if (now - last < CLAIM_WINDOW_MS) {
      const remain = CLAIM_WINDOW_MS - (now - last);

      const h = Math.floor(remain / 3600000);
      const m = Math.floor((remain % 3600000) / 60000);

      return api.sendMessage(
`⏳ DAILY ALREADY CLAIMED

Damn, greedy much?

You've already collected today's bag.
Stop spamming and let the timer do its fucking job.

⏱️ TIME LEFT: ${h}H ${m}M

— SAAN`,
        threadID,
        messageID
      );
    }

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // STREAK CALCULATION
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━

    const streakBroken = (now - last) > STREAK_RESET_MS;

    const newStreak = streakBroken
      ? 1
      : prevStreak + 1;

    const streakBonus =
      Math.min(newStreak, MAX_STREAK_BONUS_DAYS) *
      STREAK_BONUS;

    const reward = BASE_REWARD + streakBonus;

    const newMoney = (cur.money || 0) + reward;

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // SAVE DATA
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━

    data.lastDaily = now;
    data.dailyStreak = newStreak;

    await Currencies.setData(senderID, {
      money: newMoney,
      data
    });

    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━
    // SUCCESS MESSAGE
    // ━━━━━━━━━━━━━━━━━━━━━━━━━━━

    const streakMessage = streakBroken && prevStreak > 0
      ? "\n⚠️ Previous streak got fucked. Back to day one."
      : "";

    return api.sendMessage(
`💰 DAILY REWARD UNLOCKED

━━━━━━━━━━━━━━━━━━━━

Congratulations, you greedy bastard.
Your daily bag just got bigger.

💵 BASE REWARD: +${BASE_REWARD}
🔥 STREAK BONUS: +${streakBonus}
💸 TOTAL EARNED: +${reward} COINS

━━━━━━━━━━━━━━━━━━━━

⚡ CURRENT STREAK: ${newStreak} DAY${newStreak === 1 ? "" : "S"}
👛 TOTAL BALANCE: ${newMoney} COINS

${newStreak >= MAX_STREAK_BONUS_DAYS
  ? "👑 MAX STREAK BONUS UNLOCKED. KEEP THAT SHIT GOING."
  : "🚀 Keep showing up. More days, more fucking coins."}
${streakMessage}

━━━━━━━━━━━━━━━━━━━━
— SAAN`,
      threadID,
      messageID
    );

  } catch (error) {
    console.error("[DAILY ERROR]", error);

    return api.sendMessage(
`❌ DAILY CLAIM FAILED

Something went wrong behind the scenes.
Your coins weren't successfully processed.

Try again later, dumbass.

— SAAN`,
      threadID,
      messageID
    );
  }
};