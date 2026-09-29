export type LocationErrorCode =
  | 'PERMISSION_DENIED'
  | 'POSITION_UNAVAILABLE'
  | 'TIMEOUT'
  | 'NOT_SUPPORTED';

export class DeviceLocationError extends Error {
  code: LocationErrorCode;

  constructor(message: string, code: LocationErrorCode) {
    super(message);
    this.name = 'DeviceLocationError';
    this.code = code;
  }
}

export interface DeviceCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export async function getDeviceLocation(
  options: PositionOptions = {
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 0,
  }
): Promise<DeviceCoordinates> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    throw new DeviceLocationError(
      'Device location is not supported by your browser or device.',
      'NOT_SUPPORTED'
    );
  }

  return new Promise<DeviceCoordinates>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        });
      },
      (err) => {
        let code: LocationErrorCode = 'POSITION_UNAVAILABLE';
        let msg = 'Failed to acquire device location.';

        switch (err.code) {
          case err.PERMISSION_DENIED:
            code = 'PERMISSION_DENIED';
            msg = 'Device location permission is required to submit a health report.';
            break;
          case err.POSITION_UNAVAILABLE:
            code = 'POSITION_UNAVAILABLE';
            msg = 'Location services are turned off. Please enable location services and try again.';
            break;
          case err.TIMEOUT:
            code = 'TIMEOUT';
            msg = 'Location request timed out. Please check your GPS signal and try again.';
            break;
          default:
            code = 'POSITION_UNAVAILABLE';
            msg = err.message || 'Unable to determine device location.';
        }

        reject(new DeviceLocationError(msg, code));
      },
      options
    );
  });
}
