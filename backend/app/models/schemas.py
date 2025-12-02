from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, field_schema):
        field_schema.update(type="string")

# User Models
class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: str = Field(..., pattern="^(student|instructor)$")

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)

class UserInDB(UserBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class UserResponse(UserBase):
    id: str = Field(alias="_id")
    created_at: datetime

    class Config:
        populate_by_name = True

# Token Models
class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

# Course Models
class CourseBase(BaseModel):
    title: str
    description: str
    category: str
    level: str = Field(default="beginner")
    duration: Optional[int] = None

class CourseCreate(CourseBase):
    pass

class CourseInDB(CourseBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    instructor_id: str
    instructor_name: str
    materials: List[str] = []
    enrolled_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class CourseResponse(CourseBase):
    id: str = Field(alias="_id")
    instructor_id: str
    instructor_name: str
    materials: List[dict] = []
    enrolled_count: int
    created_at: datetime

    class Config:
        populate_by_name = True

# Enrollment Models
class EnrollmentCreate(BaseModel):
    course_id: str

class EnrollmentInDB(BaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    student_id: str
    course_id: str
    enrolled_at: datetime = Field(default_factory=datetime.utcnow)
    progress: int = 0

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

# Quiz Models
class QuizQuestion(BaseModel):
    id: str
    question: str
    options: List[str]
    correct_answer: int

class QuizBase(BaseModel):
    course_id: str
    title: str
    time_limit: int = 30
    questions: List[QuizQuestion] = []

class QuizCreate(QuizBase):
    pass

class QuizInDB(QuizBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class QuizResponse(QuizBase):
    id: str = Field(alias="_id")
    created_at: datetime

    class Config:
        populate_by_name = True

# Quiz Submission Models
class QuizSubmission(BaseModel):
    quiz_id: str
    answers: dict
    score: int

class QuizSubmissionInDB(QuizSubmission):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    student_id: str
    submitted_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
