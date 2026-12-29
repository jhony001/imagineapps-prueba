import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:localstorage/localstorage.dart';
import 'package:mobile/dio/dio.dart';

class LoginService {
  Future<void> login(String email, String password) async {
    try {
      final response = await dio.post(
        '/auth/login',
        data: {'email': email, 'password': password},
      );
      if (response.statusCode == 401 || response.statusCode == 400) {
        Get.snackbar(
          "Ups!",
          "Email or password is incorrect",
          colorText: Colors.white,
          margin: const EdgeInsets.all(10),
        );

        return;
      }

      if (response.statusCode == 200) {
        final data = response.data;

        localStorage.setItem("id", data['id']);
        localStorage.setItem("email", data['email']);
        localStorage.setItem("token", data['token']);

        Get.offAllNamed('/home');
      }
    } catch (e) {
      Get.snackbar("Error", "Unable to connect to the server.");
    }
  }
}
