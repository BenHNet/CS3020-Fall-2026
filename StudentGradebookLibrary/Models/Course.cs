using System;

namespace StudentGradebookLibrary.Models
{
    public class Course
    {
        public Guid CourseID { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }

        public string CourseName
        {
            get { return this.Title; }
            set { this.Title = value; }
        }

        public Course()
        {
            Title = string.Empty;
            Description = string.Empty;
        }

        public Course(Guid courseID, string title, string description)
        {
            this.CourseID = courseID;
            this.Title = title;
            this.Description = description;
        }
    }
}
