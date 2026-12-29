import 'package:localstorage/localstorage.dart';
import 'package:mobile/environment/environment.dart';
import 'package:socket_io_client/socket_io_client.dart' as IO;

class SocketService {
  static final SocketService _instance = SocketService._internal();
  IO.Socket? _socket;
  String? _token;

  factory SocketService() => _instance;
  SocketService._internal();

  IO.Socket getSocket() {
    final token = localStorage.getItem('token');
    if (token == null || token.isEmpty) {
      throw StateError('A session is required to connect');
    }
    if (_socket == null || _token != token) {
      _socket?.dispose();
      _token = token;
      _socket = IO.io(socketHost, <String, dynamic>{
        'transports': ['websocket'],
        'autoConnect': false,
        'forceNew': true,
        'auth': {'token': token},
      });
    }
    return _socket!;
  }

  void connect() => getSocket().connect();

  void disconnect() {
    _socket?.dispose();
    _socket = null;
    _token = null;
  }
}
