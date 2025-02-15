import 'package:get/get.dart';
import 'package:mobile/services/register/register_service.dart';

class RegisterController extends GetxController {
  final RegisterService _service;
  RegisterController(RegisterService service) : _service = service;

  final email = ''.obs;
  final password = ''.obs;

  void setEmail(String value) => email.value = value;
  void setPassword(String value) => password.value = value;

  void register() {
    _service.register(email.value, password.value);
  }
}
