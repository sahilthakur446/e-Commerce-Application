export function extractApiErrorMessage(error: any, fallback: string): string {
  const payload = error?.error;

  if (typeof payload === 'string' && payload.trim().length > 0) {
    return payload;
  }

  if (payload && typeof payload === 'object') {
    if (typeof payload.detail === 'string' && payload.detail.trim().length > 0) {
      return payload.detail;
    }

    if (typeof payload.message === 'string' && payload.message.trim().length > 0) {
      return payload.message;
    }

    if (payload.errors && typeof payload.errors === 'object') {
      const messages = Object.values(payload.errors)
        .flat()
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
      if (messages.length > 0) {
        return messages[0];
      }
    }

    if (typeof payload.title === 'string' && payload.title.trim().length > 0) {
      return payload.title;
    }
  }

  return fallback;
}
