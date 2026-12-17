import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../assets/three.module.js';
import {createLake} from '../assets/lake.js';

test('the lake follows every camera frame, including an off-center view', () => {
  const scene = new T.Scene();
  const lake = createLake(T, {width: 12, height: 4});
  scene.add(lake.group);
  lake.group.traverse(({geometry}) => {
    if (geometry?.morphAttributes.color) {
      // r180 only links the color morph shader with matching positions.
      assert.equal(geometry.morphAttributes.position?.length, geometry.morphAttributes.color.length);
    }
  });
  const camera = new T.PerspectiveCamera(34, 1, .095, 90);
  camera.setViewOffset(684, 276, -118, -35, 844, 390);
  const state = {growth:1, scatter:0, illumination:.14, aimX:.5, snow:0, dt:1/120, time:0};
  const previous = {};
  let target = previous, draws = 0;
  const renderer = {
    domElement: {width:1688, height:780},
    getRenderTarget: () => target,
    setRenderTarget: next => { target = next; },
    render(world, mirror) {
      draws++;
      assert.equal(world, scene);
      assert.notEqual(target, previous);
      assert.ok(camera.layers.isEnabled(1) && !camera.layers.isEnabled(2));
      assert.ok(mirror.layers.isEnabled(2) && !mirror.layers.isEnabled(1));
      // Points on the water plane must meet their reflected counterpart.
      const point = new T.Vector3(.4, -.20, 1.1);
      const a = point.clone().project(camera), b = point.project(mirror);
      assert.ok(Math.abs(a.x + b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6);
    }
  };
  lake.update(state, 0, renderer, scene, camera);
  assert.equal(draws, 0);
  for (let frame = 1; frame <= 120; frame++) {
    state.time += state.dt;
    const angle = frame * Math.PI / 60;
    camera.position.set(10 * Math.sin(angle), 1.5, 10 * Math.cos(angle));
    camera.lookAt(0, 2, 0);
    camera.updateMatrixWorld();
    lake.update(state, 1, renderer, scene, camera);
    assert.equal(draws, frame);
    assert.equal(target, previous);
  }
  renderer.render = () => { throw new Error('interrupted'); };
  assert.throws(() => lake.update(state, 1, renderer, scene, camera), /interrupted/);
  assert.equal(target, previous);
  assert.ok(lake.group.visible);
});
