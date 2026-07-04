export function toErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return '문제가 발생했습니다. 다시 시도해 주세요.';
}
