const fs = require('fs').promises;
const path = require('path');
const {s3,S3_BUCKET} = require("../config/aws-config");
//xV/br4BG91bjRJVBV6BDa74gEJXWERJ5ODU2x6s8 sak
//AKIARICGA7QVEE3MUZVO ak
async function pushRepo() {
    const repoPath = path.resolve(process.cwd(), ".apnaGit");
    const commitsPath = path.join(repoPath, "commits");

    try {
        const commitDirs = await fs.readdir(commitsPath);

        for (const commitDir of commitDirs) {
            const commitPath = path.join(commitsPath, commitDir);
            const files = await fs.readdir(commitPath);

            for (const file of files) {
                const filePath = path.join(commitPath, file);
                const fileContent = await fs.readFile(filePath);

                const params = {
                    Bucket: S3_BUCKET,
                    Key: `commits/${commitDir}/${file}`,
                    Body: fileContent
                };

                await s3.upload(params).promise();

                console.log("Uploaded successfully:", file);
            }
        }

        console.log("All commits pushed to S3.");

    } catch (err) {
        console.error("Error pushing to S3:", err);
    }
}

module.exports = {
    pushRepo
};