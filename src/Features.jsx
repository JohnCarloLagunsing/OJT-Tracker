import React, {useState}from 'react';
import { Award, Clock, FileText, Bell, Download, Users } from 'lucide-react';
import SignInModal from './SignInModal'
import SignUpModal from './SignUpModal'

function Features() {
  const [showSignUp, setShowSignUp] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-8 md:px-16 py-12 sm:py-16 md:py-20 animate-fade-in w-full">
      {/* Hero Section */}
      <div className="text-center mb-16 max-w-4xl">
        <h1 className="text-4xl md:text-6xl font-bold text-black mb-6 ">
          OJT Tracker
        </h1>
        <p className="text-xl md:text-2xl text-gray-600 font-light leading-relaxed">
          Streamline your internship journey with our comprehensive tracking platform
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16 max-w-6xl w-full">
        <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Clock className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Real-time Tracking</h3>
          <p className="text-gray-600">Log and monitor your OJT hours in real-time to ensure you meet all requirements.</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 text-center">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Bell className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Smart Notifications</h3>
          <p className="text-gray-600">Stay on track with automated alerts for deadlines and incomplete tasks.</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 text-center">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Award className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Auto Certificates</h3>
          <p className="text-gray-600">Generate completion certificates automatically when you finish your OJT hours.</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 text-center">
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <FileText className="w-6 h-6 text-orange-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Narrative Reports</h3>
          <p className="text-gray-600">Create professional reports from your daily logs with just a few clicks.</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 text-center">
          <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Download className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Easy Downloads</h3>
          <p className="text-gray-600">Download your certificates and reports instantly when needed.</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100 text-center">
          <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
            <Users className="w-6 h-6 text-indigo-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Coordinator Tools</h3>
          <p className="text-gray-600">Academic coordinators can monitor student progress efficiently.</p>
        </div>
      </div>

      {/* Sample Certificate Section */}
      <div className="w-full max-w-5xl bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl p-4 sm:p-6 md:p-8 mb-16">
        <div className="text-center mb-6 md:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Sample Certificate</h2>
          <p className="text-sm sm:text-base text-gray-600">Here's what your completion certificate will look like</p>
        </div>
        
        {/* Certificate Preview */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-3 sm:p-6 md:p-8 border-2 sm:border-4 border-yellow-200 max-w-4xl mx-auto">
          <div className="text-center border-2 border-gray-300 p-4 sm:p-6 md:p-8 rounded-lg bg-gradient-to-b from-white to-gray-50">
            <div className="mb-4 sm:mb-6">
              <Award className="w-10 h-10 sm:w-12 md:w-16 sm:h-12 md:h-16 text-yellow-500 mx-auto mb-3 sm:mb-4" />
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2">Certificate of Completion</h3>
              <div className="w-16 sm:w-20 h-1 bg-gradient-to-r from-yellow-400 to-yellow-600 mx-auto"></div>
            </div>
            
            <p className="text-sm sm:text-base text-gray-700 mb-3 sm:mb-4">This is to certify that</p>
            <h4 className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-600 mb-3 sm:mb-4 break-words">[Student Name]</h4>
            <p className="text-sm sm:text-base text-gray-700 mb-4 sm:mb-6 leading-relaxed">has successfully completed the required On-the-Job Training (OJT) program</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
              <div className="text-center sm:text-left">
                <strong>Duration:</strong> [Hours] Hours
              </div>
              <div className="text-center sm:text-left">
                <strong>Program:</strong> [Course]
              </div>
              <div className="text-center sm:text-left">
                <strong>Institution:</strong> [School Name]
              </div>
              <div className="text-center sm:text-left">
                <strong>Date:</strong> [Completion Date]
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end pt-4 sm:pt-6 border-t border-gray-200 gap-4 sm:gap-0">
              <div className="text-center">
                <div className="w-24 sm:w-32 h-px bg-gray-400 mb-2 mx-auto"></div>
                <p className="text-xs text-gray-600">Coordinator Signature</p>
              </div>
              <div className="text-center">
                <div className="w-24 sm:w-32 h-px bg-gray-400 mb-2 mx-auto"></div>
                <p className="text-xs text-gray-600">Date Issued</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="text-center mt-4 sm:mt-6">
          <p className="text-xs sm:text-sm text-gray-600 px-2">
            Certificates are automatically generated upon completion of required OJT hours
          </p>
        </div>
      </div>

      {/* Call to Action */}
      <div className="text-center max-w-2xl px-4">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Ready to get started?</h2>
        <p className="text-base sm:text-lg text-gray-600 mb-6 sm:mb-8">
          Join thousands of students who have streamlined their OJT experience with our platform
        </p>
        <button className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold text-base sm:text-lg hover:-translate-y-1 hover:shadow-2xl transition-all shadow-lg hover:shadow-xl w-full sm:w-auto"
        onClick={()=>{ 
          setShowSignUp(true);
        }}>
          Start Tracking Now
        </button>
      </div>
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

export default Features;