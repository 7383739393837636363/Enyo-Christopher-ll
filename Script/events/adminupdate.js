module.exports.config = {
    name: "adminUpdate",
    eventType: [
        "log:thread-admins",
        "log:thread-name",
        "log:user-nickname",
        "log:thread-icon",
        "log:thread-call",
        "log:thread-color"
    ],
    version: "7.0.0",
    credits: "Inno Alt",
    description: "Minimal premium group update notifications",
    envConfig: {
        sendNoti: true
    }
};

const POWERED_BY = "SAAN EXHAUSTED";

const THEMES = [
    "✦", "◆", "◇", "✧", "⚡", "❖",
    "✺", "✷", "✵", "◈", "⟡", "⋆"
];

function getTheme() {
    return THEMES[Math.floor(Math.random() * THEMES.length)];
}

function buildMessage(title, lines) {
    const icon = getTheme();

    return [
        `${icon}  ${title}`,
        ...lines.map(line => `│ ${line}`),
        `└ ${POWERED_BY}`
    ].join("\n");
}

module.exports.run = async function ({
    event,
    api,
    Threads,
    Users
}) {
    if (!event || !event.threadID || !event.logMessageType) return;

    const { threadID, logMessageType } = event;
    const data = event.logMessageData || {};

    const cfg = (
        global.configModule &&
        global.configModule[module.exports.config.name]
    ) || {};

    if (cfg.sendNoti === false) return;

    async function send(title, lines, uid = null, name = null) {
        try {
            const body = buildMessage(title, lines);

            await api.sendMessage(
                uid
                    ? {
                        body,
                        mentions: [{
                            tag: `@${name}`,
                            id: String(uid)
                        }]
                    }
                    : body,
                threadID
            );
        } catch (e) {
            console.error("[adminUpdate]", e);
        }
    }

    async function getName(uid) {
        try {
            return await Users.getNameUser(String(uid)) || "Unknown";
        } catch {
            return "Unknown";
        }
    }

    let threadData;

    try {
        threadData = await Threads.getData(threadID) || {};
    } catch (e) {
        console.error("[adminUpdate] Database error:", e);
        return;
    }

    const info = threadData.threadInfo || {};

    info.adminIDs = Array.isArray(info.adminIDs) ? info.adminIDs : [];
    info.nicknames = info.nicknames || {};

    try {
        switch (logMessageType) {

            // ADMIN UPDATE
            case "log:thread-admins": {
                const uid = data.TARGET_ID;
                if (!uid) break;

                const name = await getName(uid);
                const action = data.ADMIN_EVENT;

                if (action === "add_admin") {
                    info.adminIDs.push({ id: String(uid) });

                    await send("ADMIN PROMOTED", [
                        `User  : @${name}`,
                        "Status : Administrator"
                    ], uid, name);

                } else if (action === "remove_admin") {
                    info.adminIDs = info.adminIDs.filter(a =>
                        String(typeof a === "object" ? a.id : a) !== String(uid)
                    );

                    await send("ADMIN REMOVED", [
                        `User  : @${name}`,
                        "Status : Access revoked"
                    ], uid, name);
                }
                break;
            }

            // GROUP ICON
            case "log:thread-icon": {
                info.threadIcon = data.thread_icon || "👍";

                await send("GROUP ICON", [
                    `New icon : ${info.threadIcon}`
                ]);
                break;
            }

            // GROUP NAME
            case "log:thread-name": {
                info.threadName = data.name || "No name";

                await send("GROUP NAME", [
                    `Updated : ${info.threadName}`
                ]);
                break;
            }

            // NICKNAME
            case "log:user-nickname": {
                const uid = data.participant_id;
                if (!uid) break;

                const nickname = data.nickname || "";
                const name = await getName(uid);

                info.nicknames[String(uid)] = nickname;

                await send("NICKNAME UPDATE", [
                    `User : @${name}`,
                    `Name : ${nickname || "Original"}`
                ], uid, name);
                break;
            }

            // GROUP COLOR
            case "log:thread-color": {
                info.threadColor = data.thread_color || "";

                await send("GROUP COLOR", [
                    event.logMessageBody
                        ? String(event.logMessageBody).replace(/Theme/gi, "Color")
                        : "Group appearance updated."
                ]);
                break;
            }

            // GROUP CALL
            case "log:thread-call": {

                if (data.event === "group_call_started") {
                    const uid = data.caller_id;
                    if (!uid) break;

                    const name = await getName(uid);

                    await send("CALL STARTED", [
                        `By : @${name}`,
                        `Type : ${data.video ? "Video" : "Audio"}`
                    ], uid, name);

                } else if (data.event === "group_call_ended") {
                    const duration = Math.max(
                        0,
                        Number(data.call_duration) || 0
                    );

                    const h = Math.floor(duration / 3600);
                    const m = Math.floor((duration % 3600) / 60);
                    const s = duration % 60;

                    await send("CALL ENDED", [
                        `Duration : ${h}h ${m}m ${s}s`
                    ]);

                } else if (data.joining_user) {
                    const uid = data.joining_user;
                    const name = await getName(uid);

                    await send("CALL JOINED", [
                        `User : @${name}`
                    ], uid, name);
                }
                break;
            }

            default:
                return;
        }

        await Threads.setData(threadID, {
            threadInfo: info
        });

    } catch (error) {
        console.error("[adminUpdate] Error:", error);
    }
};