const REAR_LABEL_RE = /(\b(back|rear|environment)\b|trasera|arrière|rück|posteriore|背面|後置)/i;
const FRONT_LABEL_RE = /(\b(front|user|facetime|selfie)\b|frontal|avant|vorder|anteriore|前面|前置)/i;
const SPECIALIZED_REAR_RE = /\b(telephoto|ultra\s*wide|macro|lidar|depth|triple)\b/i;
const STANDARD_REAR_RE = /\b(back|rear)\s+(dual\s+wide\s+)?camera\b/i;

export function inferFacingModeFromLabel(label) {
  const text = String(label || '').trim();
  if (!text) return null;
  if (REAR_LABEL_RE.test(text)) return 'environment';
  if (FRONT_LABEL_RE.test(text)) return 'user';
  return null;
}

export function isRearCameraTrack(track) {
  if (!track) return false;
  const mst = track.mediaStreamTrack ?? track;
  const settings = mst?.getSettings?.();
  if (settings?.facingMode === 'environment') return true;
  if (settings?.facingMode === 'user') return false;
  return inferFacingModeFromLabel(mst?.label) === 'environment';
}

export function pickOppositeCameraDevice(devices, activeDeviceId, activeTrack) {
  const list = Array.isArray(devices) ? devices : [];
  const currentFacing = isRearCameraTrack(activeTrack) ? 'environment' : 'user';
  const targetFacingMode = currentFacing === 'environment' ? 'user' : 'environment';

  const matching = list.filter((d) => inferFacingModeFromLabel(d?.label) === targetFacingMode);
  if (matching.length > 0) {
    if (targetFacingMode === 'environment') {
      const standardRear = matching.find((d) => STANDARD_REAR_RE.test(String(d?.label || '')))
        || matching.find((d) => !SPECIALIZED_REAR_RE.test(String(d?.label || '')));
      return { device: standardRear || matching[0], targetFacingMode };
    }
    return { device: matching[0], targetFacingMode };
  }

  if (list.length === 2 && activeDeviceId) {
    const other = list.find((d) => d?.deviceId && d.deviceId !== activeDeviceId);
    if (other) return { device: other, targetFacingMode };
  }

  return { device: null, targetFacingMode };
}

function buildRestartAttempts({ deviceId, targetFacing, resolution }) {
  const withRes = (base) => (resolution ? { ...base, resolution } : base);
  const attempts = [];
  if (deviceId) attempts.push(withRes({ deviceId: { exact: deviceId } }));
  if (targetFacing) {
    attempts.push(withRes({ facingMode: { exact: targetFacing } }));
    attempts.push(withRes({ facingMode: targetFacing }));
  }
  if (deviceId) attempts.push(withRes({ deviceId }));
  return attempts;
}

async function restartTrackWithFallbacks(videoTrack, attempts) {
  let lastErr = null;
  for (const opts of attempts) {
    try {
      await videoTrack.restartTrack(opts);
      return;
    } catch (err) {
      lastErr = err;
    }
  }
  if (lastErr) throw lastErr;
}

export async function switchRoomCamera({
  room,
  localParticipant,
  deviceId,
  deviceLabel,
  facingMode,
  resolution,
}) {
  if (!localParticipant) {
    throw new Error('localParticipant is required to switch camera');
  }

  const syncCaptureDefaults = (nextDeviceId, nextFacing) => {
    const defaults = room?.options?.videoCaptureDefaults;
    if (!defaults || typeof defaults !== 'object') return;
    if (nextDeviceId) {
      defaults.deviceId = { exact: nextDeviceId };
      delete defaults.facingMode;
    } else if (nextFacing) {
      defaults.facingMode = nextFacing;
      delete defaults.deviceId;
    }
  };

  const pub = localParticipant.getTrackPublication?.('camera');
  const videoTrack = pub?.videoTrack ?? pub?.track ?? null;
  const targetFacing = facingMode || inferFacingModeFromLabel(deviceLabel);

  const readTrackResult = (track) => {
    const settings = track?.mediaStreamTrack?.getSettings?.() || {};
    const resolvedDeviceId = settings.deviceId || deviceId || null;
    const resolvedFacing = settings.facingMode || targetFacing || null;
    syncCaptureDefaults(resolvedDeviceId, resolvedFacing);
    return {
      deviceId: resolvedDeviceId,
      facingMode: resolvedFacing,
      isRear: isRearCameraTrack(track),
    };
  };

  if (videoTrack && !pub?.isMuted && !videoTrack.isMuted) {
    const attempts = buildRestartAttempts({ deviceId, targetFacing, resolution });
    await restartTrackWithFallbacks(videoTrack, attempts);
    return readTrackResult(videoTrack);
  }

  if (videoTrack) {
    if (deviceId && typeof room?.switchActiveDevice === 'function') {
      try {
        if (videoTrack._constraints && typeof videoTrack._constraints === 'object') {
          delete videoTrack._constraints.facingMode;
        }
        await room.switchActiveDevice('videoinput', deviceId);
        await localParticipant.setCameraEnabled(true);
        return readTrackResult(videoTrack);
      } catch (err) {
        if (!targetFacing) throw err;
      }
    }

    await localParticipant.setCameraEnabled(true);
    const activePub = localParticipant.getTrackPublication?.('camera') || pub;
    const activeTrack = activePub?.videoTrack ?? activePub?.track ?? videoTrack;
    const attempts = buildRestartAttempts({ deviceId, targetFacing, resolution });
    if (attempts.length > 0) {
      await restartTrackWithFallbacks(activeTrack, attempts);
    }
    return readTrackResult(activeTrack);
  }

  const primaryOpts = {
    ...(deviceId
      ? { deviceId: { exact: deviceId } }
      : targetFacing
        ? { facingMode: targetFacing }
        : {}),
    ...(resolution ? { resolution } : {}),
  };

  try {
    await localParticipant.setCameraEnabled(true, primaryOpts);
  } catch (err) {
    if (!(deviceId && targetFacing)) throw err;
    await localParticipant.setCameraEnabled(true, {
      facingMode: targetFacing,
      ...(resolution ? { resolution } : {}),
    });
  }

  const createdPub = localParticipant.getTrackPublication?.('camera');
  const createdTrack = createdPub?.videoTrack ?? createdPub?.track ?? null;
  return readTrackResult(createdTrack);
}

export async function flipRoomCamera({
  room,
  localParticipant,
  cameraDevices,
  selectedCameraId,
  resolution,
}) {
  const pub = localParticipant?.getTrackPublication?.('camera');
  const videoTrack = pub?.videoTrack ?? pub?.track ?? null;
  const { device, targetFacingMode } = pickOppositeCameraDevice(
    cameraDevices,
    selectedCameraId,
    videoTrack,
  );
  return switchRoomCamera({
    room,
    localParticipant,
    deviceId: device?.deviceId,
    deviceLabel: device?.label,
    facingMode: targetFacingMode,
    resolution,
  });
}

export async function switchRoomMicrophone({ room, localParticipant, deviceId }) {
  if (!localParticipant) {
    throw new Error('localParticipant is required to switch microphone');
  }

  const pub = localParticipant.getTrackPublication?.('microphone');
  const audioTrack = pub?.audioTrack ?? pub?.track ?? null;

  if (audioTrack && !pub?.isMuted && !audioTrack.isMuted) {
    if (typeof room?.switchActiveDevice === 'function') {
      try {
        await room.switchActiveDevice('audioinput', deviceId, true);
      } catch {
        await room.switchActiveDevice('audioinput', deviceId, false);
      }
    } else {
      try {
        await audioTrack.restartTrack({ deviceId: { exact: deviceId } });
      } catch {
        await audioTrack.restartTrack({ deviceId });
      }
    }
  } else if (audioTrack) {
    if (typeof room?.switchActiveDevice === 'function') {
      await room.switchActiveDevice('audioinput', deviceId, true);
    }
    await localParticipant.setMicrophoneEnabled(true);
  } else {
    await localParticipant.setMicrophoneEnabled(true, {
      deviceId: { exact: deviceId },
    });
  }

  const settings = audioTrack?.mediaStreamTrack?.getSettings?.() || {};
  return { deviceId: settings.deviceId || deviceId || null };
}
