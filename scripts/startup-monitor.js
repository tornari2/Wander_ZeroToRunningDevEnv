#!/usr/bin/env node

// Support both CommonJS and ESM builds of ora and chalk (both are ESM-only in latest versions)
const oraModule = require('ora');
const ora = oraModule.default || oraModule;
const chalkModule = require('chalk');
const chalk = chalkModule.default || chalkModule;
const http = require('http');

const SERVICES = [
  { name: 'PostgreSQL', port: process.env.POSTGRES_PORT || 5433, type: 'postgres' },
  { name: 'Redis', port: process.env.REDIS_PORT || 6379, type: 'redis' },
  { name: 'Backend', port: process.env.BACKEND_PORT || 4001, type: 'backend', healthEndpoint: '/health' },
  { name: 'Frontend', port: process.env.FRONTEND_PORT || 3001, type: 'frontend' },
];

const MAX_RETRIES = 60;
const RETRY_DELAY = 1000; // 1 second

async function checkPostgres(port) {
  // Simple TCP connection check
  return new Promise((resolve) => {
    const net = require('net');
    const socket = new net.Socket();
    socket.setTimeout(1000);
    
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    
    socket.on('error', () => {
      resolve(false);
    });
    
    socket.connect(port, 'localhost');
  });
}

async function checkRedis(port) {
  // Simple TCP connection check
  return new Promise((resolve) => {
    const net = require('net');
    const socket = new net.Socket();
    socket.setTimeout(1000);
    
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    
    socket.on('error', () => {
      resolve(false);
    });
    
    socket.connect(port, 'localhost');
  });
}

async function checkHttpService(port, endpoint = '/') {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}${endpoint}`, { timeout: 1000 }, (res) => {
      resolve(res.statusCode === 200 || res.statusCode === 404); // 404 means server is up
    });
    
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    
    req.on('error', () => {
      resolve(false);
    });
  });
}

async function checkHealthEndpoint(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}/health`, { timeout: 2000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const health = JSON.parse(data);
          resolve(health.status === 'ok' && 
                  health.services?.postgresql === 'ok' && 
                  health.services?.redis === 'ok');
        } catch {
          resolve(false);
        }
      });
    });
    
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    
    req.on('error', () => {
      resolve(false);
    });
  });
}

async function waitForService(service) {
  const spinner = ora({
    text: chalk.cyan(`Starting ${service.name}...`),
    color: 'cyan',
  }).start();

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    let isReady = false;

    if (service.type === 'postgres') {
      isReady = await checkPostgres(service.port);
    } else if (service.type === 'redis') {
      isReady = await checkRedis(service.port);
    } else if (service.type === 'backend') {
      if (service.healthEndpoint) {
        isReady = await checkHealthEndpoint(service.port);
      } else {
        isReady = await checkHttpService(service.port);
      }
    } else if (service.type === 'frontend') {
      isReady = await checkHttpService(service.port);
    }

    if (isReady) {
      spinner.succeed(chalk.green(`${service.name} is ready ✓`));
      return true;
    }

    await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
  }

  spinner.fail(chalk.red(`${service.name} failed to start ✗`));
  return false;
}

async function main() {
  console.log(chalk.bold.cyan('\n🚀 Starting Wander Development Environment\n'));

  const results = [];
  for (const service of SERVICES) {
    const success = await waitForService(service);
    results.push({ service: service.name, success });
  }

  console.log('\n' + '='.repeat(60) + '\n');

  if (results.every(r => r.success)) {
    console.log(chalk.bold.green('✨ All services are ready! ✨\n'));
    console.log(chalk.cyan('Services available at:'));
    console.log(chalk.gray('  • Frontend:'), chalk.white(`http://localhost:${process.env.FRONTEND_PORT || 3001}`));
    console.log(chalk.gray('  • Backend:'), chalk.white('http://localhost:4001'));
    console.log(chalk.gray('  • Backend Health:'), chalk.white('http://localhost:4001/health'));
    console.log(chalk.gray('  • PostgreSQL:'), chalk.white(`localhost:${process.env.POSTGRES_PORT || 5433}`));
    console.log(chalk.gray('  • Redis:'), chalk.white(`localhost:${process.env.REDIS_PORT || 6379}`));
    console.log('');
    process.exit(0);
  } else {
    const failed = results.filter(r => !r.success).map(r => r.service);
    console.log(chalk.bold.red(`⚠️  Some services failed to start: ${failed.join(', ')}\n`));
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(chalk.red('Error:'), error.message);
  process.exit(1);
});
