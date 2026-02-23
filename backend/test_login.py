import requests

def test_login():
    url = "http://localhost:8000/api/auth/login"
    payload = {
        "email": "admin@company.com",
        "password": "admin123" 
    }
    
    try:
        response = requests.post(url, json=payload)
        if response.status_code == 200:
            print("✅ Login Successful!")
            print(f"Token: {response.json().get('access_token')[:20]}...")
        else:
            print(f"❌ Login Failed: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Connection Error: {e}")

if __name__ == "__main__":
    test_login()
