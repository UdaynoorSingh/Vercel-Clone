import "dotenv/config";
import express from "express";
import { S3 } from "aws-sdk";

const s3 = new S3({
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    endpoint: process.env.R2_ENDPOINT
})

const app = express();

app.get("/*", async (req, res) => {
    const host = req.hostname;
    const id = host.split(".")[0];
    const filePath = req.path === "/" ? "/index.html" : req.path;
    try {
        const contents = await s3.getObject({
            Bucket: process.env.R2_BUCKET || "vercel",
            Key: `dist/${id}${filePath}`
        }).promise();
        
        const type = filePath.endsWith("html") ? "text/html" : filePath.endsWith("css") ? "text/css" : "application/javascript"
        res.set("Content-Type", type);

        res.send(contents.Body);
    } catch {
        res.status(404).send("Not Found");
    }
})

app.listen(3001);