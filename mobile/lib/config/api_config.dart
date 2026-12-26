import 'package:shared_preferences/shared_preferences.dart';

class ApiConfig {
  static const String defaultBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://ilankontrol-api.onrender.com',
  );
  static const String _prefKey = 'ilankontrol_server_url';

  static String _currentBaseUrl = defaultBaseUrl;

  static String get baseUrl => _currentBaseUrl;

  static Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getString(_prefKey);
    if (saved != null && saved.trim().isNotEmpty) {
      final normalized = _normalize(saved);
      // Eski yerel ETÜ IP kayıtlıysa yeni sabit Render bulut adresine otomatik geçir
      if (normalized == 'http://10.0.10.175:8000') {
        _currentBaseUrl = defaultBaseUrl;
        await prefs.setString(_prefKey, defaultBaseUrl);
      } else {
        _currentBaseUrl = normalized;
      }
    }
  }

  static Future<void> setBaseUrl(String url) async {
    final normalized = _normalize(url);
    _currentBaseUrl = normalized;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_prefKey, normalized);
  }

  static String _normalize(String url) {
    var clean = url.trim();
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = 'http://$clean';
    }
    while (clean.endsWith('/')) {
      clean = clean.substring(0, clean.length - 1);
    }
    return clean;
  }
}
