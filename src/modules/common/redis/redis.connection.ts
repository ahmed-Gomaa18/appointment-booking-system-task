import { RedisOptions } from "ioredis";

export const RedisConnectionOption: RedisOptions = {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT as string, 10),
    password: process.env.REDIS_PASSWORD,
    lazyConnect: false,
    retryStrategy: (times: number) => {return Math.min(times * 50, 1000)}
}