"""Text Preprocessing Module for Customer Service NLP Engine.

Provides clean, modular, and explainable text normalization:
- Lowercasing
- Punctuation removal
- Regex tokenization
- Stopword filtering with intent-preserving whitelist
- Porter-style stemming / normalization
"""

import re
import string
from typing import List

# Essential English stop words that do not carry customer service intent
# Note: Words like 'how', 'when', 'where', 'why', 'what', 'can', 'not' are intentionally
# retained because in customer service queries they distinguish e.g. "Can I return" from "Return".
DEFAULT_STOPWORDS = {
    "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are",
    "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but",
    "by", "did", "do", "does", "doing", "down", "during", "each", "few", "for", "from", "further",
    "had", "has", "have", "having", "he", "her", "here", "hers", "herself", "him", "himself", "his",
    "i", "if", "in", "into", "is", "it", "its", "itself", "just", "me", "more", "most", "my",
    "myself", "no", "nor", "now", "of", "off", "on", "once", "only", "or", "other", "our",
    "ours", "ourselves", "out", "over", "own", "s", "same", "she", "should", "so", "some", "such",
    "t", "than", "that", "the", "their", "theirs", "them", "themselves", "then", "there", "these",
    "they", "this", "those", "through", "to", "too", "under", "until", "up", "very", "was", "we",
    "were", "will", "with", "you", "your", "yours", "yourself", "yourselves"
}

# Whitelist keywords to keep even if standard stop lists include them
INTENT_CRITICAL_WORDS = {"can", "how", "what", "where", "when", "why", "not", "no"}
EFFECTIVE_STOPWORDS = DEFAULT_STOPWORDS - INTENT_CRITICAL_WORDS

# Common customer-service & conversational synonym normalization for better generalization
SYNONYM_MAP = {
    "parcel": "order",
    "package": "order",
    "shipment": "order",
    "purchase": "order",
    "bought": "order",
    "broken": "damaged",
    "defective": "damaged",
    "faulty": "damaged",
    "cracked": "damaged",
    "scratched": "damaged",
    "ruined": "damaged",
    "cost": "price",
    "fee": "price",
    "fees": "price",
    "charge": "price",
    "charges": "price",
    "pricing": "price",
    "human": "support",
    "agent": "support",
    "representative": "support",
    "person": "support",
    "staff": "support",
    "manager": "support",
    "reimburse": "refund",
    "reimbursement": "refund",
    "moneyback": "refund",
    "signin": "login",
    "logon": "login",
    "passcode": "password",
    "pwd": "password",
    "deliver": "delivery",
    "arrive": "delivery",
    "arrived": "delivery",
    "shipping": "delivery",
    "ship": "delivery",
    "voucher": "coupon",
    "promo": "coupon",
    "discount": "coupon",
    "receipt": "invoice",
    "bill": "invoice",
}


def clean_text(text: str) -> str:
    """Lowercase and strip unwanted characters/symbols."""
    if not text:
        return ""
    text = text.lower().strip()
    # Replace contractions
    text = re.sub(r"won\'t", "will not", text)
    text = re.sub(r"can\'t", "can not", text)
    text = re.sub(r"n\'t", " not", text)
    text = re.sub(r"\'re", " are", text)
    text = re.sub(r"\'s", " is", text)
    text = re.sub(r"\'d", " would", text)
    text = re.sub(r"\'ll", " will", text)
    text = re.sub(r"\'t", " not", text)
    text = re.sub(r"\'ve", " have", text)
    text = re.sub(r"\'m", " am", text)

    # Remove punctuation except spaces and letters
    text = re.sub(r"[^\w\s]", " ", text)
    # Collapse multiple whitespaces
    text = re.sub(r"\s+", " ", text).strip()
    return text


def tokenize(text: str) -> List[str]:
    """Split cleaned text into individual word tokens."""
    cleaned = clean_text(text)
    if not cleaned:
        return []
    return cleaned.split()


def remove_stopwords(tokens: List[str]) -> List[str]:
    """Filter out noise stop words while preserving critical question semantics."""
    return [t for t in tokens if t not in EFFECTIVE_STOPWORDS or t in INTENT_CRITICAL_WORDS]


def simple_stem(token: str) -> str:
    """Lightweight rule-based suffix normalization (stemming).

    Strips common inflectional suffixes like 'ing', 'ed', 'ies', 'es', 's'
    without requiring heavy external linguistic binaries.
    """
    if len(token) <= 3:
        return token

    if token.endswith("ies") and len(token) > 4:
        return token[:-3] + "y"
    if token.endswith("sses"):
        return token[:-2]
    if token.endswith("s") and not token.endswith("ss") and len(token) > 3:
        return token[:-1]
    if token.endswith("ing") and len(token) > 5:
        return token[:-3]
    if token.endswith("ed") and len(token) > 4:
        return token[:-2]
    return token


def preprocess_text(text: str, stem: bool = True, normalize_synonyms: bool = False) -> str:
    """Complete NLP preprocessing pipeline:

    Raw Text -> Lowercase -> Clean Punctuation -> Tokenize -> Filter Stopwords -> (Synonyms) -> Stem -> Joined String
    """
    tokens = tokenize(text)
    filtered = remove_stopwords(tokens)
    if normalize_synonyms:
        filtered = [SYNONYM_MAP.get(t, t) for t in filtered]
    if stem:
        stemmed = [simple_stem(t) for t in filtered]
        return " ".join(stemmed)
    return " ".join(filtered)

