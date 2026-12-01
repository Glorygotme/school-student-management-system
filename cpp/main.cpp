#include "DynamicStudentArray.hpp"
#include <iostream>

static void printStudents(const std::vector<Student>& list) {
    for (std::size_t i = 0; i < list.size(); ++i) {
        const Student& s = list[i];
        std::cout << "  [" << i << "] " << s.firstName << " " << s.lastName
                  << " | " << s.className << " | " << s.gender
                  << " | Parent: " << s.parentName << " (" << s.parentPhone << ")\n";
    }
}

int main() {
    DynamicStudentArray manager(2);

    std::cout << "Initial capacity: " << manager.getCapacity() << "\n";

    manager.insert({"Kwame", "Mensah", "Class 1", "Male", "2019-04-12", 7, "Mr. Mensah", "0241001122", "Accra"});
    manager.insert({"Ama", "Osei", "Class 2", "Female", "2018-09-03", 8, "Mrs. Osei", "0242003344", "Kumasi"});
    // Triggers capacity doubling (2 -> 4)
    manager.insert({"Kofi", "Boateng", "Class 1", "Male", "2019-01-20", 7, "Mr. Boateng", "0243005566", "Cape Coast"});

    std::cout << "After 3 inserts -> size: " << manager.getSize()
              << ", capacity: " << manager.getCapacity() << "\n\n";

    std::cout << "Sorted alphabetically (Bubble Sort):\n";
    manager.bubbleSortByName();
    printStudents(manager.getAll());

    std::cout << "\nFilter by Class 1:\n";
    printStudents(manager.getByClass("Class 1"));

    std::cout << "\nSearch 'Ama':\n";
    printStudents(manager.search("Ama"));

    manager.deleteAt(1);
    std::cout << "\nAfter deleting index 1 (left-shift):\n";
    printStudents(manager.getAll());

    SchoolStatistics stats = manager.getStatistics(6);
    std::cout << "\nStats -> Total: " << stats.totalStudents
              << ", Male: " << stats.maleStudents
              << ", Female: " << stats.femaleStudents << "\n";

    return 0;
}
