import { stepCountIs, streamText } from "ai";
import { google } from "@ai-sdk/google";
import { SYSTEM_PROMPT } from "./prompts";
import { getFileChangesInDirectoryTool } from "./tools";

// Define the Code Review Agent
const codeReviewAgent = async (prompt: string) => {
  const result = streamText({
    model: google("models/gemini-2.5-flash"),  // Gemini model
    prompt,
    system: SYSTEM_PROMPT,                      // System prompt from prompts.ts
    tools: {
      getFileChangesInDirectoryTool,           // Our tool from tools.ts
    },
    stopWhen: stepCountIs(10),                 // Stop after 10 steps
  });

  // Print the output as it streams
  for await (const chunk of result.textStream) {
    process.stdout.write(chunk);
  }
};

// Call the agent with a sample prompt
await codeReviewAgent(
  "Review the code changes in '../my-agent' directory, make your reviews and suggestions file by file"
);
