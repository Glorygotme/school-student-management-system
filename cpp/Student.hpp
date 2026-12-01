#ifndef STUDENT_HPP
#define STUDENT_HPP

#include <string>

struct Student {
    std::string firstName;
    std::string lastName;
    std::string className;
    std::string gender;       // "Male" or "Female"
    std::string dob;          // YYYY-MM-DD
    int age = 0;
    std::string parentName;
    std::string parentPhone;
    std::string address;
};

struct SchoolStatistics {
    int totalStudents = 0;
    int totalClasses = 0;
    int maleStudents = 0;
    int femaleStudents = 0;
};

#endif // STUDENT_HPP
