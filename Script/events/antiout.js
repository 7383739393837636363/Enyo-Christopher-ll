module.exports.config = {
  name: "antiout",
  eventType: ["log:unsubscribe"],
  version: "2.2.0",
  credits: "Inno Alt",
  description: "Savage Anti-Leave Protection System"
};

const leaveData = {};

const adminUIDs = [
  "61565497145306",
  "100075454605535"
];

function getTime() {
  return new Date().toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka"
  });
}

async function getGroupName(Threads, threadID) {
  try {
    const info = await Threads.getInfo(threadID);
    return info?.threadName || "Unknown Group";
  } catch {
    return "Unknown Group";
  }
}

async function notifyAdmins(api, message) {
  for (const admin of adminUIDs) {
    try {
      await api.sendMessage(message, admin);
    } catch (err) {
      console.log("[antiout] Admin notification failed:", err.message);
    }
  }
}

module.exports.run = async function ({
  event,
  api,
  Threads,
  Users
}) {
  try {
    const { threadID } = event;
    const leftID = event.logMessageData?.leftParticipantFbId;

    if (!leftID || String(leftID) === String(api.getCurrentUserID())) {
      return;
    }

    if (String(event.author) !== String(leftID)) return;

    const threadData = await Threads.getData(threadID);
    const data = threadData?.data || {};

    if (data.antiout === false) return;

    let name = "Unknown User";

    try {
      name =
        global.data?.userName?.get(String(leftID)) ||
        await Users.getNameUser(String(leftID)) ||
        "Unknown User";
    } catch (err) {
      console.log("[antiout] Name error:", err.message);
    }

    if (!leaveData[leftID]) {
      leaveData[leftID] = {
        count: 0,
        time: Date.now()
      };
    }

    const user = leaveData[leftID];

    // Reset after one hour
    if (Date.now() - user.time > 60 * 60 * 1000) {
      user.count = 0;
      user.time = Date.now();
    }

    user.count++;

    const groupName = await getGroupName(Threads, threadID);
    const time = getTime();

    // THIRD ATTEMPT
    if (user.count >= 3) {

      const msg =
`🚫 BRO, THREE TIMES? 💀

${name} really thought this was a revolving door.
Three escape attempts. Zero chill. 🗿

Admins have been notified.
That's enough goofy shit. 🥀`;

      await api.sendMessage(msg, threadID);

      const adminMsg =
`🚫 ANTI-OUT ALERT

Member: ${name}
UID: ${leftID}
Attempts: ${user.count}/3
Group: ${groupName}
Time: ${time}

Action: Third departure detected.`;

      await notifyAdmins(api, adminMsg);

      return;
    }

    // FIRST AND SECOND ATTEMPT
    api.addUserToGroup(leftID, threadID, async (err) => {
      try {

        // RE-ADD FAILED
        if (err) {

          const msg =
`💀 NICE ESCAPE ATTEMPT.

Couldn't pull you back.
Bot got blocked by restrictions.
That's tough, fr. 🗿`;

          await api.sendMessage(msg, threadID);

          const adminMsg =
`⚠️ RE-ADD FAILED

Member: ${name}
UID: ${leftID}
Attempts: ${user.count}/3
Group: ${groupName}
Time: ${getTime()}

Reason: ${err.message || "Unknown error"}`;

          await notifyAdmins(api, adminMsg);

          return;
        }

        // GROUP MESSAGE
        let msg = "";

        if (user.count === 1) {
          msg =
`💀 NICE TRY, ESCAPE ARTIST.

You're back, buddy.
2 chances left.
Don't pull that shit again. 🗿`;

        } else if (user.count === 2) {
          msg =
`BRO, AGAIN? 😭

You're back.
Last chance: 1/3.
Quit that goofy escape shit. 💀`;
        }

        if (msg) {
          await api.sendMessage(msg, threadID);
        }

        // ADMIN NOTIFICATION
        const adminMsg =
`✅ MEMBER RESTORED

Member: ${name}
UID: ${leftID}
Attempts: ${user.count}/3
Group: ${groupName}
Time: ${getTime()}`;

        await notifyAdmins(api, adminMsg);

      } catch (error) {
        console.log("[antiout] Callback error:", error);
      }
    });

  } catch (error) {
    console.log("[antiout] Main error:", error);
  }
};