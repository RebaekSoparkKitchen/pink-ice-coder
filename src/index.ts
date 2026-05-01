import readline from "readline";
import axios from "axios";

const apiKey = process.env.LLM_API_KEY;
const baseUrl = "https://dashscope.aliyuncs.com/compatible-mode/v1";
const model = "qwen-plus";

async function chat(userMessage: string): Promise<string> {
  const response = await axios.post(
    `${baseUrl}/chat/completions`,
    { model, messages: [{ role: "user", content: userMessage }] },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    },
  );
  return response.data.choices[0].message.content as string;
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});
rl.setPrompt("用户 › ");
rl.prompt();

for await (const line of rl) {
  try {
    const reply = await chat(line);
    console.log("AI › " + reply + "\n");
  } catch (err) {
    console.log("错误：" + (err as Error).message + "\n");
  }

  rl.prompt();
}

rl.close();
