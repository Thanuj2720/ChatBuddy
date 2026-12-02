"""Intent Classification Module using TF-IDF and Cosine Similarity."""

import json
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from backend.nlp.preprocessing import preprocess_text


class IntentClassifier:
    """Lightweight NLP Intent Classifier using TF-IDF vectorization

    and Cosine Similarity against pattern examples.
    """

    def __init__(self, confidence_threshold: float = 0.65):
        self.confidence_threshold = confidence_threshold
        self.vectorizer: Optional[TfidfVectorizer] = None
        self.tfidf_matrix: Optional[np.ndarray] = None
        self.pattern_to_intent: List[str] = []
        self.raw_patterns: List[str] = []
        self.intents_data: Dict[str, Any] = {}
        self.is_trained: bool = False

    def load_dataset(self, dataset_path: str) -> Dict[str, Any]:
        """Load intents definition from JSON file."""
        p = Path(dataset_path)
        if not p.is_absolute():
            # relative to project root or current working dir
            p = Path(__file__).resolve().parent.parent / "data" / "intents.json"

        with open(p, "r", encoding="utf-8") as f:
            data = json.load(f)
        self.intents_data = data
        return data

    def train(self, dataset: Optional[Dict[str, Any]] = None) -> None:
        """Extract patterns, preprocess, and fit the TF-IDF vectorizer."""
        if dataset:
            self.intents_data = dataset
        elif not self.intents_data:
            self.load_dataset("backend/data/intents.json")

        corpus: List[str] = []
        pattern_labels: List[str] = []
        raw_list: List[str] = []

        for intent in self.intents_data.get("intents", []):
            tag = intent["tag"]
            patterns = intent.get("patterns", [])
            for pattern in patterns:
                cleaned = preprocess_text(pattern, normalize_synonyms=True)
                if cleaned:
                    corpus.append(cleaned)
                    pattern_labels.append(tag)
                    raw_list.append(pattern)

        if not corpus:
            raise ValueError("Corpus cannot be empty for intent classifier training.")

        # Fit TF-IDF Vectorizer with unigrams and bigrams
        self.vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            sublinear_tf=True,
            norm="l2"
        )
        self.tfidf_matrix = self.vectorizer.fit_transform(corpus)
        self.pattern_to_intent = pattern_labels
        self.raw_patterns = raw_list
        self.is_trained = True

    def predict(self, query: str) -> Dict[str, Any]:
        """Classify a user query and calculate cosine similarity confidence."""
        if not self.is_trained or self.vectorizer is None or self.tfidf_matrix is None:
            raise RuntimeError("Classifier has not been trained yet. Call train() first.")

        cleaned_query = preprocess_text(query, normalize_synonyms=True)
        if not cleaned_query:
            return {
                "intent": "fallback",
                "confidence": 0.0,
                "is_fallback": True,
                "matched_pattern": None,
                "top_candidates": []
            }

        # Vectorize incoming query
        query_vec = self.vectorizer.transform([cleaned_query])

        # Compute cosine similarity against all training pattern vectors
        similarities = cosine_similarity(query_vec, self.tfidf_matrix).flatten()

        if len(similarities) == 0:
            return {
                "intent": "fallback",
                "confidence": 0.0,
                "is_fallback": True,
                "matched_pattern": None,
                "top_candidates": []
            }

        # Aggregate top score per intent tag
        intent_scores: Dict[str, float] = {}
        intent_best_pattern: Dict[str, str] = {}

        for score, tag, raw_p in zip(similarities, self.pattern_to_intent, self.raw_patterns):
            s = float(score)
            if tag not in intent_scores or s > intent_scores[tag]:
                intent_scores[tag] = s
                intent_best_pattern[tag] = raw_p

        # Sort intents by confidence descending
        sorted_intents = sorted(intent_scores.items(), key=lambda item: item[1], reverse=True)

        best_intent, best_confidence = sorted_intents[0]
        best_pattern = intent_best_pattern.get(best_intent)

        # Scale confidence nicely rounded
        confidence_rounded = round(best_confidence, 4)
        is_fallback = confidence_rounded < self.confidence_threshold

        predicted_intent = "fallback" if is_fallback else best_intent

        # Format top candidates for transparency
        top_candidates = [
            {"intent": tag, "confidence": round(score, 4)}
            for tag, score in sorted_intents[:4]
            if score > 0.05
        ]

        return {
            "intent": predicted_intent,
            "detected_intent": best_intent,
            "confidence": confidence_rounded,
            "is_fallback": is_fallback,
            "matched_pattern": best_pattern if not is_fallback else None,
            "top_candidates": top_candidates
        }


# Singleton instance for fast caching across application requests
_classifier_instance: Optional[IntentClassifier] = None


def get_classifier(threshold: float = 0.65) -> IntentClassifier:
    """Return an initialized, trained singleton instance of IntentClassifier."""
    global _classifier_instance
    if _classifier_instance is None:
        classifier = IntentClassifier(confidence_threshold=threshold)
        classifier.train()
        _classifier_instance = classifier
    return _classifier_instance

