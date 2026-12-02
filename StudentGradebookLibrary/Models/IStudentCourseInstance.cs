using System;

namespace StudentGradebookLibrary.Models
{
    // Interface for a student's enrollment in a specific course instance, along with their grade
    public interface IStudentCourseInstance
    {
        Guid StudentCourseInstanceId { get; set; }
        Guid StudentId { get; set; }
        Guid CourseInstanceId { get; set; }
        float Grade { get; set; }
    }
}
