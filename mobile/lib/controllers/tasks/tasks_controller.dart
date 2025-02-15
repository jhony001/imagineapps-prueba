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

  Future<void> getTasks() async {
    final tasks = await TasksService().getTasks();
    this.tasks.value = tasks;
    update();
  }

  void addTask(Task task) {
    tasks.add(TaskController(task: task));
    update();
  }

  Future<void> updateTask(String taskId, Task updatedTask) async {
    final success = await TasksService().updateTask(taskId, updatedTask);
  }

  void updateTaskView(String taskId, Task updatedTask) {
    final taskIndex = tasks.indexWhere((task) => task.task.value.id == taskId);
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
