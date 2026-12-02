"""FAQ and Admin Operations Integration Tests."""

def get_admin_token(client):
    res = client.post("/api/auth/login", json={"email": "admin@test.com", "password": "AdminPass123!"})
    return res.json()["access_token"]


def get_user_token(client):
    res = client.post("/api/auth/login", json={"email": "user@test.com", "password": "UserPass123!"})
    return res.json()["access_token"]


def test_public_faq_list(client):
    res = client.get("/api/faqs")
    assert res.status_code == 200
    faqs = res.json()
    assert isinstance(faqs, list)
    assert len(faqs) >= 1


def test_admin_create_faq(client):
    admin_token = get_admin_token(client)
    headers = {"Authorization": f"Bearer {admin_token}"}

    res = client.post(
        "/api/faqs",
        json={
            "question": "Can I exchange an item for a different size?",
            "answer": "Yes, exchanges for a different size can be requested within 30 days.",
            "category": "Returns & Refunds"
        },
        headers=headers
    )
    assert res.status_code == 201
    created = res.json()
    assert created["question"] == "Can I exchange an item for a different size?"
    faq_id = created["id"]

    # Clean up / verify delete
    del_res = client.delete(f"/api/faqs/{faq_id}", headers=headers)
    assert del_res.status_code == 204


def test_regular_user_cannot_create_faq(client):
    user_token = get_user_token(client)
    headers = {"Authorization": f"Bearer {user_token}"}

    res = client.post(
        "/api/faqs",
        json={
            "question": "Unauthorized FAQ Attempt?",
            "answer": "This should fail with 403 Forbidden.",
            "category": "Test"
        },
        headers=headers
    )
    assert res.status_code == 403


def test_admin_analytics_summary(client):
    admin_token = get_admin_token(client)
    headers = {"Authorization": f"Bearer {admin_token}"}

    res = client.get("/api/admin/analytics", headers=headers)
    assert res.status_code == 200
    analytics = res.json()
    assert "total_users" in analytics
    assert "total_conversations" in analytics
    assert "average_confidence" in analytics
    assert "intent_distribution" in analytics

