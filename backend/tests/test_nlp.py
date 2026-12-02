"""NLP Preprocessing, TF-IDF, Cosine Similarity and Confidence Tests."""

from backend.nlp.preprocessing import clean_text, tokenize, remove_stopwords, simple_stem, preprocess_text
from backend.nlp.classifier import get_classifier
from backend.nlp.responses import get_response_generator


def test_text_preprocessing():
    raw = "What's the status of my order? Can't find it!"
    cleaned = clean_text(raw)
    assert "what is the status" in cleaned
    assert "can not find it" in cleaned
    assert "?" not in cleaned
    assert "!" not in cleaned


def test_stemming():
    assert simple_stem("deliveries") == "delivery"
    assert simple_stem("tracking") == "track"
    assert simple_stem("returned") == "return"


def test_preprocess_pipeline():
    processed = preprocess_text("How can I track my shipment package?")
    assert "track" in processed
    assert "shipment" in processed or "packag" in processed


def test_nlp_intent_classification():
    classifier = get_classifier()

    # High confidence order tracking
    pred1 = classifier.predict("Where is my order?")
    assert pred1["detected_intent"] == "order_tracking"
    assert pred1["confidence"] > 0.65
    assert pred1["is_fallback"] is False

    # High confidence return product
    pred2 = classifier.predict("How do I return a product?")
    assert pred2["detected_intent"] == "return_product"
    assert pred2["confidence"] > 0.65

    # Out-of-domain nonsense query should trigger fallback
    pred_fallback = classifier.predict("quantum astrophysics of black holes orbiting mars")
    assert pred_fallback["confidence"] < 0.65
    assert pred_fallback["intent"] == "fallback"
    assert pred_fallback["is_fallback"] is True


def test_response_generator():
    generator = get_response_generator()

    res = generator.generate("What are your business hours?")
    assert res["intent"] == "business_hours"
    assert res["confidence"] > 0.65
    assert res["is_fallback"] is False
    assert len(res["reply"]) > 10

    fallback_res = generator.generate("xyzabcdefg1234567 random noise gibberish")
    assert fallback_res["intent"] == "fallback"
    assert fallback_res["is_fallback"] is True
    assert len(fallback_res["suggested_questions"]) > 0

