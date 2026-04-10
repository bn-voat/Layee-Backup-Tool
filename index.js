const { Client } = require('discord.js-selfbot-v13');
const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const readline = require('readline');

const { showMenu, showBanner, showSuccess, showError, showInfo, showWarning, showLoading, showDone, showSeparator, pressEnter, gradientText } = require('./src/display');
const { createBackup, createBackupNoLoading, createEmojiBackup, createBackupWithMessages } = require('./src/backup');
const { loadBackup } = require('./src/restore');
const { listBackups, getBackupInfo, deleteBackup, ask } = require('./src/utils');

const config = require('./config/config.json');
const client = new Client({ checkUpdate: false });

// ─── Select Guild ───────────────────────────────────────────
async function selectGuild() {
    const guilds = [...client.guilds.cache.values()];
    if (guilds.length === 0) { showError('No guilds found.'); return null; }

    console.log();
    guilds.forEach((g, i) => {
        console.log(chalk.hex('#A020F0')(`  [${i + 1}]`) + chalk.hex('#F0ECFF')(` ${g.name} `) + chalk.hex('#C490F0')(`(${g.id})`));
    });
    console.log();

    const choice = await ask(chalk.hex('#C490F0').bold('  ► Select server number : '));
    const index = parseInt(choice) - 1;
    if (isNaN(index) || index < 0 || index >= guilds.length) { showError('Invalid choice.'); return null; }
    return guilds[index];
}

// ─── Select Backup ───────────────────────────────────────────
async function selectBackup() {
    const backups = await listBackups();
    if (backups.length === 0) { showWarning('No backups found.'); return null; }

    console.log();
    backups.forEach((b, i) => {
        const date = new Date(b.createdAt).toLocaleString();
        console.log(chalk.hex('#A020F0')(`  [${i + 1}]`) + chalk.hex('#F0ECFF')(` ${b.name} `) + chalk.hex('#C490F0')(`— ${date} — ID: ${b.id}`));
    });
    console.log();

    const choice = await ask(chalk.hex('#C490F0').bold('  ► Select backup number : '));
    const index = parseInt(choice) - 1;
    if (isNaN(index) || index < 0 || index >= backups.length) { showError('Invalid choice.'); return null; }
    return backups[index];
}

// ─── 1. Create Backup ────────────────────────────────────────
async function handleCreateBackup() {
    showBanner();
    showInfo('Create Backup');
    showSeparator();
    const guild = await selectGuild();
    if (!guild) return pressEnter();
    showInfo(`Starting backup of ${guild.name}...`);
    showSeparator();
    await createBackup(client, guild.id);
    await pressEnter();
}

// ─── 2. Create Backup (No Loading) ──────────────────────────
async function handleCreateBackupNoLoading() {
    showBanner();
    showInfo('Create Backup (No Loading Screen)');
    showSeparator();
    const guild = await selectGuild();
    if (!guild) return pressEnter();
    showInfo(`Starting silent backup of ${guild.name}...`);
    showSeparator();
    await createBackupNoLoading(client, guild.id);
    await pressEnter();
}

// ─── 3. Emoji Backup ─────────────────────────────────────────
async function handleEmojiBackup() {
    showBanner();
    showInfo('Create Emoji Backup');
    showSeparator();
    const guild = await selectGuild();
    if (!guild) return pressEnter();
    showInfo(`Saving emojis of ${guild.name}...`);
    showSeparator();
    await createEmojiBackup(client, guild.id);
    await pressEnter();
}

// ─── 4. Download Emojis ──────────────────────────────────────
async function handleDownloadEmojis() {
    showBanner();
    showInfo('Download Emojis');
    showSeparator();
    const guild = await selectGuild();
    if (!guild) return pressEnter();

    showLoading('Downloading emojis');
    const axios = require('axios');
    const emojisDir = path.join(__dirname, 'backups', 'emojis', guild.name.replace(/[^a-z0-9]/gi, '_'));
    await fs.ensureDir(emojisDir);

    let count = 0;
    for (const [, emoji] of guild.emojis.cache) {
        try {
            const res = await axios.get(emoji.url, { responseType: 'arraybuffer' });
            const ext = emoji.animated ? 'gif' : 'png';
            await fs.writeFile(path.join(emojisDir, `${emoji.name}.${ext}`), res.data);
            count++;
        } catch (e) {}
    }
    showDone();
    showSuccess(`Downloaded ${count} emojis → backups/emojis/${guild.name.replace(/[^a-z0-9]/gi, '_')}/`);
    await pressEnter();
}

// ─── 5. Backup With Messages ─────────────────────────────────
async function handleBackupWithMessages() {
    showBanner();
    showInfo('Create Backup (With Messages)');
    showSeparator();
    const guild = await selectGuild();
    if (!guild) return pressEnter();

    const maxMsg = await ask(chalk.hex('#C490F0').bold('  ► Max messages per channel (default 100) : '));
    const max = parseInt(maxMsg) || 100;

    showInfo(`Starting backup with messages of ${guild.name}...`);
    showSeparator();
    await createBackupWithMessages(client, guild.id, max);
    await pressEnter();
}

// ─── 6. Load Backup ──────────────────────────────────────────
async function handleLoadBackup() {
    showBanner();
    showInfo('Load Backup');
    showSeparator();

    const backup = await selectBackup();
    if (!backup) return pressEnter();

    showSeparator();
    const guild = await selectGuild();
    if (!guild) return pressEnter();

    showWarning(`You are about to overwrite ${guild.name} with backup ${backup.name} !`);
    const confirm = await ask(chalk.hex('#E74C3C').bold('  ► Type YES to confirm : '));
    if (confirm !== 'YES') { showInfo('Cancelled.'); return pressEnter(); }

    await loadBackup(client, backup.id, guild.id, config.backupSettings);
    await pressEnter();
}

// ─── 7. Create Template ──────────────────────────────────────
async function handleCreateTemplate() {
    showBanner();
    showInfo('Create Template (Requires Manage Guild permission)');
    showSeparator();
    const guild = await selectGuild();
    if (!guild) return pressEnter();

    const name = await ask(chalk.hex('#C490F0').bold('  ► Template name : '));
    const desc = await ask(chalk.hex('#C490F0').bold('  ► Template description : '));

    showLoading('Creating template');
    try {
        const template = await guild.fetchTemplates();
        const newTemplate = await guild.createTemplate(name, desc);
        showDone();
        showSuccess(`Template created ! Code : ${newTemplate.code}`);
    } catch (e) {
        showDone();
        showError(`Failed: ${e.message}`);
    }
    await pressEnter();
}

// ─── 8. List Backups ─────────────────────────────────────────
async function handleListBackups() {
    showBanner();
    showInfo('List Backups');
    showSeparator();

    const backups = await listBackups();
    if (backups.length === 0) {
        showWarning('No backups found.');
        return pressEnter();
    }

    console.log();
    console.log(chalk.hex('#A020F0')('  ╔══════════════════════════════════════════════════════════════════╗'));
    console.log(chalk.hex('#A020F0')('  ║') + chalk.hex('#F0ECFF').bold('   #   Name                 Date                    ID          ') + chalk.hex('#A020F0')('║'));
    console.log(chalk.hex('#A020F0')('  ╠══════════════════════════════════════════════════════════════════╣'));

    backups.forEach((b, i) => {
        const date = new Date(b.createdAt).toLocaleString();
        const name = b.name.padEnd(18).slice(0, 18);
        const dateStr = date.padEnd(20).slice(0, 20);
        const id = b.id.padEnd(14).slice(0, 14);
        console.log(
            chalk.hex('#A020F0')('  ║  ') +
            chalk.hex('#C490F0')(`[${String(i + 1).padEnd(2)}]`) +
            chalk.hex('#F0ECFF')(` ${name}  ${dateStr}  ${id}`) +
            chalk.hex('#A020F0')('  ║')
        );
    });

    console.log(chalk.hex('#A020F0')('  ╚══════════════════════════════════════════════════════════════════╝'));
    await pressEnter();
}

// ─── 9. Settings ─────────────────────────────────────────────
async function handleSettings() {
    showBanner();
    showInfo('Settings');
    showSeparator();
    console.log();
    console.log(chalk.hex('#A020F0')('  ╔══════════════════════════════════════════════╗'));
    console.log(chalk.hex('#A020F0')('  ║') + chalk.hex('#F0ECFF').bold('              SETTINGS                        ') + chalk.hex('#A020F0')('║'));
    console.log(chalk.hex('#A020F0')('  ╠══════════════════════════════════════════════╣'));
    console.log(chalk.hex('#A020F0')('  ║  ') + chalk.hex('#C490F0')('[ 1 ]') + chalk.hex('#F0ECFF')(' Change delay between actions          ') + chalk.hex('#A020F0')('║'));
    console.log(chalk.hex('#A020F0')('  ║  ') + chalk.hex('#C490F0')('[ 2 ]') + chalk.hex('#F0ECFF')(' Toggle include messages               ') + chalk.hex('#A020F0')('║'));
    console.log(chalk.hex('#A020F0')('  ║  ') + chalk.hex('#C490F0')('[ 3 ]') + chalk.hex('#F0ECFF')(' Toggle include bans                   ') + chalk.hex('#A020F0')('║'));
    console.log(chalk.hex('#A020F0')('  ║  ') + chalk.hex('#C490F0')('[ 4 ]') + chalk.hex('#F0ECFF')(' Toggle include emojis                 ') + chalk.hex('#A020F0')('║'));
    console.log(chalk.hex('#A020F0')('  ║  ') + chalk.hex('#C490F0')('[ 5 ]') + chalk.hex('#F0ECFF')(' View current settings                 ') + chalk.hex('#A020F0')('║'));
    console.log(chalk.hex('#A020F0')('  ╚══════════════════════════════════════════════╝'));
    console.log();

    const choice = await ask(chalk.hex('#C490F0').bold('  ► Your choice : '));

    switch (choice) {
        case '1':
            const delay = await ask(chalk.hex('#C490F0').bold('  ► New delay in ms (current: ' + config.backupSettings.delayBetweenActions + ') : '));
            const newDelay = parseInt(delay);
            if (!isNaN(newDelay)) {
                config.backupSettings.delayBetweenActions = newDelay;
                await fs.writeJson(path.join(__dirname, 'config/config.json'), config, { spaces: 2 });
                showSuccess(`Delay updated to ${newDelay}ms`);
            } else showError('Invalid value.');
            break;
        case '2':
            config.backupSettings.includeMessages = !config.backupSettings.includeMessages;
            await fs.writeJson(path.join(__dirname, 'config/config.json'), config, { spaces: 2 });
            showSuccess(`Include messages : ${config.backupSettings.includeMessages}`);
            break;
        case '3':
            config.backupSettings.includeBans = !config.backupSettings.includeBans;
            await fs.writeJson(path.join(__dirname, 'config/config.json'), config, { spaces: 2 });
            showSuccess(`Include bans : ${config.backupSettings.includeBans}`);
            break;
        case '4':
            config.backupSettings.includeEmojis = !config.backupSettings.includeEmojis;
            await fs.writeJson(path.join(__dirname, 'config/config.json'), config, { spaces: 2 });
            showSuccess(`Include emojis : ${config.backupSettings.includeEmojis}`);
            break;
        case '5':
            console.log();
            showInfo(`Delay          : ${config.backupSettings.delayBetweenActions}ms`);
            showInfo(`Include Msgs   : ${config.backupSettings.includeMessages}`);
            showInfo(`Include Bans   : ${config.backupSettings.includeBans}`);
            showInfo(`Include Emojis : ${config.backupSettings.includeEmojis}`);
            showInfo(`Include Roles  : ${config.backupSettings.includeRoles}`);
            showInfo(`Include Chans  : ${config.backupSettings.includeChannels}`);
            break;
        default:
            showError('Invalid choice.');
    }
    await pressEnter();
}

// ─── 10. Credits ─────────────────────────────────────────────
async function handleCredits() {
    showBanner();
    showSeparator();
    console.log();

    const credits = [
        '  ╔══════════════════════════════════════════════╗',
        '  ║                  CREDITS                    ║',
        '  ╠══════════════════════════════════════════════╣',
        '  ║                                              ║',
        '  ║      Tool  :  Layee - Backup                ║',
        '  ║      Version  :  v1.0                       ║',
        '  ║      Type  :  Discord Selfbot                ║',
        '  ║                                              ║',
        '  ╚══════════════════════════════════════════════╝',
    ];

    credits.forEach((line, i) => {
        const colors = ['#A020F0','#A93CF0','#B258F0','#BB74F0','#C490F0','#CDACF0','#D6C8F0','#C490F0','#A020F0'];
        console.log(chalk.hex(colors[i] || '#A020F0')(line));
    });

    await pressEnter();
}

// ─── Main Loop ───────────────────────────────────────────────
async function mainLoop() {
    showBanner();
    showInfo('Connecting to Discord...');

    client.on('ready', async () => {
        showSuccess(`Logged in as ${client.user.tag}`);
        await new Promise(res => setTimeout(res, 1000));

        while (true) {
            showMenu();

            const choice = await new Promise(resolve => {
                process.stdin.resume();
                process.stdin.setEncoding('utf8');
                process.stdin.once('data', data => {
                    process.stdin.pause();
                    resolve(data.trim());
                });
            });

            switch (choice) {
                case '1':  await handleCreateBackup(); break;
                case '2':  await handleCreateBackupNoLoading(); break;
                case '3':  await handleEmojiBackup(); break;
                case '4':  await handleDownloadEmojis(); break;
                case '5':  await handleBackupWithMessages(); break;
                case '6':  await handleLoadBackup(); break;
                case '7':  await handleCreateTemplate(); break;
                case '8':  await handleListBackups(); break;
                case '9':  await handleSettings(); break;
                case '10': await handleCredits(); break;
                case '0':
                    showBanner();
                    showInfo('Goodbye !');
                    process.exit(0);
                default:
                    showError('Invalid choice.');
                    await new Promise(res => setTimeout(res, 1000));
            }
        }
    });

    client.login(config.token);
}

mainLoop();