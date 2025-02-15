import 'package:mobile/models/users/users_model.dart';

class Task {
  String? id;
  String? title;
  String? description;
  String? status;
  List<User>? users;

  Task({this.id, this.title, this.description, this.status, this.users});
}
