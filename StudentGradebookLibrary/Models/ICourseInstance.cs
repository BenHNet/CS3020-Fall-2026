using System;

namespace StudentGradebookLibrary.Models
{
    public interface ICourseInstance
    {
        Guid CourseInstanceId { get; set; }

        Guid  CourseID { get; set;  }

        Semester CourseTerm { get; set; }

        int CourseYear { get; set;  }

    }
}
