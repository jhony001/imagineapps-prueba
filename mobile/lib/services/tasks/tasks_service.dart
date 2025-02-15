import 'package:dio/dio.dart';
import 'package:localstorage/localstorage.dart';
import 'package:mobile/controllers/tasks/tasks_controller.dart';
import 'package:mobile/dio/dio.dart';
import 'package:mobile/models/tasks/tasks_model.dart';
import 'package:mobile/models/users/users_model.dart';

class TasksService {
  Future<List<TaskController>> getTasks() async {
    try {
      final response = await dio.get(
        '/tasks/tasks',
        options: Options(
          headers: {'Authorization': localStorage.getItem('token')},
        ),
      );
      final tasks = response.data as List<dynamic>;
      print(tasks);
      return tasks
          .map(
            (task) => TaskController(
              task: Task(
                id: task['_id'],
                title: task['title'],
                description: task['description'],
                status: task['status'],
                users:
                    (task['users'] as List)
                        .map(
                          (user) => User(id: user['_id'], email: user['email']),
                        )
                        .toList(),
              ),
            ),
          )
          .toList();
    } catch (e) {
      print(e);
      return [];
    }
  }

  Future<bool> updateTask(String taskId, Task updatedTask) async {
    print(updatedTask);
    print(taskId);
    try {
      final response = await dio.put(
        '/tasks/tasks/$taskId',
        data: {
          'title': updatedTask.title,
          'description': updatedTask.description,
          'status': updatedTask.status,
          'users':
              updatedTask.users
                  ?.map((user) => user.id)
                  .toList(), // only send user ids
        },
        options: Options(
          headers: {'Authorization': localStorage.getItem('token')},
        ),
      );
      return response.statusCode == 200;
    } catch (e) {
      print(e);
      return false;
    }
  }

  Future<bool> createTask(Task task) async {
    try {
      final response = await dio.post(
        '/tasks/tasks',
        data: {
          'title': task.title,
          'description': task.description,
          'status': task.status,
          'users':
              task.users?.map((user) => user.id).toList(), // only send user ids
        },
        options: Options(
          headers: {'Authorization': localStorage.getItem('token')},
        ),
      );
      return response.statusCode == 200;
    } catch (e) {
      print(e);
      return false;
    }
  }

  Future<bool> deleteTask(String taskId) async {
    try {
      final response = await dio.delete(
        '/tasks/tasks/$taskId',
        options: Options(
          headers: {'Authorization': localStorage.getItem('token')},
        ),
      );
      return response.statusCode == 200;
    } catch (e) {
      print(e);
      return false;
    }
  }
}
