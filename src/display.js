const chalk = require('chalk');

function clearScreen() {
    process.stdout.write('\x1Bc');
}

const gradientColors = [
    '#A020F0',
    '#A93CF0',
    '#B258F0',
    '#BB74F0',
    '#C490F0',
    '#CDACF0',
    '#D6C8F0',
    '#DFD4F5',
    '#E8E0FA',
    '#F0ECFF',
];

function gradientText(lines) {
    lines.forEach((line, i) => {
        const color = gradientColors[Math.min(i, gradientColors.length - 1)];
        console.log(chalk.hex(color)(line));
    });
}

function showBanner() {
    clearScreen();

    const banner = [
        '  ██╗      █████╗ ██╗   ██╗███████╗███████╗    ██████╗  █████╗  ██████╗██╗  ██╗██╗   ██╗██████╗ ',
        '  ██║     ██╔══██╗╚██╗ ██╔╝██╔════╝██╔════╝    ██╔══██╗██╔══██╗██╔════╝██║ ██╔╝██║   ██║██╔══██╗',
        '  ██║     ███████║ ╚████╔╝ █████╗  █████╗      ██████╔╝███████║██║     █████╔╝ ██║   ██║██████╔╝',
        '  ██║     ██╔══██║  ╚██╔╝  ██╔══╝  ██╔══╝      ██╔══██╗██╔══██║██║     ██╔═██╗ ██║   ██║██╔═══╝ ',
        '  ███████╗██║  ██║   ██║   ███████╗███████╗    ██████╔╝██║  ██║╚██████╗██║  ██╗╚██████╔╝██║     ',
        '  ╚══════╝╚═╝  ╚═╝   ╚═╝   ╚══════╝╚══════╝    ╚═════╝ ╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝ ╚═════╝ ╚═╝    ',
    ];

    gradientText(banner);
    console.log();
    console.log(chalk.hex('#A020F0')('  ══════════════════════════════════════════════════════════════════════════════════════════════════'));
    console.log(chalk.hex('#C490F0')('                            Discord Server Backup Tool  ') + chalk.hex('#E8E0FA').bold('[ Selfbot ]') + chalk.hex('#C490F0')('                        v1.0'));
    console.log(chalk.hex('#A020F0')('  ══════════════════════════════════════════════════════════════════════════════════════════════════'));
    console.log();
}

function showMenu() {
    showBanner();

    const left = [
        { num: ' 1', text: ' Create Backup          ' },
        { num: ' 2', text: ' Create Backup (No Load)' },
        { num: ' 3', text: ' Emoji Backup           ' },
        { num: ' 4', text: ' Download Emojis        ' },
        { num: ' 5', text: ' Backup With Messages   ' },
    ];

    const right = [
        { num: ' 6', text: ' Load Backup            ' },
        { num: ' 7', text: ' Create Template        ' },
        { num: ' 8', text: ' List Backups           ' },
        { num: ' 9', text: ' Settings               ' },
        { num: '10', text: ' Credits                ' },
    ];

    const menuColors = [
        '#A020F0',
        '#A93CF0',
        '#B258F0',
        '#BB74F0',
        '#C490F0',
    ];

    console.log(chalk.hex('#A020F0')('  ╔═══════════════════════════════╦═══════════════════════════════╗'));
    console.log(chalk.hex('#A020F0')('  ║') + chalk.hex('#E8E0FA').bold('           MAIN MENU           ') + chalk.hex('#A020F0')('║') + chalk.hex('#E8E0FA').bold('           MAIN MENU           ') + chalk.hex('#A020F0')('║'));
    console.log(chalk.hex('#A020F0')('  ╠═══════════════════════════════╬═══════════════════════════════╣'));
    console.log(chalk.hex('#A020F0')('  ║                               ║                               ║'));

    for (let i = 0; i < left.length; i++) {
        const color = menuColors[i];
        const lNum = chalk.hex(color)(`[${left[i].num}]`);
        const lText = chalk.hex('#F0ECFF')(left[i].text);
        const rNum = chalk.hex(color)(`[${right[i].num}]`);
        const rText = chalk.hex('#F0ECFF')(right[i].text);
        console.log(chalk.hex('#A020F0')('  ║  ') + lNum + lText + chalk.hex('#A020F0')('║  ') + rNum + rText + chalk.hex('#A020F0')('║'));
    }

    console.log(chalk.hex('#A020F0')('  ║                               ║                               ║'));
    console.log(chalk.hex('#A020F0')('  ╠═══════════════════════════════╩═══════════════════════════════╣'));
    console.log(chalk.hex('#A020F0')('  ║  ') + chalk.hex('#E74C3C')('[ 0]') + chalk.hex('#F0ECFF')(' Quit                                              ') + chalk.hex('#A020F0')('║'));
    console.log(chalk.hex('#A020F0')('  ╚═══════════════════════════════════════════════════════════════╝'));
    console.log();
    process.stdout.write(chalk.hex('#C490F0').bold('  ► Your choice : '));
}

function showSuccess(msg) {
    console.log(chalk.hex('#2ECC71')(`\n  ✔  ${msg}`));
}

function showError(msg) {
    console.log(chalk.hex('#E74C3C')(`\n  ✖  ${msg}`));
}

function showInfo(msg) {
    console.log(chalk.hex('#C490F0')(`\n  ℹ  ${msg}`));
}

function showWarning(msg) {
    console.log(chalk.hex('#F39C12')(`\n  ⚠  ${msg}`));
}

function showLoading(msg) {
    process.stdout.write(chalk.hex('#A020F0')(`\n  ⟳  ${msg}...`));
}

function showDone() {
    console.log(chalk.hex('#2ECC71')(' Done !'));
}

function showSeparator() {
    console.log(chalk.hex('#A020F0')('\n  ──────────────────────────────────────────────────'));
}

function pressEnter() {
    return new Promise(resolve => {
        process.stdout.write(chalk.hex('#C490F0')('\n  Press ENTER to return to menu...'));
        process.stdin.resume();
        process.stdin.setEncoding('utf8');
        process.stdin.once('data', () => {
            process.stdin.pause();
            resolve();
        });
    });
}

module.exports = {
    showMenu,
    showBanner,
    showSuccess,
    showError,
    showInfo,
    showWarning,
    showLoading,
    showDone,
    showSeparator,
    clearScreen,
    pressEnter,
    gradientColors,
    gradientText
};