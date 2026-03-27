export function parseError(error) {
  if (error?.response?.data) {
    const data = error.response.data;

    // 422 moderation rejection — return the message directly
    if (error.response.status === 422) {
      return data.message || 'Content rejected by moderation.';
    }

    if (data.errors && typeof data.errors === 'object') {
      // Skip nested objects like { moderation: {...} }
      const flat = Object.entries(data.errors)
        .filter(([, v]) => typeof v !== 'object' || Array.isArray(v))
        .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
        .join(' | ');
      if (flat) return flat;
    }

    if (data.message) return data.message;
    if (data.detail)  return data.detail;
  }
  return error?.message || 'Something went wrong.';
}
