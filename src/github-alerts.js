export async function processAlertActions({
  actions,
  nextState,
  saveState,
  githubRequest,
  owner,
  repo
}) {
  for (const action of actions) {
    if (action.type === 'open') {
      const issue = await githubRequest(
        `/repos/${owner}/${repo}/issues`,
        {
          method: 'POST',
          body: JSON.stringify({
            title: `Website Down: ${action.name}`,
            body: [
              '## Website Monitoring Alert',
              '',
              `**Website:** ${action.name}`,
              `**URL:** ${action.url}`,
              `**Status Code:** ${action.statusCode ?? 'Unavailable'}`,
              `**Error:** ${action.error ?? 'Unknown error'}`,
              '',
              'The website has failed two or more consecutive monitoring checks.',
              '',
              'This issue will be closed automatically when the website recovers.'
            ].join('\n')
          })
        }
      );

      nextState[action.url].issueNumber = issue.number;

      await saveState(nextState);

      console.log(`Created GitHub issue #${issue.number}: ${action.name}`);
    }

    if (action.type === 'close') {
      await githubRequest(
        `/repos/${owner}/${repo}/issues/${action.issueNumber}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({
            body: [
              '## Website Recovered',
              '',
              `**Website:** ${action.name}`,
              `**URL:** ${action.url}`,
              '',
              'The website has successfully passed a monitoring check and is back online.',
              '',
              'This issue is being closed automatically.'
            ].join('\n')
          })
        }
      );

      console.log(`Posted recovery comment on issue #${action.issueNumber}`);

      await githubRequest(
        `/repos/${owner}/${repo}/issues/${action.issueNumber}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ state: 'closed' })
        }
      );

      nextState[action.url].issueNumber = null;

      await saveState(nextState);

      console.log(`Closed GitHub issue #${action.issueNumber}: ${action.name}`);
    }
  }
}
