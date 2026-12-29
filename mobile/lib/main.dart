import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:localstorage/localstorage.dart';
import 'package:mobile/pages/home/home.dart';
import 'package:mobile/pages/login/login.dart';
import 'package:mobile/pages/register/register.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await initLocalStorage();
  runApp(const Application());
}

class Application extends StatelessWidget {
  const Application({super.key});

  @override
  Widget build(BuildContext context) {
    return GetMaterialApp(
      getPages: [
        GetPage(
          name: '/',
          page: () {
            return localStorage.getItem('token') != null ? Home() : Login();
          },
        ),
        GetPage(
          name: '/home',
          page: () => localStorage.getItem('token') != null ? Home() : Login(),
        ),
        GetPage(
          name: '/login',
          page: () => Login(),
        ),
        GetPage(
          name: '/register',
          page: () => Register(),
        ),
      ],
    );
  }
}
