import React, { createContext, useState } from 'react';

export const RoutineContext = createContext();

export const RoutineProvider = ({ children }) => {
    const times = ['6:30 AM', '7:30 AM', '8:30 AM', '9:30 AM', '10:30 AM', '11:30 AM', '12:30 PM'];
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const grades = Array.from({ length: 8 }, (_, i) => (i + 1).toString());

    const [routine, setRoutine] = useState(() => {
        const initialRoutine = {};
        times.forEach(time => {
            initialRoutine[time] = {};
            grades.forEach(grade => {
                initialRoutine[time][grade] = {};
                daysOfWeek.forEach(day => {
                    if (Math.random() > 0.7) {
                        initialRoutine[time][grade][day] = {
                            id: `${time}-${grade}-${day}-${Math.random().toString(36).substr(2, 9)}`,
                            subject: ['Math', 'Science', 'English', 'History'][Math.floor(Math.random() * 4)],
                            teacher: ['Mr. Smith', 'Ms. Johnson', 'Dr. Brown', 'Mrs. Lee'][Math.floor(Math.random() * 4)],
                            room: `R${Math.floor(Math.random() * 100)}`
                        };
                    }
                });
            });
        });
        return initialRoutine;
    });

    return (
        <RoutineContext.Provider value={{ routine, setRoutine }}>
            {children}
        </RoutineContext.Provider>
    );
};