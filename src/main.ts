import { once } from 'node:events';
import { createApp } from './createApp.js';
import { telemetry } from './telemetry/start.js';
import { logConfig } from './config/logConfig.js';
import { loadConfig } from './config/loadConfig.js';
import { MongoDatabase } from './db/mongoDatabase.js';
import { AuthClientResolver } from './auth/authClientResolver.js';
import { MongoPatternsRepository } from './repository/mongoPatternsRepository.js';

console.log(`bootstrapping the service...`);

const config = loadConfig(process.env);
logConfig(config);

const database = new MongoDatabase(config.db);
await database.connect();
await database.runMigrations();

const repository = new MongoPatternsRepository(database);
const resolver = new AuthClientResolver(config.auth);
const app = createApp(repository, resolver);

const server = app.listen(config.server.port);
await once(server, 'listening');
console.log(`listening on port ${config.server.port}`);

process.once('SIGTERM', shutDown);
async function shutDown(): Promise<void> {
    console.log('shutting down...');

    console.log(`stopping http server...`);
    server.close();
    await once(server, 'close');

    await database.disconnect();
    await telemetry.stop();
}

console.log(`bootstrapping has done.`);
