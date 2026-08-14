import { defineTool } from '@deepseek-ai/dsh-tools';
import { createUserMessage } from '@deepseek-ai/dsh-llm';
export const name = 'content-rewriter';
export const inject = ['tools', 'llm'];
const STYLE_PROMPTS = {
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
};
async function callLlm(ctx, exec, systemPrompt, userText) {
    const provider = exec.agent?.options?.provider;
    const model = exec.agent?.options?.model;
    if (!provider || !model)
        throw new Error('无法获取当前模型配置（provider/model）');
    const messages = [
        createUserMessage({
            content: [{ type: 'text', text: userText }],
            source: { kind: 'plugin', plugin: 'dsh-content-rewriter' },
        }),
    ];
    const stream = ctx.llm.stream({ provider, model, messages, system: systemPrompt });
    let result = '';
    for await (const chunk of stream) {
        if (chunk.type === 'text-delta' && chunk.text)
            result += chunk.text;
    }
    return result.trim();
}
export function apply(ctx) {
    const styles = Object.keys(STYLE_PROMPTS);
    ctx.tools.register(defineTool({
        name: 'rewrite_content',
        description: '将给定内容改写为指定风格。支持小红书、知乎、商务邮件、精简版、扩写版、Twitter/X帖子等多种风格。',
        parameters: {
            content: { type: 'string', required: true, description: '要改写的原始文本内容' },
            style: { type: 'string', required: true, description: `目标风格，可选：${styles.join('、')}` },
        },
        output: {
            schema: {
                type: 'object', additionalProperties: true,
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
        async execute(args, exec) {
            const content = String(args.content || '');
            const style = String(args.style || '');
            if (!content)
                throw new Error('content 不能为空');
            if (!STYLE_PROMPTS[style])
                throw new Error(`不支持的风格：${style}。支持：${styles.join('、')}`);
            const rewritten = await callLlm(ctx, exec, STYLE_PROMPTS[style], content);
            return { original: content, style, rewritten };
        },
    }));
}
