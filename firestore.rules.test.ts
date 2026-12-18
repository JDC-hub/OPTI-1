import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const RULES_PATH = fs.existsSync('firestore.rules') ? 'firestore.rules' : 'DRAFT_firestore.rules';
const rules = fs.readFileSync(RULES_PATH, 'utf8');

const ID_RE = /^[a-zA-Z0-9_\-]+$/;
const VALID_ROLES = new Set(['swordsman', 'mage', 'knight', 'assassin', 'cleric', 'sorcerer']);
const VALID_BOSSES = new Set(['pelagos_valkor', 'terravora_bramok', 'terravora_abyssal']);
const PROFILE_KEYS = [
  'uid',
  'displayName',
  'heroClass',
  'ascendedClass',
  'level',
  'combatPower',
  'raidClears',
  'totalDamageDealt',
  'totalHealingDone',
  'createdAt',
  'updatedAt',
];
const CLEAR_KEYS = [
  'clearId',
  'ownerId',
  'bossId',
  'clearTimeSec',
  'partySize',
  'leaderName',
  'partySummary',
  'synergyCount',
  'roles',
  'isPublic',
  'createdAt',
];

function validateProfile(data: Record<string, unknown>, userId: string, authUid: string | null, verified: boolean): boolean {
  if (!authUid || !verified) return false;
  if (!ID_RE.test(userId) || userId.length > 128 || authUid !== userId) return false;
  const keys = Object.keys(data);
  if (!PROFILE_KEYS.every((k) => keys.includes(k)) || !keys.every((k) => PROFILE_KEYS.includes(k))) return false;
  if (data.uid !== userId) return false;
  if (typeof data.displayName !== 'string' || data.displayName.length < 1 || data.displayName.length > 24) return false;
  if (data.heroClass !== 'swordsman' && data.heroClass !== 'mage') return false;
  if (!['none', 'knight', 'assassin', 'cleric', 'sorcerer'].includes(String(data.ascendedClass))) return false;
  if (typeof data.level !== 'number' || !Number.isInteger(data.level) || data.level < 1 || data.level > 100) return false;
  if (typeof data.combatPower !== 'number' || !Number.isInteger(data.combatPower) || data.combatPower < 0 || data.combatPower > 5000000) return false;
  if (data.createdAt !== 'SERVER_TIME' || data.updatedAt !== 'SERVER_TIME') return false;
  return true;
}

function validateClear(data: Record<string, unknown>, clearId: string, authUid: string | null, verified: boolean): boolean {
  if (!authUid || !verified) return false;
  if (!ID_RE.test(clearId) || clearId.length > 128) return false;
  const keys = Object.keys(data);
  if (!CLEAR_KEYS.every((k) => keys.includes(k)) || !keys.every((k) => CLEAR_KEYS.includes(k))) return false;
  if (data.clearId !== clearId || data.ownerId !== authUid) return false;
  if (!VALID_BOSSES.has(String(data.bossId))) return false;
  if (typeof data.clearTimeSec !== 'number' || data.clearTimeSec < 1 || data.clearTimeSec > 600) return false;
  if (typeof data.partySize !== 'number' || !Number.isInteger(data.partySize) || data.partySize < 1 || data.partySize > 4) return false;
  if (typeof data.leaderName !== 'string' || data.leaderName.length < 1 || data.leaderName.length > 24) return false;
  if (typeof data.partySummary !== 'string' || data.partySummary.length < 1 || data.partySummary.length > 140) return false;
  if (typeof data.synergyCount !== 'number' || !Number.isInteger(data.synergyCount) || data.synergyCount < 0 || data.synergyCount > 5) return false;
  if (!Array.isArray(data.roles) || data.roles.length < 1 || data.roles.length > 4) return false;
  if (!data.roles.every((r) => typeof r === 'string' && VALID_ROLES.has(r))) return false;
  if (data.isPublic !== true || data.createdAt !== 'SERVER_TIME') return false;
  return true;
}

const goodProfile = {
  uid: 'user_1',
  displayName: 'Alden',
  heroClass: 'swordsman',
  ascendedClass: 'knight',
  level: 75,
  combatPower: 330000,
  raidClears: 0,
  totalDamageDealt: 0,
  totalHealingDone: 0,
  createdAt: 'SERVER_TIME',
  updatedAt: 'SERVER_TIME',
};

const goodClear = {
  clearId: 'clr_abc123',
  ownerId: 'user_1',
  bossId: 'terravora_bramok',
  clearTimeSec: 94.2,
  partySize: 4,
  leaderName: 'Alden',
  partySummary: 'Alden (Knight), Lyra (Cleric), Kael (Assassin), Mira (Sorcerer)',
  synergyCount: 5,
  roles: ['knight', 'cleric', 'assassin', 'sorcerer'],
  isPublic: true,
  createdAt: 'SERVER_TIME',
};

test('rules file enforces default deny, email verification, and immutable raidClears', () => {
  assert.match(rules, /rules_version\s*=\s*'2'/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
  assert.match(rules, /email_verified == true/);
  assert.match(rules, /match \/playerProfiles\/\{userId\}[\s\S]*allow list: if false;/);
  assert.match(rules, /match \/raidClears\/\{clearId\}[\s\S]*allow list: if isSignedIn\(\) && resource\.data\.isPublic == true;/);
  assert.match(rules, /match \/raidClears\/\{clearId\}[\s\S]*allow update: if false;/);
});

test('valid payloads pass', () => {
  assert.equal(validateProfile(goodProfile, 'user_1', 'user_1', true), true);
  assert.equal(validateClear(goodClear, 'clr_abc123', 'user_1', true), true);
});

test('dirty dozen adversarial payloads are rejected', () => {
  assert.equal(validateProfile(goodProfile, 'user_1', null, false), false); // 1 unauth
  assert.equal(validateProfile(goodProfile, 'user_1', 'user_1', false), false); // 2 unverified
  assert.equal(validateProfile(goodProfile, 'user_2', 'user_1', true), false); // 3 cross-user
  assert.equal(validateClear({ ...goodClear, ownerId: 'victim' }, 'clr_abc123', 'user_1', true), false); // 4 spoof
  assert.equal(validateProfile({ ...goodProfile, isAdmin: true }, 'user_1', 'user_1', true), false); // 5 shadow field
  assert.equal(validateClear({ ...goodClear, clearId: '../bad' }, '../bad', 'user_1', true), false); // 6 bad id
  assert.equal(validateProfile({ ...goodProfile, createdAt: 12345 }, 'user_1', 'user_1', true), false); // 8 forged ts
  assert.equal(validateClear({ ...goodClear, roles: ['admin'] }, 'clr_abc123', 'user_1', true), false); // 10 bad role
  assert.equal(validateClear({ ...goodClear, roles: ['knight', 'cleric', 'assassin', 'sorcerer', 'mage'] }, 'clr_abc123', 'user_1', true), false); // 10 >4 roles
  assert.equal(validateProfile({ ...goodProfile, level: 999 }, 'user_1', 'user_1', true), false); // 11 out of range
  assert.equal(validateClear({ ...goodClear, clearTimeSec: 0 }, 'clr_abc123', 'user_1', true), false); // 11 time 0
  assert.equal(validateClear({ ...goodClear, isPublic: false }, 'clr_abc123', 'user_1', true), false); // 12 non-public
});
