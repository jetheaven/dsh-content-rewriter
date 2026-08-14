import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'

export const name = 'content-rewriter'
export const inject = ['tools', 'llm']

const STYLE_PROMPTS: Record<string, string> = {
  xiaohongshu: `你是一个小红书爆款内容创作者。请将以下内容改写为小红书笔记风格：
- 标题要有吸引力，带emoji
- 开头抛出痛点或共鸣
- 正文分段，每段2-3句，多用emoji
- 结尾加行动号召
- 末尾加5-8个相关话题标签（#格式）
- 语气亲切自然，像朋友分享`,

  zhihu: `你是一个知乎高赞答主。请将以下内容改写为知乎回答风格：
- 开头先给结论或个人经历引入
- 论证有逻辑，分点论述
- 适当用数据或案例支撑
- 语言专业但不晦涩
- 结尾有总结和个人观点
- 展现思考深度`,

  email: `请将以下内容改写为正式商务邮件：
- 标准邮件格式：称呼、正文、结尾敬语
- 语气专业、礼貌、简洁
- 逻辑清晰，重点突出
- 避免口语化表达`,

  concise: `请将以下内容精简改写：
- 保留核心信息，删除冗余
- 控制在原文1/3长度
- 语言简洁有力
- 不遗漏关键点`,

  expand: `请将以下内容扩写：
- 在保持原意基础上丰富细节
- 适当增加案例、比喻、数据
- 扩充到原文2-3倍长度
- 保持逻辑连贯`,

  twitter: `Rewrite the following content as an engaging Twitter/X thread:
- First tweet must be a strong hook
- Each subsequent tweet builds on the last
- Use short, punchy sentences
- Add relevant hashtags sparingly
- End with a call to action`,
}

export function apply(ctx: Context) {
  const styles = Object.keys(STYLE_PROMPTS)

  ctx.tools.register(defineTool({
    name: 'rewrite_content',
    description: '将给定内容改写为指定风格。支持小红书、知乎、商务邮件、精简版、扩写版、Twitter/X帖子等多种风格。',
    parameters: {
      content: {
        type: 'string',
        required: true,
        description: '要改写的原始文本内容',
      },
      style: {
        type: 'string',
        required: true,
        description: `目标风格，可选：${styles.join('、')}`,
      },
    },
    output: {
      schema: {
        type: 'object',
        properties: {
          original: { type: 'string' },
          style: { type: 'string' },
          rewritten: { type: 'string' },
        },
      },
      render: (_args, value) => [
        { type: 'text', text: `【${value.style}风格改写】\n\n${value.rewritten}` },
      ],
    },
    async execute(args) {
      const { content, style } = args

      if (!STYLE_PROMPTS[style]) {
        throw new Error(`不支持的风格：${style}。支持的风格：${styles.join('、')}`)
      }

      const messages = [
        { role: 'system' as const, content: STYLE_PROMPTS[style] },
        { role: 'user' as const, content },
      ]

      const stream = await ctx.llm.chat({ messages })

      let rewritten = ''
      for await (const chunk of stream) {
        if (chunk.content) {
          rewritten += chunk.content
        }
      }

      return {
        original: content,
        style,
        rewritten: rewritten.trim(),
      }
    },
  }))
}
