
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const readdir = promisify(fs.readdir);
const copyFile = promisify(fs.copyFile);
const stat = promisify(fs.stat);
const unlink = promisify(fs.unlink);
const mkdir = promisify(fs.mkdir);

async function revertRepo(commitID) {
    const repoPath = process.cwd();
    const gitPath = path.join(repoPath, '.apnaGit');
    const commitsPath = path.join(gitPath, 'commits');

    try {
        const commitDir = path.join(commitsPath, commitID);

        if (!fs.existsSync(commitDir)) {
            throw new Error('Commit ID not found!');
        }

        // Read files from the selected commit
        const files = await readdir(commitDir);

        for (const file of files) {
            const sourcePath = path.join(commitDir, file);
            const destinationPath = path.join(repoPath, file);

            const fileStat = await stat(sourcePath);

            if (fileStat.isDirectory()) {
                await fs.promises.cp(sourcePath, destinationPath, {
                    recursive: true,
                    force: true
                });
            } else {
                await copyFile(sourcePath, destinationPath);
            }
        }

        console.log(`Commit ${commitID} reverted successfully!`);

    } catch (err) {
        console.error("Unable to revert:", err.message);
    }
}

module.exports = { revertRepo };
