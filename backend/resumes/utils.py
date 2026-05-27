import uuid


def new_nested_id():
    return uuid.uuid4().hex[:24]


def ensure_nested_ids(items):
    """Ensure each nested list item has an _id field (Mongo-style parity for frontend)."""
    result = []
    for item in items or []:
        entry = dict(item)
        if not entry.get("_id"):
            entry["_id"] = new_nested_id()
        result.append(entry)
    return result
