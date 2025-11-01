module.exports = {
  apps: [
    {
      name: 'towncar-api',
      script: './src/server.js',
      instances: 4,
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      // Resource management
      max_memory_restart: '1G',
      min_uptime: '10s',
      max_restarts: 10,

      // Logging
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,

      // Process management
      autorestart: true,
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'uploads'],

      // Environment
      env_file: '.env.production',

      // Graceful shutdown
      kill_timeout: 5000,
      listen_timeout: 10000,
      shutdown_with_message: true,

      // Monitoring
      instance_var: 'INSTANCE_ID',

      // Advanced features
      cron_restart: '0 4 * * *', // Restart daily at 4 AM
    },
    {
      name: 'towncar-worker',
      script: './src/workers/queue-worker.js',
      instances: 2,
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        WORKER_TYPE: 'queue',
      },
      max_memory_restart: '512M',
      error_file: './logs/worker-err.log',
      out_file: './logs/worker-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      watch: false,
      env_file: '.env.production',
    },
    {
      name: 'towncar-scheduler',
      script: './src/workers/scheduler.js',
      instances: 1,
      exec_mode: 'fork',
      env_production: {
        NODE_ENV: 'production',
        WORKER_TYPE: 'scheduler',
      },
      max_memory_restart: '256M',
      error_file: './logs/scheduler-err.log',
      out_file: './logs/scheduler-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      autorestart: true,
      watch: false,
      env_file: '.env.production',
      cron_restart: '0 3 * * *', // Restart daily at 3 AM
    },
  ],

  deploy: {
    production: {
      user: 'deploy',
      host: ['api-server-1.towncar.com', 'api-server-2.towncar.com'],
      ref: 'origin/main',
      repo: 'git@github.com:towncar/backend.git',
      path: '/var/www/towncar-api',
      'post-deploy': 'npm ci && npx prisma generate && pm2 reload ecosystem.config.js --env production',
      'pre-setup': 'apt-get install git -y',
      'post-setup': 'npm install && npx prisma generate',
      ssh_options: ['StrictHostKeyChecking=no', 'PasswordAuthentication=no'],
    },
  },
};
