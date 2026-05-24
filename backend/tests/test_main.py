import pytest
from fastapi.testclient import TestClient
from backend.app.main import app
from backend.app.services.seo_service import seo_service

client = TestClient(app)

# 1. Test SEO Scorer Calculations
def test_seo_readability_ease():
    # Simple easy sentence
    res = seo_service.calculate_readability("The cat sat on the mat. It was a very nice mat.")
    assert res["score"] >= 80.0
    
    # More complex sentence
    complex_res = seo_service.calculate_readability(
        "Decentralized cryptocurrency architectures utilize multi-layered consensus protocols to ensure transaction finality."
    )
    assert complex_res["score"] < 50.0

def test_seo_density_checker():
    content = "Decentralized finance is changing the world. Decentralized finance is highly secure."
    res = seo_service.analyze_seo(content, "decentralized finance", ["secure"])
    
    assert res["keyword_count"] == 2
    assert res["keyword_density"] > 0.0
    assert "secure" not in res["suggestions"] # should find secondary keyword

# 2. Test Auth REST APIs
def test_user_auth_flow():
    # Create unique email
    import random
    rand_email = f"test_{random.randint(1000, 9999)}@example.com"
    
    # Test Register
    reg_response = client.post("/api/auth/register", json={
        "name": "Test User",
        "email": rand_email,
        "password": "secretpassword"
    })
    assert reg_response.status_code == 201
    assert reg_response.json()["email"] == rand_email
    
    # Test Duplicate Register
    dup_response = client.post("/api/auth/register", json={
        "name": "Test User",
        "email": rand_email,
        "password": "secretpassword"
    })
    assert dup_response.status_code == 400
    
    # Test Login Success
    login_response = client.post("/api/auth/login", json={
        "email": rand_email,
        "password": "secretpassword"
    })
    assert login_response.status_code == 200
    assert "access_token" in login_response.json()
    token = login_response.json()["access_token"]
    
    # Test Login Failure
    bad_login = client.post("/api/auth/login", json={
        "email": rand_email,
        "password": "wrongpassword"
    })
    assert bad_login.status_code == 401
    
    # Test JWT Protected Route (GET blogs)
    blogs_response = client.get("/api/blogs", headers={"Authorization": f"Bearer {token}"})
    assert blogs_response.status_code == 200
    assert isinstance(blogs_response.json(), list)

# 3. Test API Health checks
def test_read_root():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "Online"
