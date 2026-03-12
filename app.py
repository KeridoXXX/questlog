from flask import Flask, render_template, request, jsonify
import x
import uuid
app = Flask(__name__, static_folder="static")


########## Page Routes ##########

@app.route('/')
def index():
    return render_template("index.html")

@app.route('/login')
def login_page():
    return render_template("login.html")

@app.route('/signup')
def signup_page():
    return render_template("signup.html")

@app.route('/quests')
def quests_page():
    return render_template("quests.html")



########## API Endpoints ##########


##### Health Check Endpoint
@app.route('/api/healthz') #see if the API is alive
def healthz():
    return {"status": "ok"}


##### Signup Enpoint
@app.post('/api/signup')
def signup():
    try:
        db, cursor = x.db()
        data = request.get_json()
        username = data.get("username", "").strip()
        password = data.get("password", "").strip()
        cursor = db.cursor()
        query = "INSERT INTO users (username, password) VALUES (%s, %s)"
        cursor.execute(query, (username, password))
        db.commit()
        return {"message": "user created successfully"}
    except Exception as e:
        if "Duplicate entry" in str(e):
            return {"message": "username already exists"}, 409
        else:
            return {"message": "signup failed"}, 500
        

##### Login Endpoint
@app.post('/api/login')
def login():
    db, cursor = x.db()
    data = request.get_json()
    username = data.get("username", "").strip()
    password = data.get("password", "").strip()

    cursor = db.cursor()

    query = "SELECT * FROM users WHERE username = %s AND password = %s"
    cursor.execute(query, (username, password))
    user = cursor.fetchone()

    if user:
        return {"message": "login successful", "user_id": user[0], "username": user[1]}
    else:
        return {"message": "invalid credentials"}, 401


##### Get Quests Endpoint 
@app.route('/api/quests') # get is probably the default request on any given route
def get_quests():
    db, cursor = x.db()
    user_id = request.args.get("user_id")
    query = "SELECT * FROM quests WHERE user_id = %s"
    cursor.execute(query, (user_id,))
    quests = cursor.fetchall()
    return jsonify(quests)


##### Create Quest Endpoint
@app.post('/api/quests')
def create_quest():
    db, cursor = x.db()
    # do i need to grab the data in a different way since im converting to json
    data = request.get_json()
    title = data.get("title", "").strip()
    description = data.get("description", "").strip()
    user_id = data.get("user_id", "").strip()

    cursor = db.cursor()

    query = "INSERT INTO quests (title, description, user_id) VALUES (%s, %s, %s)"
    cursor.execute(query, (title, description, user_id))
    db.commit()

    return {"message": "quest created successfully"}


##### Delete Quest Endpoint
@app.delete('/api/quests/<int:quest_id>')
def delete_quest(quest_id):
    db, cursor = x.db()
    cursor = db.cursor()
    query = "DELETE FROM quests WHERE quest_id = %s"
    cursor.execute(query, (quest_id,))
    db.commit()

    return {"message": "quest deleted successfully"}


##### Update Quest Endpoint
@app.put('/api/quests/<int:quest_id>')
def update_quest(quest_id):
    db, cursor = x.db()
    data = request.get_json() # get json instead of formfields
    title = data.get("title", "").strip()
    description = data.get("description", "").strip()
    is_completed = data.get("is_completed")  # Don't set a default value

    cursor = db.cursor()

    # Check if is_completed was explicitly provided in the request
    if "is_completed" in data:
        # Only update completed status
        query = "UPDATE quests SET is_completed = %s WHERE quest_id = %s"
        cursor.execute(query, (is_completed, quest_id))
    else:
        # Update title and description
        query = "UPDATE quests SET title = %s, description = %s WHERE quest_id = %s"
        cursor.execute(query, (title, description, quest_id))
    db.commit()

    return {"message": "quest updated successfully"}

##### Complete Quest Endpoint
#no clue if we need this perhaps update quest can handle it - it could with a dynamic query :P

app.run(debug=True)
