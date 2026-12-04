# agnes-vision-skill

Qoder 技能：使用内部 agnes 模型（OpenAI 兼容视觉接口）识别图片内容。

## 功能

- 识别本地图片文件或 URL 图片
- 可附带问题（如"图里有什么按钮？"），默认"识别这张图片"
- 返回识别文本，支持失败原因明确提示

## 环境变量

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `AGNES_BASE_URL` | 是 | API 根地址，如 `http://xxx/api/v1` |
| `AGNES_API_KEY` | 否 | 设置时请求带 `Authorization: Bearer <key>` |
| `AGNES_MODEL` | 否 | 设置时请求体带 `model` 字段 |

## 安装

将本目录复制到 Qoder 用户技能目录：

```bash
cp -r . ~/.qoder-cn/skills/agnes-vision/
```

重启会话或运行 `/skills reload`，然后可用 `/agnes-vision` 调用。

## 使用

```bash
node scripts/recognize.js <图片路径或URL> [问题]
```

示例：

```bash
node scripts/recognize.js ./shot.png "图里有什么按钮？"
```

图片支持本地路径或 http(s) URL，URL 会先下载再转 base64。退出码 0 成功、1 失败。
