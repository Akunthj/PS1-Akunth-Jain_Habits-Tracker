from fastapi import FastAPI,HTTPException,Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import Column, Integer, String , ForeignKey,Date,Boolean,DateTime
from database import engine,Base,get_db
from pydantic import BaseModel,EmailStr
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from jose import jwt,JWTError
from datetime import datetime, timedelta,date
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional
import google.generativeai as genai
import os
from dotenv import load_dotenv

SECRET_KEY = "my_super_secret_key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

app = FastAPI(title="Habits Tracker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)

def hash_password(password: str):
    return pwd_context.hash(password)

def create_access_token(user_id: int):
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "sub": str(user_id),
        "exp": expire
    }
    token = jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )
    return token

def verify_token(token: str):
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )
        return user_id
    except JWTError:
        raise HTTPException(status_code=401,detail="Invalid token")
    
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)

class Habit(Base):
    __tablename__="habits"
    id = Column(Integer,primary_key=True,index=True)
    title=Column(String,nullable=False)
    description = Column(String)
    target_days_per_week = Column(Integer,nullable=False)
    user_id= Column(Integer,ForeignKey("users.id"),nullable=False)

class HabitLog(Base):
    __tablename__="habit_logs"
    id = Column(Integer,primary_key=True,index=True)
    habit_id= Column(Integer,ForeignKey("habits.id"),nullable=False)
    date=Column(Date,nullable=False)
    completed=Column(Boolean,nullable=False)

class AIReport(Base):
    __tablename__="ai_reports"
    id = Column(Integer,primary_key=True,index=True)
    user_id = Column(Integer,ForeignKey("users.id"),nullable=False)
    report_text = Column(String,nullable=False)
    created_at = Column(DateTime,default=datetime.utcnow)

class HabitLogCreate(BaseModel):
    habit_id: int
    date:date
    completed:bool

class HabitLogUpdate(BaseModel):
    completed:bool

class HabitCreate(BaseModel):
    title: str
    description:str
    target_days_per_week: int

class HabitUpdate(BaseModel):
    title: Optional[str]=None
    description: Optional[str]=None
    target_days_per_week: Optional[int]=None

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

Base.metadata.create_all(bind=engine)
security = HTTPBearer()

@app.post("/auth/register")
def register(user: UserCreate, db:Session = Depends(get_db)):
    existing_user=db.query(User).filter(User.email==user.email).first()
    if existing_user:
        raise HTTPException(status_code=400,detail="Email already registered")
    hashed_pw = hash_password(user.password)
    new_user = User(name=user.name,email=user.email,hashed_password=hashed_pw)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {
        "message": "User registered successfuly",
        "user_id": new_user.id
    }

@app.post("/auth/login")
def login(user: UserLogin, db:Session = Depends(get_db)):
    existing_user=db.query(User).filter(User.email==user.email).first()
    if not existing_user:
        raise HTTPException(status_code=401,detail="Invalid Credentials")
    if not pwd_context.verify(user.password,existing_user.hashed_password):
        raise HTTPException(status_code=401,detail="Invalid Credentials")
    access_token= create_access_token(existing_user.id)
    return{
        "access_token":access_token,
        "token_type":"bearer",
        "user_id":existing_user.id,
        "name": existing_user.name,
    }

@app.get("/auth/me")
def get_user(Credentials: HTTPAuthorizationCredentials = Depends(security), db:Session=Depends(get_db)):
    token = Credentials.credentials
    user_id=verify_token(token)
    user = db.query(User).filter(User.id==int(user_id)).first()
    if not user:
        raise HTTPException(status_code=404,detail="User not found")
    return user
    
@app.post("/habits")
def create_habit(habit:HabitCreate,db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    new_habit=Habit(title=habit.title,description=habit.description,target_days_per_week=habit.target_days_per_week,user_id=current_user.id)
    db.add(new_habit)
    db.commit()
    db.refresh(new_habit)
    return{
        "message":"Habit created successfully",
        "habit_id":new_habit.id
    }

@app.get("/habits")
def get_all_habits(db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    habits = db.query(Habit).filter(Habit.user_id==current_user.id).all()
    return{
        "habits":habits
    }

@app.get("/habits/{habit_id}")
def get_habit(habit_id:int,db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    habit = db.query(Habit).filter(Habit.id==habit_id,Habit.user_id==current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404,detail="Habit Not Found")
    return {
        "id": habit.id,
        "title": habit.title,
        "description": habit.description,
        "target_days_per_week": habit.target_days_per_week
    }

@app.put("/habits/{habit_id}")
def update_habit(habit_id:int,updated_habit:HabitUpdate,db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    habit = db.query(Habit).filter(Habit.id==habit_id,Habit.user_id==current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404,detail="Habit Not Found")
    if updated_habit.title is not None:
        habit.title=updated_habit.title
    if updated_habit.description is not None:
        habit.description=updated_habit.description
    if updated_habit.target_days_per_week is not None:
        habit.target_days_per_week=updated_habit.target_days_per_week
    db.commit()
    db.refresh(habit)
    return {
        "id": habit.id,
        "title": habit.title,
        "description": habit.description,
        "target_days_per_week": habit.target_days_per_week
    }

@app.delete("/habits/{habit_id}")
def delete_habit(habit_id:int,db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    habit = db.query(Habit).filter(Habit.id==habit_id,Habit.user_id==current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404,detail="Habit Not Found")
    db.delete(habit)
    db.commit()
    return{
        "message":f"Habit {habit_id} deleted"
    }
    
@app.post("/logs")
def create_log(log: HabitLogCreate,db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    habit = db.query(Habit).filter(Habit.id==log.habit_id,Habit.user_id==current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404,detail="Habit not found")
    existing_log=db.query(HabitLog).filter(HabitLog.habit_id==log.habit_id,HabitLog.date==log.date).first()
    if existing_log:
        raise HTTPException(status_code=400,detail="Log already exists for this date")
    new_log=HabitLog(habit_id=log.habit_id,date=log.date,completed=log.completed)
    db.add(new_log)
    db.commit()
    db.refresh(new_log)
    return{
        "message":"Log created successfully",
        "log_id":new_log.id
    }

@app.get("/logs")
def get_all_logs(db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    logs = db.query(HabitLog).join(Habit).filter(Habit.user_id==current_user.id).all()
    return{
        "logs":logs
    }

@app.get("/logs/{habit_id}")
def get_specific_log(habit_id:int,db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    habit = db.query(Habit).filter(Habit.id==habit_id,Habit.user_id==current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404,detail="Habit not found")
    logs=db.query(HabitLog).filter(HabitLog.habit_id==habit_id).order_by(HabitLog.date.desc()).all()
    return{
        "logs":logs
    }

@app.put("/logs/{log_id}")
def update_log(log_id:int,updated_log:HabitLogUpdate,db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    log = db.query(HabitLog).join(Habit).filter(HabitLog.id==log_id,Habit.user_id==current_user.id).first()
    if not log:
        raise HTTPException(status_code=404,detail="Log not found")
    log.completed=updated_log.completed
    db.commit()
    db.refresh(log)
    return{
        "message":"Log updated successfully",
        "log_id":log.id,
        "completed":log.completed
    }

@app.get("/analytics/streak/{habit_id}")
def get_streak(habit_id:int,db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    habit = db.query(Habit).filter(Habit.id==habit_id,Habit.user_id==current_user.id).first()
    if not habit:
        raise HTTPException(status_code=404,detail="Habit not found")
    logs=db.query(HabitLog).filter(HabitLog.habit_id==habit_id,HabitLog.completed==True).order_by(HabitLog.date.desc()).all()
    dates = {log.date for log in logs}
    streak=0
    current_day = date.today()
    if current_day in dates:
        streak+=1
    current_day-=timedelta(days=1)
    while current_day in dates:
        streak+=1
        current_day-=timedelta(days=1)
    return{
        "habit":habit.title,
        "current_streak": streak
    }

@app.get("/analytics/habits")
def habit_analytics(db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    habits = db.query(Habit).filter(Habit.user_id==current_user.id).all()
    result =[]
    for habit in habits:
        logs = db.query(HabitLog).filter(HabitLog.habit_id==habit.id).all()
        length = len(logs)
        completed_logs= sum(1 for log in logs if log.completed)
        success_rate = (completed_logs/length)*100 if length>0 else 0
        result.append({"habit_id":habit.id,"habit":habit.title,"completed_logs":completed_logs,"total_logs":length,"success_rate":round(success_rate,2)})
    return{
        "result":result
    }

@app.get("/analytics/dashboard")
def get_dashboard(db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    total_habits=db.query(Habit).filter(Habit.user_id==current_user.id).count()
    total_logs=db.query(HabitLog).join(Habit).filter(Habit.user_id==current_user.id).count()
    completed_logs=db.query(HabitLog).join(Habit).filter(Habit.user_id==current_user.id,HabitLog.completed==True).count()
    success_rate = (completed_logs/total_logs)*100 if total_logs>0 else 0
    habits=db.query(Habit).filter(Habit.user_id==current_user.id).all()
    best_habit=None
    best_rate=0
    for habit in habits:
        logs = db.query(HabitLog).filter(HabitLog.habit_id==habit.id).all()
        length = len(logs)
        completed= sum(1 for log in logs if log.completed)
        current_success_rate = (completed/length)*100 if length>0 else 0
        if current_success_rate>best_rate:
            best_rate=current_success_rate
            best_habit=habit.title
    return{
        "total_habits":total_habits,
        "total_logs":total_logs,
        "completed_logs":completed_logs,
        "success_rate":round(success_rate,2),
        "best_habit":best_habit,
        "best_success_rate":round(best_rate,2)
    }

load_dotenv()
GEMINI_API_KEY=os.environ.get("GEMINI_API_KEY","")
genai.configure(api_key=GEMINI_API_KEY)
model=genai.GenerativeModel("gemini-2.5-flash")

@app.post("/reports/generate")
def generate_report(db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    habits = db.query(Habit).filter(Habit.user_id==current_user.id).all()
    habit_summary=""
    for habit in habits:
        logs = db.query(HabitLog).filter(HabitLog.habit_id==habit.id).all()
        length = len(logs)
        completed= sum(1 for log in logs if log.completed)
        success_rate = (completed/length)*100 if length>0 else 0
        habit_summary+=(f"Habit:{habit.title}\n" f"Target_days_per_week:{habit.target_days_per_week}\n"
                        f"Completed:{completed}\n" f"success_rate: {round(success_rate,2)}%\n\n")
    prompt = f"""You are a habit coach.
    Analyze the user's habits.
    Data:
    {habit_summary}
    Give:
    1. Strong habits
    2. Weak habits
    3. Patterns
    4. Actionable advice
    5. Motivation
    Keep the report under 100 words."""
    try:
        response = model.generate_content(prompt)
    except Exception as e:
        raise HTTPException(status_code=500,detail="Failed to generate report")
    report_text=response.text
    new_report=AIReport(user_id=current_user.id,report_text=report_text)
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    return{
        "report":report_text,
        "report_id":new_report.id
    }
    
@app.get("/reports")
def get_reports(db:Session=Depends(get_db),current_user:User=Depends(get_user)):
    reports=db.query(AIReport).filter(AIReport.user_id==current_user.id).order_by(AIReport.created_at.desc()).all()
    return{
        "reports":reports
    }