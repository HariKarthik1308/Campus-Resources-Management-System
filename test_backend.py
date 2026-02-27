
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api/users/"

def test_users():
    print("Testing User API...")
    
    # 1. List Users
    try:
        response = requests.get(BASE_URL)
        print(f"GET {BASE_URL} - Status: {response.status_code}")
        if response.status_code == 200:
            print("Users found:", len(response.json()))
        else:
            print("Failed to list users:", response.text)
            return
    except Exception as e:
        print("Failed to connect:", e)
        return

    # 2. Create User
    new_user = {
        "name": "Test User API",
        "email": "testapi@example.com",
        "phone": "9998887777",
        "role": "STUDENT",
        "status": "ACTIVE",
        "password": "pass"
    }
    
    print("\nCreating User...")
    response = requests.post(BASE_URL, json=new_user)
    print(f"POST {BASE_URL} - Status: {response.status_code}")
    if response.status_code == 201:
        user_data = response.json()
        user_id = user_data['id']
        print(f"User created: {user_id}")
    else:
        print("Failed to create user:", response.text)
        # If it failed because user exists, let's try to find it
        if "unique" in response.text:
            print("User likely already exists.")
            # We can't proceed with update test if we don't have ID. 
            # In a real test we'd cleanup, but here just fetch list and pick one?
    
    # 3. Update User (if created)
    if 'user_id' in locals():
        print(f"\nUpdating User {user_id}...")
        update_data = {
            "name": "Test User API Updated",
            "email": "testapi@example.com",
            "phone": "9998887777",
            "role": "STAFF",
            "status": "ACTIVE"
        }
        response = requests.put(f"{BASE_URL}{user_id}/", json=update_data)
        print(f"PUT {BASE_URL}{user_id}/ - Status: {response.status_code}")
        if response.status_code == 200:
            print("User updated successfully.")
        else:
            print("Failed to update user:", response.text)

if __name__ == "__main__":
    test_users()
