/**
 * Agent helper — idempotent agent creation so AI coding assistants don't write boilerplate.
 *
 * Usage:
 *   import { useAuth } from '@/lib/auth';
 *   import { ensureAgent } from '@/lib/agent';
 *
 *   const { sdk, orgId } = useAuth();
 *   if (!sdk || !orgId) return;
 *
 *   const agentId = await ensureAgent(sdk, orgId);
 *
 *   // Then chat (RN does not support real streaming — use chat() instead of chatStream):
 *   const { data: reply } = await sdk.agents.chat(agentId, { message: userInput });
 */
import type { Recursiv } from '@recursiv/sdk';

const AGENT_USERNAME = 'app_assistant';

let _agentId: string | null = null;

/**
 * Ensure the app's AI agent exists (idempotent).
 * Returns the agent ID — safe to call multiple times.
 *
 * Customize `name`, `system_prompt`, and `model` for your app.
 */
export async function ensureAgent(
  sdk: Recursiv,
  orgId: string,
  opts?: {
    name?: string;
    systemPrompt?: string;
    model?: string;
    username?: string;
  },
): Promise<string> {
  if (_agentId) return _agentId;

  const username = opts?.username || AGENT_USERNAME;

  const { data: agents } = await sdk.agents.list({ organization_id: orgId });
  const existing = agents.find((a) => a.username === username);
  if (existing) {
    _agentId = existing.id;
    return _agentId!;
  }

  const { data: agent } = await sdk.agents.create({
    name: opts?.name || 'App Assistant',
    username,
    model: opts?.model || 'anthropic/claude-sonnet-4',
    organization_id: orgId,
    system_prompt:
      opts?.systemPrompt ||
      `You are a helpful assistant for this app.
You have access to the project database and can help users with their questions.
Be concise and friendly. If you don't know something, say so.`,
  });

  _agentId = agent.id;
  return _agentId!;
}
