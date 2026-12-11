export const FAILURE_THRESHOLD = 2;

export function evaluateAlerts(results, previousState = {}) {
  const nextState = structuredClone(previousState);
  const actions = [];

  for (const result of results) {
    const key = result.url;

    const current = nextState[key] || {
      consecutiveFailures: 0,
      issueNumber: null
    };

    if (!result.success) {
      current.consecutiveFailures++;

      if (
        current.consecutiveFailures >= FAILURE_THRESHOLD &&
        current.issueNumber === null
      ) {
        actions.push({
          type: 'open',
          name: result.name,
          url: result.url,
          error: result.error,
          statusCode: result.statusCode
        });
      }
    } else {
      if (current.issueNumber !== null) {
        actions.push({
          type: 'close',
          name: result.name,
          url: result.url,
          issueNumber: current.issueNumber
        });
      }

      current.consecutiveFailures = 0;
      current.issueNumber = null;
    }

    nextState[key] = current;
  }

  return { nextState, actions };
}
