import React, { useState } from 'react';
import hero from './assets/hero.png';
import SignUpModal from './SignUpModal';
import SignInModal from './SignInModal';

function Home() {
  const [showSignUp, setShowSignUp] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);

  // Debug: Log state changes
  React.useEffect(() => {
    console.log('showSignUp state:', showSignUp);
    console.log('showSignIn state:', showSignIn);
  }, [showSignUp, showSignIn]);

  return (
    <main className="flex-1 flex flex-col-reverse md:flex-row items-center justify-center px-4 sm:px-8 md:px-12 xl:px-40 py-8 sm:py-12 md:py-0 xl:py-0 gap-8 md:gap-16 bg-gradient-to-br from-cyan-100/60 to-white/80 w-full max-w-full overflow-x-hidden h-screen md:-mt-12">
      {/* Left: Text */}
      <section className="flex-1 flex flex-col items-center md:items-start justify-center text-center md:text-left max-w-xl md:max-w-2xl w-full">
        <h2 className="text-2xl sm:text-3xl xl:text-4xl font-semibold text-cyan-500 mb-2 md:mb-1">Organize Your</h2>
        <h1 className="text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-extrabold text-gray-900 mb-3 md:mb-2 leading-tight drop-shadow-sm">Internship Task and Daily Narrative Report</h1>
        <p className="text-gray-700 mb-6 md:mb-3 text-base sm:text-lg xl:text-xl max-w-xl md:max-w-2xl leading-relaxed xl:leading-loose">
          Stay on top of your internship with an easy-to-use platform for managing your daily tasks and narrative reports. Track your progress, organize your responsibilities, and document your experiences—all in one place.
        </p>
        <button
          className="bg-cyan-500 hover:bg-cyan-600 focus:ring-4 focus:ring-cyan-200 text-white font-bold py-3 sm:py-4 px-8 sm:px-12 rounded-full shadow-xl transition-all text-base sm:text-lg xl:text-xl active:scale-95 hover:-translate-y-1 hover:shadow-2xl duration-200"
          onClick={() => { 
            console.log('Sign Up clicked'); 
            setShowSignUp(true); 
          }}
        >
          Sign Up
        </button>
      </section>
      {/* Right: Illustration */}
      <section className="flex-1 flex items-center justify-center mb-8 md:mb-0 w-full">
        <div className="w-72 h-72 md:w-80 md:h-80 xl:w-[30rem] xl:h-[30rem] bg-white rounded-2xl md:rounded-3xl shadow-2xl flex items-center justify-center border border-cyan-100 transition-shadow duration-300 hover:shadow-[0_8px_40px_0_rgba(0,180,216,0.15)] max-w-full">
          <img src={hero} alt="Internship illustration" className="w-full h-full object-contain" />
        </div>
      </section>
      <SignUpModal 
        isOpen={showSignUp} 
        onClose={() => setShowSignUp(false)} 
        onSwitchToSignIn={() => {
          setShowSignUp(false);
          setShowSignIn(true);
        }}
      />
      <SignInModal
        isOpen={showSignIn}
        onClose={() => setShowSignIn(false)}
        onSwitchToSignUp={() => {
          setShowSignIn(false);
          setShowSignUp(true);
        }}
      />
    </main>
  );
}

export default Home; 