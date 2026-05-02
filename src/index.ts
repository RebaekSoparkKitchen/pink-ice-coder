import readline from "readline";
import axios from "axios";

const apiKey = process.env.LLM_API_KEY;
const baseUrl = process.env.LLM_BASE_URL;
const model = process.env.LLM_MODEL;
const history = [];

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
async function chat(messages: any[]): Promise<string> {
  // model: 可以选模型
  // content: 传入要说的话
  const response = await axios.post(
    `${baseUrl}/chat/completions`,
    { model: model, messages: messages },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    },
  );
  return response.data.choices[0].message.content as string;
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
    const reply = await chat(history);
    history.push({ role: "assistant", content: reply });
    console.log("AI › " + reply + "\n");
  } catch (err) {
    console.log("错误：" + (err as Error).message + "\n");
  }

  rl.prompt();
}
