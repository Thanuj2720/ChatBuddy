"""Response Selection and Suggested Questions Generator."""

import random
from typing import Any, Dict, List, Optional
from backend.nlp.classifier import get_classifier


class ResponseGenerator:
    """Selects appropriate response templates and follow-up suggestion chips."""

    def __init__(self, classifier=None):
        self.classifier = classifier or get_classifier()

    def generate(self, user_query: str) -> Dict[str, Any]:
        """Runs the NLP pipeline and returns text response, confidence, intent, and suggestions."""
        prediction = self.classifier.predict(user_query)
        is_fallback = prediction["is_fallback"]
        detected_intent = prediction["detected_intent"]
        confidence = prediction["confidence"]

        intents_dict = {
            item["tag"]: item
            for item in self.classifier.intents_data.get("intents", [])
        }
        fallback_data = self.classifier.intents_data.get("fallback", {
            "responses": ["I'm not sure I understood that. Could you please rephrase?"],
            "suggested_questions": ["What are your business hours?", "How can I track my order?"]
        })

        if is_fallback or detected_intent not in intents_dict:
            responses = fallback_data.get("responses", ["I'm sorry, I didn't quite get that."])
            suggested = fallback_data.get("suggested_questions", [])
            response_text = random.choice(responses)
            return {
                "reply": response_text,
                "intent": "fallback",
                "detected_intent": detected_intent,
                "confidence": confidence,
                "is_fallback": True,
                "suggested_questions": suggested,
                "should_offer_escalation": confidence < 0.45 or is_fallback,
                "top_candidates": prediction["top_candidates"]
            }

        intent_info = intents_dict[detected_intent]
        responses = intent_info.get("responses", ["How else can I help you?"])
        suggested = intent_info.get("suggested_questions", [])
        response_text = random.choice(responses)

        return {
            "reply": response_text,
            "intent": detected_intent,
            "detected_intent": detected_intent,
            "confidence": confidence,
            "is_fallback": False,
            "suggested_questions": suggested,
            "should_offer_escalation": detected_intent in ("contact_support", "complaint", "order_delayed"),
            "top_candidates": prediction["top_candidates"]
        }


_response_generator: Optional[ResponseGenerator] = None


def get_response_generator() -> ResponseGenerator:
    global _response_generator
    if _response_generator is None:
        _response_generator = ResponseGenerator()
    return _response_generator

