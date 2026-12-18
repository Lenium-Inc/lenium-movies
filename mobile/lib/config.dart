/// Build-time configuration for the Stream Vy mobile client.
///
/// The API origin is the unified media API (the FastAPI in the Streamvy_API
/// repo) that the web client also talks to. Override at build time without
/// touching this file:
///
///     flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000
///
/// (`10.0.2.2` is the Android emulator's alias for the host machine.)
library;

const String kDefaultApiOrigin = 'https://movie-api.streamvy.me';

const String kApiOrigin = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: kDefaultApiOrigin,
);

/// The MovieBox BFF used only to resolve the player domain (see PlayerScreen).
const String kPlayerDomainUrl =
    'https://h5-api.aoneroom.com/wefeed-h5api-bff/media-player/get-domain';

const String kFallbackPlayerDomain = 'https://mzfi.me';
