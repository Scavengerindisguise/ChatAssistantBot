import OpenAI from "openai";

const openai = new OpenAI();

function getCurrentTime() {
  return "11:30 AM";
}

function getOrderStatus(orderId: string) {
  console.log(`Getting the status of order ${orderId}`);
  const orderAsNumber = parseInt(orderId);
  if (orderAsNumber % 2 == 0) {
    return "IN PROGRESS";
  }
  return "COMPLETED";
}

async function callOpenAIWithTools() {
  const context: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    {
      role: "system",
      content:
        "You are a helpful assistant that gives information about the time of day and order status",
    },
    // { role: "user", content: "What time is it sir?" },
    { role: "user", content: "What is the status of order 1235?" },
  ];
  // Configure Tools here on first openAI call
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: context,
    tools: [
      {
        type: "function",
        function: {
          name: "getCurrentTime",
          description: "Get the current Time",
        },
      },
      {
        type: "function",
        function: {
          name: "getOrderStatus",
          description: "Get current status of order",
          parameters: {
            type: "object",
            properties: {
              orderId: {
                type: "string",
                description: "The Id of the order to get the status of",
              },
            },
            required: ["orderId"],
          },
        },
      },
    ],
    tool_choice: "auto", // OpenAI will decide which tool to call
  });

  // Decide if tool call is required based on response
  const willInvokeFunction = response.choices[0].finish_reason == "tool_calls";
  const toolCall = response.choices[0].message.tool_calls![0];

  if (willInvokeFunction && toolCall?.type === "function") {
    const toolName = toolCall.function.name;

    if (toolName == "getCurrentTime") {
      const toolResponse = getCurrentTime();
      context.push(response.choices[0].message);
      context.push({
        role: "tool",
        content: toolResponse,
        tool_call_id: toolCall.id,
      });
    }

    if (toolName == "getOrderStatus") {
      const rawArgument = toolCall.function.arguments;
      const parsedArguments = JSON.parse(rawArgument);
      const toolResponse = getOrderStatus(parsedArguments.orderId);
      context.push(response.choices[0].message);
      context.push({
        role: "tool",
        content: toolResponse,
        tool_call_id: toolCall.id,
      });
    }
  }

  const secondResponse = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: context,
  });
  console.log(secondResponse.choices[0]);
  console.log(secondResponse.choices[0].message.content);
}

callOpenAIWithTools();
