using System;

namespace StudentGradebookLibrary.Models
{
    public interface ICourse
    {
        string CourseName { get; set; }

        Guid  CourseId { get; set; }

        string Description { get; set; }
        
    }
}
