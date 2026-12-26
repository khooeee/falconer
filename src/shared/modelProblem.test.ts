import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ModelAnswer } from './modelAnswer.ts';
import { modelProblem } from './modelProblem.ts';

const hosted = { model: 'anthropic/claude-opus-5-5', serverUrl: '' };
const local = { model: 'qwen4-35b', serverUrl: 'http://127.0.0.1:9931/v1' };
const answer = (patch: Partial<ModelAnswer>): ModelAnswer => ({ shown: ['red', 'blue'], seen: null, error: null, ...patch });
const failed = (error: string, request = local) => modelProblem(answer({ error }), request);

test('a model that names both colours can start', () => {
  assert.equal(modelProblem(answer({ seen: ['red', 'blue'] }), hosted), null);
});

test('colours the wrong way round, or a missing tool call, are problems', () => {
  assert.match(modelProblem(answer({ seen: ['blue', 'red'] }), hosted)!.message, /was red and blue, and it said blue and red/);
  assert.match(modelProblem(answer({}), hosted)!.message, /did not use the tool/);
});

test('a server without the vision file is explained, and its own words are kept', () => {
  const error = 'LLM request failed after 2 attempts — HTTP 500: {"error":{"code":500,"message":"image input is not supported - hint: if this is unexpected, you may need to provide the mmproj","type":"server_error"}}';
  assert.match(failed(error)!.message, /cannot see pictures.*mmproj/);
  assert.equal(failed(error)!.detail, error);
});

test('hosted models without pictures say so in different ways', () => {
  for (const error of [
    'HTTP 404: {"error":{"message":"No endpoints found that support image input"}}',
    'HTTP 400: {"error":{"message":"messages[0].content must be a string"}}',
    'HTTP 400: unknown variant `image_url`, expected `text`',
    'HTTP 400: this model does not support images',
  ]) assert.match(failed(error, hosted)!.message, /cannot see pictures.*Pick one/, error);
});

test('a missing model is not mistaken for one that cannot see', () => {
  const request = { model: 'acme/vision-not-supported', serverUrl: '' };
  assert.match(failed('HTTP 404: no model acme/vision-not-supported', request)!.message, /does not know the model/);
});

test('keys, a server that is off, slow models, and anything else', () => {
  assert.match(failed("no API key found for model 'x'.\nfix: set $OPENROUTER_API_KEY", hosted)!.message, /no API key/);
  assert.match(failed('LLM request rejected — HTTP 401: invalid x-api-key', hosted)!.message, /not accepted/);
  assert.match(failed('LLM request failed after 2 attempts — [Errno 61] Connection refused')!.message, /Nothing answered at http/);
  assert.match(failed('LLM request failed after 2 attempts — timed out')!.message, /too long/);
  assert.equal(failed('HTTP 503: overloaded', hosted)!.message, 'The model did not answer the test picture.');
});
