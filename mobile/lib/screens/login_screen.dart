import 'dart:async';
import 'package:flutter/material.dart';
import '../config/api_config.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import 'forgot_password_screen.dart';
import 'home_shell.dart';
import 'register_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();

  bool _obscurePassword = true;
  bool _isLoading = false;
  String? _error;
  int? _attemptsLeft;
  int _lockRemainingSeconds = 0;
  Timer? _lockTimer;

  bool get _isLocked => _lockRemainingSeconds > 0;

  @override
  void dispose() {
    _lockTimer?.cancel();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  void _startLockTimer(int seconds) {
    _lockTimer?.cancel();
    setState(() => _lockRemainingSeconds = seconds);
    _lockTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) {
        timer.cancel();
        return;
      }
      if (_lockRemainingSeconds <= 1) {
        timer.cancel();
        setState(() {
          _lockRemainingSeconds = 0;
          _attemptsLeft = null;
          _error = null;
        });
      } else {
        setState(() => _lockRemainingSeconds -= 1);
      }
    });
  }

  String _formatTime(int sec) {
    final m = (sec ~/ 60).toString().padLeft(2, '0');
    final s = (sec % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  Future<void> _handleLogin() async {
    if (_isLocked) return;
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final user = await ApiService.login(_emailCtrl.text, _passCtrl.text);
      if (!mounted) return;
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => HomeShell(user: user)),
      );
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.message;
        if (e.attemptsLeft != null) _attemptsLeft = e.attemptsLeft;
      });
      if (e.locked) {
        _passCtrl.clear();
        _startLockTimer(e.remainingSeconds ?? 900);
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _showServerDialog() async {
    final urlCtrl = TextEditingController(text: ApiConfig.baseUrl);
    String? testStatus;
    bool testing = false;

    await showDialog(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          backgroundColor: const Color(0xFF121216),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
            side: const BorderSide(color: Color(0xFF27272A)),
          ),
          title: const Row(
            children: [
              Icon(Icons.dns_rounded, color: Color(0xFF10B981), size: 20),
              SizedBox(width: 8),
              Text('Sunucu Bağlantısı', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            ],
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Backend API adresi:',
                style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA)),
              ),
              const SizedBox(height: 8),
              TextField(
                controller: urlCtrl,
                style: const TextStyle(fontSize: 13),
                decoration: InputDecoration(
                  hintText: 'https://ilankontrol-api.onrender.com',
                  filled: true,
                  fillColor: const Color(0xFF18181B),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12),
                    borderSide: const BorderSide(color: Color(0xFF27272A)),
                  ),
                ),
              ),
              if (testStatus != null) ...[
                const SizedBox(height: 10),
                Text(
                  testStatus!,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: testStatus!.startsWith('✅')
                        ? const Color(0xFF10B981)
                        : const Color(0xFFF87171),
                  ),
                ),
              ],
            ],
          ),
          actions: [
            TextButton(
              onPressed: testing
                  ? null
                  : () async {
                      setDialogState(() {
                        testing = true;
                        testStatus = null;
                      });
                      await ApiConfig.setBaseUrl(urlCtrl.text);
                      try {
                        final health = await ApiService.checkHealth();
                        setDialogState(() {
                          testStatus = '✅ Bağlandı (${health['status']})';
                        });
                      } catch (e) {
                        setDialogState(() {
                          testStatus = '❌ $e';
                        });
                      } finally {
                        setDialogState(() => testing = false);
                      }
                    },
              child: Text(testing ? 'Test ediliyor...' : 'Bağlantıyı Test Et'),
            ),
            FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF10B981),
                foregroundColor: Colors.black,
              ),
              onPressed: () async {
                await ApiConfig.setBaseUrl(urlCtrl.text);
                if (ctx.mounted) Navigator.pop(ctx);
                if (mounted) setState(() {});
              },
              child: const Text('Kaydet', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 16),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Üst sunucu durumu rozeti
                  Align(
                    alignment: Alignment.centerRight,
                    child: InkWell(
                      onTap: _showServerDialog,
                      borderRadius: BorderRadius.circular(20),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: const Color(0xFF141418),
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: const Color(0xFF27272A)),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.dns_rounded, size: 14, color: Color(0xFF10B981)),
                            const SizedBox(width: 6),
                            Flexible(
                              child: Text(
                                ApiConfig.baseUrl.replaceFirst(RegExp(r'^https?://'), ''),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontSize: 11, color: Color(0xFFA1A1AA)),
                              ),
                            ),
                            const SizedBox(width: 4),
                            const Icon(Icons.settings_outlined, size: 13, color: Color(0xFF71717A)),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),

                  // Logo ve başlık
                  Center(
                    child: Container(
                      width: 60,
                      height: 60,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(18),
                        gradient: LinearGradient(
                          colors: _isLocked
                              ? const [Color(0xFFEF4444), Color(0xFFF59E0B)]
                              : const [Color(0xFF10B981), Color(0xFF06B6D4)],
                        ),
                      ),
                      child: Icon(
                        _isLocked ? Icons.gpp_bad_rounded : Icons.verified_user_rounded,
                        color: Colors.black,
                        size: 30,
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  const Text(
                    'İlanKontrol',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 28, fontWeight: FontWeight.w900, color: Colors.white),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Kayıtlı hesap bilgilerinizle güvenli oturum açın',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 12.5, color: Color(0xFFA1A1AA)),
                  ),
                  const SizedBox(height: 24),

                  // Kilit uyarısı (4 hatalı deneme)
                  if (_isLocked)
                    Container(
                      padding: const EdgeInsets.all(14),
                      margin: const EdgeInsets.only(bottom: 16),
                      decoration: BoxDecoration(
                        color: const Color(0x26EF4444),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: const Color(0x66EF4444)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Row(
                                children: [
                                  Icon(Icons.lock_clock_rounded, color: Color(0xFFF87171), size: 18),
                                  SizedBox(width: 6),
                                  Text(
                                    'Giriş Kilitlendi',
                                    style: TextStyle(
                                      color: Color(0xFFF87171),
                                      fontWeight: FontWeight.bold,
                                      fontSize: 13,
                                    ),
                                  ),
                                ],
                              ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: const Color(0x33EF4444),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Text(
                                  _formatTime(_lockRemainingSeconds),
                                  style: const TextStyle(
                                    fontFamily: 'monospace',
                                    fontWeight: FontWeight.bold,
                                    color: Colors.white,
                                    fontSize: 12,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          const Text(
                            '4 kez hatalı şifre denemesi yapıldığı için şifre girişi geçici olarak kapatıldı.',
                            style: TextStyle(fontSize: 12, color: Color(0xFFFCA5A5)),
                          ),
                          const SizedBox(height: 8),
                          GestureDetector(
                            onTap: () {
                              Navigator.of(context).push(
                                MaterialPageRoute(
                                  builder: (_) => ForgotPasswordScreen(initialEmail: _emailCtrl.text),
                                ),
                              );
                            },
                            child: const Text(
                              'Şifremi Unuttum ile Kilidi Kaldır →',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.bold,
                                color: Color(0xFF10B981),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),

                  // Standart hata + kalan hak çubuğu
                  if (_error != null && !_isLocked)
                    Container(
                      padding: const EdgeInsets.all(12),
                      margin: const EdgeInsets.only(bottom: 16),
                      decoration: BoxDecoration(
                        color: const Color(0x1AEF4444),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(color: const Color(0x4DEF4444)),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(Icons.error_outline_rounded, color: Color(0xFFF87171), size: 18),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  _error!,
                                  style: const TextStyle(fontSize: 12, color: Color(0xFFF87171), fontWeight: FontWeight.w600),
                                ),
                              ),
                            ],
                          ),
                          if (_attemptsLeft != null && _attemptsLeft! > 0) ...[
                            const SizedBox(height: 8),
                            Row(
                              children: [
                                for (int i = 1; i <= 4; i++)
                                  Expanded(
                                    child: Container(
                                      height: 5,
                                      margin: const EdgeInsets.only(right: 4),
                                      decoration: BoxDecoration(
                                        borderRadius: BorderRadius.circular(4),
                                        color: i <= (4 - _attemptsLeft!)
                                            ? const Color(0xFFEF4444)
                                            : const Color(0xFF27272A),
                                      ),
                                    ),
                                  ),
                                const SizedBox(width: 4),
                                Text(
                                  '$_attemptsLeft/4 hak',
                                  style: const TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.bold,
                                    color: Color(0xFFF59E0B),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ],
                      ),
                    ),

                  // Form Kartı
                  Container(
                    padding: const EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: const Color(0xFF111114),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: const Color(0xFF27272A)),
                    ),
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          const Text('E-posta Adresi', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                          const SizedBox(height: 6),
                          TextFormField(
                            controller: _emailCtrl,
                            keyboardType: TextInputType.emailAddress,
                            onChanged: (_) {
                              if (_isLocked) {
                                _lockTimer?.cancel();
                                setState(() {
                                  _lockRemainingSeconds = 0;
                                  _attemptsLeft = null;
                                  _error = null;
                                });
                              }
                            },
                            decoration: const InputDecoration(
                              hintText: 'ornek@ilankontrol.com',
                              prefixIcon: Icon(Icons.mail_outline_rounded, size: 19),
                            ),
                            validator: (v) {
                              if (v == null || v.trim().isEmpty || !v.contains('@')) {
                                return 'Geçerli bir e-posta adresi girin';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 14),

                          const Text('Şifre', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                          const SizedBox(height: 6),
                          TextFormField(
                            controller: _passCtrl,
                            enabled: !_isLocked,
                            obscureText: _obscurePassword,
                            decoration: InputDecoration(
                              hintText: _isLocked ? 'Giriş geçici olarak kilitlendi' : 'Şifrenizi girin',
                              prefixIcon: const Icon(Icons.lock_outline_rounded, size: 19),
                              suffixIcon: _isLocked
                                  ? null
                                  : IconButton(
                                      icon: Icon(
                                        _obscurePassword ? Icons.visibility_off_outlined : Icons.visibility_outlined,
                                        size: 19,
                                      ),
                                      onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                                    ),
                            ),
                            validator: (v) {
                              if (_isLocked) return null;
                              if (v == null || v.isEmpty) return 'Şifrenizi girin';
                              return null;
                            },
                          ),

                          Align(
                            alignment: Alignment.centerRight,
                            child: TextButton(
                              onPressed: () {
                                Navigator.of(context).push(
                                  MaterialPageRoute(
                                    builder: (_) => ForgotPasswordScreen(initialEmail: _emailCtrl.text),
                                  ),
                                );
                              },
                              child: const Text(
                                'Şifremi unuttum',
                                style: TextStyle(fontSize: 12, color: Color(0xFF10B981)),
                              ),
                            ),
                          ),
                          const SizedBox(height: 4),

                          SizedBox(
                            height: 48,
                            child: FilledButton(
                              style: FilledButton.styleFrom(
                                backgroundColor: _isLocked ? const Color(0xFF27272A) : const Color(0xFF10B981),
                                foregroundColor: _isLocked ? const Color(0xFFA1A1AA) : Colors.black,
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                              ),
                              onPressed: (_isLoading || _isLocked) ? null : _handleLogin,
                              child: _isLoading
                                  ? const SizedBox(
                                      width: 20,
                                      height: 20,
                                      child: CircularProgressIndicator(strokeWidth: 2.2, color: Colors.black),
                                    )
                                  : Text(
                                      _isLocked
                                          ? 'Giriş Kilitlendi (${_formatTime(_lockRemainingSeconds)})'
                                          : 'Giriş Yap',
                                      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14),
                                    ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),

                  const SizedBox(height: 18),
                  Wrap(
                    alignment: WrapAlignment.center,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      const Text('Hesabınız yok mu? ', style: TextStyle(fontSize: 13, color: Color(0xFFA1A1AA))),
                      GestureDetector(
                        onTap: () {
                          Navigator.of(context).push(
                            MaterialPageRoute(builder: (_) => const RegisterScreen()),
                          );
                        },
                        child: const Text(
                          'Yeni Hesap Oluştur',
                          style: TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.bold,
                            color: Color(0xFF10B981),
                          ),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
