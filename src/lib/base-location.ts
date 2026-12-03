// A fixed UTC offset stays correct when browser time zone data lags behind a law change.
// Alberta stays on UTC-6 all year from 2026-11-01.
export const BASE_LOCATION = {
  name: "Calgary",
  province: "AB",
  latitude: 51.0447,
  longitude: -114.0719,
  utcOffsetHours: -6,
};
