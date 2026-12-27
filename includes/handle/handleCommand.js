// ══════════════════════════════════════════════
// Credit : Inno Alt
// ══════════════════════════════════════════════

module.exports = function ({ api, models, Users, Threads, Currencies }) {
  const stringSimilarity = require("string-similarity");
  const escapeRegex = str => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const logger = require("../../utils/log.js");
  const moment = require("moment-timezone");

  return async function ({ event }) {
    const dateNow = Date.now();
    const time = moment.tz("Asia/Dhaka").format("HH:mm:ss DD/MM/YYYY");

    const config = global.config;
    const ADMINBOT = (config.ADMINBOT || []).map(String);
    const DEVELOPER = (config.DEVELOPER || []).map(String);

    const {
      allowInbox,
      PREFIX,
      DeveloperMode,
      adminOnly,
      developerOnly,
      adminPaOnly
    } = config;

    const {
      userBanned,
      threadBanned,
      threadInfo,
      threadData,
      commandBanned
    } = global.data;

    const { commands, cooldowns } = global.client;

    const senderID = String(event.senderID);
    const threadID = String(event.threadID);
    const messageID = event.messageID;

    const body = typeof event.body === "string" ? event.body : "";

    if (!body.trim()) return;

    // ───────────── COMMAND RESOLVER ─────────────

    const resolveCommand = token => {
      if (typeof global.client.resolveCommand === "function")
        return global.client.resolveCommand(token);

      const key = String(token || "").trim().toLowerCase();

      for (const [name, command] of commands) {
        if (String(name).toLowerCase() === key) return command;
      }

      const aliases = global.client.commandAliases || new Map();
      const canonical = aliases.get(key);

      return canonical === undefined ? null : commands.get(canonical) || null;
    };

    const resolveCommandName = token => {
      if (typeof global.client.resolveCommandName === "function")
        return global.client.resolveCommandName(token);

      const key = String(token || "").trim().toLowerCase();

      for (const name of commands.keys()) {
        if (String(name).toLowerCase() === key) return name;
      }

      const aliases = global.client.commandAliases || new Map();
      return aliases.get(key) || null;
    };

    // ───────────── ADMIN IDENTIFICATION ─────────────

    const isBotAdmin = ADMINBOT.includes(senderID);

    const isDeveloper = global.isDeveloper
      ? global.isDeveloper(senderID)
      : DEVELOPER.includes(senderID);

    // ───────────── PREFIX SYSTEM ─────────────

    const threadSetting = threadData.get(threadID) || {};

    const threadPrefix = String(
      threadSetting.PREFIX || PREFIX || "!"
    );

    const extraPrefixes =
      global.extraPrefixEnabled === true &&
      Array.isArray(global.extraPrefixes)
        ? global.extraPrefixes.map(String)
        : [];

    const allPrefixes = [
      threadPrefix,
      ...extraPrefixes
    ]
      .filter((p, i, a) => p && a.indexOf(p) === i)
      .sort((a, b) => b.length - a.length);

    const prefixRegex = new RegExp(
      `^(<@!?${senderID}>|${allPrefixes.map(escapeRegex).join("|")})\\s*`
    );

    const prefixOnlyMessage = allPrefixes.includes(body.trim());

    const prefixMatch = prefixOnlyMessage
      ? [body]
      : body.match(prefixRegex);

    let noPrefixCommand = null;

    // ───────────── NO PREFIX ACCESS ─────────────
    // Only ADMINBOT can execute commands without prefix.

    if (!prefixMatch) {

      if (!isBotAdmin) return;

      const noPrefixParts = body.trim().split(/ +/);

      noPrefixCommand = resolveCommand(noPrefixParts[0]);

      if (!noPrefixCommand) return;
    }

    // ───────────── GLOBAL ACCESS CONTROL ─────────────

    const isDevOnly =
      config.developerOnly === true ||
      developerOnly === true;

    const isAdminOnly =
      config.adminOnly === true ||
      adminOnly === true;

    if (isDevOnly && !isDeveloper) return;

    if (isAdminOnly && !isDeveloper && !isBotAdmin) return;

    if (
      !global.data.allThreadID.includes(threadID) &&
      !isBotAdmin &&
      !isDeveloper &&
      (config.adminPaOnly === true || adminPaOnly === true)
    ) {
      return api.sendMessage(
        "MODE » Only admins can use bots in their own inbox.",
        threadID,
        messageID
      );
    }

    // ───────────── GROUP INFORMATION ─────────────

    let threadInf = {};

    try {
      threadInf =
        threadInfo.get(threadID) ||
        await Threads.getInfo(threadID) ||
        {};
    } catch (e) {
      threadInf = {};
    }

    const findd = (threadInf.adminIDs || []).find(
      el => String(el.id) === senderID
    );

    // ───────────── ADMIN BOX ─────────────

    let dataAdbox = {};

    try {
      dataAdbox = require("../../Script/commands/cache/data.json");
    } catch (e) {}

    if (
      dataAdbox.adminbox &&
      dataAdbox.adminbox[threadID] === true &&
      !isBotAdmin &&
      !isDeveloper &&
      !findd &&
      event.isGroup === true
    ) {
      return api.sendMessage(
        "MODE » Only admins can use bots.",
        threadID,
        messageID
      );
    }

    // ───────────── BAN SYSTEM ─────────────

    if (
      userBanned.has(senderID) ||
      threadBanned.has(threadID) ||
      (allowInbox === false && senderID === threadID)
    ) {

      if (!isBotAdmin && !isDeveloper) {

        if (userBanned.has(senderID)) {
          const { reason, dateAdded } =
            userBanned.get(senderID) || {};

          return api.sendMessage(
            global.getText(
              "handleCommand",
              "userBanned",
              reason,
              dateAdded
            ),
            threadID,
            async (err, info) => {
              if (!err && info) {
                await new Promise(resolve =>
                  setTimeout(resolve, 5000)
                );
                return api.unsendMessage(info.messageID);
              }
            },
            messageID
          );
        }

        if (threadBanned.has(threadID)) {
          const { reason, dateAdded } =
            threadBanned.get(threadID) || {};

          return api.sendMessage(
            global.getText(
              "handleCommand",
              "threadBanned",
              reason,
              dateAdded
            ),
            threadID,
            async (err, info) => {
              if (!err && info) {
                await new Promise(resolve =>
                  setTimeout(resolve, 5000)
                );
                return api.unsendMessage(info.messageID);
              }
            },
            messageID
          );
        }
      }
    }

    // ───────────── COMMAND PARSING ─────────────

    const matchedPrefix = prefixMatch ? prefixMatch[0] : "";

    const args = body
      .slice(matchedPrefix.length)
      .trim()
      .split(/ +/);

    let commandName = (args.shift() || "").toLowerCase();

    let command = prefixMatch && !commandName
      ? [...commands.values()].find(
          cmd => cmd.config && cmd.config.prefixOnly === true
        )
      : prefixMatch
        ? resolveCommand(commandName)
        : noPrefixCommand;

    if (command && !commandName) {
      commandName = command.config.name;
    }

    // ───────────── UNKNOWN COMMAND ─────────────

    if (!command) {

      if (!prefixMatch || !commandName) return;

      const allCommandName =
        typeof global.client.commandCandidates === "function"
          ? global.client.commandCandidates()
          : [...commands.keys()].map(String);

      const checker = stringSimilarity.findBestMatch(
        commandName,
        allCommandName
      );

      let suggestion = null;

      if (
        checker.bestMatch.rating >= 0.4 &&
        checker.bestMatch.target
      ) {
        suggestion =
          resolveCommandName(checker.bestMatch.target) ||
          checker.bestMatch.target;

        if (!commands.has(suggestion)) suggestion = null;
      }

      const notExistText = suggestion
        ? `⚠️ WRONG COMMAND\n\n"${commandName}" was not found.\n\n✓ Correct command: ${threadPrefix}${suggestion}`
        : `⚠️ WRONG COMMAND\n\n"${commandName}" was not found.\n\nUse ${threadPrefix}help to view commands.`;

      return api.sendMessage(notExistText, threadID, messageID);
    }

    // ───────────── COMMAND BAN ─────────────

    if (
      (commandBanned.get(threadID) ||
        commandBanned.get(senderID)) &&
      !isBotAdmin &&
      !isDeveloper
    ) {

      const banThreads = commandBanned.get(threadID) || [];
      const banUsers = commandBanned.get(senderID) || [];

      if (banThreads.includes(command.config.name)) {
        return api.sendMessage(
          global.getText(
            "handleCommand",
            "commandThreadBanned",
            command.config.name
          ),
          threadID,
          messageID
        );
      }

      if (banUsers.includes(command.config.name)) {
        return api.sendMessage(
          global.getText(
            "handleCommand",
            "commandUserBanned",
            command.config.name
          ),
          threadID,
          messageID
        );
      }
    }

    // ───────────── NSFW CONTROL ─────────────

    if (
      command.config.commandCategory?.toLowerCase() === "nsfw" &&
      !global.data.threadAllowNSFW.includes(threadID) &&
      !isBotAdmin &&
      !isDeveloper
    ) {
      return api.sendMessage(
        global.getText(
          "handleCommand",
          "threadNotAllowNSFW"
        ),
        threadID,
        messageID
      );
    }

    // ───────────── PERMISSION SYSTEM ─────────────

    let threadInfo2;

    if (event.isGroup === true) {
      try {
        threadInfo2 =
          threadInfo.get(threadID) ||
          await Threads.getInfo(threadID);

        if (!threadInfo2 || Object.keys(threadInfo2).length === 0)
          throw new Error();
      } catch (err) {
        logger(
          global.getText(
            "handleCommand",
            "cantGetInfoThread",
            "error"
          )
        );
      }
    }

    let permission = 0;
    let threadInfoo = {};

    try {
      threadInfoo =
        threadInfo.get(threadID) ||
        await Threads.getInfo(threadID) ||
        {};
    } catch (e) {
      threadInfoo = {};
    }

    const find = (threadInfoo.adminIDs || []).find(
      el => String(el.id) === senderID
    );

    if (find) permission = 1;
    if (isBotAdmin) permission = 2;
    if (isDeveloper) permission = 3;

    const commandPermission =
      command.config.hasPermssion !== undefined
        ? command.config.hasPermssion
        : command.config.hasPermission !== undefined
          ? command.config.hasPermission
          : command.config.permission !== undefined
            ? command.config.permission
            : 0;

    if (commandPermission > permission) {
      return api.sendMessage(
        global.getText(
          "handleCommand",
          "permssionNotEnough",
          command.config.name
        ),
        threadID,
        messageID
      );
    }

    // ───────────── COOLDOWN SYSTEM ─────────────

    if (!cooldowns.has(command.config.name)) {
      cooldowns.set(command.config.name, new Map());
    }

    const timestamps = cooldowns.get(command.config.name);

    const expirationTime =
      (command.config.cooldowns || 1) * 1000;

    if (
      !isBotAdmin &&
      !isDeveloper &&
      timestamps.has(senderID) &&
      dateNow < timestamps.get(senderID) + expirationTime
    ) {
      const remaining =
        (
          (timestamps.get(senderID) +
            expirationTime -
            dateNow) / 1000
        ).toFixed(1);

      return api.sendMessage(
        `Please wait ${remaining}s before using this command again.`,
        threadID,
        messageID
      );
    }

    // ───────────── LANGUAGE SYSTEM ─────────────

    let getText2;

    if (
      command.languages &&
      typeof command.languages === "object" &&
      command.languages.hasOwnProperty(config.language)
    ) {
      getText2 = (...values) => {

        let lang =
          command.languages[config.language][values[0]] || "";

        for (let i = values.length - 1; i > 0; i--) {
          lang = lang.replace(
            new RegExp("%" + i, "g"),
            values[i]
          );
        }

        return lang;
      };

    } else {
      getText2 = () => "";
    }

    // ───────────── EXECUTE COMMAND ─────────────

    try {

      const Obj = {
        api,
        event,
        args,
        models,
        Users,
        Threads,
        Currencies,
        permssion: permission,
        getText: getText2,
        commandName: command.config.name,
        usedName: commandName
      };

      Promise.resolve(command.run(Obj)).catch(e => {

        console.log("[COMMAND ERROR]", commandName, e);

        try {
          api.sendMessage(
            global.getText(
              "handleCommand",
              "commandError",
              commandName,
              e
            ),
            threadID
          );
        } catch (_) {}

      });

      timestamps.set(senderID, dateNow);

      if (DeveloperMode === true) {
        logger(
          global.getText(
            "handleCommand",
            "executeCommand",
            time,
            commandName,
            senderID,
            threadID,
            args.join(" "),
            Date.now() - dateNow
          ),
          "[ DEV MODE ]"
        );
      }

      return;

    } catch (e) {

      console.log("[HANDLER ERROR]", e);

      return api.sendMessage(
        global.getText(
          "handleCommand",
          "commandError",
          commandName,
          e
        ),
        threadID
      );

    }
  };
};