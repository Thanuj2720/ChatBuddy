"""Knowledge Base RAG & AI Status Tests."""


def get_admin_token(client, email="admin@test.com", password="AdminPass123!"):
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    return res.json()["access_token"]


def get_user_token(client, email="user@test.com", password="UserPass123!"):
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    return res.json()["access_token"]


def test_knowledge_status_endpoint(client):
    res = client.get("/api/knowledge/status")
    assert res.status_code == 200
    data = res.json()
    assert "active_provider" in data
    assert "indexed_faqs" in data
    assert "indexed_documents" in data


def test_ingest_text_and_rag_retrieval_in_chat(client):
    admin_token = get_admin_token(client)
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    # Ingest custom product policy text
    ingest_res = client.post(
        "/api/knowledge/text",
        json={
            "title": "Warranty & Repair Policy 2026",
            "content": (
                "All ChatBuddy Pro hardware devices include a 3-year extended warranty "
                "covering battery replacement, screen defects, and motherboard diagnostics."
            ),
        },
        headers=admin_headers,
    )
    assert ingest_res.status_code == 201
    doc = ingest_res.json()
    assert doc["title"] == "Warranty & Repair Policy 2026"
    assert doc["chunk_count"] >= 1

    # Query via chat (not in intents.json, should match RAG Knowledge Base)
    user_token = get_user_token(client)
    user_headers = {"Authorization": f"Bearer {user_token}"}
    chat_res = client.post(
        "/api/chat/message",
        json={"message": "What does the ChatBuddy Pro hardware warranty cover?"},
        headers=user_headers,
    )
    assert chat_res.status_code == 200
    chat_data = chat_res.json()
    assert chat_data["is_fallback"] is False
    assert "3-year extended warranty" in chat_data["bot_message"]["message"]
    assert "Warranty & Repair Policy 2026" in chat_data["sources"]

    # Clean up document
    del_res = client.delete(f"/api/knowledge/documents/{doc['id']}", headers=admin_headers)
    assert del_res.status_code == 204
