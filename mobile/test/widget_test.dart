import 'package:flutter_test/flutter_test.dart';
import 'package:ilankontrol_mobile/main.dart';

void main() {
  testWidgets('IlanKontrol app builds without crashing', (WidgetTester tester) async {
    await tester.pumpWidget(const IlanKontrolApp());
    expect(find.byType(IlanKontrolApp), findsOneWidget);
  });
}
