import 'package:dio/dio.dart';
import 'package:mobile/environment/environment.dart';

final Dio dio = Dio(
  BaseOptions(
    baseUrl: apiHost,
    receiveDataWhenStatusError: true,
    validateStatus: (status) {
      return status != null && status < 500;
    },
    headers: {'Content-Type': 'application/json'},
  ),
);
