"""Pytest Fixtures and Test Database Configuration."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.main import app
from backend.database import Base, get_db
from backend.database_seed import seed_database

# Use in-memory or isolated test database
TEST_DATABASE_URL = "sqlite:///./test_chatbuddy.db"

test_engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    # Seed data into test db
    db = TestingSessionLocal()
    from backend.models.user import User, UserRole
    from backend.models.faq import FAQ
    from backend.models.intent import IntentModel
    from backend.services.auth_service import hash_password
    import json
    from pathlib import Path

    admin = User(
        name="Admin Test",
        email="admin@test.com",
        password_hash=hash_password("AdminPass123!"),
        role=UserRole.ADMIN.value
    )
    user = User(
        name="User Test",
        email="user@test.com",
        password_hash=hash_password("UserPass123!"),
        role=UserRole.USER.value
    )
    db.add_all([admin, user])

    # Add a sample FAQ
    faq = FAQ(
        question="What are your business hours?",
        answer="We are open 9am to 5pm EST.",
        category="General"
    )
    db.add(faq)
    db.commit()
    db.close()

    yield

    Base.metadata.drop_all(bind=test_engine)
    # Cleanup test db file
    import os
    if os.path.exists("./test_chatbuddy.db"):
        try:
            os.remove("./test_chatbuddy.db")
        except Exception:
            pass


@pytest.fixture
def db():
    connection = test_engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)

    yield session

    session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture
def client(db):
    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

