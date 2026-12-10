import assert from 'node:assert/strict';
import { allowedIps } from './allow.ts';

const fake = async (n: string) => (n === 'home.example.com' ? ['203.0.113.7'] : []);
assert.deepEqual(await allowedIps('', fake), []);
assert.deepEqual(await allowedIps('198.51.100.1, home.example.com', fake), ['198.51.100.1', '203.0.113.7']);
assert.deepEqual(await allowedIps('2001:db8::1,missing.example.com', fake), ['2001:db8::1']);
console.log('allowlist ok');
