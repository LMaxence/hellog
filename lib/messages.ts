import { HellogLevel } from './levels.ts';
import type { SerializedError } from './errors.ts';

export interface HellogMessage {
  content: string;
  timestamp: Date;
  level: HellogLevel;
  meta: Record<string, unknown>;
  error?: SerializedError;
}
