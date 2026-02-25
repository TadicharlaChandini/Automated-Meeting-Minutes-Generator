import re
from collections import Counter
import datetime

# Keywords that usually indicate important discussion / decisions
SUMMARY_KEYWORDS = [
    "decided",
    "agreed",
    "completed",
    "approved",
    "progress",
    "reviewed",
    "discussed",
    "identified",
    "finalized",
    "scheduled",
]

# Keywords that usually indicate action items
ACTION_KEYWORDS = [
    "will",
    "needs to",
    "need to",
    "should",
    "assigned",
    "by",
    "before",
    "deadline",
]


def clean_sentence(sentence: str) -> str:
    """Basic cleanup for sentences"""
    sentence = sentence.strip()
    sentence = re.sub(r"\s+", " ", sentence)
    return sentence


def generate_summary(transcript: str):
    """
    Phase-1 Rule-Based Summary Generator
    - Focuses on decisions, outcomes, progress
    - Removes filler & repetition
    - Max 6 bullet points
    """

    sentences = transcript.split(".")
    summary_points = []

    for s in sentences:
        sentence = clean_sentence(s.lower())
        if not sentence:
            continue

        if any(keyword in sentence for keyword in SUMMARY_KEYWORDS):
            cleaned = clean_sentence(s)
            if cleaned not in summary_points:
                summary_points.append(cleaned)

        if len(summary_points) >= 6:
            break

    # Fallback if nothing matched
    if not summary_points:
        summary_points = [
            clean_sentence(sentences[0]) for _ in range(1)
            if sentences and clean_sentence(sentences[0])
        ]

    return summary_points


PRIORITY_HIGH = ["urgent", "asap", "immediately", "critical"]
PRIORITY_MEDIUM = ["tomorrow", "today", "by", "deadline"]
PRIORITY_LOW = ["whenever", "later", "eventually"]


def detect_priority(sentence):
    lower = sentence.lower()

    if any(word in lower for word in PRIORITY_HIGH):
        return "High"
    elif any(word in lower for word in PRIORITY_MEDIUM):
        return "Medium"
    elif any(word in lower for word in PRIORITY_LOW):
        return "Low"
    else:
        return "Medium"  # default


def extract_action_items(transcript):
    sentences = transcript.split(".")
    action_items = []

    for s in sentences:
        sentence = clean_sentence(s)
        lower = sentence.lower()

        if any(keyword in lower for keyword in ACTION_KEYWORDS):
            if len(sentence.split()) >= 4:
                priority = detect_priority(sentence)

                action_items.append({
                    "task": sentence,
                    "priority": priority
                })

    # remove duplicates
    unique = []
    seen = set()
    for item in action_items:
        if item["task"] not in seen:
            unique.append(item)
            seen.add(item["task"])

    return unique

DECISION_KEYWORDS = ["decided", "agreed", "approved", "finalized"]
DEADLINE_KEYWORDS = ["by", "before", "deadline", "tomorrow", "friday", "monday"]
RISK_KEYWORDS = ["issue", "risk", "problem", "delay", "error"]


def generate_insights(transcript, action_items):
    sentences = transcript.split(".")
    words = transcript.split()

    total_decisions = 0
    total_deadlines = 0
    risk_score = 0

    for s in sentences:
        lower = s.lower()

        if any(word in lower for word in DECISION_KEYWORDS):
            total_decisions += 1

        if any(word in lower for word in DEADLINE_KEYWORDS):
            total_deadlines += 1

        if any(word in lower for word in RISK_KEYWORDS):
            risk_score += 1

    # Determine risk level
    if risk_score >= 3:
        risk_level = "High"
    elif risk_score >= 1:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    insights = {
        "total_sentences": len(sentences),
        "total_action_items": len(action_items),
        "total_decisions": total_decisions,
        "total_deadlines": total_deadlines,
        "risk_level": risk_level,
        "meeting_length_words": len(words)
    }

    return insights
STOP_WORDS = [
    "the", "is", "and", "to", "of", "in", "for",
    "a", "on", "we", "this", "that", "has",
    "been", "are", "with", "as", "by"
]

def generate_meeting_title(transcript):
    words = re.findall(r'\b[a-zA-Z]{4,}\b', transcript.lower())

    filtered = [w for w in words if w not in STOP_WORDS]

    if not filtered:
        return "General Meeting"

    common_words = Counter(filtered).most_common(3)

    title_words = [word.capitalize() for word, _ in common_words]

    return " ".join(title_words)

def extract_next_deadline(transcript):
    lower = transcript.lower()

    today = datetime.date.today()

    if "today" in lower:
        return today
    if "tomorrow" in lower:
        return today + datetime.timedelta(days=1)
    if "friday" in lower:
        days_ahead = (4 - today.weekday()) % 7
        return today + datetime.timedelta(days=days_ahead)

    return today  # fallback
