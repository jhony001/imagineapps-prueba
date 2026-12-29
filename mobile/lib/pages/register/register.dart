import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:get/get.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:mobile/controllers/register/register_controller.dart';
import 'package:mobile/services/register/register_service.dart';

class Register extends StatelessWidget {
  Register({super.key});

  RegisterController controller =
      Get.put(RegisterController(RegisterService()));

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Stack(
          // fit: StackFit.expand,
          children: <Widget>[
            Container(
              decoration: const BoxDecoration(
                image: DecorationImage(
                  image: AssetImage('assets/images/login_background.jpg'),
                  fit: BoxFit.cover,
                ),
              ),
            ),
            Container(
              color: Colors.black.withValues(alpha: 0.4),
            ),
            Positioned(
              top: Get.size.height * 0.2,
              left: 0,
              width: Get.size.width,
              height: Get.size.height * 0.5,
              child: Padding(
                padding: const EdgeInsets.all(20.0),
                child: ClipRRect(
                  child: BackdropFilter(
                    filter: ImageFilter.blur(sigmaX: 8.0, sigmaY: 8.0),
                    child: Container(
                      // margin: const EdgeInsets.all(20.0),
                      width: Get.size.width,
                      height: Get.size.height * 0.5,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(20.0),
                        color: Colors.black.withValues(alpha: 0.2),
                        border:
                            Border.all(color: Colors.white.withValues(alpha: 0.2)),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: <Widget>[
                          Text(
                            "TaskMagic",
                            style: GoogleFonts.acme(
                              color: Colors.white,
                              fontSize: 30.0,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 20.0),
                          Padding(
                            padding: const EdgeInsets.all(20.0),
                            child: TextField(
                              onChanged: controller.setEmail,
                              style: GoogleFonts.urbanist(
                                color: Colors.white,
                              ),
                              decoration: InputDecoration(
                                hintText: 'Email',
                                hintStyle: GoogleFonts.urbanist(
                                  color: Colors.white,
                                ),
                                prefixIcon: const Icon(
                                  Icons.email_outlined,
                                  color: Colors.white,
                                ),
                                enabledBorder: const OutlineInputBorder(
                                  borderSide: BorderSide(color: Colors.white),
                                ),
                                focusedBorder: const OutlineInputBorder(
                                  borderSide: BorderSide(color: Colors.white),
                                ),
                              ),
                            ),
                          ),
                          Padding(
                            padding: const EdgeInsets.all(20.0),
                            child: TextField(
                              onChanged: controller.setPassword,
                              style: GoogleFonts.urbanist(
                                color: Colors.white,
                              ),
                              obscureText: true,
                              decoration: InputDecoration(
                                hintText: 'Password',
                                hintStyle: GoogleFonts.urbanist(
                                  color: Colors.white,
                                ),
                                prefixIcon: const Icon(
                                  Icons.lock_outline,
                                  color: Colors.white,
                                ),
                                enabledBorder: const OutlineInputBorder(
                                  borderSide: BorderSide(color: Colors.white),
                                ),
                                focusedBorder: const OutlineInputBorder(
                                  borderSide: BorderSide(color: Colors.white),
                                ),
                              ),
                            ),
                          ),
                          Padding(
                            padding: const EdgeInsets.all(20.0),
                            child: ElevatedButton(
                              onPressed: _register,
                              child: Text(
                                'Create Account',
                                style: GoogleFonts.urbanist(
                                  color: Colors.black,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
            Positioned(
              top: Get.size.height - Get.size.height * 0.3,
              left: Get.size.width * 0.45,
              child: GestureDetector(
                onTap: () {
                  Get.offAllNamed('/login');
                },
                child: Text(
                  "Login",
                  style: GoogleFonts.urbanist(
                    color: Colors.white,
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            )
          ],
        ),
      ),
    );
  }

  bool _validateFields() {
    if (!GetUtils.isEmail(controller.email.value)) {
      Get.snackbar(
        'Error',
        'Invalid email',
        colorText: Colors.white,
        duration: const Duration(seconds: 2),
        margin: const EdgeInsets.all(8.0),
      );
      return false;
    }

    if (!GetUtils.isLengthBetween(controller.password.value, 8, 72)) {
      Get.snackbar(
        'Error',
        'Password must be between 8 and 72 characters',
        colorText: Colors.white,
        duration: const Duration(seconds: 2),
        margin: const EdgeInsets.all(8.0),
      );
      return false;
    }

    return true;
  }

  void _register() {
    if (_validateFields()) {
      controller.register();
    }
  }
}
