class Logger {
  log(...args: any[]): void {
    console.log(...args)
  }
  debug(...args: any[]): void {
    console.debug(...args)
  }
  warn(...args: any[]): void {
    console.warn(...args)
  }
  error(...args: any[]): void {
    console.error(...args)
  }
}

export const logger = new Logger()
export default Logger
