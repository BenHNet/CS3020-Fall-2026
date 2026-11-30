using StudentGradebookLibrary.Models;
using StudentGradebookLibrary.Repos;
using System;
using System.Collections.Generic;
using System.Linq;

namespace StudentGradebookLibrary.Managers
{
    // StudentManager class implements the IStudentManager interface
    public class StudentManager : IStudentManager
    {
        // List to hold students in memory
        private List<IStudent> _students;

        // Repo used to save and load student data
        private IRepo _repo;

        public StudentManager(IRepo repo)
        {
            // Use the provided repo and then fill the students
            _repo = repo;
            _students = _repo.GetStudents();
        }

        // Implement Methods from IStudentManager interface below
        public void Create(IStudent student)
        {
            ValidateStudent(student);

            // Check if a student with the same name already exists
            if (_students.Exists(s => s.FirstName.Equals(student.FirstName, StringComparison.OrdinalIgnoreCase))
                && _students.Exists(s => s.LastName.Equals(student.LastName, StringComparison.OrdinalIgnoreCase)))
            {
                throw new InvalidOperationException("Student already exists.");
            }

            // Add the new student to the list and save it using the repo
            student.StudentId = Guid.NewGuid(); // Assign a new unique ID to the student
            _students.Add(student);
            _repo.SaveStudents(this._students);
        }

        public List<IStudent> GetAll()
        {
            // Load the students from the repo to ensure we have the latest data    
            _students = _repo.GetStudents();
            return _students;
        }

        public IStudent Get(Guid studentId)
        {
            // Return the student with the specified ID, or null if not found
            return _students.FirstOrDefault(s => s.StudentId == studentId);
        }

        public void Update(IStudent student)
        {
            // Validate the student object before proceeding
            ValidateStudent(student);

            // Find the student to update
            var thisStudent = Get(student.StudentId);

            // If the student doesn't exist, throw an exception
            if (thisStudent == null)
            {
                throw new InvalidOperationException("Student doesn't exist.");
            }

            thisStudent.FirstName = student.FirstName;
            thisStudent.LastName = student.LastName;
            _repo.SaveStudents(this._students);
        }

        public void Delete(Guid studentId)
        {
            // Find the student to delete
            var thisStudent = Get(studentId);

            // If the student doesn't exist, throw an exception
            if (thisStudent == null)
            {
                throw new InvalidOperationException("Student doesn't exist.");
            }

            // Remove the student from the list and save the changes using the repo
            _students.Remove(thisStudent);
            _repo.SaveStudents(_students);
        }

        // Private method to validate student data
        private static void ValidateStudent(IStudent student)
        {
            if (student == null)
            {
                throw new ArgumentNullException(nameof(student), "Student cannot be null.");
            }

            if (string.IsNullOrEmpty(student.FirstName))
            {
                throw new ArgumentException("Student first name cannot be empty.", nameof(student.FirstName));
            }

            if (string.IsNullOrEmpty(student.LastName))
            {
                throw new ArgumentException("Student last name cannot be empty.", nameof(student.LastName));
            }
        }
    }
}