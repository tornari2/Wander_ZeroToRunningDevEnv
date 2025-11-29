import chalk from 'chalk';

type LogLevel = 'info' | 'warn' | 'error' | 'debug' | 'success';

class Logger {
  private getTimestamp(): string {
    return new Date().toISOString();
  }

  private formatMessage(level: LogLevel, message: string, ...args: any[]): string {
    const timestamp = chalk.gray(`[${this.getTimestamp()}]`);
    const levelLabel = this.getLevelLabel(level);
    const formattedMessage = this.formatArgs(message, ...args);
    
    return `${timestamp} ${levelLabel} ${formattedMessage}`;
  }

  private getLevelLabel(level: LogLevel): string {
    switch (level) {
      case 'info':
        return chalk.blue('ℹ INFO');
      case 'warn':
        return chalk.yellow('⚠ WARN');
      case 'error':
        return chalk.red('✖ ERROR');
      case 'debug':
        return chalk.magenta('🔍 DEBUG');
      case 'success':
        return chalk.green('✓ SUCCESS');
      default:
        return chalk.gray('•');
    }
  }

  private formatArgs(message: string, ...args: any[]): string {
    if (args.length === 0) return message;
    
    // Format each argument
    const formattedArgs = args.map(arg => {
      if (typeof arg === 'object') {
        return '\n' + JSON.stringify(arg, null, 2);
      }
      return String(arg);
    });
    
    return message + ' ' + formattedArgs.join(' ');
  }

  info(message: string, ...args: any[]): void {
    console.log(this.formatMessage('info', message, ...args));
  }

  warn(message: string, ...args: any[]): void {
    console.warn(this.formatMessage('warn', message, ...args));
  }

  error(message: string, ...args: any[]): void {
    console.error(this.formatMessage('error', message, ...args));
  }

  debug(message: string, ...args: any[]): void {
    if (process.env.NODE_ENV === 'development' || process.env.DEBUG === 'true') {
      console.log(this.formatMessage('debug', message, ...args));
    }
  }

  success(message: string, ...args: any[]): void {
    console.log(this.formatMessage('success', message, ...args));
  }
}

const logger = new Logger();
export default logger;
