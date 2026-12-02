using StudentGradebookLibrary.Models;
using System.Collections.Generic;

namespace StudentGradebookLibrary.Repos
{
    public interface IRepo
    {
        void SaveStudents(List<IStudent> students);
        List<IStudent> GetStudents();

        void SaveCourses(List<ICourse> courses);
        List<ICourse> GetCourses();

        void SaveCourseInstances(List<ICourseInstance> courseInstances);
        List<ICourseInstance> GetCourseInstances();

        void SaveStudentCourseInstances(List<IStudentCourseInstance> studentCourseInstances);
        List<IStudentCourseInstance> GetStudentCourseInstances();
    }
}