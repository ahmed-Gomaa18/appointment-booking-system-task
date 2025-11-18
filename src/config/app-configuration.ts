export const AppConfiguration = () => ({
  app: {
    port: parseInt(process.env.PORT as string, 10),
  },
  database: {
    host: process.env.DATABASE_HOST,
    port: parseInt(process.env.DATABASE_PORT as string, 10),
    username: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    name: process.env.DATABASE_NAME
  },
  redis: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT as string, 10),
    password: process.env.REDIS_PASSWORD,
    ttl: parseInt(process.env.REDIS_TTL_SECONDS as string, 10),
  },
  rabbitmq: {
    url: process.env.RABBITMQ_URL,
    exchange: process.env.RABBITMQ_EXCHANGE,
    delayQueue: process.env.RABBITMQ_DELAY_QUEUE,
    readyQueue: process.env.RABBITMQ_READY_QUEUE,
    delayRoutingKey: process.env.RABBITMQ_DELAY_ROUTING_KEY,
    readyRoutingKey: process.env.RABBITMQ_READY_ROUTING_KEY,
    expirationMs: parseInt(process.env.APPOINTMENT_EXPIRATION_MS as string, 10),
  },
});

