import 'dart:async';
import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import 'home_shell.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  int _step = 1; // 1: Bilgiler -> 2: 6 haneli OTP
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();
  final _codeCtrl = TextEditingController();

  bool _loading = false;
  bool _obscure1 = true;
  bool _obscure2 = true;
  String? _error;
  String? _info;
  String? _devCode;
  int _countdown = 60;
  Timer? _timer;

  @override
  void dispose() {
    _timer?.cancel();
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _confirmCtrl.dispose();
    _codeCtrl.dispose();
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
    setState(() {
      _error = null;
      _info = null;
    });
    if (_nameCtrl.text.trim().isEmpty) {
      setState(() => _error = 'Lütfen Ad Soyad bilgisini girin.');
      return;
    }
    if (!_emailCtrl.text.contains('@')) {
      setState(() => _error = 'Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (_passCtrl.text.length < 6) {
      setState(() => _error = 'Şifreniz en az 6 karakter olmalıdır.');
      return;
    }
    if (_passCtrl.text != _confirmCtrl.text) {
      setState(() => _error = 'Girdiğiniz şifreler birbiriyle eşleşmiyor.');
      return;
    }

    setState(() => _loading = true);
    try {
      final res = await ApiService.sendRegisterCode(
        fullName: _nameCtrl.text,
        email: _emailCtrl.text,
        password: _passCtrl.text,
      );
      if (!mounted) return;
      setState(() {
        _devCode = res['dev_code']?.toString();
        _info = (res['message'] ?? '6 haneli doğrulama kodu gönderildi.').toString();
        _step = 2;
      });
      _startTimer();
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _verifyAndComplete() async {
    if (_codeCtrl.text.trim().length != 6) {
      setState(() => _error = 'Lütfen 6 haneli doğrulama kodunu eksiksiz girin.');
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final user = await ApiService.verifyRegisterCode(
        email: _emailCtrl.text,
        code: _codeCtrl.text,
      );
      if (!mounted) return;
      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(builder: (_) => HomeShell(user: user)),
        (_) => false,
      );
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
        title: const Text('Yeni Hesap Oluştur', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
        backgroundColor: Colors.transparent,
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(22),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Adım göstergesi
              Row(
                children: [
                  _stepChip(1, 'Hesap Bilgileri', _step == 1, _step > 1),
                  const Expanded(child: Divider(color: Color(0xFF27272A), indent: 8, endIndent: 8)),
                  _stepChip(2, 'E-Posta Onayı', _step == 2, false),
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

              if (_info != null && _step == 2)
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
                child: _step == 1 ? _buildStep1() : _buildStep2(),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _stepChip(int num, String label, bool active, bool done) {
    return Row(
      children: [
        CircleAvatar(
          radius: 13,
          backgroundColor: active
              ? const Color(0xFF10B981)
              : done
                  ? const Color(0xFF064E3B)
                  : const Color(0xFF18181B),
          child: done
              ? const Icon(Icons.check, size: 15, color: Color(0xFF10B981))
              : Text(
                  '$num',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.bold,
                    color: active ? Colors.black : const Color(0xFF71717A),
                  ),
                ),
        ),
        const SizedBox(width: 6),
        Text(
          label,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: active ? const Color(0xFF10B981) : const Color(0xFFA1A1AA),
          ),
        ),
      ],
    );
  }

  Widget _buildStep1() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text('Ad Soyad', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
        const SizedBox(height: 6),
        TextField(
          controller: _nameCtrl,
          decoration: const InputDecoration(
            hintText: 'Örn: Ahmet Yılmaz',
            prefixIcon: Icon(Icons.person_outline_rounded, size: 19),
          ),
        ),
        const SizedBox(height: 14),
        const Text('E-posta Adresi', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
        const SizedBox(height: 6),
        TextField(
          controller: _emailCtrl,
          keyboardType: TextInputType.emailAddress,
          decoration: const InputDecoration(
            hintText: 'ornek@gmail.com',
            prefixIcon: Icon(Icons.mail_outline_rounded, size: 19),
          ),
        ),
        const SizedBox(height: 14),
        const Text('Şifre', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
        const SizedBox(height: 6),
        TextField(
          controller: _passCtrl,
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
        const Text('Şifre Tekrarı', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
        const SizedBox(height: 6),
        TextField(
          controller: _confirmCtrl,
          obscureText: _obscure2,
          decoration: InputDecoration(
            hintText: 'Şifrenizi tekrar girin',
            prefixIcon: const Icon(Icons.lock_outline_rounded, size: 19),
            suffixIcon: IconButton(
              icon: Icon(_obscure2 ? Icons.visibility_off_outlined : Icons.visibility_outlined, size: 19),
              onPressed: () => setState(() => _obscure2 = !_obscure2),
            ),
          ),
        ),
        const SizedBox(height: 22),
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
  }

  Widget _buildStep2() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          '${_emailCtrl.text.trim()} adresine gönderilen 6 haneli kodu girin:',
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
                TextButton(
                  onPressed: () => _codeCtrl.text = _devCode!,
                  child: const Text('Doldur', style: TextStyle(fontSize: 12)),
                ),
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
        const SizedBox(height: 12),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            TextButton(
              onPressed: () => setState(() {
                _step = 1;
                _error = null;
              }),
              child: const Text('Bilgileri Değiştir', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
            ),
            TextButton(
              onPressed: (_countdown == 0 && !_loading) ? _sendCode : null,
              child: Text(
                _countdown == 0 ? 'Tekrar Gönder' : 'Tekrar Gönder (${_countdown}s)',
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
            onPressed: _loading ? null : _verifyAndComplete,
            child: _loading
                ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.black))
                : const Text('Kodu Onayla ve Hesabı Aç', style: TextStyle(fontWeight: FontWeight.bold)),
          ),
        ),
      ],
    );
  }
}
