import test from 'node:test';
import assert from 'node:assert/strict';
import {
  inferFacingModeFromLabel,
  isRearCameraTrack,
  pickOppositeCameraDevice,
  switchRoomCamera,
  flipRoomCamera,
  switchRoomMicrophone,
} from './cameraSwitch.js';

function makeTrack({ deviceId = 'front-1', label = 'Front Camera', facingMode = 'user', muted = false } = {}) {
  const calls = { restartTrack: [] };
  let currentSettings = { deviceId, facingMode };
  let currentLabel = label;

  const track = {
    isMuted: muted,
    _constraints: { deviceId: { exact: deviceId }, facingMode },
    mediaStreamTrack: {
      get label() {
        return currentLabel;
      },
      getSettings: () => ({ ...currentSettings }),
    },
    async restartTrack(opts) {
      calls.restartTrack.push(opts);
      const nextFacing = opts.facingMode?.exact ?? opts.facingMode;
      const nextDev = opts.deviceId?.exact ?? opts.deviceId;
      if (nextFacing) {
        currentSettings = {
          deviceId: nextDev || (nextFacing === 'environment' ? 'back-1' : 'front-1'),
          facingMode: nextFacing,
        };
        currentLabel = nextFacing === 'environment' ? 'Back Camera' : 'Front Camera';
      } else if (nextDev) {
        currentSettings = {
          deviceId: nextDev,
          facingMode: nextDev.includes('back') ? 'environment' : 'user',
        };
        currentLabel = nextDev.includes('back') ? 'Back Camera' : 'Front Camera';
      }
    },
  };
  return { track, calls };
}

test('inferFacingModeFromLabel recognizes iPhone and localized camera labels', () => {
  assert.equal(inferFacingModeFromLabel('Back Camera'), 'environment');
  assert.equal(inferFacingModeFromLabel('Back Dual Wide Camera'), 'environment');
  assert.equal(inferFacingModeFromLabel('Cámara trasera'), 'environment');
  assert.equal(inferFacingModeFromLabel('Front Camera'), 'user');
  assert.equal(inferFacingModeFromLabel('FaceTime HD Camera'), 'user');
  assert.equal(inferFacingModeFromLabel('USB Webcam'), null);
});

test('isRearCameraTrack prefers MediaStreamTrack.getSettings().facingMode and falls back to label', () => {
  assert.equal(isRearCameraTrack({ mediaStreamTrack: { getSettings: () => ({ facingMode: 'environment' }), label: 'Camera' } }), true);
  assert.equal(isRearCameraTrack({ mediaStreamTrack: { getSettings: () => ({ facingMode: 'user' }), label: 'Back Camera' } }), false);
  assert.equal(isRearCameraTrack({ mediaStreamTrack: { getSettings: () => ({}), label: 'Back Triple Camera' } }), true);
  assert.equal(isRearCameraTrack(null), false);
});

test('pickOppositeCameraDevice prefers standard Back Camera over telephoto/ultra-wide and toggles back to front', () => {
  const devices = [
    { deviceId: 'front-1', label: 'Front Camera' },
    { deviceId: 'ultra-1', label: 'Back Ultra Wide Camera' },
    { deviceId: 'tele-1', label: 'Back Telephoto Camera' },
    { deviceId: 'back-main', label: 'Back Dual Wide Camera' },
  ];

  const frontTrack = { mediaStreamTrack: { getSettings: () => ({ facingMode: 'user', deviceId: 'front-1' }), label: 'Front Camera' } };
  const toBack = pickOppositeCameraDevice(devices, 'front-1', frontTrack);
  assert.equal(toBack.targetFacingMode, 'environment');
  assert.equal(toBack.device?.deviceId, 'back-main');

  const backTrack = { mediaStreamTrack: { getSettings: () => ({ facingMode: 'environment', deviceId: 'back-main' }), label: 'Back Dual Wide Camera' } };
  const toFront = pickOppositeCameraDevice(devices, 'back-main', backTrack);
  assert.equal(toFront.targetFacingMode, 'user');
  assert.equal(toFront.device?.deviceId, 'front-1');
});

test('switchRoomCamera restarts active track in place without calling setCameraEnabled(false) and updates capture defaults', async () => {
  const { track, calls } = makeTrack({ deviceId: 'front-1', label: 'Front Camera', facingMode: 'user' });
  const setCameraCalls = [];
  const room = { options: { videoCaptureDefaults: { deviceId: { exact: 'front-1' }, facingMode: 'user' } } };
  const localParticipant = {
    getTrackPublication: (src) => (src === 'camera' ? { isMuted: false, videoTrack: track, track } : null),
    setCameraEnabled: async (...args) => { setCameraCalls.push(args); },
  };
  const resolution = { width: 1280, height: 720, frameRate: 30 };

  const res = await switchRoomCamera({
    room,
    localParticipant,
    deviceId: 'back-1',
    deviceLabel: 'Back Camera',
    resolution,
  });

  assert.equal(setCameraCalls.length, 0);
  assert.deepEqual(calls.restartTrack, [{ deviceId: { exact: 'back-1' }, resolution }]);
  assert.deepEqual(room.options.videoCaptureDefaults, { deviceId: { exact: 'back-1' } });
  assert.equal(res.isRear, true);
  assert.equal(res.deviceId, 'back-1');
});

test('switchRoomCamera falls back to facingMode exact when exact deviceId throws OverconstrainedError', async () => {
  const { track, calls } = makeTrack({ deviceId: 'front-1', label: 'Front Camera', facingMode: 'user' });
  const origRestart = track.restartTrack.bind(track);
  track.restartTrack = async (opts) => {
    if (opts.deviceId?.exact) {
      calls.restartTrack.push(opts);
      const err = new Error('OverconstrainedError');
      err.name = 'OverconstrainedError';
      throw err;
    }
    return origRestart(opts);
  };
  const room = { options: { videoCaptureDefaults: {} } };
  const localParticipant = {
    getTrackPublication: () => ({ isMuted: false, videoTrack: track, track }),
    setCameraEnabled: async () => {},
  };

  const res = await switchRoomCamera({
    room,
    localParticipant,
    deviceId: 'stale-back-id',
    deviceLabel: 'Back Camera',
    resolution: { width: 1280, height: 720, frameRate: 30 },
  });

  assert.equal(calls.restartTrack.length, 2);
  assert.deepEqual(calls.restartTrack[1].facingMode, { exact: 'environment' });
  assert.equal(res.isRear, true);
});

test('switchRoomCamera on muted track calls room.switchActiveDevice then setCameraEnabled(true)', async () => {
  const { track } = makeTrack({ deviceId: 'front-1', label: 'Front Camera', facingMode: 'user', muted: true });
  const events = [];
  const room = {
    options: { videoCaptureDefaults: {} },
    switchActiveDevice: async (kind, devId) => {
      events.push(['switchActiveDevice', kind, devId]);
    },
  };
  const localParticipant = {
    getTrackPublication: () => ({ isMuted: true, videoTrack: track, track }),
    setCameraEnabled: async (enabled) => {
      events.push(['setCameraEnabled', enabled]);
      track.isMuted = !enabled;
    },
  };

  await switchRoomCamera({
    room,
    localParticipant,
    deviceId: 'back-1',
    deviceLabel: 'Back Camera',
  });

  assert.deepEqual(events, [
    ['switchActiveDevice', 'videoinput', 'back-1'],
    ['setCameraEnabled', true],
  ]);
  assert.equal('facingMode' in track._constraints, false);
});

test('switchRoomCamera on unpublished track enables camera with requested deviceId and resolution', async () => {
  const { track } = makeTrack({ deviceId: 'back-1', label: 'Back Camera', facingMode: 'environment' });
  let published = false;
  const setCameraCalls = [];
  const localParticipant = {
    getTrackPublication: () => (published ? { isMuted: false, videoTrack: track, track } : null),
    setCameraEnabled: async (enabled, opts) => {
      setCameraCalls.push([enabled, opts]);
      published = true;
    },
  };
  const resolution = { width: 1280, height: 720, frameRate: 30 };

  const res = await switchRoomCamera({
    room: { options: { videoCaptureDefaults: {} } },
    localParticipant,
    deviceId: 'back-1',
    deviceLabel: 'Back Camera',
    resolution,
  });

  assert.deepEqual(setCameraCalls, [[true, { deviceId: { exact: 'back-1' }, resolution }]]);
  assert.equal(res.isRear, true);
});

test('flipRoomCamera works both with 2+ enumerated cameras and with only 1 camera via facingMode fallback', async () => {
  const { track, calls } = makeTrack({ deviceId: 'front-1', label: 'Front Camera', facingMode: 'user' });
  const localParticipant = {
    getTrackPublication: () => ({ isMuted: false, videoTrack: track, track }),
    setCameraEnabled: async () => {},
  };
  const room = { options: { videoCaptureDefaults: {} } };

  const resSingle = await flipRoomCamera({
    room,
    localParticipant,
    cameraDevices: [{ deviceId: 'front-1', label: 'Camera' }],
    selectedCameraId: 'front-1',
  });
  assert.deepEqual(calls.restartTrack[0], { facingMode: { exact: 'environment' } });
  assert.equal(resSingle.isRear, true);

  const resMulti = await flipRoomCamera({
    room,
    localParticipant,
    cameraDevices: [
      { deviceId: 'front-1', label: 'Front Camera' },
      { deviceId: 'back-1', label: 'Back Camera' },
    ],
    selectedCameraId: 'back-1',
  });
  assert.deepEqual(calls.restartTrack[1], { deviceId: { exact: 'front-1' } });
  assert.equal(resMulti.isRear, false);
});

test('switchRoomMicrophone uses room.switchActiveDevice instead of mute/unmute', async () => {
  const events = [];
  const audioTrack = {
    isMuted: false,
    mediaStreamTrack: { getSettings: () => ({ deviceId: 'mic-2' }) },
  };
  const room = {
    switchActiveDevice: async (kind, id, exact) => {
      events.push(['switchActiveDevice', kind, id, exact]);
    },
  };
  const localParticipant = {
    getTrackPublication: () => ({ isMuted: false, audioTrack, track: audioTrack }),
    setMicrophoneEnabled: async (...args) => {
      events.push(['setMicrophoneEnabled', ...args]);
    },
  };

  const res = await switchRoomMicrophone({ room, localParticipant, deviceId: 'mic-2' });
  assert.deepEqual(events, [['switchActiveDevice', 'audioinput', 'mic-2', true]]);
  assert.equal(res.deviceId, 'mic-2');
});
