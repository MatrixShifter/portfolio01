export type AppErrorKind = '500' | '503' | '404';

export interface AppErrorInfo {
  kind: AppErrorKind;
  title: string;
  description: string;
}

export function classifyHttpError(status?: number): AppErrorInfo {
  if (status === 503) {
    return {
      kind: '503',
      title: "We'll be back shortly.",
      description:
        'The service is temporarily unavailable. Please try again in a moment.',
    };
  }

  if (status === 404) {
    return {
      kind: '404',
      title: "Looks like you're lost.",
      description:
        "The page you're looking for doesn't exist or has been moved.",
    };
  }

  return {
    kind: '500',
    title: 'Something went wrong.',
    description: 'An unexpected error occurred. Please try again.',
  };
}

export function logDevError(context: string, error: unknown): void {
  if (import.meta.env.DEV) {
    console.error(`[${context}]`, error);
  }
}
