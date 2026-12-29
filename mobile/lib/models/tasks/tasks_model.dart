import 'package:mobile/models/users/users_model.dart';

class Task {
  String? id;
  String? title;
  String? description;
  String? status;
  List<User>? users;

  Task({this.id, this.title, this.description, this.status, this.users});

  factory Task.fromJson(Map<String, dynamic> json) => Task(
    id: json['_id'] as String?,
    title: json['title'] as String?,
    description: json['description'] as String?,
    status: json['status'] as String?,
    users: (json['users'] as List<dynamic>? ?? [])
        .map((user) => User.fromJson(Map<String, dynamic>.from(user as Map)))
        .toList(),
  );

  Map<String, dynamic> toPayload() => {
    'title': title,
    'description': description,
    'status': status,
    'users': (users ?? []).map((user) => user.id).whereType<String>().toList(),
  };
}
