import 'package:flutter/material.dart';
import 'screens/web_app_shell.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const IlanKontrolApp());
}

class IlanKontrolApp extends StatelessWidget {
  const IlanKontrolApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'İlanKontrol',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF000000),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF10B981),
          secondary: Color(0xFF06B6D4),
          surface: Color(0xFF0F0F12),
        ),
        useMaterial3: true,
      ),
      home: const WebAppShell(),
    );
  }
}
