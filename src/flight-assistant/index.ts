import OpenAI from "openai";

const openai = new OpenAI();

const findFlights = (origin: string, destination: string) => {
  if (origin.toUpperCase() === "BLR" && destination.toUpperCase() === "GAU") {
    return "INDIGO 6E-200 and SPICEJET SJ-120";
  }
  return "No Flights Found";
};

const reserveFlight = (flightNumber: string) => {
  if (flightNumber === "6E-200") {
    return "L-32";
  } else if (flightNumber === "SJ-120") {
    return "W-91";
  }
  return "Apology.No Seats Available";
};

const context: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
  {
    role: "system",
    content:
      "You are a helpful flight assistant helping people discover flights between two cities and helping them reserve seats",
  },
];

console.log("Welcome to Flight Assistant. Please enter your query:");
process.stdin.addListener("data", async (input) => {
  const userInput = input.toString().trim();
  context.push({ role: "user", content: userInput });
  await callOpenAI();
});

const updateContext = async (response: any) => {
  if (response && response.choices[0].message.tool_calls) {
    const willInvokeFunction =
      response.choices[0].finish_reason === "tool_calls";
    const toolCallObject = response.choices[0].message?.tool_calls![0];

    if (willInvokeFunction && toolCallObject?.type === "function") {
      const toolName = toolCallObject.function.name;

      if (toolName === "findFlights") {
        const rawArguments = toolCallObject.function.arguments;
        const parsedArguments = JSON.parse(rawArguments);
        const toolResponse = findFlights(
          parsedArguments.origin,
          parsedArguments.destination,
        );
        context.push(response.choices[0].message);
        context.push({
          role: "tool",
          content: toolResponse,
          tool_call_id: toolCallObject.id,
        });
      }

      if (toolName === "reserveFlight") {
        const rawArguments = toolCallObject.function.arguments;
        const parsedArguments = JSON.parse(rawArguments);
        const toolResponse = reserveFlight(parsedArguments.flightNumber);
        context.push(response.choices[0].message);
        context.push({
          role: "tool",
          content: toolResponse,
          tool_call_id: toolCallObject.id,
        });
      }
      await callOpenAI();
      return;
    }
  }
  context.push(response.choices[0].message);
  if (response.choices[0].message.content) {
    console.log(response.choices[0].message.content);
  }
};

const callOpenAI = async () => {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: context,
    tools: [
      {
        type: "function",
        function: {
          name: "findFlights",
          description: "Find Flights between origin and destination",
          parameters: {
            type: "object",
            properties: {
              origin: {
                type: "string",
                description: "The origin city of the flight",
              },
              destination: {
                type: "string",
                description: "The destination city of the flight",
              },
            },
            required: ["origin, destination"],
          },
        },
      },
      {
        type: "function",
        function: {
          name: "reserveFlight",
          description: "Reserve seats for particular flight",
          parameters: {
            type: "object",
            properties: {
              flightNumber: {
                type: "string",
                description: "The flight selected by the user",
              },
            },
            required: ["flightNumber"],
          },
        },
      },
    ],
    tool_choice: "auto",
  });
  await updateContext(response);
};
