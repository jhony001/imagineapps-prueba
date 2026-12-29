// Configure the server at compile time; no private LAN address is embedded.
const apiHost = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://127.0.0.1:3000',
);
const socketHost = String.fromEnvironment(
  'SOCKET_BASE_URL',
  defaultValue: apiHost,
);
