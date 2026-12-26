import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

class WebAppShell extends StatefulWidget {
  const WebAppShell({super.key});

  static const String defaultWebAppUrl = String.fromEnvironment(
    'WEB_APP_URL',
    defaultValue: 'https://ilankontrol.vercel.app',
  );

  @override
  State<WebAppShell> createState() => _WebAppShellState();
}

class _WebAppShellState extends State<WebAppShell> {
  static const String _prefKey = 'ilankontrol_web_app_url';

  WebViewController? _controller;
  String _currentUrl = WebAppShell.defaultWebAppUrl;
  int _loadingProgress = 0;
  bool _hasError = false;
  String _errorMessage = '';
  bool _initializing = true;

  @override
  void initState() {
    super.initState();
    _initWebView();
  }

  Future<void> _initWebView() async {
    final prefs = await SharedPreferences.getInstance();
    final saved = prefs.getString(_prefKey);
    if (saved != null && saved.trim().isNotEmpty) {
      _currentUrl = _normalizeUrl(saved);
    }

    if (kIsWeb) {
      if (mounted) {
        setState(() {
          _initializing = false;
        });
      }
      return;
    }

    final controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(const Color(0xFF000000))
      ..setNavigationDelegate(
        NavigationDelegate(
          onProgress: (int progress) {
            if (mounted) {
              setState(() => _loadingProgress = progress);
            }
          },
          onPageStarted: (String url) {
            if (mounted) {
              setState(() {
                _hasError = false;
                _errorMessage = '';
              });
            }
          },
          onPageFinished: (String url) {
            if (mounted) {
              setState(() => _loadingProgress = 100);
            }
          },
          onWebResourceError: (WebResourceError error) {
            if (error.isForMainFrame == true && mounted) {
              setState(() {
                _hasError = true;
                _errorMessage = error.description.isNotEmpty
                    ? error.description
                    : 'Sayfa yüklenemedi. İnternet bağlantınızı kontrol edin.';
              });
            }
          },
        ),
      );

    // Android dosya yükleme (<input type="file">) desteği (galeriden ekran görüntüsü seçme)
    final platformController = controller.platform;
    if (platformController is AndroidWebViewController) {
      await platformController.setOnShowFileSelector((FileSelectorParams params) async {
        try {
          final picker = ImagePicker();
          final XFile? file = await picker.pickImage(source: ImageSource.gallery);
          if (file != null) {
            return [Uri.file(file.path).toString()];
          }
        } catch (_) {}
        return <String>[];
      });
    }

    await controller.loadRequest(Uri.parse(_currentUrl));

    if (mounted) {
      setState(() {
        _controller = controller;
        _initializing = false;
      });
    }
  }

  String _normalizeUrl(String raw) {
    var clean = raw.trim();
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = 'https://$clean';
    }
    while (clean.endsWith('/')) {
      clean = clean.substring(0, clean.length - 1);
    }
    return clean;
  }

  Future<void> _reload() async {
    setState(() {
      _hasError = false;
      _loadingProgress = 10;
    });
    await _controller?.loadRequest(Uri.parse(_currentUrl));
  }

  Future<void> _showUrlSettingsDialog() async {
    final ctrl = TextEditingController(text: _currentUrl);
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: const Color(0xFF0F0F12),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: const BorderSide(color: Color(0xFF27272A)),
        ),
        title: const Text(
          'Web Uygulama Adresi',
          style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Canlı İlanKontrol web adresini (Vercel / Render) girin:',
              style: TextStyle(color: Color(0xFFA1A1AA), fontSize: 12),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: ctrl,
              style: const TextStyle(color: Colors.white, fontSize: 13),
              decoration: InputDecoration(
                hintText: 'https://ilankontrol.vercel.app',
                hintStyle: const TextStyle(color: Color(0xFF52525B)),
                filled: true,
                fillColor: const Color(0xFF18181B),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                  borderSide: const BorderSide(color: Color(0xFF27272A)),
                ),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(),
            child: const Text('Vazgeç', style: TextStyle(color: Color(0xFFA1A1AA))),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF10B981),
              foregroundColor: Colors.black,
            ),
            onPressed: () async {
              final next = _normalizeUrl(ctrl.text);
              if (next.length > 8) {
                final prefs = await SharedPreferences.getInstance();
                await prefs.setString(_prefKey, next);
                if (mounted) {
                  setState(() {
                    _currentUrl = next;
                    _hasError = false;
                  });
                }
                await _controller?.loadRequest(Uri.parse(next));
              }
              if (ctx.mounted) Navigator.of(ctx).pop();
            },
            child: const Text('Kaydet & Aç', style: TextStyle(fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) async {
        if (didPop) return;
        final ctrl = _controller;
        if (ctrl != null && await ctrl.canGoBack()) {
          await ctrl.goBack();
        } else if (context.mounted) {
          Navigator.of(context).maybePop();
        }
      },
      child: Scaffold(
        backgroundColor: const Color(0xFF000000),
        body: SafeArea(
          child: Stack(
            children: [
              if (_initializing)
                const Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      CircularProgressIndicator(color: Color(0xFF10B981)),
                      SizedBox(height: 14),
                      Text(
                        'İlanKontrol yükleniyor...',
                        style: TextStyle(color: Color(0xFFA1A1AA), fontSize: 13),
                      ),
                    ],
                  ),
                )
              else if (_hasError || _controller == null)
                Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Container(
                      constraints: const BoxConstraints(maxWidth: 400),
                      padding: const EdgeInsets.all(24),
                      decoration: BoxDecoration(
                        color: const Color(0xFF0F0F12),
                        borderRadius: BorderRadius.circular(20),
                        border: Border.all(color: const Color(0xFF27272A)),
                      ),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Container(
                            width: 56,
                            height: 56,
                            decoration: BoxDecoration(
                              color: const Color(0xFF10B981).withValues(alpha: 0.14),
                              borderRadius: BorderRadius.circular(16),
                            ),
                            child: const Icon(
                              Icons.wifi_off_rounded,
                              color: Color(0xFF10B981),
                              size: 28,
                            ),
                          ),
                          const SizedBox(height: 16),
                          const Text(
                            'İlanKontrol Bağlanamadı',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 18,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            _errorMessage.isNotEmpty
                                ? _errorMessage
                                : 'Web uygulamasına ulaşılamadı: $_currentUrl',
                            textAlign: TextAlign.center,
                            style: const TextStyle(color: Color(0xFFA1A1AA), fontSize: 13),
                          ),
                          const SizedBox(height: 20),
                          SizedBox(
                            width: double.infinity,
                            child: ElevatedButton.icon(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFF10B981),
                                foregroundColor: Colors.black,
                                padding: const EdgeInsets.symmetric(vertical: 13),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12),
                                ),
                              ),
                              onPressed: _reload,
                              icon: const Icon(Icons.refresh_rounded, size: 18),
                              label: const Text(
                                'Yeniden Dene',
                                style: TextStyle(fontWeight: FontWeight.bold),
                              ),
                            ),
                          ),
                          const SizedBox(height: 10),
                          TextButton.icon(
                            onPressed: _showUrlSettingsDialog,
                            icon: const Icon(Icons.settings_outlined, size: 16, color: Color(0xFFA1A1AA)),
                            label: const Text(
                              'Web Adresini Değiştir',
                              style: TextStyle(color: Color(0xFFA1A1AA), fontSize: 12),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                )
              else
                WebViewWidget(controller: _controller!),

              if (_loadingProgress > 0 && _loadingProgress < 100 && !_hasError)
                Positioned(
                  top: 0,
                  left: 0,
                  right: 0,
                  child: LinearProgressIndicator(
                    value: _loadingProgress / 100.0,
                    minHeight: 2.5,
                    backgroundColor: Colors.transparent,
                    valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFF10B981)),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
