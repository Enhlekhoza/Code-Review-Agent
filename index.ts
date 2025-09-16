import { tool } from "ai";
import { simpleGit } from "simple-git";
import { z } from "zod";
import fs from "fs/promises";

// ---------- Existing tool: get file changes ----------
const excludeFiles = ["dist", "bun.lock"];

const fileChange = z.object({
  rootDir: z.string().min(1).describe("The root directory"),
});

type FileChange = z.infer<typeof fileChange>;

async function getFileChangesInDirectory({ rootDir }: FileChange) {
  const git = simpleGit(rootDir);
  const summary = await git.diffSummary();
  const diffs: { file: string; diff: string }[] = [];

  for (const file of summary.files) {
    if (excludeFiles.includes(file.file)) continue;
    const diff = await git.diff(["--", file.file]);
    diffs.push({ file: file.file, diff });
  }

  return diffs;
}

export const getFileChangesInDirectoryTool = tool({
  description: "Gets the code changes made in given directory",
  inputSchema: fileChange,
  execute: getFileChangesInDirectory,
});

// ---------- New tool: generate commit message ----------
const commitInput = z.object({
  codeChanges: z.string().describe("The code changes for commit message generation"),
});

type CommitInput = z.infer<typeof commitInput>;

export const generateCommitMessageTool = tool({
  description: "Generates a commit message based on code changes",
  inputSchema: commitInput,
  execute: async ({ codeChanges }: CommitInput) => {
    // Simple example: prepend "Update:" to first line of changes
    const message = `Update: ${codeChanges.split("\n")[0].slice(0, 50)}`;
    return message;
  },
});

// ---------- New tool: write review to markdown ----------
const markdownInput = z.object({
  filePath: z.string().describe("Path to the markdown file"),
  content: z.string().describe("Markdown content to write"),
});

type MarkdownInput = z.infer<typeof markdownInput>;

export const writeReviewToMarkdownFileTool = tool({
  description: "Writes the code review to a markdown file",
  inputSchema: markdownInput,
  execute: async ({ filePath, content }: MarkdownInput) => {
    await fs.writeFile(filePath, content, "utf-8");
    return `Review written to ${filePath}`;
  },
});
