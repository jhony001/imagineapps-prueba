import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/models/tasks/tasks_model.dart';
import 'package:mobile/models/users/users_model.dart';

void main() {
  test('parses tasks and their safe user projections from the API', () {
    final task = Task.fromJson({
      '_id': 'task-id',
      'title': 'Test',
      'description': 'Example',
      'status': 'pending',
      'users': [{'_id': 'user-id', 'email': 'example@example.test'}],
    });
    expect(task.id, 'task-id');
    expect(task.users!.single.id, 'user-id');
    expect(task.users!.single.email, 'example@example.test');
  });

  test('outbound payload contains only task fields and assigned user ids', () {
    final task = Task(
      id: 'local-id',
      title: 'Test',
      description: 'Example',
      status: 'done',
      users: [User(id: 'user-id', email: 'example@example.test')],
    );
    expect(task.toPayload(), {
      'title': 'Test',
      'description': 'Example',
      'status': 'done',
      'users': ['user-id'],
    });
  });

  test('legacy tasks without assigned users parse into an empty list', () {
    final task = Task.fromJson({'_id': 'task-id', 'title': 'Legacy'});
    expect(task.users, isEmpty);
    expect(task.toPayload()['users'], isEmpty);
  });
}
