---
name: agnes-vision
description: 使用 agnes 内部模型（OpenAI 兼容视觉接口）识别图片内容。当用户说"识别这张图片""看看这个图里有什么""这张图是什么/图里是什么字/描述这张图"并给出图片路径或 URL 时使用。依赖环境变量 AGNES_BASE_URL（必填）、AGNES_API_KEY/AGNES_MODEL（可选）。
---

# agnes-vision

## Overview

调用内部 agnes 视觉模型识别图片，返回识别文本。模型通过 OpenAI 兼容的
`/chat/completions` 接口访问，凭据全部走环境变量，不写入本技能。

## 环境变量

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `AGNES_BASE_URL` | 是 | API 根地址，如 `http://xxx/api/v1` |
| `AGNES_API_KEY` | 否 | 设置时请求带 `Authorization: Bearer <key>` |
| `AGNES_MODEL` | 否 | 设置时请求体带 `model` 字段 |

环境变量缺失时脚本会明确报错，不要替用户臆造凭据。

## 使用

运行脚本，传入图片路径（或 URL）和可选问题：

```bash
node "<skill目录>/scripts/recognize.js" <图片路径或URL> [问题]
```

- 图片：本地文件路径或 http(s) URL，两种都支持
- 问题缺省为「识别这张图片」，可按需传具体问题，如：
  `node recognize.js ./shot.png "图里有什么按钮？"`

脚本输出识别文本到 stdout，退出码 0 成功、1 失败。
失败信息（缺 env、文件不存在、HTTP 错误、响应异常）会输出到 stderr。

## 注意

- URL 图片会先下载再转 base64，避免服务端访问不到内网地址
- 一次只传一张图片，多图场景逐张调用
