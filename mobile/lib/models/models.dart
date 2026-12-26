class ApiException implements Exception {
  final String message;
  final int statusCode;
  final bool locked;
  final int? attemptsLeft;
  final int? remainingSeconds;

  ApiException(
    this.message, {
    this.statusCode = 0,
    this.locked = false,
    this.attemptsLeft,
    this.remainingSeconds,
  });

  @override
  String toString() => message;
}

class UserModel {
  final String id;
  final String fullName;
  final String email;
  final String role;
  final String token;
  final bool isVerified;

  UserModel({
    required this.id,
    required this.fullName,
    required this.email,
    required this.role,
    required this.token,
    this.isVerified = true,
  });

  factory UserModel.fromAuthJson(Map<String, dynamic> json) {
    final u = (json['user'] as Map<String, dynamic>?) ?? {};
    return UserModel(
      id: (u['id'] ?? '').toString(),
      fullName: (u['full_name'] ?? u['name'] ?? 'Kullanıcı').toString(),
      email: (u['email'] ?? '').toString(),
      role: (u['role'] ?? 'user').toString(),
      token: (json['access_token'] ?? '').toString(),
      isVerified: u['is_verified'] != false,
    );
  }

  Map<String, dynamic> toStorageJson() => {
        'id': id,
        'full_name': fullName,
        'email': email,
        'role': role,
        'token': token,
        'is_verified': isVerified,
      };

  factory UserModel.fromStorageJson(Map<String, dynamic> json) => UserModel(
        id: (json['id'] ?? '').toString(),
        fullName: (json['full_name'] ?? 'Kullanıcı').toString(),
        email: (json['email'] ?? '').toString(),
        role: (json['role'] ?? 'user').toString(),
        token: (json['token'] ?? '').toString(),
        isVerified: json['is_verified'] != false,
      );
}

class DetectionReasonModel {
  final String id;
  final String type;
  final String title;
  final String description;

  DetectionReasonModel({
    required this.id,
    required this.type,
    required this.title,
    required this.description,
  });

  factory DetectionReasonModel.fromJson(Map<String, dynamic> json) =>
      DetectionReasonModel(
        id: (json['id'] ?? '').toString(),
        type: (json['type'] ?? 'info').toString(),
        title: (json['title'] ?? '').toString(),
        description: (json['description'] ?? '').toString(),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'type': type,
        'title': title,
        'description': description,
      };
}

class AnalysisResultModel {
  final String id;
  final String postingText;
  final int finalScore;
  final String riskLabel;
  final int ruleScore;
  final int mlScore;
  final int bertScore;
  final int companyPenalty;
  final String companyName;
  final String agentVerdict;
  final String? targetSite;
  final List<DetectionReasonModel> reasons;
  final String evaluatedAt;

  AnalysisResultModel({
    required this.id,
    required this.postingText,
    required this.finalScore,
    required this.riskLabel,
    required this.ruleScore,
    required this.mlScore,
    required this.bertScore,
    required this.companyPenalty,
    required this.companyName,
    required this.agentVerdict,
    this.targetSite,
    required this.reasons,
    required this.evaluatedAt,
  });

  factory AnalysisResultModel.fromApiJson(
    Map<String, dynamic> json,
    String sourceText,
  ) {
    final breakdown = (json['breakdown'] as Map<String, dynamic>?) ?? {};
    final comp = (json['company_verification'] as Map<String, dynamic>?) ?? {};
    final rawReasons = (json['reasons'] as List<dynamic>?) ?? [];

    return AnalysisResultModel(
      id: (json['id'] ?? '').toString(),
      postingText: sourceText,
      finalScore: (json['final_score'] as num?)?.toInt() ?? 0,
      riskLabel: (json['risk_label'] ?? 'Low').toString(),
      ruleScore: (breakdown['rule_score'] as num?)?.toInt() ?? 0,
      mlScore: (breakdown['ml_score'] as num?)?.toInt() ?? 0,
      bertScore: (breakdown['bert_score'] as num?)?.toInt() ?? 0,
      companyPenalty: (breakdown['company_penalty'] as num?)?.toInt() ?? 0,
      companyName: (comp['company_name'] ?? 'Belirtilmemiş').toString(),
      agentVerdict: (comp['agent_verdict'] ?? '').toString(),
      targetSite: comp['target_site']?.toString(),
      reasons: rawReasons
          .whereType<Map<String, dynamic>>()
          .map(DetectionReasonModel.fromJson)
          .toList(),
      evaluatedAt:
          (json['evaluated_at'] ?? DateTime.now().toIso8601String()).toString(),
    );
  }

  Map<String, dynamic> toStorageJson() => {
        'id': id,
        'posting_text': postingText,
        'final_score': finalScore,
        'risk_label': riskLabel,
        'rule_score': ruleScore,
        'ml_score': mlScore,
        'bert_score': bertScore,
        'company_penalty': companyPenalty,
        'company_name': companyName,
        'agent_verdict': agentVerdict,
        'target_site': targetSite,
        'reasons': reasons.map((r) => r.toJson()).toList(),
        'evaluated_at': evaluatedAt,
      };

  factory AnalysisResultModel.fromStorageJson(Map<String, dynamic> json) {
    final rawReasons = (json['reasons'] as List<dynamic>?) ?? [];
    return AnalysisResultModel(
      id: (json['id'] ?? '').toString(),
      postingText: (json['posting_text'] ?? '').toString(),
      finalScore: (json['final_score'] as num?)?.toInt() ?? 0,
      riskLabel: (json['risk_label'] ?? 'Low').toString(),
      ruleScore: (json['rule_score'] as num?)?.toInt() ?? 0,
      mlScore: (json['ml_score'] as num?)?.toInt() ?? 0,
      bertScore: (json['bert_score'] as num?)?.toInt() ?? 0,
      companyPenalty: (json['company_penalty'] as num?)?.toInt() ?? 0,
      companyName: (json['company_name'] ?? 'Belirtilmemiş').toString(),
      agentVerdict: (json['agent_verdict'] ?? '').toString(),
      targetSite: json['target_site']?.toString(),
      reasons: rawReasons
          .whereType<Map<String, dynamic>>()
          .map(DetectionReasonModel.fromJson)
          .toList(),
      evaluatedAt: (json['evaluated_at'] ?? '').toString(),
    );
  }
}
