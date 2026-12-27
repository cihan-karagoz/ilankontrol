from typing import Dict, Any, List

def combine_all_scores(
    rule_res: Dict[str, Any],
    ml_res: Dict[str, Any],
    bert_res: Dict[str, Any],
    company_res: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Kural Motoru, ML Modeli, BERT Katmanı ve Şirket Web Sitesi AI Ajanı
    çıktılarını birleştirip 0-10 Nihai Risk Skoru üretir (FR-04, FR-05).
    """
    rule_score = rule_res.get("rule_score", 0)
    ml_score = ml_res.get("ml_score", 0)
    bert_score = bert_res.get("bert_score", 0)
    company_penalty = company_res.get("risk_penalty", 0)
    is_spoofing = company_res.get("is_spoofing", False)

    # Ağırlıklı kombinasyon (iç hesap 0-100, çıktı 0.0-10.0 ölçeğine dönüştürülür):
    weighted_score_100 = (
        (rule_score * 0.35) +
        (ml_score * 0.20) +
        (bert_score * 0.20) +
        (company_penalty * 0.25)
    )

    # Eğer AI Ajanı kurumsal marka taklidi (spoofing) tespit ettiyse taban risk en az 7.5/10 olur
    if is_spoofing:
        weighted_score_100 = max(75.0, weighted_score_100 + 20)

    final_score = round(min(10.0, max(0.0, weighted_score_100 / 10.0)), 1)

    # FR-05: Risk Kategorizasyonu (0-10 ölçeği)
    if final_score >= 7.0:
        risk_label = "High"
    elif final_score >= 4.0:
        risk_label = "Medium"
    else:
        risk_label = "Low"

    # Açıklamaları birleştir (FR-06)
    all_reasons = []
    for r in rule_res.get("matched_rules", []):
        all_reasons.append(r)

    # Şirket AI bulgularını ekle
    for finding in company_res.get("findings", []):
        if is_spoofing:
            ftype = "danger"
        elif company_penalty > 10:
            ftype = "warning"
        else:
            ftype = "success"
        
        all_reasons.append({
            "id": "company_ai_check",
            "type": ftype,
            "title": "Şirket & Web Sitesi AI İncelemesi",
            "description": finding
        })

    if not all_reasons:
        all_reasons.append({
            "id": "clean_posting",
            "type": "success",
            "title": "Şüpheli Örüntüye Rastlanmadı",
            "description": "Kural motoru, ML modeli ve web sitesi AI analizi ilanda belirgin bir risk unsuru saptamadı."
        })

    return {
        "final_score": final_score,
        "risk_label": risk_label,
        "breakdown": {
            "rule_score": round(min(10.0, max(0.0, rule_score / 10.0)), 1),
            "ml_score": round(min(10.0, max(0.0, ml_score / 10.0)), 1),
            "bert_score": round(min(10.0, max(0.0, bert_score / 10.0)), 1),
            "company_penalty": round(min(10.0, max(0.0, company_penalty / 10.0)), 1),
            "transformer_available": bert_res.get("available", True)
        },
        "company_verification": company_res,
        "reasons": all_reasons
    }
