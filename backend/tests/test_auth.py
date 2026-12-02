"""Authentication and Authorization Unit and Integration Tests."""

def test_register_new_user(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Jane Doe",
            "email": "jane@example.com",
            "password": "Password123!",
            "role": "USER"
        }
    )
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "jane@example.com"
    assert data["user"]["name"] == "Jane Doe"
    # Ensure password hash is never leaked
    assert "password" not in data["user"]
    assert "password_hash" not in data["user"]


def test_register_duplicate_email(client):
    payload = {
        "name": "Duplicate User",
        "email": "user@test.com",  # Already in fixture
        "password": "Password123!"
    }
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"].lower()


def test_login_success(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "user@test.com", "password": "UserPass123!"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "user@test.com"


def test_login_invalid_password(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "user@test.com", "password": "WrongPassword!"}
    )
    assert response.status_code == 401
    assert "invalid email or password" in response.json()["detail"].lower()


def test_get_me_authenticated(client):
    login_res = client.post(
        "/api/auth/login",
        json={"email": "user@test.com", "password": "UserPass123!"}
    )
    token = login_res.json()["access_token"]

    response = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["email"] == "user@test.com"


def test_get_me_unauthorized(client):
    response = client.get("/api/auth/me")
    assert response.status_code == 401

