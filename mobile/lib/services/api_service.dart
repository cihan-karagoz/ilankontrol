import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:image_picker/image_picker.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../config/api_config.dart';
import '../models/models.dart';

class ApiService {
  static const String _userPrefKey = 'ilankontrol_mobile_user';
  static const String _historyPrefKey = 'ilankontrol_mobile_history';

  static Map<String, dynamic> _decodeJson(String body) {
    try {
      final parsed = jsonDecode(body);
      return parsed is Map<String, dynamic> ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  static Never _throwFromResponse(http.Response res) {
    final data = _decodeJson(utf8.decode(res.bodyBytes));
    final detail = (data['detail'] ?? data['error'] ?? 'Sunucu hatası (${res.statusCode})').toString();
    throw ApiException(
      detail,
      statusCode: res.statusCode,
      locked: data['locked'] == true || res.statusCode == 423,
      attemptsLeft: (data['attempts_left'] as num?)?.toInt(),
      remainingSeconds: (data['remaining_seconds'] as num?)?.toInt(),
    );
  }

  static Future<Map<String, dynamic>> checkHealth() async {
    try {
      final res = await http
          .get(Uri.parse('${ApiConfig.baseUrl}/api/v1/health'))
          .timeout(const Duration(seconds: 55));
      if (res.statusCode == 200) {
        return _decodeJson(utf8.decode(res.bodyBytes));
      }
      throw ApiException('Sunucu yanıt vermedi (${res.statusCode})');
    } on TimeoutException {
      throw ApiException('Sunucu uyanıyor olabilir (zaman aşımı). 5 saniye sonra tekrar deneyin.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException('Sunucuya ulaşılamıyor (${ApiConfig.baseUrl}).');
    }
  }

  static Future<UserModel> login(String email, String password) async {
    try {
      final res = await http
          .post(
            Uri.parse('${ApiConfig.baseUrl}/api/v1/auth/login'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'email': email.trim().toLowerCase(),
              'password': password,
            }),
          )
          .timeout(const Duration(seconds: 55));

      if (res.statusCode == 200) {
        final data = _decodeJson(utf8.decode(res.bodyBytes));
        final user = UserModel.fromAuthJson(data);
        await saveUser(user);
        return user;
      }
      _throwFromResponse(res);
    } on TimeoutException {
      throw ApiException('Sunucu yanıt vermedi. Bulut sunucu uyanıyor olabilir, lütfen tekrar deneyin.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException('Bağlantı hatası: Sunucuya erişilemedi.');
    }
  }

  static Future<Map<String, dynamic>> sendRegisterCode({
    required String fullName,
    required String email,
    required String password,
  }) async {
    try {
      final res = await http
          .post(
            Uri.parse('${ApiConfig.baseUrl}/api/v1/auth/send-code'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'full_name': fullName.trim(),
              'email': email.trim().toLowerCase(),
              'password': password,
            }),
          )
          .timeout(const Duration(seconds: 55));

      if (res.statusCode == 200) {
        return _decodeJson(utf8.decode(res.bodyBytes));
      }
      _throwFromResponse(res);
    } on TimeoutException {
      throw ApiException('E-posta gönderimi zaman aşımına uğradı. Tekrar deneyin.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException('Sunucuya bağlanılamadı.');
    }
  }

  static Future<UserModel> verifyRegisterCode({
    required String email,
    required String code,
  }) async {
    try {
      final res = await http
          .post(
            Uri.parse('${ApiConfig.baseUrl}/api/v1/auth/verify-code'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'email': email.trim().toLowerCase(),
              'code': code.trim(),
            }),
          )
          .timeout(const Duration(seconds: 55));

      if (res.statusCode == 200) {
        final data = _decodeJson(utf8.decode(res.bodyBytes));
        final user = UserModel.fromAuthJson(data);
        await saveUser(user);
        return user;
      }
      _throwFromResponse(res);
    } on TimeoutException {
      throw ApiException('Sunucu yanıt vermedi.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException('Bağlantı hatası oluştu.');
    }
  }

  static Future<Map<String, dynamic>> requestPasswordReset(String email) async {
    try {
      final res = await http
          .post(
            Uri.parse('${ApiConfig.baseUrl}/api/v1/auth/forgot-password'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'email': email.trim().toLowerCase()}),
          )
          .timeout(const Duration(seconds: 55));

      if (res.statusCode == 200) {
        return _decodeJson(utf8.decode(res.bodyBytes));
      }
      _throwFromResponse(res);
    } on TimeoutException {
      throw ApiException('Kod gönderimi zaman aşımına uğradı.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException('Sunucuya bağlanılamadı.');
    }
  }

  static Future<Map<String, dynamic>> verifyResetCode(String email, String code) async {
    try {
      final res = await http
          .post(
            Uri.parse('${ApiConfig.baseUrl}/api/v1/auth/verify-reset-code'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'email': email.trim().toLowerCase(),
              'code': code.trim(),
            }),
          )
          .timeout(const Duration(seconds: 55));

      if (res.statusCode == 200) {
        return _decodeJson(utf8.decode(res.bodyBytes));
      }
      _throwFromResponse(res);
    } on TimeoutException {
      throw ApiException('Sunucu yanıt vermedi.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException('Bağlantı hatası oluştu.');
    }
  }

  static Future<Map<String, dynamic>> resetPassword({
    required String email,
    required String code,
    required String newPassword,
  }) async {
    try {
      final res = await http
          .post(
            Uri.parse('${ApiConfig.baseUrl}/api/v1/auth/reset-password'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'email': email.trim().toLowerCase(),
              'code': code.trim(),
              'new_password': newPassword,
            }),
          )
          .timeout(const Duration(seconds: 55));

      if (res.statusCode == 200) {
        return _decodeJson(utf8.decode(res.bodyBytes));
      }
      _throwFromResponse(res);
    } on TimeoutException {
      throw ApiException('Sunucu yanıt vermedi.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException('Bağlantı hatası oluştu.');
    }
  }

  static Future<AnalysisResultModel> analyzeText(String text, {String? userId}) async {
    try {
      final res = await http
          .post(
            Uri.parse('${ApiConfig.baseUrl}/api/v1/analyze'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'text': text.trim(),
              if (userId != null && userId.isNotEmpty) 'user_id': userId,
            }),
          )
          .timeout(const Duration(seconds: 55));

      if (res.statusCode == 200) {
        final data = _decodeJson(utf8.decode(res.bodyBytes));
        final result = AnalysisResultModel.fromApiJson(data, text.trim());
        await addToHistory(result);
        return result;
      }
      _throwFromResponse(res);
    } on TimeoutException {
      throw ApiException('Analiz zaman aşımına uğradı.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException('Analiz sırasında sunucuya erişilemedi.');
    }
  }

  static Future<AnalysisResultModel> analyzeImage(XFile imageFile, {String? userId}) async {
    try {
      final uri = Uri.parse('${ApiConfig.baseUrl}/api/v1/analyze-image');
      final request = http.MultipartRequest('POST', uri);
      final bytes = await imageFile.readAsBytes();
      request.files.add(
        http.MultipartFile.fromBytes(
          'file',
          bytes,
          filename: imageFile.name.isNotEmpty ? imageFile.name : 'ilan_ekran.png',
        ),
      );
      if (userId != null && userId.isNotEmpty) {
        request.fields['user_id'] = userId;
      }

      final streamed = await request.send().timeout(const Duration(seconds: 55));
      final res = await http.Response.fromStream(streamed);
      if (res.statusCode == 200) {
        final data = _decodeJson(utf8.decode(res.bodyBytes));
        final result = AnalysisResultModel.fromApiJson(
          data,
          '[Ekran Görüntüsü: ${imageFile.name}]',
        );
        await addToHistory(result);
        return result;
      }
      _throwFromResponse(res);
    } on TimeoutException {
      throw ApiException('Görsel analizi zaman aşımına uğradı.');
    } catch (e) {
      if (e is ApiException) rethrow;
      throw ApiException('Görsel analiz sırasında sunucuya erişilemedi.');
    }
  }

  // --- Yerel Oturum & Geçmiş Yönetimi ---
  static Future<void> saveUser(UserModel user) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_userPrefKey, jsonEncode(user.toStorageJson()));
  }

  static Future<UserModel?> getSavedUser() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_userPrefKey);
    if (raw == null || raw.isEmpty) return null;
    try {
      return UserModel.fromStorageJson(jsonDecode(raw) as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_userPrefKey);
  }

  static Future<void> addToHistory(AnalysisResultModel item) async {
    final prefs = await SharedPreferences.getInstance();
    final current = await getHistory();
    final updated = [item, ...current].take(40).toList();
    await prefs.setString(
      _historyPrefKey,
      jsonEncode(updated.map((e) => e.toStorageJson()).toList()),
    );
  }

  static Future<List<AnalysisResultModel>> getHistory() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_historyPrefKey);
    if (raw == null || raw.isEmpty) return [];
    try {
      final list = jsonDecode(raw) as List<dynamic>;
      return list
          .whereType<Map<String, dynamic>>()
          .map(AnalysisResultModel.fromStorageJson)
          .toList();
    } catch (_) {
      return [];
    }
  }

  static Future<void> clearHistory() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_historyPrefKey);
  }
}
