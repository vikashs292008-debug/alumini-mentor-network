export function getClientIp(req: any): string;
export function checkRateLimit(ip: string, bucket: string, maxRequests?: number, windowMs?: number): boolean;
export function getHealthPayload(env?: Record<string, string | undefined>): Record<string, unknown>;
export function handleVerifyPortalPasskey(
  req: any,
  body: Record<string, unknown>,
  env?: Record<string, string | undefined>
): Promise<{ status: number; data: Record<string, unknown> }>;
export function handleUpdatePortalCredentials(
  req: any,
  body: Record<string, unknown>,
  env?: Record<string, string | undefined>
): Promise<{ status: number; data: Record<string, unknown> }>;
export function handleSendEmail(
  req: any,
  body: Record<string, unknown>,
  env?: Record<string, string | undefined>
): Promise<{ status: number; data: Record<string, unknown> }>;
export function handleAiTask(
  task: string,
  body: Record<string, unknown>,
  env?: Record<string, string | undefined>
): Promise<{ status: number; data: Record<string, unknown> }>;
export function handleSend2faOtp(
  req: any,
  body: Record<string, unknown>,
  env?: Record<string, string | undefined>
): Promise<{ status: number; data: Record<string, unknown> }>;
export function handleVerify2faOtp(
  req: any,
  body: Record<string, unknown>,
  env?: Record<string, string | undefined>
): Promise<{ status: number; data: Record<string, unknown> }>;
