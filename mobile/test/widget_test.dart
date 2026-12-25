import 'package:flutter_test/flutter_test.dart';
import 'package:ilankontrol_mobile/main.dart';

void main() {
  testWidgets('IlanKontrol login screen renders', (WidgetTester tester) async {
    await tester.pumpWidget(const IlanKontrolApp());
    expect(find.text('İlanKontrol'), findsOneWidget);
    expect(find.text('Giriş Yap'), findsOneWidget);
  });
}
