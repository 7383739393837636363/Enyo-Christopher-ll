module.exports.config = {
  name: "rules",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Inno Alt",
  description: "Send group rules",
  commandCategory: "information",
  usages: "rules2",
  cooldowns: 5
};

module.exports.run = async ({ api, event }) => {
  const message = `GROUP RULES

01. Keep language respectful. No abuse or unnecessary profanity.
02. Do not insult, harass, threaten, or target members.
03. Avoid repeated tags, mentions, and message flooding.
04. No sexual conversations or explicit content.
05. Do not share obscene photos, videos, or memes.
06. No spam or repeated self-promotion / page links.
07. Respect group admins and moderator decisions.
08. Do not mock religion, ethnicity, or personal identity.
09. Do not spread fake news, rumours, or unverified claims.
10. Keep late-night conversations respectful.
11. Do not use the group to spam AI services or automated accounts.
12. Do not pressure unfamiliar members to move to private messages.
13. Do not send unsolicited friend requests to members.
14. Do not post unrelated group invitations or links.
15. Do not add members to other groups without permission.
16. Avoid excessive emoji and repeated decorative messages.
17. Do not change the group name or photo without admin approval.
18. Do not repeatedly change group themes or group emoji.
19. Keep unrelated captions and video spam out of the group.
20. Do not post inappropriate or adult-themed emoji / material.
21. Do not repeatedly interrupt normal conversations with bot commands.
22. Report serious abuse to an admin instead of escalating it.
23. Keep discussions relevant and avoid dragging in unrelated group disputes.
24. If the group is not for you, you may leave at any time.
25. Do not use explicit or offensive nicknames.
26. Do not add accounts with clearly inappropriate display names.
27. Inform new members about these rules when inviting them.
28. Do not invite people who repeatedly ignore group rules.
29. Do not disturb members with repeated unwanted messages.
30. Do not change another member's nickname without consent.
31. Do not impersonate another member through a nickname.
32. No spam, scams, or suspicious links.
33. Contact an admin if a problem needs moderation.
34. Do not turn disagreements into group-wide arguments.
35. Treat everyone fairly and help keep the group welcoming.

Enforcement: admins may warn, restrict, or remove members depending on the severity and frequency of violations.

ENYO SAAN`;

  return api.sendMessage(message, event.threadID);
};
