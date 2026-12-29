import 'package:flutter/material.dart';
import 'package:flutter_toggle_tab/flutter_toggle_tab.dart';
import 'package:get/get.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:localstorage/localstorage.dart';
import 'package:mobile/controllers/tasks/tasks_controller.dart';
import 'package:mobile/models/tasks/tasks_model.dart';
import 'package:mobile/models/users/users_model.dart';
import 'package:mobile/services/tasks/tasks_service.dart';
import 'package:mobile/services/users/users_service.dart';
import 'package:mobile/socket/socket.dart';
import 'package:modal_bottom_sheet/modal_bottom_sheet.dart';

class TabController extends GetxController {
  final tabIndex = 0.obs;

  void setTabIndex(int index) => tabIndex.value = index;
}

class Home extends StatelessWidget {
  Home({super.key}) {
    _attachSocketEvents();
    SocketService().connect();
  }

  final String? userEmail = localStorage.getItem('email');
  TabController tabController = Get.put(TabController());
  ListTasksController pendingTasksController = Get.put(ListTasksController());

  final tabs = [
    DataTab(title: 'Pending', icon: Icons.pending_actions),
    DataTab(title: 'Progress', icon: Icons.timelapse),
    DataTab(title: 'Done', icon: Icons.done),
  ];

  void _attachSocketEvents() {
    final socket = SocketService().getSocket();
    // Events invalidate local data; REST always enforces resource authorization.
    for (final event in [
      'connect', 'task-created', 'task-updated', 'task-deleted', 'task-status-updated'
    ]) {
      socket.off(event);
      socket.on(event, (_) {
        if (Get.isRegistered<ListTasksController>()) {
          Get.find<ListTasksController>().getTasks();
        }
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      resizeToAvoidBottomInset: false,
      body: SafeArea(
        child: Flex(
          direction: Axis.vertical,
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(
                horizontal: 20.0,
                vertical: 10.0,
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  CircleAvatar(
                    radius: 15.0,
                    backgroundColor: Colors.blue[200],
                    child: Text(
                      (userEmail?.isNotEmpty ?? false) ? userEmail![0].toUpperCase() : '?',
                      style: GoogleFonts.urbanist(
                        color: Colors.white,
                        fontSize: 20.0,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  Text(
                    "$userEmail",
                    style: GoogleFonts.aladin(
                      color: Colors.black54,
                      fontSize: 18.0,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  GestureDetector(
                    onTap: () {
                      SocketService().disconnect();
                      Get.delete<ListTasksController>(force: true);
                      Get.delete<TabController>(force: true);
                      localStorage.clear();

                      Get.offAllNamed('/login');
                    },
                    child: const Icon(Icons.logout, color: Colors.black54),
                  ),
                ],
              ),
            ),
            SizedBox(height: Get.size.height * 0.05),
            Obx(
              () => FlutterToggleTab(
                width: Get.size.width * .22,
                height: Get.size.height * 0.05,
                borderRadius: 30.0,
                selectedBackgroundColors: const [
                  Colors.blue,
                  Colors.blueAccent,
                ],
                selectedTextStyle: const TextStyle(
                  color: Colors.white,
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                ),
                unSelectedTextStyle: const TextStyle(
                  color: Colors.black87,
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                ),
                dataTabs: tabs,
                selectedLabelIndex: (index) {
                  tabController.setTabIndex(index);
                },
                selectedIndex: tabController.tabIndex.value,
                isScroll: false,
              ),
            ),
            SizedBox(height: Get.size.height * 0.05),
            Expanded(
              child: Obx(
                () => IndexedStack(
                  index: tabController.tabIndex.value,
                  children: const [
                    PendingTasks(),
                    ProgressTasks(),
                    DoneTasks(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          showCreateTaskBottomSheet(context);
        },
        backgroundColor: Colors.blue,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(100)),
        elevation: 1,
        child: const Icon(Icons.add, color: Colors.white),
      ),
    );
  }
}

class PendingTasks extends StatelessWidget {
  const PendingTasks({super.key});

  @override
  Widget build(BuildContext context) {
    return GetBuilder<ListTasksController>(
      builder: (controller) {
        final pendingTasks =
            controller.tasks
                .where((task) => task.task.value.status == 'pending')
                .toList();
        if (pendingTasks.isEmpty) {
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.inbox, size: 80, color: Colors.grey[300]),
                const SizedBox(height: 20),
                const Text(
                  'No pending tasks',
                  style: TextStyle(
                    fontSize: 18,
                    color: Colors.black54,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          );
        }
        return ListView.builder(
          itemCount: pendingTasks.length,
          itemBuilder: (context, index) {
            final task = pendingTasks[index];
            return GestureDetector(
              onTap: () => showTaskDetailsBottomSheet(context, task.task.value),
              child: Card(
                elevation: 1,
                color: Colors.white,
                margin: const EdgeInsets.symmetric(
                  vertical: 10,
                  horizontal: 15,
                ),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(15),
                ),
                child: ListTile(
                  contentPadding: const EdgeInsets.all(15),
                  leading: CircleAvatar(
                    backgroundColor: Colors.blue[200],
                    child: Text(
                      task.task.value.title?[0].toUpperCase() ?? "",
                      style: const TextStyle(color: Colors.white),
                    ),
                  ),
                  title: Text(
                    task.task.value.title ?? "",
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 18,
                    ),
                  ),
                  subtitle: Text(task.task.value.description ?? ""),
                  trailing: IconButton(
                    icon: Icon(
                      task.task.value.status == 'done'
                          ? Icons.check_circle
                          : task.task.value.status == 'progress'
                          ? Icons.timelapse
                          : Icons.pending,
                      color:
                          task.task.value.status == 'done'
                              ? Colors.green
                              : task.task.value.status == 'progress'
                              ? Colors.blue
                              : Colors.orange,
                    ),
                    onPressed: () {},
                  ),
                ),
              ),
            );
          },
        );
      },
    );
  }
}

class ProgressTasks extends StatelessWidget {
  const ProgressTasks({super.key});

  @override
  Widget build(BuildContext context) {
    return GetBuilder<ListTasksController>(
      builder: (controller) {
        final progressTasks =
            controller.tasks
                .where((task) => task.task.value.status == 'progress')
                .toList();
        if (progressTasks.isEmpty) {
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.inbox, size: 80, color: Colors.grey[300]),
                const SizedBox(height: 20),
                const Text(
                  'No progress tasks',
                  style: TextStyle(
                    fontSize: 18,
                    color: Colors.black54,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          );
        }
        return ListView.builder(
          itemCount: progressTasks.length,
          itemBuilder: (context, index) {
            final task = progressTasks[index];
            return GestureDetector(
              onTap: () => showTaskDetailsBottomSheet(context, task.task.value),
              child: Card(
                elevation: 1,
                color: Colors.white,
                margin: const EdgeInsets.symmetric(
                  vertical: 10,
                  horizontal: 15,
                ),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(15),
                ),
                child: ListTile(
                  contentPadding: const EdgeInsets.all(15),
                  leading: CircleAvatar(
                    backgroundColor: Colors.blue[200],
                    child: Text(
                      task.task.value.title?[0].toUpperCase() ?? "",
                      style: const TextStyle(color: Colors.white),
                    ),
                  ),
                  title: Text(
                    task.task.value.title ?? "",
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 18,
                    ),
                  ),
                  subtitle: Text(task.task.value.description ?? ""),
                  trailing: IconButton(
                    icon: Icon(
                      task.task.value.status == 'done'
                          ? Icons.check_circle
                          : task.task.value.status == 'progress'
                          ? Icons.timelapse
                          : Icons.pending,
                      color:
                          task.task.value.status == 'done'
                              ? Colors.green
                              : task.task.value.status == 'progress'
                              ? Colors.blue
                              : Colors.orange,
                    ),
                    onPressed: () {
                      // Add your onPressed code here!
                    },
                  ),
                ),
              ),
            );
          },
        );
      },
    );
  }
}

class DoneTasks extends StatelessWidget {
  const DoneTasks({super.key});

  @override
  Widget build(BuildContext context) {
    return GetBuilder<ListTasksController>(
      builder: (controller) {
        final doneTasks =
            controller.tasks
                .where((task) => task.task.value.status == 'done')
                .toList();
        if (doneTasks.isEmpty) {
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.inbox, size: 80, color: Colors.grey[300]),
                const SizedBox(height: 20),
                const Text(
                  'No done tasks',
                  style: TextStyle(
                    fontSize: 18,
                    color: Colors.black54,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          );
        }
        return ListView.builder(
          itemCount: doneTasks.length,
          itemBuilder: (context, index) {
            final task = doneTasks[index];
            return GestureDetector(
              onTap: () => showTaskDetailsBottomSheet(context, task.task.value),
              child: Card(
                elevation: 1,
                color: Colors.white,
                margin: const EdgeInsets.symmetric(
                  vertical: 10,
                  horizontal: 15,
                ),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(15),
                ),
                child: ListTile(
                  contentPadding: const EdgeInsets.all(15),
                  leading: CircleAvatar(
                    backgroundColor: Colors.blue[200],
                    child: Text(
                      task.task.value.title?[0].toUpperCase() ?? "",
                      style: const TextStyle(color: Colors.white),
                    ),
                  ),
                  title: Text(
                    task.task.value.title ?? "",
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 18,
                    ),
                  ),
                  subtitle: Text(task.task.value.description ?? ""),
                  trailing: IconButton(
                    icon: Icon(
                      task.task.value.status == 'done'
                          ? Icons.check_circle
                          : task.task.value.status == 'progress'
                          ? Icons.timelapse
                          : Icons.pending,
                      color:
                          task.task.value.status == 'done'
                              ? Colors.green
                              : task.task.value.status == 'progress'
                              ? Colors.blue
                              : Colors.orange,
                    ),
                    onPressed: () {
                      // Add your onPressed code here!
                    },
                  ),
                ),
              ),
            );
          },
        );
      },
    );
  }
}

void showTaskDetailsBottomSheet(BuildContext context, Task task) {
  TextEditingController titleController = TextEditingController(
    text: task.title,
  );
  TextEditingController descriptionController = TextEditingController(
    text: task.description,
  );

  TextEditingController statusController = TextEditingController(
    text: task.status,
  );

  Get.bottomSheet(
    SingleChildScrollView(
      child: Container(
        padding: const EdgeInsets.only(
          top: 20,
          left: 20,
          right: 20,
          bottom: 60,
        ),
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.only(
            topLeft: Radius.circular(20),
            topRight: Radius.circular(20),
          ),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Edit Task',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 20),
            TextField(
              controller: titleController,
              decoration: const InputDecoration(
                labelText: 'Title',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 20),
            TextField(
              controller: descriptionController,
              decoration: const InputDecoration(
                labelText: 'Description',
                border: OutlineInputBorder(),
              ),
              maxLines: 3,
            ),
            const SizedBox(height: 20),
            DropdownButtonFormField<String>(
              value: task.status,
              items:
                  ['pending', 'progress', 'done']
                      .map(
                        (status) => DropdownMenuItem(
                          value: status,
                          child: Text(status.capitalizeFirst!),
                        ),
                      )
                      .toList(),
              onChanged: (value) {
                statusController.text = value!;
              },
              decoration: const InputDecoration(
                labelText: 'Status',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                MaterialButton(
                  onPressed: () async {
                    final ok = await TasksService().deleteTask(task.id!);
                    if (!context.mounted) return;
                    if (ok) {
                      Get.find<ListTasksController>().getTasks();
                      Get.back();
                    } else {
                      Get.snackbar('Error', 'Could not delete task.');
                    }
                  },
                  color: Colors.red,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(100),
                  ),
                  padding: const EdgeInsets.symmetric(
                    vertical: 15,
                    horizontal: 30,
                  ),
                  elevation: 0,
                  child: const Text(
                    'Delete',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                MaterialButton(
                  onPressed: () async {
                    // Save the changes
                    final updatedTask = Task(
                      title: titleController.text,
                      description: descriptionController.text,
                      status: statusController.text,
                      users: task.users,
                    );
                    final ok = await TasksService().updateTask(task.id!, updatedTask);
                    if (!context.mounted) return;
                    if (ok) {
                      Get.find<ListTasksController>().getTasks();
                      Get.back();
                    } else {
                      Get.snackbar('Error', 'Could not update task.');
                    }
                  },
                  color: Colors.blue,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(100),
                  ),
                  padding: const EdgeInsets.symmetric(
                    vertical: 15,
                    horizontal: 30,
                  ),
                  elevation: 0,
                  child: const Text(
                    'Save',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    ),
  );
}

void showCreateTaskBottomSheet(BuildContext context) {
  TextEditingController titleController = TextEditingController();
  TextEditingController descriptionController = TextEditingController();
  TextEditingController statusController = TextEditingController(
    text: 'pending',
  );
  List<User> selectedUsers = [];
  List<String> selectedUserIds = [];

  final selectedUsersController = TextEditingController();

  void updateSelectedUsersText() {
    selectedUsersController.text = selectedUsers
        .map((user) => user.email)
        .join(', ');
  }

  Get.bottomSheet(
    SingleChildScrollView(
      child: Container(
        padding: const EdgeInsets.only(
          top: 20,
          left: 20,
          right: 20,
          bottom: 60,
        ),
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.only(
            topLeft: Radius.circular(20),
            topRight: Radius.circular(20),
          ),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text(
              'Create Task',
              style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 20),
            TextField(
              controller: titleController,
              decoration: const InputDecoration(
                labelText: 'Title',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 20),
            TextField(
              controller: descriptionController,
              decoration: const InputDecoration(
                labelText: 'Description',
                border: OutlineInputBorder(),
              ),
              maxLines: 3,
            ),
            const SizedBox(height: 20),
            DropdownButtonFormField<String>(
              value: 'pending',
              items:
                  ['pending', 'progress', 'done']
                      .map(
                        (status) => DropdownMenuItem(
                          value: status,
                          child: Text(status.capitalizeFirst!),
                        ),
                      )
                      .toList(),
              onChanged: (value) {
                statusController.text = value!;
              },
              decoration: const InputDecoration(
                labelText: 'Status',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 20),
            FutureBuilder<List<User>>(
              future: UsersService().getUsers(),
              builder: (context, snapshot) {
                if (!snapshot.hasData) {
                  return const CircularProgressIndicator();
                }
                final users = snapshot.data!;
                return Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    DropdownButtonFormField<User>(
                      items:
                          users
                              .map(
                                (user) => DropdownMenuItem(
                                  value: user,
                                  child: Text(user.email!),
                                ),
                              )
                              .toList(),
                      onChanged: (value) {
                        if (value != null && !selectedUsers.contains(value)) {
                          selectedUsers.add(value);
                          selectedUserIds.add(value.id!);
                          updateSelectedUsersText();
                        }
                      },
                      decoration: const InputDecoration(
                        labelText: 'Assign Users',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: selectedUsersController,
                      readOnly: true,
                      decoration: const InputDecoration(
                        labelText: 'Selected Users',
                        border: OutlineInputBorder(),
                      ),
                    ),
                  ],
                );
              },
            ),
            const SizedBox(height: 20),
            Wrap(
              children:
                  selectedUsers
                      .map(
                        (user) => Chip(
                          label: Text(user.email!),
                          onDeleted: () {
                            selectedUsers.remove(user);
                          },
                        ),
                      )
                      .toList(),
            ),
            const SizedBox(height: 20),
            MaterialButton(
              onPressed: () async {
                final newTask = Task(
                  title: titleController.text,
                  description: descriptionController.text,
                  status: statusController.text,
                  users: selectedUsers,
                );
                final ok = await TasksService().createTask(newTask);
                if (!context.mounted) return;
                if (ok) {
                  Get.find<ListTasksController>().getTasks();
                  Get.back();
                } else {
                  Get.snackbar('Error', 'Could not create task. Check the fields.');
                }
              },
              color: Colors.blue,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(100),
              ),
              padding: const EdgeInsets.symmetric(vertical: 15, horizontal: 30),
              elevation: 0,
              child: const Text(
                'Create',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
          ],
        ),
      ),
    ),
  );
}
