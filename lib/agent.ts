/**
 * Agent helper — idempotent agent creation so the Lead agent doesn't write boilerplate.
 *
 * Usage:
 *   import { ensureAgent } from '../lib/agent';
 *
 *   // On app startup or first chat:
 *   const agentId = await ensureAgent();
 *
 *   // Then stream a conversation:
 *   const stream = sdk.agents.chatStream(agentId, { message: userInput });
 *   for await (const chunk of stream) {
 *     // append chunk.content to UI
 *   }
 */
import { sdk, ORG_ID } from './recursiv';

const AGENT_USERNAME = 'app_assistant';

let _agentId: string | null = null;

/**
 * Ensure the app's AI agent exists (idempotent).
 * Returns the agent ID — safe to call multiple times.
 *
 * Customize `name`, `system_prompt`, and `model` for your app.
 */
export async function ensureAgent(opts?: {
  name?: string;
  systemPrompt?: string;
  model?: string;
  username?: string;
}): Promise<string> {
  if (_agentId) return _agentId;

  const username = opts?.username || AGENT_USERNAME;

  // Check if agent already exists
  const { data: agents } = await sdk.agents.list({
    organization_id: ORG_ID,
  });
  const existing = (agents as any[]).find(
    (a: any) => a.username === username,
  );
  if (existing) {
    _agentId = existing.id;
    return _agentId!;
  }

  // Create new agent
  const { data: agent } = await sdk.agents.create({
    name: opts?.name || 'App Assistant',
    username,
    model: opts?.model || 'anthropic/claude-sonnet-4',
    organization_id: ORG_ID,
    system_prompt:
      opts?.systemPrompt ||
      `You are a helpful assistant for this app.
You have access to the project database and can help users with their questions.
Be concise and friendly. If you don't know something, say so.`,
  });

  _agentId = (agent as any).id;
  return _agentId!;
}
