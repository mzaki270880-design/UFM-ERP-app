const { runOnce } = require('./src/modules/worker_runner_impl') || {};
(async ()=>{ console.log('Worker start'); await runOnce(); process.exit(0); })();
