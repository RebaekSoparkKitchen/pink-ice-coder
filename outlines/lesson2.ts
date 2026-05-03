// llm 在想要 tool use 的时候就会这样子
const llm_tool_use_reply = [
  {
    function: {
      arguments:
        '{"content": "function calculateAnimals(totalHeads: number, totalLegs: number): void {\\n    // 鸡有 2 条腿，兔子有 4 条腿\\n    // 假设鸡的数量为 x，兔子的数量为 y\\n    // 根据题目条件：x + y = totalHeads 和 2x + 4y = totalLegs\\n    // 解方程组得到 x 和 y 的值\\n\\n    // 计算可能的解\\n    const possibleChickens = (totalLegs - 2 * totalHeads) / 2;\\n    const possibleRabbits = totalHeads - possibleChickens;\\n\\n    // 检查解是否合理（非负整数）\\n    if (possibleChickens >= 0 && possibleRabbits >= 0 && \\n        Math.floor(possibleChickens) === possibleChickens && \\n        Math.floor(possibleRabbits) === possibleRabbits) {\\n        console.log(`鸡的数量: ${possibleChickens}, 兔子的数量: ${possibleRabbits}`);\\n    } else {\\n        console.log(\\"无解\\");\\n    }\\n}\\n\\n// 示例用法\\ncalculateAnimals(35, 94);", "path": "/Users/xuzinan/Desktop/learn/pink-ice-coder/demo/index.ts"}',
      name: "write_file",
    },
    id: "call_3c5b81a303f64b85abb017",
    index: 0,
    type: "function",
  },
];
