import 'package:dio/dio.dart';
import 'package:localstorage/localstorage.dart';
import 'package:mobile/dio/dio.dart';
import 'package:mobile/models/users/users_model.dart';

class UsersService {
  Future<List<User>> getUsers() async {
    try {
      final response = await dio.get(
        '/users/users',
        options: Options(
          headers: {'Authorization': localStorage.getItem('token')},
        ),
      );
      final users = response.data as List<dynamic>;
      return users
          .map((user) => User(id: user['_id'], email: user['email']))
          .toList();
    } catch (e) {
      print(e);
      return [];
    }
  }
}
