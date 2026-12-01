# St. Jude Basic School — Administration Portal

A professionally structured, 100% offline school administration portal with a dedicated C++ dynamic array implementation side by side.

## Project Structure

```text
st-jude-portal/
├── index.html                        # Main HTML entry point
├── README.md                         # Project documentation
├── assets/
│   ├── css/
│   │   └── styles.css                # Offline stylesheet
│   └── js/
│       ├── icons.js                  # Built-in SVG icons
│       ├── dynamic-array.js          # DynamicStudentArray (mirrors C++ logic)
│       ├── state.js                  # App state & localStorage persistence
│       ├── utils.js                  # Helpers, avatars, toast, photo resizing
│       ├── navigation.js             # Sidebar & view routing
│       ├── modals.js                 # View, edit, delete, promote & print modals
│       ├── auth.js                   # Offline administrator authentication
│       ├── main.js                   # App initialization on DOMContentLoaded
│       └── views/
│           ├── dashboard.js          # Dashboard & live array statistics
│           ├── classes.js            # Class management & single class roster
│           ├── students.js           # All students directory (search, filter, sort)
│           ├── register.js           # Register new student
│           └── settings.js           # Settings & CSV export
└── cpp/                              # Dedicated C++ Dynamic Array Implementation
    ├── Student.hpp                   # Student & SchoolStatistics structs
    ├── DynamicStudentArray.hpp       # DynamicStudentArray class declaration
    ├── DynamicStudentArray.cpp       # Capacity doubling, insert, update, left-shift delete,
    │                                 # linear search, Bubble Sort, statistics
    └── main.cpp                      # Runnable CLI demo of every array operation
```

## Running the Web Portal

Open `index.html` directly in any modern browser. No internet connection or build step is required.

## Compiling & Running the C++ Array Implementation

```bash
g++ -std=c++17 cpp/DynamicStudentArray.cpp cpp/main.cpp -o student_demo
./student_demo
```
