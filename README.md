# 🟣 Layee - Backup

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-purple)
![Node](https://img.shields.io/badge/node-v22%2B-blueviolet)
![License](https://img.shields.io/badge/license-MIT-purple)
![Type](https://img.shields.io/badge/type-selfbot-blueviolet)

**A powerful Discord server backup tool using a selfbot.**

</div>

---

## ⚠️ Disclaimer

> **This tool uses a Discord selfbot, which violates [Discord's Terms of Service](https://discord.com/terms).**
> By using this tool, you acknowledge that:
> - Your account may be **permanently banned** by Discord at any time
> - The developer is **not responsible** for any ban, suspension, or loss of account
> - You use this tool **entirely at your own risk**
> - This tool was made for **educational purposes only**

---

## 📋 Requirements

| Tool | Download |
|------|----------|
| Node.js v22+ | [nodejs.org](https://nodejs.org) |
| Visual Studio Code | [code.visualstudio.com](https://code.visualstudio.com) |
| A Discord account | [discord.com](https://discord.com) |

---

## 🚀 Installation

**1. Clone the repository**
```bash
git clone https://github.com/yourusername/Layee-Backup.git
cd Layee-Backup
```

**2. Add your token**

Open `config/config.json` and replace `YOUR_TOKEN_HERE` with your Discord token.

**3. Launch the tool**

Simply double-click `start.bat` — it will automatically install dependencies and launch the tool.

---

## 🔑 How to get your Discord Token

> ⚠️ Never share your token with anyone. It gives full access to your account.

1. Open Discord in your **browser** (not the app) → [discord.com](https://discord.com)
2. Press `F12` to open DevTools
3. Go to the **Console** tab
4. Paste this and press Enter :

```javascript
(webpackChunkdiscord_app.push([[''],{},e=>{m=[];for(let c in e.c)m.push(e.c[c])}]),m).find(m=>m?.exports?.default?.getToken!==void 0).exports.default.getToken()
```

5. Copy the token that appears and paste it in `config/config.json`

---

## ⚙️ Configuration

`config/config.json` :

```json
{
    "token": "YOUR_TOKEN_HERE",
    "backupSettings": {
        "includeRoles": true,
        "includeChannels": true,
        "includeCategories": true,
        "includeEmojis": true,
        "includeBans": true,
        "includeMessages": false,
        "maxMessagesPerChannel": 100,
        "delayBetweenActions": 500
    }
}
```

| Setting | Description | Default |
|---------|-------------|---------|
| `includeRoles` | Save server roles | `true` |
| `includeChannels` | Save channels | `true` |
| `includeCategories` | Save categories | `true` |
| `includeEmojis` | Save emojis | `true` |
| `includeBans` | Save ban list | `true` |
| `includeMessages` | Save messages | `false` |
| `maxMessagesPerChannel` | Max messages saved per channel | `100` |
| `delayBetweenActions` | Delay in ms between each action during restore | `500` |

---

## 📖 Features

### `[1]` Create Backup
Full backup of the server including :
- ✅ Server name, icon, banner, splash
- ✅ All roles with colors, permissions, position
- ✅ All categories with permissions
- ✅ All text & voice channels with permissions
- ✅ All emojis
- ✅ Ban list
- ✅ Server settings (verification level, locale, etc)

### `[2]` Create Backup (No Loading)
Same as option 1 but runs silently with no loading indicators. Faster and more discreet.

### `[3]` Create Emoji Backup
Saves only the emojis of a server into a separate backup file.

### `[4]` Download Emojis
Downloads all emojis of a server as image files (`.png` / `.gif`) into `backups/emojis/`.

### `[5]` Create Backup (With Messages)
Full backup + saves messages from every text channel.
You can choose how many messages to save per channel.

### `[6]` Load Backup
Restores a backup onto a target server :
- ✅ Deletes existing roles & channels
- ✅ Restores roles, categories, channels with permissions
- ✅ Restores ban list
- ✅ Requires you to have admin permissions on the target server

### `[7]` Create Template
Creates a Discord template from a server.
Requires `Manage Guild` permission.

### `[8]` List Backups
Displays all saved backups with their name, date and ID.

### `[9]` Settings
Change tool settings without editing config files :
- Change delay between actions
- Toggle messages / bans / emojis inclusion

### `[10]` Credits
Displays tool information.

### `[0]` Quit
Exits the tool.

---

## 📁 Project Structure