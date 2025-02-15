import 'package:get/get.dart';
import 'package:mobile/controllers/tasks/tasks_controller.dart';
import 'package:mobile/environment/environment.dart';
import 'package:mobile/models/tasks/tasks_model.dart';
import 'package:mobile/models/users/users_model.dart';
import 'package:socket_io_client/socket_io_client.dart' as IO;

class SocketService {
  static final SocketService _instance = SocketService._internal();
  late IO.Socket socket;

  factory SocketService() {
    return _instance;
  }

  SocketService._internal() {
    _initConfig();
  }

  IO.Socket getSocket() => socket;

  void _initConfig() {
    socket = IO.io(socketHost, <String, dynamic>{
      'transports': ['websocket'],
      'autoConnect': false,
    });

    socket.on('connect', (_) {
      print('Connected to socket server');
    });

    socket.on('disconnect', (_) {
      print('Disconnected from socket server');
    });

    // Add more event listeners as needed
  }

  void connect() {
    socket.connect();
  }

  void disconnect() {
    socket.disconnect();
  }
}
