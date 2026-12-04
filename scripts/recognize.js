#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");

const BASE_URL = process.env.AGNES_BASE_URL;
if (!BASE_URL) {
  process.stderr.write("错误: 缺少环境变量 AGNES_BASE_URL（API 根地址）\n");
  process.exit(1);
}
const API_KEY = process.env.AGNES_API_KEY || "";
const MODEL = process.env.AGNES_MODEL || "";

const args = process.argv.slice(2);
const input = args[0];
const question = args.slice(1).join(" ") || "识别这张图片";

if (!input) {
  process.stderr.write("用法: node recognize.js <图片路径或URL> [问题]\n");
  process.exit(1);
}

const mimeByExt = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".bmp": "image/bmp",
  ".svg": "image/svg+xml",
};

function dataUriFromBuffer(buf, ext) {
  const mime = mimeByExt[ext.toLowerCase()] || "image/png";
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function loadImageDataUri(ref) {
  if (/^https?:\/\//i.test(ref)) {
    const res = await fetch(ref);
    if (!res.ok) {
      throw new Error(`下载图片失败: HTTP ${res.status}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    const urlPath = new URL(ref).pathname;
    const ext = path.extname(urlPath) || "";
    return dataUriFromBuffer(buf, ext);
  }
  const abs = path.resolve(ref);
  if (!fs.existsSync(abs)) {
    throw new Error(`文件不存在: ${abs}`);
  }
  return dataUriFromBuffer(fs.readFileSync(abs), path.extname(abs));
}

async function main() {
  let imageDataUri;
  try {
    imageDataUri = await loadImageDataUri(input);
  } catch (err) {
    process.stderr.write(`错误: ${err.message}\n`);
    process.exit(1);
  }

  const endpoint = `${BASE_URL.replace(/\/+$/, "")}/chat/completions`;
  const payload = {
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: question },
          { type: "image_url", image_url: { url: imageDataUri } },
        ],
      },
    ],
  };
  if (MODEL) payload.model = MODEL;

  const headers = { "Content-Type": "application/json" };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;

  let res;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
  } catch (err) {
    process.stderr.write(`请求失败: ${err.message}\n`);
    process.exit(1);
  }

  const text = await res.text();
  if (!res.ok) {
    process.stderr.write(`API 错误: HTTP ${res.status}\n${text.slice(0, 1000)}\n`);
    process.exit(1);
  }

  let json;
  try {
    json = JSON.parse(text);
  } catch {
    process.stderr.write(`响应不是合法 JSON:\n${text.slice(0, 1000)}\n`);
    process.exit(1);
  }

  const content = json && json.choices && json.choices[0] && json.choices[0].message
    && json.choices[0].message.content;
  if (typeof content !== "string") {
    process.stderr.write(`响应缺少 choices[0].message.content:\n${text.slice(0, 1000)}\n`);
    process.exit(1);
  }
  process.stdout.write(content + "\n");
}

main();
