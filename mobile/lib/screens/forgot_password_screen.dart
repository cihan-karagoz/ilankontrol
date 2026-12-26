import 'dart:async';
import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';

class ForgotPasswordScreen extends StatefulWidget {
  final String initialEmail;
  const ForgotPasswordScreen({super.key, this.initialEmail = ''});

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  // 1: E-Posta -> 2: Sadece 6 haneli kod -> 3: Yeni şifre x2 -> 4: Başarı
  int _step = 1;
  late final TextEditingController _emailCtrl;
  final _codeCtrl = TextEditingController();
  final _newPassCtrl = TextEditingController();
  final _confirmPassCtrl = TextEditingController();

  bool _loading = false;
  bool _obscure1 = true;
  bool _obscure2 = true;
  String? _error;
  String? _info;
  String? _devCode;
  int _countdown = 60;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _emailCtrl = TextEditingController(text: widget.initialEmail);
  }

  @override
  void dispose() {
    _timer?.cancel();
    _emailCtrl.dispose();
    _codeCtrl.dispose();
    _newPassCtrl.dispose();
    _confirmPassCtrl.dispose();
    super.dispose();
  }

  void _startTimer() {
    _timer?.cancel();
    setState(() => _countdown = 60);
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (!mounted) {
        t.cancel();
        return;
      }
      if (_countdown <= 1) {
        t.cancel();
        setState(() => _countdown = 0);
      } else {
        setState(() => _countdown -= 1);
      }
    });
  }

  Future<void> _sendCode() async {
    if (!_emailCtrl.text.contains('@')) {
      setState(() => _error = 'Lütfen kayıtlı e-posta adresinizi girin.');
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
      _info = null;
    });
    try {
      final res = await ApiService.requestPasswordReset(_emailCtrl.text);
      if (!mounted) return;
      setState(() {
        _devCode = res['dev_code']?.toString();
        _info = (res['message'] ?? '6 haneli doğrulama kodu gönderildi.').toString();
        _codeCtrl.clear();
        _step = 2;
      });
      _startTimer();
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _verifyCodeOnly() async {
    if (_codeCtrl.text.trim().length != 6) {
      setState(() => _error = 'Lütfen 6 haneli doğrulama kodunu eksiksiz girin.');
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
      _info = null;
    });
    try {
      final res = await ApiService.verifyResetCode(_emailCtrl.text, _codeCtrl.text);
      if (!mounted) return;
      setState(() {
        _info = (res['message'] ?? 'Kod onaylandı! Yeni şifrenizi belirleyin.').toString();
        _step = 3;
      });
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _updatePassword() async {
    if (_newPassCtrl.text.length < 6) {
      setState(() => _error = 'Yeni şifreniz en az 6 karakter olmalıdır.');
      return;
    }
    if (_newPassCtrl.text != _confirmPassCtrl.text) {
      setState(() => _error = 'Girdiğiniz şifreler birbiriyle eşleşmiyor.');
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      await ApiService.resetPassword(
        email: _emailCtrl.text,
        code: _codeCtrl.text,
        newPassword: _newPassCtrl.text,
      );
      if (!mounted) return;
      setState(() => _step = 4);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Şifremi Unuttum', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.transparent,
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(22),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (_step != 4)
                Row(
                  children: [
                    _dot(1, 'E-Posta'),
                    const Expanded(child: Divider(color: Color(0xFF27272A), indent: 4, endIndent: 4)),
                    _dot(2, 'Kod Onayı'),
                    const Expanded(child: Divider(color: Color(0xFF27272A), indent: 4, endIndent: 4)),
                    _dot(3, 'Yeni Şifre'),
                  ],
                ),
              const SizedBox(height: 20),

              if (_error != null)
                Container(
                  padding: const EdgeInsets.all(12),
                  margin: const EdgeInsets.only(bottom: 14),
                  decoration: BoxDecoration(
                    color: const Color(0x1AEF4444),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0x4DEF4444)),
                  ),
                  child: Text(_error!, style: const TextStyle(color: Color(0xFFF87171), fontSize: 12.5)),
                ),

              if (_info != null && (_step == 2 || _step == 3))
                Container(
                  padding: const EdgeInsets.all(12),
                  margin: const EdgeInsets.only(bottom: 14),
                  decoration: BoxDecoration(
                    color: const Color(0x1A10B981),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0x4D10B981)),
                  ),
                  child: Text(_info!, style: const TextStyle(color: Color(0xFF10B981), fontSize: 12.5)),
                ),

              Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: const Color(0xFF111114),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: const Color(0xFF27272A)),
                ),
                child: _step == 1
                    ? _buildStep1()
                    : _step == 2
                        ? _buildStep2()
                        : _step == 3
                            ? _buildStep3()
                            : _buildSuccess(),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _dot(int n, String label) {
    final active = _step == n;
    final done = _step > n;
    return Row(
      children: [
        CircleAvatar(
          radius: 11,
          backgroundColor: active
              ? const Color(0xFF10B981)
              : done
                  ? const Color(0xFF064E3B)
                  : const Color(0xFF18181B),
          child: done
              ? const Icon(Icons.check, size: 13, color: Color(0xFF10B981))
              : Text('$n', style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: active ? Colors.black : const Color(0xFF71717A))),
        ),
        const SizedBox(width: 4),
        Text(label, style: TextStyle(fontSize: 11, color: active ? const Color(0xFF10B981) : const Color(0xFFA1A1AA))),
      ],
    );
  }

  Widget _buildStep1() => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text('Kayıtlı E-posta Adresi', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
          const SizedBox(height: 8),
          TextField(
            controller: _emailCtrl,
            keyboardType: TextInputType.emailAddress,
            decoration: const InputDecoration(
              hintText: 'ornek@ilankontrol.com',
              prefixIcon: Icon(Icons.mail_outline_rounded, size: 19),
            ),
          ),
          const SizedBox(height: 20),
          SizedBox(
            height: 48,
            child: FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF10B981),
                foregroundColor: Colors.black,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              onPressed: _loading ? null : _sendCode,
              child: _loading
                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.black))
                  : const Text('Doğrulama Kodu Gönder', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ),
        ],
      );

  Widget _buildStep2() => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            '${_emailCtrl.text.trim()} adresine gelen 6 haneli kodu girip onaylayın:',
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 12.5, color: Color(0xFFA1A1AA)),
          ),
          const SizedBox(height: 14),
          if (_devCode != null)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              margin: const EdgeInsets.only(bottom: 14),
              decoration: BoxDecoration(
                color: const Color(0x2206B6D4),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0x5506B6D4)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Test Kodu: $_devCode', style: const TextStyle(color: Color(0xFF22D3EE), fontWeight: FontWeight.bold)),
                  TextButton(onPressed: () => _codeCtrl.text = _devCode!, child: const Text('Doldur', style: TextStyle(fontSize: 12))),
                ],
              ),
            ),
          TextField(
            controller: _codeCtrl,
            maxLength: 6,
            keyboardType: TextInputType.number,
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 24, letterSpacing: 10, fontFamily: 'monospace', fontWeight: FontWeight.bold),
            decoration: const InputDecoration(counterText: '', hintText: '••••••'),
          ),
          const SizedBox(height: 10),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              TextButton(
                onPressed: () => setState(() {
                  _step = 1;
                  _error = null;
                }),
                child: const Text('E-postayı Değiştir', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
              ),
              TextButton(
                onPressed: (_countdown == 0 && !_loading) ? _sendCode : null,
                child: Text(
                  _countdown == 0 ? 'Tekrar Gönder' : 'Tekrar (${_countdown}s)',
                  style: TextStyle(fontSize: 12, color: _countdown == 0 ? const Color(0xFF10B981) : const Color(0xFF52525B)),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          SizedBox(
            height: 48,
            child: FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF10B981),
                foregroundColor: Colors.black,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              onPressed: _loading ? null : _verifyCodeOnly,
              child: _loading
                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.black))
                  : const Text('Kodu Doğrula ve Devam Et', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ),
        ],
      );

  Widget _buildStep3() => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text('Yeni Şifre', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
          const SizedBox(height: 6),
          TextField(
            controller: _newPassCtrl,
            obscureText: _obscure1,
            decoration: InputDecoration(
              hintText: 'En az 6 karakter',
              prefixIcon: const Icon(Icons.lock_outline_rounded, size: 19),
              suffixIcon: IconButton(
                icon: Icon(_obscure1 ? Icons.visibility_off_outlined : Icons.visibility_outlined, size: 19),
                onPressed: () => setState(() => _obscure1 = !_obscure1),
              ),
            ),
          ),
          const SizedBox(height: 14),
          const Text('Yeni Şifre Tekrarı', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
          const SizedBox(height: 6),
          TextField(
            controller: _confirmPassCtrl,
            obscureText: _obscure2,
            decoration: InputDecoration(
              hintText: 'Yeni şifrenizi tekrar girin',
              prefixIcon: const Icon(Icons.lock_outline_rounded, size: 19),
              suffixIcon: IconButton(
                icon: Icon(_obscure2 ? Icons.visibility_off_outlined : Icons.visibility_outlined, size: 19),
                onPressed: () => setState(() => _obscure2 = !_obscure2),
              ),
            ),
          ),
          const SizedBox(height: 20),
          SizedBox(
            height: 48,
            child: FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF10B981),
                foregroundColor: Colors.black,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              onPressed: _loading ? null : _updatePassword,
              child: _loading
                  ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.black))
                  : const Text('Şifremi Güncelle ve Onayla', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ),
        ],
      );

  Widget _buildSuccess() => Column(
        children: [
          const Icon(Icons.check_circle_rounded, color: Color(0xFF10B981), size: 54),
          const SizedBox(height: 12),
          const Text('Şifreniz Güncellendi!', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),
          Text(
            '${_emailCtrl.text.trim()} hesabınıza artık yeni şifrenizle giriş yapabilirsiniz.',
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 12.5, color: Color(0xFFA1A1AA)),
          ),
          const SizedBox(height: 20),
          SizedBox(
            width: double.infinity,
            height: 46,
            child: FilledButton(
              style: FilledButton.styleFrom(
                backgroundColor: const Color(0xFF10B981),
                foregroundColor: Colors.black,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              onPressed: () => Navigator.of(context).pop(),
              child: const Text('Giriş Ekranına Dön', style: TextStyle(fontWeight: FontWeight.bold)),
            ),
          ),
        ],
      );
}
