import 'package:dio/dio.dart';
import 'package:localstorage/localstorage.dart';
import 'package:mobile/dio/dio.dart';
import 'package:mobile/models/tasks/tasks_model.dart';

class TasksService {
  Options get _auth => Options(
    headers: {'Authorization': 'Bearer ${localStorage.getItem('token') ?? ''}'},
  );

  Future<List<Task>> getTasks() async {
    final response = await dio.get('/tasks', options: _auth);
    if (response.statusCode != 200 || response.data is! List) {
      throw StateError('Could not load tasks');
    }
    return (response.data as List)
        .map((item) => Task.fromJson(Map<String, dynamic>.from(item as Map)))
        .toList();
  }

  Future<bool> updateTask(String taskId, Task updatedTask) async {
    try {
      final response = await dio.put(
        '/tasks/$taskId', data: updatedTask.toPayload(), options: _auth,
      );
      return response.statusCode == 200;
    } on DioException {
      return false;
    }
  }

  Future<bool> createTask(Task task) async {
    try {
      final response = await dio.post('/tasks', data: task.toPayload(), options: _auth);
      return response.statusCode == 201;
    } on DioException {
      return false;
    }
  }

  Future<bool> deleteTask(String taskId) async {
    try {
      final response = await dio.delete('/tasks/$taskId', options: _auth);
      return response.statusCode == 200;
    } on DioException {
      return false;
    }
  }
}
