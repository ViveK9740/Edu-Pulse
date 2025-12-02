from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from bson import ObjectId
from datetime import datetime
from ..models.schemas import CourseCreate, CourseResponse
from ..routers.auth import get_current_user
from ..db.mongodb import get_database

router = APIRouter(prefix="/courses", tags=["Courses"])

@router.post("/", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
async def create_course(
    course: CourseCreate,
    current_user: dict = Depends(get_current_user)
):
    """Create a new course (Instructor only)"""
    if current_user["role"] != "instructor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only instructors can create courses"
        )
    
    db = get_database()
    
    course_dict = course.model_dump()
    course_dict["instructor_id"] = str(current_user["_id"])
    course_dict["instructor_name"] = current_user["name"]
    course_dict["enrolled_count"] = 0
    course_dict["materials"] = []
    course_dict["created_at"] = datetime.utcnow()
    
    result = await db.courses.insert_one(course_dict)
    created_course = await db.courses.find_one({"_id": result.inserted_id})
    
    created_course["_id"] = str(created_course["_id"])
    return CourseResponse(**created_course)

@router.get("/", response_model=List[CourseResponse])
async def get_courses(
    category: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=100)
):
    """Get all courses with optional filtering"""
    db = get_database()
    
    query = {}
    if category:
        query["category"] = category
    
    cursor = db.courses.find(query).skip(skip).limit(limit)
    courses = await cursor.to_list(length=limit)
    
    for course in courses:
        course["_id"] = str(course["_id"])
        if "created_at" not in course:
            course["created_at"] = datetime.utcnow()
    
    return [CourseResponse(**course) for course in courses]

@router.get("/{course_id}", response_model=CourseResponse)
async def get_course(course_id: str):
    """Get a specific course"""
    db = get_database()
    
    if not ObjectId.is_valid(course_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid course ID"
        )
    
    course = await db.courses.find_one({"_id": ObjectId(course_id)})
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    course["_id"] = str(course["_id"])
    if "created_at" not in course:
        course["created_at"] = datetime.utcnow()
    return CourseResponse(**course)

@router.put("/{course_id}", response_model=CourseResponse)
async def update_course(
    course_id: str,
    course_update: CourseCreate,
    current_user: dict = Depends(get_current_user)
):
    """Update a course (Instructor only, own courses)"""
    db = get_database()
    
    if not ObjectId.is_valid(course_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid course ID"
        )
    
    existing_course = await db.courses.find_one({"_id": ObjectId(course_id)})
    if not existing_course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    if existing_course["instructor_id"] != str(current_user["_id"]):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own courses"
        )
    
    update_data = course_update.model_dump(exclude_unset=True)
    await db.courses.update_one(
        {"_id": ObjectId(course_id)},
        {"$set": update_data}
    )
    
    updated_course = await db.courses.find_one({"_id": ObjectId(course_id)})
    updated_course["_id"] = str(updated_course["_id"])
    
    return CourseResponse(**updated_course)

@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_course(
    course_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a course (Instructor only, own courses)"""
    db = get_database()
    
    if not ObjectId.is_valid(course_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid course ID"
        )
    
    existing_course = await db.courses.find_one({"_id": ObjectId(course_id)})
    if not existing_course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    if existing_course["instructor_id"] != str(current_user["_id"]):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own courses"
        )
    
    await db.courses.delete_one({"_id": ObjectId(course_id)})
    return None

@router.get("/instructor/my-courses", response_model=List[CourseResponse])
async def get_instructor_courses(current_user: dict = Depends(get_current_user)):
    """Get all courses created by the current instructor"""
    if current_user["role"] != "instructor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only instructors can access this endpoint"
        )
    
    db = get_database()
    cursor = db.courses.find({"instructor_id": str(current_user["_id"])})
    courses = await cursor.to_list(length=None)
    
    for course in courses:
        course["_id"] = str(course["_id"])
        if "created_at" not in course:
            course["created_at"] = datetime.utcnow()
    
    return [CourseResponse(**course) for course in courses]

@router.post("/{course_id}/materials")
async def add_course_material(
    course_id: str,
    material: dict,
    current_user: dict = Depends(get_current_user)
):
    """Add material to a course (Instructor only, own courses)"""
    db = get_database()
    
    if not ObjectId.is_valid(course_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid course ID"
        )
    
    course = await db.courses.find_one({"_id": ObjectId(course_id)})
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    if course["instructor_id"] != str(current_user["_id"]):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only add materials to your own courses"
        )
    
    # Add material to course
    await db.courses.update_one(
        {"_id": ObjectId(course_id)},
        {"$push": {"materials": material}}
    )
    
    return {"message": "Material added successfully"}
