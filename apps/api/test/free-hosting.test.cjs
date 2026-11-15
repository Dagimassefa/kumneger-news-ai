const { test } = require('node:test');
const assert = require('node:assert/strict');
require('reflect-metadata');
const { ConfigService } = require('@nestjs/config');
const { CmsController } = require('../dist/cms/cms.controller');
const { UploadsController } = require('../dist/cms/uploads.controller');
const { ScheduledIngestionController } = require('../dist/ingestion/scheduler/scheduled-ingestion.controller');
const { IngestionScheduler } = require('../dist/ingestion/scheduler/ingestion.scheduler');
const { IngestionService } = require('../dist/ingestion/ingestion.service');

test('images are persisted as database bytes and served with immutable safe headers', async () => {
  const data = Buffer.from('image fixture');
  let record;
  const repository = {
    create: (value) => value,
    save: async (value) => { record = { ...value, id: 'image-id' }; return record; },
    findOneBy: async ({ id }) => id === record.id ? record : null
  };
  const cms = new CmsController({}, repository);
  assert.deepEqual(await cms.uploadImage({ mimetype: 'image/png', buffer: data }), { path: '/api/uploads/image-id' });
  const output = await new UploadsController(repository).getImage('image-id');
  assert.deepEqual(output.getStream().read(), data);
  assert.equal(output.getHeaders().type, 'image/png');
  assert.equal(output.getHeaders().disposition, 'inline');
  await assert.rejects(new UploadsController(repository).getImage('missing'), /Image not found/);
});

test('scheduled scraping requires its secret and does not duplicate a running job', () => {
  let calls = 0;
  let running = false;
  const ingestion = {
    isRunning: () => running,
    getRunStatus: () => ({ startedAt: 'run-id' }),
    runAllSources: () => { calls++; running = true; return Promise.resolve([]); }
  };
  const controller = new ScheduledIngestionController(ingestion, new ConfigService({ INGESTION_CRON_SECRET: 'test-secret' }));
  assert.throws(() => controller.start(), /Unauthorized/);
  assert.throws(() => controller.start('Bearer wrong'), /Unauthorized/);
  assert.throws(() => controller.status(), /Unauthorized/);
  assert.equal(calls, 0);
  assert.equal(controller.start('Bearer test-secret').startedAt, 'run-id');
  assert.equal(controller.start('Bearer test-secret').alreadyRunning, true);
  assert.equal(calls, 1);
  const missing = new ScheduledIngestionController(ingestion, new ConfigService({}));
  assert.throws(() => missing.start('Bearer '), /Unauthorized/);
});

test('an ingestion run reserves its lock before reading sources', async () => {
  let resolve;
  const sources = { find: () => new Promise((done) => { resolve = done; }) };
  const service = new IngestionService(sources, {}, {}, {}, {}, {}, {}, {});
  const first = service.runAllSources();
  assert.equal(service.isRunning(), true);
  await assert.rejects(service.runAllSources(), /already running/);
  resolve([]);
  await first;
  assert.equal(service.isRunning(), false);
  assert.ok(service.getRunStatus().finishedAt);
});

test('free hosting disables the in-process scheduler', async () => {
  let called = false;
  await new IngestionScheduler({ runAllSources: async () => { called = true; } },
    new ConfigService({ INGESTION_SCHEDULER_ENABLED: 'false' })).handleDailyIngestion();
  assert.equal(called, false);
});
