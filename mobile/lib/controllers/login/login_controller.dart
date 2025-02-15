import 'package:get/get.dart';
import 'package:mobile/services/login/login_service.dart';

class LoginController extends GetxController {
  final LoginService _service;
  LoginController(LoginService service) : _service = service;

  final email = ''.obs;
  final password = ''.obs;

  void setEmail(String value) => email.value = value;
  void setPassword(String value) => password.value = value;

  void login() {
    _service.login(email.value, password.value);
  }
}
