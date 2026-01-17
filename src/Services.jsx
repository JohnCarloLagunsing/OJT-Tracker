import React from 'react';
import { IoIosNotifications } from "react-icons/io";
import { GiNotebook } from "react-icons/gi"
import { FaCalendarAlt } from "react-icons/fa";

function Services() {
  const services = [
    {
      id: 1,
      title: "Narrative Report Reminder",
      description: "Stay updated with timely notifications reminding you to submit your OJT narrative reports on time. Never miss a deadline and stay on track with your internship progress.",
      icon: (
        <IoIosNotifications />
      ),
    },
    {
      id: 2,
      title: "Internship Calendar",
      description: "View and manage important internship dates, including report submission deadlines, logged hours, and scheduled activities. Keep your OJT timeline organized in one place.",
      icon: (
        <FaCalendarAlt />
      ),      
    },
    {
      id: 3,
      title: "OJT Journal",
      description: "Easily write and manage your daily or weekly narrative reports. Keep a digital journal of your internship tasks, reflections, and progress throughout your OJT journey.",
      icon: (
        <GiNotebook />
      ),
    }
  ];

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 md:px-16 py-12 sm:py-16 md:py-20 animate-fade-in w-full gap-4 md:gap-8">
      {/* Header Section */}
      <div className="text-center mb-11 max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Our Services
        </h1>
        <p className="text-lg text-gray-600">
          We provide the best OJT Tracker for Student and Interns
        </p>
       
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
        {services.map((service) => {
          return (
            <div key={service.id} className="bg-white rounded-lg p-8 shadow-sm hover:shadow-md transition-shadow duration-300">
              {/* Icon */}
              <div className="mb-6 ">
              <div className="text-4xl text-cyan-500 rounded-lg flex items-center justify-center">
              {service.icon}
              </div>
              </div>

              {/* Content */}
              <h3 className="text-xl text-center font-semibold text-gray-900 mb-4">
                {service.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-6 text-center">
                {service.description}
              </p>
              
            </div>
          );
        })}
      </div>
    </main>
  );
}

export default Services;