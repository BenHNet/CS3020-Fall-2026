#nullable enable

using StudentGradebookLibrary.Models;
using StudentGradebookLibrary.Repos;
using System;
using System.Collections.Generic;
using System.Linq;

namespace StudentGradebookLibrary.Managers
{
    public class StudentCourseInstanceManager : IStudentCourseInstanceManager
    {
        private readonly IRepo _repo;
        private readonly List<StudentCourseInstance> _studentCourseInstances;

        public StudentCourseInstanceManager(IRepo repo)
        {
            _repo = repo;
            _studentCourseInstances = _repo.GetStudentCourseInstances();
        }

        public IStudentCourseInstance Enroll(Guid studentID, Guid courseInstanceID)
        {
            // Check for duplicate enrollment
            var existingEnrollment = FindEnrollment(studentID, courseInstanceID);
            if (existingEnrollment != null)
            {
                throw new InvalidOperationException(
                    $"Student {studentID} is already enrolled in course instance {courseInstanceID}.");
            }

            // Create a new student course instance
            var studentCourseInstance = new StudentCourseInstance(Guid.NewGuid(), studentID, courseInstanceID);

            _studentCourseInstances.Add(studentCourseInstance);
            _repo.SaveStudentCourseInstances(_studentCourseInstances);

            // Return the newly created student course instance
            return studentCourseInstance;
        }

        

        public void SetGrade(Guid studentID, Guid courseInstanceID, float grade)
        {
            var studentCourseInstance = FindEnrollment(studentID, courseInstanceID);
            if (studentCourseInstance == null)
            {
                throw new InvalidOperationException(
                    $"Student {studentID} is not enrolled in course instance {courseInstanceID}.");
            }

            studentCourseInstance.Grade = grade;
            _repo.SaveStudentCourseInstances(_studentCourseInstances);
        }

        public void UnEnroll(Guid studentID, Guid courseInstanceID)
        {
            // Should we be removing the student course instance or just clearing its grade?
            // Having a way to tell if a student has unenrolled from a course would be useful.

            var studentCourseInstance = FindEnrollment(studentID, courseInstanceID);
            if (studentCourseInstance == null)
            {
                throw new InvalidOperationException(
                    $"Student {studentID} is not enrolled in course instance {courseInstanceID}.");
            }

            _studentCourseInstances.Remove(studentCourseInstance);
            _repo.SaveStudentCourseInstances(_studentCourseInstances);
        }

        public List<IStudentCourseInstance> GetEnrollmentsForCourse(Guid courseInstanceID)
        {
            return _studentCourseInstances
                .Where(enrollment => enrollment.CourseInstanceID == courseInstanceID)
                .Cast<IStudentCourseInstance>()
                .ToList();
        }

        public List<IStudentCourseInstance> GetEnrollmentsForStudent(Guid studentID)
        {
            return _studentCourseInstances
                .Where(enrollment => enrollment.StudentID == studentID)
                .Cast<IStudentCourseInstance>()
                .ToList();
        }
        // Helper method to find a student course instance
        private StudentCourseInstance? FindEnrollment(Guid studentID, Guid courseInstanceID)
        {
            return _studentCourseInstances.FirstOrDefault(
                sci => sci.StudentID == studentID && sci.CourseInstanceID == courseInstanceID);
        }


        
    }
}