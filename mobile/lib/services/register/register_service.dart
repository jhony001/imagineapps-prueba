import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:localstorage/localstorage.dart';
import 'package:mobile/dio/dio.dart';

class RegisterService {
  Future<void> register(String email, String password) async {
    try {
      final response = await dio.post(
        '/auth/register',
        data: {'email': email, 'password': password},
      );
      if (response.statusCode == 400 || response.statusCode == 409) {
        Get.snackbar(
          "Ups!",
          "Something went wrong, please try again",
          colorText: Colors.white,
          margin: const EdgeInsets.all(10),
        );

        return;
      }

      if (response.statusCode == 201) {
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
