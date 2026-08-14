# dsh-content-rewriter

> DeepSeek Harness 内容改写插件 — 一键将内容改写为多种平台风格

## 功能

支持以下改写风格：

| 风格 | 说明 | 适用场景 |
|------|------|---------|
| `xiaohongshu` | 小红书笔记 | 种草、分享、产品推广 |
| `zhihu` | 知乎高赞回答 | 专业科普、经验分享 |
| `email` | 商务邮件 | 正式沟通 |
| `concise` | 精简版 | 摘要、简报 |
| `expand` | 扩写版 | 文章丰富、SEO内容 |
| `twitter` | Twitter/X帖子 | 海外社媒传播 |

## 安装

```bash
# 在 DSH profile 中安装
dsh plugin install dsh-content-rewriter
```

或手动添加到 profile 的 bundles 列表。

## 使用

在 DSH Web UI 或任何 DSH agent 会话中：

```
帮我把这段文字改写成小红书风格：
"今天发现一个超级好用的AI工具，5分钟就能写完周报"
```

或直接调用工具：

```json
{
  "name": "rewrite_content",
  "arguments": {
    "content": "你的原始内容...",
    "style": "xiaohongshu"
  }
}
```

## 开发

```bash
pnpm install
pnpm run build
```

## License

MIT
