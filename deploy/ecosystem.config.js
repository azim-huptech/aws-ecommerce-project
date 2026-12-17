module.exports = {
  apps: [
    {
      name: 'skincare-api',
      cwd: './server',
      script: 'src/index.js',
      exec_mode: 'cluster',
      instances: 'max',
      env_production: { NODE_ENV: 'production', PORT: 5000 },
      max_memory_restart: '512M',
      error_file: './logs/api-err.log',
      out_file: './logs/api-out.log',
      merge_logs: true,
      time: true
    },
    {
      name: 'skincare-web',
      cwd: './client',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000',
      exec_mode: 'cluster',
      instances: 2,
      env_production: { NODE_ENV: 'production', PORT: 3000 },
      max_memory_restart: '768M',
      error_file: './logs/web-err.log',
      out_file: './logs/web-out.log',
      merge_logs: true,
      time: true
    }
  ]
};
