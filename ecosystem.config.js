module.exports = {
  apps: [
    {
      name: 'vaphim-backend',
      script: './server.js',
      instances: 'max', // Use all available CPU cores
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 5000
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000
      },
      // Logging
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      
      // Auto restart
      watch: false, // Set to true in development if you want auto-reload
      ignore_watch: ['node_modules', 'logs', 'tests'],
      max_memory_restart: '500M',
      
      // Restart policy
      restart_delay: 4000,
      max_restarts: 10,
      min_uptime: '10s',
      
      // Advanced features
      listen_timeout: 3000,
      kill_timeout: 5000,
      wait_ready: true,
      
      // Health check (optional)
      // health_check: {
      //   url: 'http://localhost:5000/health',
      //   interval: 5000,
      //   timeout: 3000
      // }
    }
  ],
  
  deploy: {
    production: {
      user: 'ubuntu',
      host: 'your-server-ip',
      ref: 'origin/main',
      repo: 'git@github.com:your-repo/vaphim-backend.git',
      path: '/var/www/vaphim-backend',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      env: {
        NODE_ENV: 'production'
      }
    }
  }
};
