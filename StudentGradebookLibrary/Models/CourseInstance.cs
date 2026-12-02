using System;

namespace StudentGradebookLibrary.Models
{
    public class CourseInstance : ICourseInstance
    {
        public Guid CourseInstanceId { get; set; }
        public Guid CourseID { get; set; }
        public Semester CourseTerm { get; set; }
        public int CourseYear { get; set; }

        public CourseInstance()
        {
        }

        public CourseInstance(Guid courseInstanceId, Guid courseID, Semester semester, int year)
        {
            this.CourseInstanceId = courseInstanceId;
            this.CourseID = courseID;
            this.CourseTerm = semester;
            this.CourseYear = year;
        }
    }
}
