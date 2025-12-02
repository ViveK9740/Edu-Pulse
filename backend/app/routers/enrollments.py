from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from bson import ObjectId
from datetime import datetime
from ..models.schemas import EnrollmentCreate
from ..routers.auth import get_current_user
from ..db.mongodb import get_database

router = APIRouter(prefix="/enrollments", tags=["Enrollments"])

@router.post("", status_code=status.HTTP_201_CREATED)
async def enroll_in_course(
    enrollment: EnrollmentCreate,
    current_user: dict = Depends(get_current_user)
):
    """Enroll student in a course"""
    if current_user["role"] != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can enroll in courses"
        )
    
    db = get_database()
    
    # Check if course exists
    if not ObjectId.is_valid(enrollment.course_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid course ID"
        )
    
    course = await db.courses.find_one({"_id": ObjectId(enrollment.course_id)})
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found"
        )
    
    # Check if already enrolled
    existing_enrollment = await db.enrollments.find_one({
        "student_id": str(current_user["_id"]),
        "course_id": enrollment.course_id
    })
    
    if existing_enrollment:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Already enrolled in this course"
        )
    
    # Create enrollment
    enrollment_data = {
        "student_id": str(current_user["_id"]),
        "course_id": enrollment.course_id,
        "enrolled_at": datetime.utcnow(),
        "progress": 0
    }
    
    await db.enrollments.insert_one(enrollment_data)
    
    # Update course enrolled count
    await db.courses.update_one(
        {"_id": ObjectId(enrollment.course_id)},
        {"$inc": {"enrolled_count": 1}}
    )
    
    return {
        "message": "Successfully enrolled in course",
        "course_id": enrollment.course_id
    }

@router.get("/my-courses")
async def get_my_enrolled_courses(current_user: dict = Depends(get_current_user)):
    """Get all courses the current student is enrolled in"""
    if current_user["role"] != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can access this endpoint"
        )
    
    db = get_database()
    
    # Get all enrollments for the student
    cursor = db.enrollments.find({"student_id": str(current_user["_id"])})
    enrollments = await cursor.to_list(length=None)
    
    if not enrollments:
        return []
    
    # Get course details for each enrollment
    enrolled_courses = []
    for enrollment in enrollments:
        course = await db.courses.find_one({"_id": ObjectId(enrollment["course_id"])})
        if course:
            course["_id"] = str(course["_id"])
            course["progress"] = enrollment.get("progress", 0)
            course["enrolled_at"] = enrollment.get("enrolled_at")
            enrolled_courses.append(course)
    
    return enrolled_courses

@router.get("/check/{course_id}")
async def check_enrollment(
    course_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Check if current user is enrolled in a course"""
    if current_user["role"] != "student":
        return {"enrolled": False}
    
    db = get_database()
    
    enrollment = await db.enrollments.find_one({
        "student_id": str(current_user["_id"]),
        "course_id": course_id
    })
    
    return {"enrolled": enrollment is not None}

@router.put("/progress/{course_id}")
async def update_progress(
    course_id: str,
    progress: int,
    current_user: dict = Depends(get_current_user)
):
    """Update course progress for enrolled student"""
    if current_user["role"] != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can update progress"
        )
    
    if not 0 <= progress <= 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Progress must be between 0 and 100"
        )
    
    db = get_database()
    
    result = await db.enrollments.update_one(
        {
            "student_id": str(current_user["_id"]),
            "course_id": course_id
        },
        {"$set": {"progress": progress}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Enrollment not found"
        )
    
    return {"message": "Progress updated successfully", "progress": progress}

@router.get("/my-enrollments")
async def get_my_enrollments(current_user: dict = Depends(get_current_user)):
    """Get simplified enrollment data for current student"""
    if current_user["role"] != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can access this endpoint"
        )
    
    db = get_database()
    cursor = db.enrollments.find({"student_id": str(current_user["_id"])})
    enrollments = await cursor.to_list(length=None)
    
    result = []
    for enrollment in enrollments:
        course = await db.courses.find_one({"_id": ObjectId(enrollment["course_id"])})
        if course:
            result.append({
                "_id": str(enrollment["_id"]),
                "course_id": enrollment["course_id"],
                "course_title": course["title"],
                "enrolled_at": enrollment["enrolled_at"],
                "progress": enrollment.get("progress", 0)
            })
    
    return result

@router.get("/instructor/students")
async def get_instructor_students(current_user: dict = Depends(get_current_user)):
    """Get all students enrolled in instructor's courses"""
    if current_user["role"] != "instructor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only instructors can access this endpoint"
        )
    
    db = get_database()
    
    # Get all courses by this instructor
    cursor = db.courses.find({"instructor_id": str(current_user["_id"])})
    courses = await cursor.to_list(length=None)
    course_ids = [str(course["_id"]) for course in courses]
    
    # Get all enrollments for these courses
    enrollments_cursor = db.enrollments.find({"course_id": {"$in": course_ids}})
    enrollments = await enrollments_cursor.to_list(length=None)
    
    # Fetch student details
    result = []
    for enrollment in enrollments:
        student = await db.users.find_one({"_id": ObjectId(enrollment["student_id"])})
        course = await db.courses.find_one({"_id": ObjectId(enrollment["course_id"])})
        
        if student and course:
            result.append({
                "student_name": student["name"],
                "student_email": student["email"],
                "course_title": course["title"],
                "enrolled_at": enrollment["enrolled_at"].strftime("%Y-%m-%d"),
                "progress": enrollment.get("progress", 0)
            })
    
    return result
