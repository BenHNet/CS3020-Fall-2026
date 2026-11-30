using System;

namespace StudentGradebookLibrary.Models
{
    public class Course : ICourse
    {
        public Guid CourseId { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }

        public string CourseName
        {
            get { return this.Title; }
            set { this.Title = value; }
        }

        public Course(Guid courseId, string title, string description)
        {
            this.CourseId = courseId;
            this.Title = title;
            this.Description = description;
        }
    }
}
