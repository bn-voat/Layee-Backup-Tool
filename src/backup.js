const fs = require('fs-extra');
const path = require('path');
const axios = require('axios');
const { showLoading, showDone, showSuccess, showError, showInfo, showWarning } = require('./display');

const backupDir = path.join(__dirname, '../backups');

function buildBackupBase(guild) {
    return {
        id: Date.now().toString(),
        name: guild.name,
        guildId: guild.id,
        createdAt: new Date().toISOString(),
        icon: guild.iconURL({ dynamic: true, size: 4096 }) || null,
        banner: guild.bannerURL({ size: 4096 }) || null,
        splash: guild.splashURL({ size: 4096 }) || null,
        description: guild.description || null,
        verificationLevel: guild.verificationLevel,
        explicitContentFilter: guild.explicitContentFilter,
        defaultMessageNotifications: guild.defaultMessageNotifications,
        systemChannel: guild.systemChannelId || null,
        preferredLocale: guild.preferredLocale,
        roles: [],
        categories: [],
        channels: [],
        emojis: [],
        bans: [],
        messages: {}
    };
}

function saveRoles(guild, backup) {
    const roles = guild.roles.cache
        .filter(r => r.id !== guild.id)
        .sort((a, b) => b.position - a.position);

    roles.forEach(role => {
        backup.roles.push({
            name: role.name,
            color: role.hexColor,
            hoist: role.hoist,
            mentionable: role.mentionable,
            permissions: role.permissions.bitfield.toString(),
            position: role.position,
            icon: role.iconURL() || null
        });
    });
}

function saveCategories(guild, backup) {
    const categories = guild.channels.cache.filter(c => c.type === 'GUILD_CATEGORY');
    categories.forEach(cat => {
        const permOverwrites = [];
        cat.permissionOverwrites.cache.forEach(o => {
            permOverwrites.push({
                id: o.id,
                type: o.type,
                allow: o.allow.bitfield.toString(),
                deny: o.deny.bitfield.toString()
            });
        });
        backup.categories.push({
            name: cat.name,
            position: cat.position,
            permissionOverwrites: permOverwrites
        });
    });
}

function saveChannels(guild, backup) {
    const channels = guild.channels.cache.filter(c => c.type !== 'GUILD_CATEGORY');
    channels.forEach(channel => {
        const permOverwrites = [];
        channel.permissionOverwrites.cache.forEach(o => {
            permOverwrites.push({
                id: o.id,
                type: o.type,
                allow: o.allow.bitfield.toString(),
                deny: o.deny.bitfield.toString()
            });
        });
        backup.channels.push({
            name: channel.name,
            type: channel.type,
            topic: channel.topic || null,
            nsfw: channel.nsfw || false,
            rateLimitPerUser: channel.rateLimitPerUser || 0,
            bitrate: channel.bitrate || null,
            userLimit: channel.userLimit || null,
            position: channel.position,
            parentName: channel.parent ? channel.parent.name : null,
            permissionOverwrites: permOverwrites
        });
    });
}

function saveEmojis(guild, backup) {
    guild.emojis.cache.forEach(emoji => {
        backup.emojis.push({
            name: emoji.name,
            url: emoji.url,
            animated: emoji.animated
        });
    });
}

async function saveBans(guild, backup) {
    try {
        const bans = await guild.bans.fetch();
        bans.forEach(ban => {
            backup.bans.push({
                userId: ban.user.id,
                reason: ban.reason || null
            });
        });
    } catch (e) {
        showInfo('Could not fetch bans (missing permissions)');
    }
}

async function saveMessages(guild, backup, maxMessages) {
    const textChannels = guild.channels.cache.filter(c => c.type === 'GUILD_TEXT');
    for (const [, channel] of textChannels) {
        try {
            const messages = await channel.messages.fetch({ limit: maxMessages });
            backup.messages[channel.name] = [];
            messages.forEach(msg => {
                backup.messages[channel.name].push({
                    author: msg.author.tag,
                    content: msg.content,
                    createdAt: msg.createdAt.toISOString(),
                    attachments: [...msg.attachments.values()].map(a => a.url)
                });
            });
        } catch (e) {}
    }
}

async function writeBackup(guild, backup) {
    await fs.ensureDir(backupDir);
    const fileName = `${guild.name.replace(/[^a-z0-9]/gi, '_')}_${backup.id}.json`;
    const filePath = path.join(backupDir, fileName);
    await fs.writeJson(filePath, backup, { spaces: 2 });
    showSuccess(`Backup saved → ${fileName}`);
    return backup.id;
}

// ─── 1. Create Backup (With Loading) ─────────────────────────
async function createBackup(client, guildId) {
    try {
        const guild = client.guilds.cache.get(guildId);
        if (!guild) return showError('Guild not found.');

        showLoading('Fetching guild'); await guild.fetch(); showDone();
        const backup = buildBackupBase(guild);

        showLoading('Saving roles'); saveRoles(guild, backup); showDone();
        showLoading('Saving categories'); saveCategories(guild, backup); showDone();
        showLoading('Saving channels'); saveChannels(guild, backup); showDone();
        showLoading('Saving emojis'); saveEmojis(guild, backup); showDone();
        showLoading('Saving bans'); await saveBans(guild, backup); showDone();
        showLoading('Writing file'); await writeBackup(guild, backup); showDone();

    } catch (err) {
        showError(`Backup failed: ${err.message}`);
    }
}

// ─── 2. Create Backup (No Loading) ───────────────────────────
async function createBackupNoLoading(client, guildId) {
    try {
        const guild = client.guilds.cache.get(guildId);
        if (!guild) return showError('Guild not found.');

        await guild.fetch();
        const backup = buildBackupBase(guild);

        saveRoles(guild, backup);
        saveCategories(guild, backup);
        saveChannels(guild, backup);
        saveEmojis(guild, backup);
        await saveBans(guild, backup);
        await writeBackup(guild, backup);

    } catch (err) {
        showError(`Backup failed: ${err.message}`);
    }
}

// ─── 3. Create Emoji Backup ───────────────────────────────────
async function createEmojiBackup(client, guildId) {
    try {
        const guild = client.guilds.cache.get(guildId);
        if (!guild) return showError('Guild not found.');

        showLoading('Fetching emojis');
        const backup = {
            id: Date.now().toString(),
            name: guild.name,
            guildId: guild.id,
            createdAt: new Date().toISOString(),
            type: 'emoji',
            emojis: []
        };

        saveEmojis(guild, backup);
        showDone();

        showLoading('Writing emoji backup');
        await fs.ensureDir(backupDir);
        const fileName = `${guild.name.replace(/[^a-z0-9]/gi, '_')}_emojis_${backup.id}.json`;
        await fs.writeJson(path.join(backupDir, fileName), backup, { spaces: 2 });
        showDone();

        showSuccess(`Emoji backup saved → ${fileName} (${backup.emojis.length} emojis)`);

    } catch (err) {
        showError(`Emoji backup failed: ${err.message}`);
    }
}

// ─── 5. Create Backup With Messages ──────────────────────────
async function createBackupWithMessages(client, guildId, maxMessages = 100) {
    try {
        const guild = client.guilds.cache.get(guildId);
        if (!guild) return showError('Guild not found.');

        showLoading('Fetching guild'); await guild.fetch(); showDone();
        const backup = buildBackupBase(guild);

        showLoading('Saving roles'); saveRoles(guild, backup); showDone();
        showLoading('Saving categories'); saveCategories(guild, backup); showDone();
        showLoading('Saving channels'); saveChannels(guild, backup); showDone();
        showLoading('Saving emojis'); saveEmojis(guild, backup); showDone();
        showLoading('Saving bans'); await saveBans(guild, backup); showDone();
        showLoading(`Saving messages (max ${maxMessages} per channel)`);
        await saveMessages(guild, backup, maxMessages);
        showDone();
        showLoading('Writing file'); await writeBackup(guild, backup); showDone();

    } catch (err) {
        showError(`Backup with messages failed: ${err.message}`);
    }
}

module.exports = {
    createBackup,
    createBackupNoLoading,
    createEmojiBackup,
    createBackupWithMessages
};