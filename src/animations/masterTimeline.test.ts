import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCENE_CHAPTERS,
  evaluateMasterTimeline,
  getActiveScene,
  getGateOpenFactor,
} from './masterTimeline';

test('SCENE_CHAPTERS covers all 7 scenes contiguously from 0 to 1', () => {
  assert.equal(SCENE_CHAPTERS.length, 7);
  assert.equal(SCENE_CHAPTERS[0].start, 0);
  assert.equal(SCENE_CHAPTERS[6].end, 1);
  for (let i = 1; i < SCENE_CHAPTERS.length; i++) {
    assert.equal(SCENE_CHAPTERS[i].start, SCENE_CHAPTERS[i - 1].end);
  }
});

test('getGateOpenFactor keeps gate closed at entrance and fully open inside farm', () => {
  assert.equal(getGateOpenFactor(0), 0);
  assert.equal(getGateOpenFactor(0.08), 0);
  assert.ok(getGateOpenFactor(0.155) > 0.3 && getGateOpenFactor(0.155) < 0.7);
  assert.equal(getGateOpenFactor(0.25), 1);
});

test('evaluateMasterTimeline drives day-to-night-to-dawn in Scene 4 and lifts curd lid at dawn', () => {
  const entrance = evaluateMasterTimeline(0.02);
  const midnightCurd = evaluateMasterTimeline(0.525);
  const morningCurd = evaluateMasterTimeline(0.595);

  assert.equal(entrance.nightFactor, 0);
  assert.ok(midnightCurd.nightFactor > 0.9, 'Expected deep night mid Scene 4');
  assert.ok(midnightCurd.hearthGlow > 0.9, 'Expected warm diya/hearth glow at night');
  assert.ok(morningCurd.nightFactor < 0.05, 'Expected dawn return at end of Scene 4');
  assert.ok(morningCurd.curdLidLift > 0.9, 'Expected curd pot lid to lift in morning');
});

test('getActiveScene maps progress accurately across scenes', () => {
  assert.equal(getActiveScene(0.0).id, 'entrance');
  assert.equal(getActiveScene(0.22).id, 'herd');
  assert.equal(getActiveScene(0.38).id, 'milking');
  assert.equal(getActiveScene(0.52).id, 'curd');
  assert.equal(getActiveScene(0.67).id, 'butter');
  assert.equal(getActiveScene(0.81).id, 'ghee');
  assert.equal(getActiveScene(0.95).id, 'product');
});
