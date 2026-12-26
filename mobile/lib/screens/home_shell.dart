import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../config/api_config.dart';
import '../models/models.dart';
import '../services/api_service.dart';
import 'login_screen.dart';

class HomeShell extends StatefulWidget {
  final UserModel user;
  const HomeShell({super.key, required this.user});

  @override
  State<HomeShell> createState() => _HomeShellState();
}

class _HomeShellState extends State<HomeShell> {
  int _tabIndex = 0;

  // Analiz sekmesi state
  final _textCtrl = TextEditingController();
  bool _analyzing = false;
  String? _analyzeError;
  AnalysisResultModel? _latestResult;

  // Geçmiş sekmesi state
  List<AnalysisResultModel> _history = [];

  // Sunucu durumu (Profil sekmesi)
  String _serverStatus = 'Kontrol edilmedi';
  bool _checkingServer = false;

  @override
  void initState() {
    super.initState();
    _loadHistory();
  }

  @override
  void dispose() {
    _textCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadHistory() async {
    final items = await ApiService.getHistory();
    if (mounted) setState(() => _history = items);
  }

  Future<void> _runTextAnalysis() async {
    final text = _textCtrl.text.trim();
    if (text.isEmpty) {
      setState(() => _analyzeError = 'Lütfen analiz edilecek iş ilanı metnini girin.');
      return;
    }
    setState(() {
      _analyzing = true;
      _analyzeError = null;
    });
    try {
      final res = await ApiService.analyzeText(text, userId: widget.user.id);
      if (!mounted) return;
      setState(() => _latestResult = res);
      await _loadHistory();
    } on ApiException catch (e) {
      if (mounted) setState(() => _analyzeError = e.message);
    } finally {
      if (mounted) setState(() => _analyzing = false);
    }
  }

  Future<void> _pickAndAnalyzeImage() async {
    final picker = ImagePicker();
    final picked = await picker.pickImage(source: ImageSource.gallery, imageQuality: 85);
    if (picked == null) return;

    setState(() {
      _analyzing = true;
      _analyzeError = null;
    });
    try {
      final res = await ApiService.analyzeImage(picked, userId: widget.user.id);
      if (!mounted) return;
      setState(() => _latestResult = res);
      await _loadHistory();
    } on ApiException catch (e) {
      if (mounted) setState(() => _analyzeError = e.message);
    } finally {
      if (mounted) setState(() => _analyzing = false);
    }
  }

  Future<void> _checkServer() async {
    setState(() {
      _checkingServer = true;
      _serverStatus = 'Bağlanıyor...';
    });
    try {
      final h = await ApiService.checkHealth();
      final dbType = (h['database'] as Map<String, dynamic>?)?['active_type'] ?? 'Aktif';
      if (mounted) {
        setState(() => _serverStatus = '✅ Çevrimiçi ($dbType)');
      }
    } catch (e) {
      if (mounted) setState(() => _serverStatus = '❌ $e');
    } finally {
      if (mounted) setState(() => _checkingServer = false);
    }
  }

  Color _riskColor(String label) {
    switch (label.toLowerCase()) {
      case 'high':
        return const Color(0xFFEF4444);
      case 'medium':
        return const Color(0xFFF59E0B);
      default:
        return const Color(0xFF10B981);
    }
  }

  String _riskTurkish(String label) {
    switch (label.toLowerCase()) {
      case 'high':
        return 'Yüksek Risk';
      case 'medium':
        return 'Orta Risk';
      default:
        return 'Düşük Risk';
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0C0C0F),
        title: Row(
          children: [
            Container(
              width: 30,
              height: 30,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(9),
                gradient: const LinearGradient(colors: [Color(0xFF10B981), Color(0xFF06B6D4)]),
              ),
              child: const Icon(Icons.verified_user_rounded, color: Colors.black, size: 17),
            ),
            const SizedBox(width: 10),
            const Text('İlanKontrol', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 17)),
          ],
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 12),
            child: Center(
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: const Color(0x1A10B981),
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: const Color(0x4D10B981)),
                ),
                child: Text(
                  widget.user.role.toUpperCase(),
                  style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: Color(0xFF10B981)),
                ),
              ),
            ),
          ),
        ],
      ),
      body: IndexedStack(
        index: _tabIndex,
        children: [
          _buildAnalyzeTab(),
          _buildHistoryTab(),
          _buildProfileTab(),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        backgroundColor: const Color(0xFF0E0E12),
        indicatorColor: const Color(0x2610B981),
        onDestinationSelected: (i) {
          setState(() => _tabIndex = i);
          if (i == 1) _loadHistory();
        },
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.radar_outlined),
            selectedIcon: Icon(Icons.radar_rounded, color: Color(0xFF10B981)),
            label: 'İlan Analiz',
          ),
          NavigationDestination(
            icon: Icon(Icons.history_outlined),
            selectedIcon: Icon(Icons.history_rounded, color: Color(0xFF10B981)),
            label: 'Geçmişim',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline_rounded),
            selectedIcon: Icon(Icons.person_rounded, color: Color(0xFF10B981)),
            label: 'Profil',
          ),
        ],
      ),
    );
  }

  // ==================== TAB 1: ANALİZ ====================
  Widget _buildAnalyzeTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text(
            'İş İlanı Güvenlik Analizi',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 4),
          const Text(
            'İlan metnini yapıştırın veya galeriden ekran görüntüsü yükleyin.',
            style: TextStyle(fontSize: 12.5, color: Color(0xFFA1A1AA)),
          ),
          const SizedBox(height: 14),

          // Hızlı örnek butonları
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: const Color(0xFFF87171),
                    side: const BorderSide(color: Color(0x55EF4444)),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  icon: const Icon(Icons.warning_amber_rounded, size: 16),
                  label: const Text('Şüpheli Örnek', style: TextStyle(fontSize: 12)),
                  onPressed: () {
                    _textCtrl.text =
                        'Evden çalışarak haftalık 25.000 TL garanti kazanç! Başvurular sadece WhatsApp üzerinden kabul edilir. Kayıt ve dosya masrafı olarak 650 TL IBAN hesabına yatırıp hemen başlayabilirsiniz.';
                  },
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: const Color(0xFF10B981),
                    side: const BorderSide(color: Color(0x5510B981)),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  ),
                  icon: const Icon(Icons.verified_outlined, size: 16),
                  label: const Text('Güvenli Örnek', style: TextStyle(fontSize: 12)),
                  onPressed: () {
                    _textCtrl.text =
                        'ASELSAN Yazılım Mühendisi pozisyonu için bilgisayar mühendisliği mezunu, teknik mülakat süreçlerine katılabilecek takım arkadaşları arıyoruz. Başvurular resmi kariyer portalımız üzerinden alınmaktadır.';
                  },
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          TextField(
            controller: _textCtrl,
            maxLines: 6,
            style: const TextStyle(fontSize: 13.5),
            decoration: const InputDecoration(
              hintText: 'İncelemek istediğiniz iş ilanı metnini buraya yapıştırın...',
              alignLabelWithHint: true,
            ),
          ),
          const SizedBox(height: 12),

          if (_analyzeError != null)
            Container(
              padding: const EdgeInsets.all(12),
              margin: const EdgeInsets.only(bottom: 12),
              decoration: BoxDecoration(
                color: const Color(0x1AEF4444),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0x4DEF4444)),
              ),
              child: Text(_analyzeError!, style: const TextStyle(color: Color(0xFFF87171), fontSize: 12)),
            ),

          Row(
            children: [
              Expanded(
                flex: 3,
                child: SizedBox(
                  height: 48,
                  child: FilledButton.icon(
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFF10B981),
                      foregroundColor: Colors.black,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                    onPressed: _analyzing ? null : _runTextAnalysis,
                    icon: _analyzing
                        ? const SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.black),
                          )
                        : const Icon(Icons.search_rounded, size: 20),
                    label: Text(
                      _analyzing ? 'Analiz Ediliyor...' : 'Analizi Başlat',
                      style: const TextStyle(fontWeight: FontWeight.bold),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                flex: 2,
                child: SizedBox(
                  height: 48,
                  child: OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      foregroundColor: const Color(0xFF22D3EE),
                      side: const BorderSide(color: Color(0xFF27272A)),
                      backgroundColor: const Color(0xFF141418),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                    onPressed: _analyzing ? null : _pickAndAnalyzeImage,
                    icon: const Icon(Icons.image_outlined, size: 18),
                    label: const Text('Görsel', style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.bold)),
                  ),
                ),
              ),
            ],
          ),

          if (_latestResult != null) ...[
            const SizedBox(height: 20),
            _buildResultCard(_latestResult!),
          ],
        ],
      ),
    );
  }

  Widget _buildResultCard(AnalysisResultModel r) {
    final color = _riskColor(r.riskLabel);
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF111114),
        borderRadius: BorderRadius.circular(18),
        border: Border.all(color: color.withAlpha(110)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    _riskTurkish(r.riskLabel),
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: color),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'Şirket: ${r.companyName}',
                    style: const TextStyle(fontSize: 12, color: Color(0xFFA1A1AA)),
                  ),
                ],
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                decoration: BoxDecoration(
                  color: color.withAlpha(35),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: color.withAlpha(120)),
                ),
                child: Text(
                  '${r.finalScore} / 100',
                  style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: color),
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),

          // 4 Katmanlı Skor Kırılımı
          Row(
            children: [
              _miniMetric('Kural', '${r.ruleScore}'),
              const SizedBox(width: 6),
              _miniMetric('ML', '${r.mlScore}'),
              const SizedBox(width: 6),
              _miniMetric('BERT', '${r.bertScore}'),
              const SizedBox(width: 6),
              _miniMetric('Şirket', '${r.companyPenalty}'),
            ],
          ),

          if (r.agentVerdict.isNotEmpty) ...[
            const SizedBox(height: 12),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFF18181B),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                r.agentVerdict,
                style: const TextStyle(fontSize: 12, color: Color(0xFFE4E4E7)),
              ),
            ),
          ],

          if (r.reasons.isNotEmpty) ...[
            const SizedBox(height: 14),
            const Text(
              'Tespit Edilen Bulgular',
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Colors.white),
            ),
            const SizedBox(height: 8),
            ...r.reasons.map((reason) {
              final rCol = reason.type == 'danger'
                  ? const Color(0xFFF87171)
                  : reason.type == 'warning'
                      ? const Color(0xFFFBBF24)
                      : reason.type == 'success'
                          ? const Color(0xFF34D399)
                          : const Color(0xFF38BDF8);
              return Container(
                margin: const EdgeInsets.only(bottom: 8),
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFF16161B),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: rCol.withAlpha(80)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(reason.title, style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.bold, color: rCol)),
                    const SizedBox(height: 3),
                    Text(reason.description, style: const TextStyle(fontSize: 11.5, color: Color(0xFFA1A1AA))),
                  ],
                ),
              );
            }),
          ],
        ],
      ),
    );
  }

  Widget _miniMetric(String label, String val) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          color: const Color(0xFF18181B),
          borderRadius: BorderRadius.circular(10),
          border: Border.all(color: const Color(0xFF27272A)),
        ),
        child: Column(
          children: [
            Text(label, style: const TextStyle(fontSize: 10.5, color: Color(0xFFA1A1AA))),
            const SizedBox(height: 2),
            Text(val, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Colors.white)),
          ],
        ),
      ),
    );
  }

  // ==================== TAB 2: GEÇMİŞİM ====================
  Widget _buildHistoryTab() {
    if (_history.isEmpty) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.history_rounded, size: 52, color: Color(0xFF3F3F46)),
              SizedBox(height: 12),
              Text('Henüz Analiz Geçmişiniz Yok', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
              SizedBox(height: 6),
              Text(
                'İlan Analiz sekmesinden ilk ilanınızı incelediğinizde sonuçlar burada listelenir.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 12.5, color: Color(0xFFA1A1AA)),
              ),
            ],
          ),
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _history.length + 1,
      itemBuilder: (ctx, idx) {
        if (idx == 0) {
          return Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Son Analizler (${_history.length})', style: const TextStyle(fontSize: 17, fontWeight: FontWeight.bold)),
                TextButton(
                  onPressed: () async {
                    await ApiService.clearHistory();
                    await _loadHistory();
                  },
                  child: const Text('Temizle', style: TextStyle(color: Color(0xFFF87171), fontSize: 12)),
                ),
              ],
            ),
          );
        }
        final item = _history[idx - 1];
        final col = _riskColor(item.riskLabel);
        return Container(
          margin: const EdgeInsets.only(bottom: 10),
          decoration: BoxDecoration(
            color: const Color(0xFF111114),
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: const Color(0xFF27272A)),
          ),
          child: ListTile(
            onTap: () {
              setState(() {
                _latestResult = item;
                _tabIndex = 0;
              });
            },
            title: Text(
              item.postingText,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600),
            ),
            subtitle: Padding(
              padding: const EdgeInsets.only(top: 4),
              child: Text(
                '${item.companyName} • ${_riskTurkish(item.riskLabel)}',
                style: const TextStyle(fontSize: 11, color: Color(0xFFA1A1AA)),
              ),
            ),
            trailing: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: col.withAlpha(30),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: col.withAlpha(110)),
              ),
              child: Text(
                '${item.finalScore}',
                style: TextStyle(fontWeight: FontWeight.w900, color: col, fontSize: 14),
              ),
            ),
          ),
        );
      },
    );
  }

  // ==================== TAB 3: PROFİL & SUNUCU ====================
  Widget _buildProfileTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: const Color(0xFF111114),
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: const Color(0xFF27272A)),
            ),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 26,
                  backgroundColor: const Color(0xFF10B981),
                  child: Text(
                    widget.user.fullName.isNotEmpty ? widget.user.fullName[0].toUpperCase() : 'K',
                    style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: Colors.black),
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(widget.user.fullName, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 2),
                      Text(widget.user.email, style: const TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                      const SizedBox(height: 4),
                      Text(
                        'Rol: ${widget.user.role.toUpperCase()}',
                        style: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Color(0xFF10B981)),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),

          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: const Color(0xFF111114),
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: const Color(0xFF27272A)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Bulut Sunucu Bağlantısı', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
                const SizedBox(height: 6),
                Text('Adres: ${ApiConfig.baseUrl}', style: const TextStyle(fontSize: 12.5, color: Color(0xFFA1A1AA))),
                const SizedBox(height: 4),
                Text('Durum: $_serverStatus', style: const TextStyle(fontSize: 12.5, color: Colors.white)),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: _checkingServer ? null : _checkServer,
                  icon: const Icon(Icons.refresh_rounded, size: 17),
                  label: Text(_checkingServer ? 'Kontrol ediliyor...' : 'Sunucu Bağlantısını Test Et'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),

          SizedBox(
            height: 48,
            child: OutlinedButton.icon(
              style: OutlinedButton.styleFrom(
                foregroundColor: const Color(0xFFF87171),
                side: const BorderSide(color: Color(0x66EF4444)),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              icon: const Icon(Icons.logout_rounded),
              label: const Text('Oturumu Kapat', style: TextStyle(fontWeight: FontWeight.bold)),
              onPressed: () async {
                await ApiService.logout();
                if (!mounted) return;
                Navigator.of(context).pushAndRemoveUntil(
                  MaterialPageRoute(builder: (_) => const LoginScreen()),
                  (_) => false,
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
