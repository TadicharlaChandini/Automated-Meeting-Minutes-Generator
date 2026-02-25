from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017/")
db = client["meeting_minutes"]

users_collection = db["users"]
meetings_collection = db["meetings"]
