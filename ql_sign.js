/*
cron "40 23 * * *" ql_sign.js, tag=TG签到
*/
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const sendNotifyPath = path.join(__dirname, 'sendNotify.js');
let notify = null;
if (fs.existsSync(sendNotifyPath)) {
    notify = require(sendNotifyPath);
}

const taskName = process.env.TG_SIGN_TASK || '';
const workdir = process.env.TG_SIGN_WORKDIR || '/root/.signer';
const sessionDir = process.env.TG_SIGN_SESSION_DIR || workdir;
const account = process.env.TG_ACCOUNT || 'my_account';

async function main() {
    if (!taskName) {
        console.log('请设置环境变量 TG_SIGN_TASK 指定任务名称');
        process.exit(1);
    }

    console.log('='.repeat(50));
    console.log(`开始执行 TG 签到任务: ${taskName}`);
    console.log(`工作目录: ${workdir}`);
    console.log(`会话目录: ${sessionDir}`);
    console.log(`账号名称: ${account}`);
    console.log('='.repeat(50));

    try {
        execFileSync('tg-signer', [
            '--workdir', workdir,
            '--session_dir', sessionDir,
            '-a', account,
            'run-once',
            taskName
        ], {
            stdio: 'inherit'
        });
    } catch (error) {
        console.error(`签到失败: ${error.message}`);
        if (notify) {
            await notify.sendNotify(`TG签到失败 - ${taskName}`, error.message);
        }
        process.exit(1);
    }

    if (notify) {
        await notify.sendNotify(`TG签到完成 - ${taskName}`, '签到任务执行完毕');
    }
}

!(async () => {
    await main();
})();
