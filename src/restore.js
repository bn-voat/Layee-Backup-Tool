const fs = require('fs-extra');
const path = require('path');
const { showLoading, showDone, showSuccess, showError, showInfo, showWarning } = require('./display');

const delay = ms => new Promise(res => setTimeout(res, ms));

async function loadBackup(client, backupId, targetGuildId, settings) {
    try {
        const backupDir = path.join(__dirname, '../backups');
        const files = await fs.readdir(backupDir);
        const file = files.find(f => f.includes(backupId));

        if (!file) return showError('Backup not found.');

        const backup = await fs.readJson(path.join(backupDir, file));
        const guild = client.guilds.cache.get(targetGuildId);
        if (!guild) return showError('Target guild not found.');

        showWarning('Starting restore — do not close the window !');
        await delay(1000);

        // Guild settings
        showLoading('Restoring guild settings');
        await guild.edit({
            name: backup.name,
            defaultMessageNotifications: backup.defaultMessageNotifications,
            explicitContentFilter: backup.explicitContentFilter,
            verificationLevel: backup.verificationLevel,
            preferredLocale: backup.preferredLocale,
        });
        showDone();

        // Delete existing roles
        showLoading('Clearing existing roles');
        const existingRoles = guild.roles.cache.filter(r =>
            r.id !== guild.id && r.managed === false && guild.me.roles.highest.position > r.position
        );
        for (const [, role] of existingRoles) {
            await role.delete().catch(() => {});
            await delay(settings.delayBetweenActions);
        }
        showDone();

        // Restore roles
        showLoading('Restoring roles');
        for (const roleData of backup.roles) {
            await guild.roles.create({
                name: roleData.name,
                color: roleData.color,
                hoist: roleData.hoist,
                mentionable: roleData.mentionable,
                permissions: BigInt(roleData.permissions),
            }).catch(() => {});
            await delay(settings.delayBetweenActions);
        }
        showDone();

        // Delete existing channels
        showLoading('Clearing existing channels');
        for (const [, channel] of guild.channels.cache) {
            await channel.delete().catch(() => {});
            await delay(settings.delayBetweenActions);
        }
        showDone();

        // Restore categories
        showLoading('Restoring categories');
        const categoryMap = {};
        for (const catData of backup.categories) {
            const newCat = await guild.channels.create(catData.name, {
                type: 'GUILD_CATEGORY',
                position: catData.position,
                permissionOverwrites: catData.permissionOverwrites.map(p => ({
                    id: p.id,
                    allow: BigInt(p.allow),
                    deny: BigInt(p.deny),
                    type: p.type
                }))
            }).catch(() => null);
            if (newCat) categoryMap[catData.name] = newCat.id;
            await delay(settings.delayBetweenActions);
        }
        showDone();

        // Restore channels
        showLoading('Restoring channels');
        for (const chanData of backup.channels) {
            const options = {
                type: chanData.type,
                topic: chanData.topic || undefined,
                nsfw: chanData.nsfw,
                rateLimitPerUser: chanData.rateLimitPerUser,
                position: chanData.position,
                permissionOverwrites: chanData.permissionOverwrites.map(p => ({
                    id: p.id,
                    allow: BigInt(p.allow),
                    deny: BigInt(p.deny),
                    type: p.type
                }))
            };

            if (chanData.parentName && categoryMap[chanData.parentName]) {
                options.parent = categoryMap[chanData.parentName];
            }
            if (chanData.bitrate) options.bitrate = chanData.bitrate;
            if (chanData.userLimit) options.userLimit = chanData.userLimit;

            await guild.channels.create(chanData.name, options).catch(() => {});
            await delay(settings.delayBetweenActions);
        }
        showDone();

        // Restore bans
        showLoading('Restoring bans');
        for (const ban of backup.bans) {
            await guild.bans.create(ban.userId, { reason: ban.reason || 'Restored from backup' }).catch(() => {});
            await delay(settings.delayBetweenActions);
        }
        showDone();

        showSuccess('Backup successfully loaded !');

    } catch (err) {
        showError(`Restore failed: ${err.message}`);
    }
}

module.exports = { loadBackup };