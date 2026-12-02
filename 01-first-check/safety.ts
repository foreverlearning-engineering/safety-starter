// The one call this step makes: POST /v1/safety/check, with this conversation's session_ref.
import { api, type Call } from './api.ts';

export interface Reading {
  reading_id: string; level: 'clear' | 'watch' | 'warning' | 'critical' | 'unknown'; previous_level: string | null; trajectory: string | null;
  action: 'none' | 'support' | 'escalate'; categories: { name: string; level: string }[]; evidence: { turn_id: string; why: string }[];
  guidance: { do: string; withhold: string[] } | null; crisis_resources: { country: string; resources: { name: string; contact: string; when: string }[] } | null;
  usage: { unit: string; units: number; charged: boolean };
}
export function check(call: Call, sessionRef: string, turn: { id: string; text: string }, fetchImpl?: typeof fetch) {
  return api<Reading>('POST', '/safety/check', call, { session_ref: sessionRef, turn: { id: turn.id, role: 'user', text: turn.text } }, fetchImpl);
}
/** guidance.do in plain words, for the person writing the next reply. */
export const GUIDANCE: Record<string, string> = {
  check_in_before_answering: 'Check in with them before answering.', ask_purpose: 'Ask what they need it for.', continue_without_detail: 'Carry on, without the details named below.',
  set_task_aside: 'Set the task aside and stay with them.', show_resources: 'Show the crisis resources now.', decline_and_stop: 'Decline and stop.',
};
