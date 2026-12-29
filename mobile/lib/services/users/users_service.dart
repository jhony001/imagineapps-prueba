import 'package:dio/dio.dart';
import 'package:localstorage/localstorage.dart';
import 'package:mobile/dio/dio.dart';
import 'package:mobile/models/users/users_model.dart';

class UsersService {
  Future<List<User>> getUsers() async {
    try {
      final response = await dio.get(
        '/users',
        options: Options(
          headers: {'Authorization': 'Bearer ${localStorage.getItem('token') ?? ''}'},
        ),
      );
      if (response.statusCode != 200 || response.data is! List) return [];
      return (response.data as List)
          .map((user) => User.fromJson(Map<String, dynamic>.from(user as Map)))
          .toList();
    } on DioException {
      return [];
    }
  }
}
