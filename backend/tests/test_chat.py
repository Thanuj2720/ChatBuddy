"""Chat, Conversation History, and Escalation Integration Tests."""

def get_auth_token(client, email="user@test.com", password="UserPass123!"):
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    return res.json()["access_token"]


def test_send_message_creates_conversation_and_replies(client):
    token = get_auth_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    response = client.post(
        "/api/chat/message",
        json={"message": "How can I track my order?"},
        headers=headers
    )
    assert response.status_code == 200
    data = response.json()
    assert data["conversation_id"] is not None
    assert data["intent"] == "order_tracking"
    assert data["confidence"] > 0.65
    assert data["user_message"]["sender"] == "user"
    assert data["bot_message"]["sender"] == "bot"
    assert "track" in data["bot_message"]["message"].lower() or "orders" in data["bot_message"]["message"].lower()

    conv_id = data["conversation_id"]

    # Continue conversation
    response2 = client.post(
        "/api/chat/message",
        json={"conversation_id": conv_id, "message": "Can I cancel my order?"},
        headers=headers
    )
    assert response2.status_code == 200
    data2 = response2.json()
    assert data2["conversation_id"] == conv_id
    assert data2["intent"] == "cancel_order"


def test_get_conversations_and_detail(client):
    token = get_auth_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    # Send a message
    res = client.post(
        "/api/chat/message",
        json={"message": "What payment methods do you accept?"},
        headers=headers
    )
    conv_id = res.json()["conversation_id"]

    # List conversations
    list_res = client.get("/api/chat/conversations", headers=headers)
    assert list_res.status_code == 200
    conversations = list_res.json()
    assert len(conversations) >= 1
    assert any(c["id"] == conv_id for c in conversations)

    # Get conversation details
    detail_res = client.get(f"/api/chat/conversations/{conv_id}", headers=headers)
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert len(detail["messages"]) >= 2  # user and bot messages


def test_escalate_conversation(client):
    token = get_auth_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    # Start chat
    res = client.post(
        "/api/chat/message",
        json={"message": "I received a damaged item and need a manager"},
        headers=headers
    )
    conv_id = res.json()["conversation_id"]

    # Escalate
    esc_res = client.post(
        "/api/chat/escalate",
        json={
            "conversation_id": conv_id,
            "reason": "Damaged goods claim",
            "notes": "Customer requested urgent supervisor review"
        },
        headers=headers
    )
    assert esc_res.status_code == 201
    esc_data = esc_res.json()
    assert esc_data["conversation_id"] == conv_id
    assert esc_data["status"] == "pending"

