import React from 'react';
import Working1 from './assets/Working1.png';
import Hero2 from './assets/Hero2.png';

function About() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 md:px-16 py-12 sm:py-16 md:py-20 animate-fade-in w-full gap-4 md:gap-8">
      {/* Section 1 */}
      <section className="w-full max-w-5xl flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12 mb-8">
        <div className="flex-1">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 text-left">Why OJT Tracker exists</h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-700 mb-4 text-left">
            OJT Tracker exists to help interns efficiently manage their tasks, keep track of their narrative reports, and monitor their remaining internship hours. By centralizing these essential functions, the platform ensures that students can stay organized, meet their requirements, and make the most of their on-the-job training experience.
          </p>
          <p className="text-base sm:text-lg md:text-xl text-gray-700 text-left">
            With OJT Tracker, you can easily log your daily activities, submit and review narrative reports, and always know how many hours you have left to complete. This makes the internship process smoother and more transparent for both students and supervisors.
          </p>
        </div>
        <div className="flex-1 flex justify-center items-center">
          {/* Replaced SVG illustration with actual image */}
          <img src={Working1} alt="Intern working illustration" className="w-[450px] h-[450px] object-contain" />
        </div>
      </section>

      {/* Divider */}
      <div className="w-full max-w-5xl border-t border-gray-200 my-1 md:my-2" />

      {/* Section 2 */}
      <section className="w-full max-w-5xl flex flex-col md:flex-row-reverse items-center md:items-start gap-8 md:gap-12">
        <div className="flex-1">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 text-center md:text-right">Why this website exists</h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-700 mb-4 text-center md:text-right">
            This website was created to address the common challenges faced by interns in managing their workload and documentation. Instead of juggling multiple tools or manual logs, OJT Tracker provides a single platform where you can organize your tasks, track your progress, and ensure all requirements are met on time. It empowers interns to focus on learning and growth, while making reporting and hour tracking simple and reliable.
          </p>
        </div>
        <div className="flex-1 flex justify-center items-center">
          {/* Replaced SVG illustration with actual image */}
          <img src={Hero2} alt="Website purpose illustration" className="w-[380px] h-[380px] object-contain" />
        </div>
      </section>
    </main>
  );
}

export default About; 