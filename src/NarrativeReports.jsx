import React, { useState, useEffect } from 'react';
import { auth, db } from './firebase/basic-firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, query, orderBy, getDocs, doc, updateDoc } from 'firebase/firestore';

function NarrativeReports() {
  const [user, setUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [narrativeDate, setNarrativeDate] = useState('');
  const [narrativeText, setNarrativeText] = useState('');
  const [narratives, setNarratives] = useState([]);
  const [selectedNarrative, setSelectedNarrative] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [narrativeToEdit, setNarrativeToEdit] = useState(null);
  const [editNarrativeDate, setEditNarrativeDate] = useState('');
  const [editNarrativeText, setEditNarrativeText] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          // Fetch narratives
          const narrativesRef = collection(db, 'users', currentUser.uid, 'narratives');
          const narrativesQuery = query(narrativesRef, orderBy('date', 'desc'));
          const narrativesSnapshot = await getDocs(narrativesQuery);
          const narrativesData = narrativesSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setNarratives(narrativesData);
        } catch (error) {
          console.error('Error fetching narratives:', error);
        }
      } else {
        setUser(null);
        setNarratives([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddNarrative = async () => {
    if (!user || !narrativeDate || !narrativeText.trim()) {
      alert('Please fill in all fields');
      return;
    }

    setIsSaving(true);
    try {
      const narrativesRef = collection(db, 'users', user.uid, 'narratives');
      const newNarrative = {
        date: narrativeDate,
        narrative: narrativeText.trim(),
        createdAt: new Date().toISOString()
      };
      
      const docRef = await addDoc(narrativesRef, newNarrative);
      
      // Add to narratives state
      setNarratives([{ id: docRef.id, ...newNarrative }, ...narratives]);
      
      // Reset and close modal
      setNarrativeDate('');
      setNarrativeText('');
      setShowModal(false);
    } catch (error) {
      console.error('Error adding narrative:', error);
      alert('Failed to add narrative. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditClick = () => {
    if (!selectedNarrative) return;
    setNarrativeToEdit(selectedNarrative);
    setEditNarrativeDate(selectedNarrative.date);
    setEditNarrativeText(selectedNarrative.narrative);
    setSelectedNarrative(null); // Close view modal
    setShowEditModal(true); // Open edit modal
  };

  const handleUpdateNarrative = async () => {
    if (!user || !narrativeToEdit || !editNarrativeDate || !editNarrativeText.trim()) {
      alert('Please fill in all fields');
      return;
    }

    setIsUpdating(true);
    try {
      const narrativeRef = doc(db, 'users', user.uid, 'narratives', narrativeToEdit.id);
      await updateDoc(narrativeRef, {
        date: editNarrativeDate,
        narrative: editNarrativeText.trim(),
        updatedAt: new Date().toISOString()
      });
      
      // Update narratives state
      setNarratives(narratives.map(narrative => 
        narrative.id === narrativeToEdit.id 
          ? { ...narrative, date: editNarrativeDate, narrative: editNarrativeText.trim() }
          : narrative
      ));
      
      // Close modals and reset
      setShowEditModal(false);
      setNarrativeToEdit(null);
      setEditNarrativeDate('');
      setEditNarrativeText('');
    } catch (error) {
      console.error('Error updating narrative:', error);
      alert('Failed to update narrative. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelEdit = () => {
    setShowEditModal(false);
    setNarrativeToEdit(null);
    setEditNarrativeDate('');
    setEditNarrativeText('');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthName = months[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();
    
    return `${monthName} ${day}, ${year}`;
  };

  const handleNarrativeClick = (narrative) => {
    setSelectedNarrative(narrative);
  };

  const handleCloseNarrative = () => {
    setSelectedNarrative(null);
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 to-cyan-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-50 to-cyan-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800">Please sign in to view narrative reports</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-cyan-50 to-cyan-100">
      <div className="container mx-auto px-4 py-6 md:py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Narrative Reports</h1>
          <p className="text-gray-600">Document your daily internship experiences</p>
        </div>

        {/* Narratives Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Add Narrative Card */}
          <button
            onClick={() => setShowModal(true)}
            className="bg-white rounded-xl shadow-md p-6 border border-cyan-100 hover:shadow-lg hover:border-cyan-300 transition-all text-center"
          >
            <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Add Narrative
            </h3>
            <p className="text-sm text-gray-500">Click to add new narrative</p>
          </button>

          {/* Narrative Date Cards */}
          {narratives.map((narrative) => (
            <button
              key={narrative.id}
              onClick={() => handleNarrativeClick(narrative)}
              className="bg-white rounded-xl shadow-md p-6 border border-cyan-100 hover:shadow-lg hover:border-cyan-300 transition-all text-center"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">
                {formatDate(narrative.date)}
              </h3>
              <p className="text-sm text-gray-500">Click to view narrative</p>
            </button>
          ))}
        </div>

        {/* Add Narrative Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => {
            setShowModal(false);
            setNarrativeDate('');
            setNarrativeText('');
          }}>
            <div 
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Narrative Report</h2>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    value={narrativeDate}
                    onChange={(e) => setNarrativeDate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Narrative Report
                  </label>
                  <textarea
                    value={narrativeText}
                    onChange={(e) => setNarrativeText(e.target.value)}
                    placeholder="Write your narrative report here..."
                    rows={8}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleAddNarrative}
                  disabled={isSaving}
                  className="flex-1 bg-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSaving ? 'Saving...' : 'Save Narrative'}
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setNarrativeDate('');
                    setNarrativeText('');
                  }}
                  disabled={isSaving}
                  className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* View Narrative Modal */}
        {selectedNarrative && (
          <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={handleCloseNarrative}>
            <div 
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 md:p-8 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {formatDate(selectedNarrative.date)}
                </h2>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Narrative Report</h3>
                <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">
                  {selectedNarrative.narrative}
                </p>
              </div>
              
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => handleEditClick(selectedNarrative)}
                  className="w-full bg-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-cyan-700 transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit
                </button>
                <button
                  onClick={handleCloseNarrative}
                  className="w-full bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Narrative Modal */}
        {showEditModal && narrativeToEdit && (
          <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={handleCancelEdit}>
            <div 
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Narrative Report</h2>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    value={editNarrativeDate}
                    onChange={(e) => setEditNarrativeDate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Narrative Report
                  </label>
                  <textarea
                    value={editNarrativeText}
                    onChange={(e) => setEditNarrativeText(e.target.value)}
                    placeholder="Write your narrative report here..."
                    rows={8}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleUpdateNarrative}
                  disabled={isUpdating}
                  className="flex-1 bg-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isUpdating ? 'Updating...' : 'Update Narrative'}
                </button>
                <button
                  onClick={handleCancelEdit}
                  disabled={isUpdating}
                  className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default NarrativeReports;
