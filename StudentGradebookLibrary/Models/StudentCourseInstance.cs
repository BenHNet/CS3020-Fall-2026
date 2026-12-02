using System;

namespace StudentGradebookLibrary.Models
{
    // StudentCourseInstance class implements the IStudentCourseInstance interface
    public class StudentCourseInstance : IStudentCourseInstance
    {
        public Guid StudentCourseInstanceId { get; set; }
        public Guid StudentId { get; set; }
        public Guid CourseInstanceId { get; set; }
        public float Grade { get; set; }

        // Parameterless constructor so the JSON repo can load saved enrollments
        public StudentCourseInstance()
        {
        }

        public StudentCourseInstance(Guid studentCourseInstanceId, Guid studentId, Guid courseInstanceId, float grade = 0)
        {
            this.StudentCourseInstanceId = studentCourseInstanceId;
            this.StudentId = studentId;
            this.CourseInstanceId = courseInstanceId;
            this.Grade = grade;
        }
    }
}
