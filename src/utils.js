const fs = require('fs-extra');
const path = require('path');
const readline = require('readline');

const backupDir = path.join(__dirname, '../backups');

async function listBackups() {
    await fs.ensureDir(backupDir);
    const files = await fs.readdir(backupDir);
    const backups = [];

    for (const file of files) {
        if (!file.endsWith('.json')) continue;
        const data = await fs.readJson(path.join(backupDir, file));
        backups.push({
            id: data.id,
            name: data.name,
            guildId: data.guildId,
            createdAt: data.createdAt,
            file: file
        });
    }

    return backups;
}

async function getBackupInfo(backupId) {
    await fs.ensureDir(backupDir);
    const files = await fs.readdir(backupDir);
    const file = files.find(f => f.includes(backupId));
    if (!file) return null;
    return await fs.readJson(path.join(backupDir, file));
}

async function deleteBackup(backupId) {
    await fs.ensureDir(backupDir);
    const files = await fs.readdir(backupDir);
    const file = files.find(f => f.includes(backupId));
    if (!file) return false;
    await fs.remove(path.join(backupDir, file));
    return true;
}

function ask(question) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    return new Promise(resolve => {
        rl.question(question, answer => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

module.exports = { listBackups, getBackupInfo, deleteBackup, ask };