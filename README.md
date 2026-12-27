<!-- ═══════════════════════════════════════════════════════
     ENYO — SAAN EXHAUSTED
     Developer: SIAM AHMED SAAN
     GitHub: 7383739393837636363
════════════════════════════════════════════════════════ --><p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:050505,50:171717,100:333333&height=230&section=header&text=ENYO&fontSize=80&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=SAAN%20EXHAUSTED%20%E2%80%A2%20MESSENGER%20AUTOMATION&descSize=15&descAlignY=62" width="100%"/>
</p><p align="center">
  <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=700&size=21&duration=3000&pause=1000&color=FFFFFF&center=true&vCenter=true&width=700&lines=ENYO+%2F%2F+CORE+SYSTEM;%E2%80%94+ENGINEERED+BY+SIAM+AHMED+SAAN+%E2%80%94;MESSENGER+AUTOMATION+SYSTEM;BUILT+FOR+STABILITY+AND+PERFORMANCE" />
</p><p align="center">
  <img src="https://img.shields.io/badge/PROJECT-ENYO-white?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/EDITION-PREMIUM-black?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/STATUS-DEVELOPMENT-555555?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/DEVELOPER-SIAM%20AHMED%20SAAN-black?style=for-the-badge"/>
</p><p align="center">
  <b>Not another ordinary bot.</b><br/>
  A customized Messenger automation project under the ENYO identity.
</p>---

<h2 align="center">01 / PROJECT OVERVIEW</h2><p align="center">
  <b>ENYO — SAAN EXHAUSTED</b>
</p>ENYO is a customized Facebook Messenger automation project focused on functionality, flexibility, stability and a refined user experience.

The project brings together command-based automation, event handling, account management and configurable bot features in one system.

Project Identity

PROPERTY| INFORMATION
Project Name| ENYO
Brand| SAAN EXHAUSTED
Developer| SIAM AHMED SAAN
Alias| SAAN
Platform| Facebook Messenger
Runtime| Node.js
Repository| Enyo-Christopher-ll
License| See repository license

---

<h2 align="center">02 / SYSTEM FEATURES</h2><p align="center">
  <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=600&size=17&duration=2800&pause=900&color=FFFFFF&center=true&vCenter=true&width=650&lines=COMMAND+AUTOMATION;EVENT+MANAGEMENT;CONFIGURABLE+PREFIX;DATABASE+INTEGRATION;SESSION+MANAGEMENT;AUTOMATED+RECOVERY" />
</p><table align="center">
<tr>
<td width="50%" align="center">⚡ Command System

Command-based interaction with configurable command handlers and permissions.

</td>
<td width="50%" align="center">🛡️ Session Management

Session handling and configurable login recovery mechanisms.

</td>
</tr>
<tr>
<td width="50%" align="center">🔄 Event Handling

Automated event processing and Messenger interaction management.

</td>
<td width="50%" align="center">📡 Telegram Alerts

Optional notification integration for supported bot events.

</td>
</tr>
<tr>
<td width="50%" align="center">🗄️ Database

Configurable database functionality for supported bot data.

</td>
<td width="50%" align="center">⚙️ Custom Configuration

Prefix, permissions and other settings managed through configuration files.

</td>
</tr>
</table>---

<h2 align="center">03 / AUTO COOKIE & LOGIN</h2><p align="center">
  <img src="https://img.shields.io/badge/AUTO--COOKIE-SESSION%20MANAGEMENT-white?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/AUTO--LOGIN-CONFIGURABLE-black?style=for-the-badge"/>
</p>The supplied project configuration supports an automatic session-management setup.

Configuration

Open "config.json" and configure the relevant login fields:

"PREFIX": ".",
"usePrefix": true,
"FB_EMAIL": "YOUR_EMAIL_OR_PHONE",
"FB_PASSWORD": "YOUR_PASSWORD"

Appstate

If the implemented login system supports automatic session initialization, keep "appstate.json" initialized as:

[]

Important

- Never publish your Facebook password.
- Never expose your session cookies.
- Keep authentication credentials private.
- Use environment variables when supported by your hosting provider.
- Automatic login and session recovery depend on the actual implementation in the source code.

---

<h2 align="center">04 / TELEGRAM NOTIFICATION</h2><p align="center">
  <img src="https://img.shields.io/badge/TELEGRAM-ALERT%20INTEGRATION-26A5E4?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/NOTIFICATIONS-CONFIGURABLE-white?style=for-the-badge"/>
</p>The notification integration can be configured to deliver supported system alerts through Telegram.

EVENT| NOTIFICATION
Bot Started| Startup notification
Bot Stopped| Shutdown notification
Session Error| Authentication alert
Recovery| Recovery notification

Configure the Telegram credentials using the configuration keys expected by your bot source code.

Security: Never commit Telegram bot tokens or private Chat IDs to a public repository.

---

<h2 align="center">05 / QUICK START</h2>Requirements

- Node.js 22+
- npm
- Git
- Facebook account/session configuration
- Compatible hosting environment

Installation

git clone https://github.com/7383739393837636363/Enyo-Christopher-ll.git

cd Enyo-Christopher-ll

npm install

npm start

Alternative Start

node index.js

Use the start command specified in your "package.json" if the main entry file is different.

---

<h2 align="center">06 / DEPLOYMENT GUIDE</h2>☁️ Render

1. Visit "Render" (https://render.com).
2. Connect your GitHub account.
3. Select "Enyo-Christopher-ll".
4. Set Build Command:

npm install

5. Set Start Command:

npm start

6. Configure the required environment variables.
7. Deploy your service.

🚆 Railway

1. Visit "Railway" (https://railway.app).
2. Create a new project.
3. Select Deploy from GitHub Repository.
4. Choose "Enyo-Christopher-ll".
5. Configure the start command.
6. Add the required environment variables.
7. Deploy and inspect the logs.

🟣 Heroku

1. Visit "Heroku" (https://www.heroku.com).
2. Create an application.
3. Connect your GitHub repository.
4. Configure the application environment.
5. Deploy the project.
6. Start the appropriate process.

---

<h2 align="center">07 / CONFIGURATION</h2>OPTION| DESCRIPTION
"PREFIX"| Command prefix
"usePrefix"| Prefix activation
"allowInbox"| Inbox interaction
"autoSent"| Automatic messaging
"autoCreateDB"| Automatic database creation
"autoClean"| Automatic cleanup
"ADMINBOT"| Administrator UID list
"DEVELOPER"| Developer UID list
"DATABASE"| Database configuration
"FCAOption"| FCA connection settings
"Login"| Login configuration

Actual supported options depend on the configuration and source files included in the repository.

---

<h2 align="center">08 / SECURITY</h2>Security is an essential part of ENYO.

Never upload the following sensitive information to a public repository:

- "appstate.json"
- Facebook passwords
- Facebook session cookies
- Telegram bot tokens
- Private API credentials
- Database passwords
- Private environment variables

Use ".gitignore" to protect sensitive files.

Example:

node_modules/
appstate.json
account.txt
account2.txt
.env
*.log

Keep configuration placeholders separate from actual credentials.

---

<h2 align="center">09 / GITHUB STATISTICS</h2><p align="center">
  <a href="https://github.com/7383739393837636363/Enyo-Christopher-ll/stargazers">
    <img src="https://img.shields.io/github/stars/7383739393837636363/Enyo-Christopher-ll?style=for-the-badge&logo=github&color=ffffff"/>
  </a>
  <a href="https://github.com/7383739393837636363/Enyo-Christopher-ll/network/members">
    <img src="https://img.shields.io/github/forks/7383739393837636363/Enyo-Christopher-ll?style=for-the-badge&logo=github&color=777777"/>
  </a>
  <a href="https://github.com/7383739393837636363/Enyo-Christopher-ll/watchers">
    <img src="https://img.shields.io/github/watchers/7383739393837636363/Enyo-Christopher-ll?style=for-the-badge&logo=github&color=aaaaaa"/>
  </a>
</p><p align="center">
  <img src="https://img.shields.io/github/last-commit/7383739393837636363/Enyo-Christopher-ll?style=for-the-badge&color=ffffff"/>
  <img src="https://img.shields.io/github/repo-size/7383739393837636363/Enyo-Christopher-ll?style=for-the-badge&color=777777"/>
  <img src="https://img.shields.io/github/languages/top/7383739393837636363/Enyo-Christopher-ll?style=for-the-badge&color=ffffff"/>
</p><p align="center">
  <a href="https://github.com/7383739393837636363/Enyo-Christopher-ll">
    <img src="https://github-readme-stats.vercel.app/api/pin/?username=7383739393837636363&repo=Enyo-Christopher-ll&theme=transparent&hide_border=true&title_color=ffffff&text_color=aaaaaa"/>
  </a>
</p><p align="center">
  <img src="https://github-readme-stats.vercel.app/api?username=7383739393837636363&show_icons=true&theme=transparent&hide_border=true&title_color=ffffff&icon_color=aaaaaa&text_color=aaaaaa" height="165"/>
  <img src="https://github-readme-stats.vercel.app/api/top-langs/?username=7383739393837636363&layout=compact&theme=transparent&hide_border=true&title_color=ffffff&text_color=aaaaaa" height="165"/>
</p>---

<h2 align="center">10 / STAR HISTORY</h2><p align="center">
  <a href="https://star-history.com/#7383739393837636363/Enyo-Christopher-ll&Date">
    <img src="https://api.star-history.com/svg?repos=7383739393837636363/Enyo-Christopher-ll&type=Date" width="85%" alt="ENYO Star History"/>
  </a>
</p>---

<h2 align="center">11 / DEVELOPER PROFILE</h2><p align="center">
  <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=700&size=25&duration=3000&pause=1000&color=FFFFFF&center=true&vCenter=true&width=600&lines=SIAM+AHMED+SAAN;SAAN+EXHAUSTED;DEVELOPER+%2F%2F+ENYO" />
</p>╔══════════════════════════════════════════════╗
║             DEVELOPER PROFILE               ║
╠══════════════════════════════════════════════╣
║                                              ║
║  NAME       : SIAM AHMED SAAN                ║
║  ALIAS      : SAAN                           ║
║  BRAND      : SAAN EXHAUSTED                 ║
║  PROJECT    : ENYO                           ║
║  ROLE       : DEVELOPER                      ║
║  FIELD      : COMPUTER SCIENCE & ENGINEERING║
║  UNIVERSITY : NORTH SOUTH UNIVERSITY         ║
║  GITHUB     : 7383739393837636363            ║
║                                              ║
╠══════════════════════════════════════════════╣
║          ENGINEERED UNDER ENYO               ║
║              SAAN EXHAUSTED                  ║
╚══════════════════════════════════════════════╝

---

<h2 align="center">12 / CONNECT WITH SAAN</h2><p align="center">
  <a href="https://github.com/7383739393837636363">
    <img src="https://img.shields.io/badge/GITHUB-SIAM%20AHMED%20SAAN-white?style=for-the-badge&logo=github&logoColor=black"/>
  </a>
</p><p align="center">
  <a href="https://www.facebook.com/siam.ahmed.491801">
    <img src="https://img.shields.io/badge/FACEBOOK-CONNECT-1877F2?style=for-the-badge&logo=facebook&logoColor=white"/>
  </a>
  <a href="https://www.instagram.com/siam_exists">
    <img src="https://img.shields.io/badge/INSTAGRAM-FOLLOW-E4405F?style=for-the-badge&logo=instagram&logoColor=white"/>
  </a>
</p><p align="center">
  <a href="https://www.youtube.com/@saan-exists">
    <img src="https://img.shields.io/badge/YOUTUBE-SUBSCRIBE-FF0000?style=for-the-badge&logo=youtube&logoColor=white"/>
  </a>
  <a href="https://www.tiktok.com/@saan.16">
    <img src="https://img.shields.io/badge/TIKTOK-FOLLOW-black?style=for-the-badge&logo=tiktok&logoColor=white"/>
  </a>
</p><p align="center">
  <a href="https://t.me/saansupremacy">
    <img src="https://img.shields.io/badge/TELEGRAM-CONTACT-26A5E4?style=for-the-badge&logo=telegram&logoColor=white"/>
  </a>
</p>---

<h2 align="center">13 / ACKNOWLEDGEMENT</h2><p align="center">
  ENYO is a customized project maintained under the SAAN EXHAUSTED identity.
</p><p align="center">
  Respect the original licenses and ownership of third-party libraries and components used by the project.
</p>---

<h2 align="center">THANK YOU FOR VISITING ENYO.</h2><p align="center">
  <b>SAAN EXHAUSTED</b>
  <br/>
  <sub>BUILT WITH PURPOSE. MAINTAINED WITH PRECISION.</sub>
</p><p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:333333,50:171717,100:050505&height=130&section=footer" width="100%"/>
</p>