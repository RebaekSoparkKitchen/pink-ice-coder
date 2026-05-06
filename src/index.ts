import readline from "readline";
import axios from "axios";
import fs from "fs";
import { execSync } from "child_process";

const apiKey = process.env.LLM_API_KEY;
const baseUrl = process.env.LLM_BASE_URL;
const model = process.env.LLM_MODEL;
const memory = readMemory();
console.log("memory :>> ", memory);
const history = [];
history.push({
  role: "system",
  content: `以下是这个项目的长期记忆，请你在之后的对话中遵守：\n\n${memory}`,
});
const tools = [];

// 描述一下你的工具
const write_file_tool = {
  type: "function",
  function: {
    name: "write_file",
    description: "把内容写入文件",
    parameters: {
      type: "object",
      properties: {
        path: { type: "string", description: "文件路径" },
        content: { type: "string", description: "文件内容" },
      },
    },
  },
};

const run_command_tool = {
  type: "function",
  function: {
    name: "run_command_tool",
    description: "运行程序",
    parameters: {
      type: "object",
      properties: {
        command: { type: "string", description: "命令的内容" },
      },
    },
  },
};

// 写一下工具是怎么执行的
function executeToolCall(name: string, args: any): string {
  if (name === "write_file") {
    fs.writeFileSync(args.path, args.content);
    return "文件写入成功";
  }

  if (name === "run_command_tool") {
    const output = execSync(args.command, { encoding: "utf-8" });
    return output;
  }

  return "";
}

// 把工具放进工具箱
tools.push(write_file_tool, run_command_tool);

function readMemory() {
  const memory = fs.readFileSync("./demo/memory.md").toString();
  return memory;
}

// 在 llm api 中传入历史的方式：
// {
//   "model": "qwen-plus",
//   "messages": [
//     { "role": "user",      "content": "你好" },
//     { "role": "assistant", "content": "你好！有什么可以帮你？" },
//     { "role": "user",      "content": "今天天气怎么样" }
//   ]
// }
// openai 格式的 api
async function chat(messages: any[], tools: any[]): Promise<any> {
  // model: 可以选模型
  // content: 传入要说的话
  const response = await axios.post(
    `${baseUrl}/chat/completions`,
    { model: model, messages: messages, tools: tools },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    },
  );
  return response.data.choices[0].message as any;
}

// 一个监听设备，一边接键盘，一边接屏幕
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});
// 可以理解为 rl 是一个 { _prompt: "" } 这样的 object
// setPrompt(str) 就是 this._prompt = str
// rl.prompt() 理解为 console.log(this._prompt)
rl.setPrompt("用户 › ");
rl.prompt();

// 可以把 rl 想象成一条传送带，用户每按一次 Enter 就往传送带上放一个包裹，
// for await 就是在传送带末端守着，包裹来一个处理一个。
for await (const line of rl) {
  history.push({ role: "user", content: line });
  try {
    let aiReply = await chat(history, tools);
    // AI 还挺多样性，第一次接触到了有第二种类型的 message
    // AI 提出要调用工具，此时不需要人工回答，而是需要 agent 程序的自动化回答
    // 所有表面上是 AI 和 human 的对话，实际上是 AI - Agent program - human 三方的对话
    // 其实到这里，关于 AI Agent 的基本 elements 就快学完了

    // 之前的假设：一轮就解决问题，如果需要tool_call, 也是只调用一次
    // 现在的情况：一轮对话可以持续调用 tool, 构成了 agent loop
    while (true) {
      if (!aiReply.tool_calls) {
        break;
      } else {
        // 只是以防 ai reply 里面想调用好几个工具，那我们就依次调用就好了
        // 在中间，不想被用户完全了解的魔术
        history.push(aiReply);
        for (let i = 0; i < aiReply.tool_calls.length; i++) {
          const toolName = aiReply.tool_calls[i].function.name;
          const args = JSON.parse(aiReply.tool_calls[i].function.arguments);

          console.log(`[中间过程] AI 不想直接回答，但想要用工具：${toolName}`);
          const result = executeToolCall(toolName, args);

          console.log(
            `[中间过程] Agent 的程序帮助 AI 调用了工具，结果：${result}`,
          );
          history.push({
            role: "tool",
            tool_call_id: aiReply.tool_calls[i].id,
            content: result,
          });
        }
        aiReply = await chat(history, tools);
      }
    }
    history.push(aiReply);
    console.log("AI › " + aiReply.content + "\n");
  } catch (err) {
    console.log("错误：" + (err as Error).message + "\n");
  }

  rl.prompt();
}
