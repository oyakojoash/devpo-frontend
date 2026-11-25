const noop = () => {};

const logger = process.env.NODE_ENV === 'production'
  ? { log: noop, info: noop, warn: noop, error: noop }
  : console;

export default logger;
