import 'package:get/get.dart';
import 'package:mobile/models/tasks/tasks_model.dart';
import 'package:mobile/models/users/users_model.dart';
import 'package:mobile/services/tasks/tasks_service.dart';

class TaskController extends GetxController {
  TaskController({Task? task}) {
    if (task != null) {
      this.task.value = task;
    }
  }
  final task = Task().obs;

  //update task fields
  void updateTask({
    String? title,
    String? description,
    String? status,
    List<User>? users,
  }) {
    if (title != null) {
      task.update((val) {
        val?.title = title;
      });
    }
    if (description != null) {
      task.update((val) {
        val?.description = description;
      });
    }
    if (status != null) {
      task.update((val) {
        val?.status = status;
      });
    }
    if (users != null) {
      task.update((val) {
        val?.users = users;
      });
    }
  }
}

class ListTasksController extends GetxController {
  final tasks = <TaskController>[].obs;

  @override
  void onInit() {
    getTasks();
    super.onInit();
  }

  int _requestId = 0;

  Future<void> getTasks() async {
    final request = ++_requestId;
    try {
      final loaded = await TasksService().getTasks();
      if (isClosed || request != _requestId) return;
      tasks.value = loaded.map((task) => TaskController(task: task)).toList();
      update();
    } catch (_) {
      if (!isClosed && request == _requestId) {
        Get.snackbar('Error', 'Could not load tasks. Please try again.');
      }
    }
  }

  void addTask(Task task) {
    tasks.add(TaskController(task: task));
    update();
  }

  Future<void> updateTask(String taskId, Task updatedTask) async {
    if (await TasksService().updateTask(taskId, updatedTask)) await getTasks();
  }

  void updateTaskView(String taskId, Task updatedTask) {
    final taskIndex = tasks.indexWhere((task) => task.task.value.id == taskId);
    if (taskIndex == -1) return;
    tasks[taskIndex].updateTask(
      title: updatedTask.title,
      description: updatedTask.description,
      status: updatedTask.status,
      users: updatedTask.users,
    );
    update();
  }

  void removeTask(String taskId) {
    tasks.removeWhere((task) => task.task.value.id == taskId);
    update();
  }
}
