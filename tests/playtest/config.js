// Playtest config: playstyles, timeouts, report paths
module.exports = {
  playstyles: ['first', 'pro', 'discoverer', 'risk-averse', 'speed-runner', 'chaos'],
  defaultPlaystyles: ['first', 'pro', 'discoverer', 'risk-averse', 'speed-runner', 'chaos'],
  maxStepsPerAgent: 2000,
  timeoutPerAgent: 300_000, // 5 min
  baseURL: 'http://localhost:3000',
  reportDir: 'playtest-reports',
  reportFilename: 'playtest-report',
};
