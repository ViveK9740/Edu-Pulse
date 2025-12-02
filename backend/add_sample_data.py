"""
Script to add sample courses with materials to the database
Run this after creating an instructor account
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
import bcrypt

# MongoDB connection
MONGODB_URI = "mongodb+srv://edu-pulse:edupulse%40123@cluster0.9ndzyfa.mongodb.net/edupulse?retryWrites=true&w=majority"

async def add_sample_data():
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client.edupulse
    
    print("🔄 Adding sample data...")
    
    # Create instructor if doesn't exist
    instructor_email = "instructor@test.com"
    existing_instructor = await db.users.find_one({"email": instructor_email})
    
    if not existing_instructor:
        password = "instructor123"
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        instructor_data = {
            "email": instructor_email,
            "name": "Demo Instructor",
            "role": "instructor",
            "password_hash": hashed,
            "created_at": datetime.utcnow()
        }
        result = await db.users.insert_one(instructor_data)
        instructor_id = str(result.inserted_id)
        print(f"✅ Created instructor account: {instructor_email} / {password}")
    else:
        instructor_id = str(existing_instructor["_id"])
        print(f"✅ Using existing instructor: {instructor_email}")
    
    # Create student if doesn't exist
    student_email = "student@test.com"
    existing_student = await db.users.find_one({"email": student_email})
    
    if not existing_student:
        password = "student123"
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        student_data = {
            "email": student_email,
            "name": "Demo Student",
            "role": "student",
            "password_hash": hashed,
            "created_at": datetime.utcnow()
        }
        await db.users.insert_one(student_data)
        print(f"✅ Created student account: {student_email} / {password}")
    else:
        print(f"✅ Using existing student: {student_email}")
    
    # Sample courses with materials
    sample_courses = [
        {
            "title": "Introduction to Python Programming",
            "description": "Learn Python from scratch with hands-on projects and exercises. Perfect for beginners who want to start their programming journey.",
            "category": "programming",
            "level": "beginner",
            "duration": 40,
            "instructor_id": instructor_id,
            "instructor_name": "Demo Instructor",
            "enrolled_count": 0,
            "created_at": datetime.utcnow(),
            "materials": [
                {
                    "title": "Module 1: Python Basics",
                    "type": "video",
                    "description": "Introduction to Python syntax, variables, and data types",
                    "content": "Welcome to Python! In this module, you'll learn:\n• Python installation and setup\n• Variables and data types\n• Basic operators\n• Input and output operations"
                },
                {
                    "title": "Module 2: Control Flow",
                    "type": "document",
                    "description": "Conditional statements and loops",
                    "content": "Learn how to control program flow:\n• If-else statements\n• For loops\n• While loops\n• Break and continue statements"
                },
                {
                    "title": "Module 3: Functions",
                    "type": "video",
                    "description": "Creating and using functions in Python",
                    "content": "Master Python functions:\n• Function definition and calling\n• Parameters and arguments\n• Return values\n• Lambda functions\n• Scope and lifetime of variables"
                },
                {
                    "title": "Module 4: Data Structures",
                    "type": "document",
                    "description": "Lists, tuples, dictionaries, and sets",
                    "content": "Explore Python data structures:\n• Lists and list methods\n• Tuples\n• Dictionaries\n• Sets\n• List comprehensions"
                }
            ]
        },
        {
            "title": "Web Design Fundamentals",
            "description": "Master HTML, CSS, and responsive design principles. Create beautiful websites from scratch.",
            "category": "design",
            "level": "beginner",
            "duration": 30,
            "instructor_id": instructor_id,
            "instructor_name": "Demo Instructor",
            "enrolled_count": 0,
            "created_at": datetime.utcnow(),
            "materials": [
                {
                    "title": "HTML Essentials",
                    "type": "video",
                    "description": "Learn HTML5 tags and structure",
                    "content": "HTML fundamentals:\n• Document structure\n• Semantic HTML\n• Forms and inputs\n• Media elements\n• Accessibility basics"
                },
                {
                    "title": "CSS Styling",
                    "type": "document",
                    "description": "Styling with CSS3",
                    "content": "CSS techniques:\n• Selectors and specificity\n• Box model\n• Flexbox layout\n• Grid layout\n• Animations and transitions"
                },
                {
                    "title": "Responsive Design",
                    "type": "video",
                    "description": "Creating mobile-friendly websites",
                    "content": "Responsive web design:\n• Media queries\n• Mobile-first approach\n• Responsive images\n• Viewport meta tag\n• Testing on different devices"
                }
            ]
        },
        {
            "title": "Digital Marketing Mastery",
            "description": "Learn modern digital marketing techniques including SEO, social media, and content marketing.",
            "category": "marketing",
            "level": "intermediate",
            "duration": 35,
            "instructor_id": instructor_id,
            "instructor_name": "Demo Instructor",
            "enrolled_count": 0,
            "created_at": datetime.utcnow(),
            "materials": [
                {
                    "title": "SEO Fundamentals",
                    "type": "document",
                    "description": "Search Engine Optimization basics",
                    "content": "Master SEO:\n• Keyword research\n• On-page optimization\n• Link building\n• Technical SEO\n• Analytics and tracking"
                },
                {
                    "title": "Social Media Strategy",
                    "type": "video",
                    "description": "Building effective social media campaigns",
                    "content": "Social media marketing:\n• Platform selection\n• Content creation\n• Community management\n• Paid advertising\n• Measuring ROI"
                },
                {
                    "title": "Content Marketing",
                    "type": "document",
                    "description": "Creating valuable content that converts",
                    "content": "Content strategy:\n• Audience research\n• Content planning\n• Writing compelling copy\n• Distribution channels\n• Performance metrics"
                }
            ]
        }
    ]
    
    # Clear existing sample courses
    await db.courses.delete_many({"instructor_id": instructor_id})
    
    # Insert courses
    for course in sample_courses:
        result = await db.courses.insert_one(course)
        print(f"✅ Added course: {course['title']}")
    
    print("\n🎉 Sample data added successfully!")
    print("\n📝 Test Accounts:")
    print(f"   Instructor: instructor@test.com / instructor123")
    print(f"   Student: student@test.com / student123")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(add_sample_data())
