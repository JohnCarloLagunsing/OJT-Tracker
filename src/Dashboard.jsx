import React, { useState, useEffect } from 'react';
import { auth, db } from './firebase/basic-firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, updateDoc, collection, addDoc, query, orderBy, limit, getDocs, deleteDoc } from 'firebase/firestore';
import NarrativeReports from './NarrativeReports';

function Dashboard() {
  console.log("✅ Loaded NEW Dashboard component");

  const [user, setUser] = useState(null);
  const [ojtHours, setOjtHours] = useState(null);
  const [ojtStartDate, setOjtStartDate] = useState(null);
  const [completedHours, setCompletedHours] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedHours, setEditedHours] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [recentTasks, setRecentTasks] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [editTaskTitle, setEditTaskTitle] = useState('');
  const [editTaskDeadline, setEditTaskDeadline] = useState('');
  const [editTaskDescription, setEditTaskDescription] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' or 'narrative'

  // Helper function to calculate completed hours from a given start date
  const calculateCompletedHoursFromDate = (startDateString) => {
    if (!startDateString) return 0;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    
    const startDate = new Date(startDateString);
    startDate.setHours(0, 0, 0, 0); // Reset time to start of day
    
    // If start date is in the future, return 0
    if (startDate > today) return 0;
    
    let currentDate = new Date(startDate);
    let workDaysCount = 0;
    
    // Count workdays (Monday-Friday) from start date to today
    while (currentDate <= today) {
      const dayOfWeek = currentDate.getDay();
      // Skip weekends (0 = Sunday, 6 = Saturday)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        workDaysCount++;
      }
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    // Calculate completed hours: workdays * 8 hours per day
    const hours = workDaysCount * 8;
    
    return hours;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const userDoc = await getDoc(userRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setOjtHours(userData.ojtHours);
            setOjtStartDate(userData.ojtStartDate);
            
            // Calculate completed hours based on start date and current date
            // Only if start date is set
            if (userData.ojtStartDate) {
              const calculatedHours = calculateCompletedHoursFromDate(userData.ojtStartDate);
              setCompletedHours(calculatedHours);
            } else {
              setCompletedHours(0);
            }
          }
          
          // Fetch recent tasks
          const tasksRef = collection(db, 'users', currentUser.uid, 'tasks');
          const tasksQuery = query(tasksRef, orderBy('createdAt', 'desc'), limit(5));
          const tasksSnapshot = await getDocs(tasksQuery);
          const tasksData = tasksSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setRecentTasks(tasksData);
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      } else {
        setUser(null);
        setOjtHours(null);
        setOjtStartDate(null);
        setCompletedHours(0);
        setRecentTasks([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getGreetingMessage = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const userName = user?.displayName || user?.email?.split('@')[0];
    
    // If user has an OJT start date
    if (ojtStartDate) {
      const startDate = new Date(ojtStartDate);
      const startDateOnly = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
      
      // Calculate the difference in days
      const diffTime = startDateOnly - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      // Check if start date is TODAY
      if (diffDays === 0) {
        return `Welcome to your OJT, ${userName}! 🎉`;
      }
      
      // Check if start date is TOMORROW
      if (diffDays === 1) {
        return `See you tomorrow, ${userName}! 👋`;
      }
      
      // Check if start date is in the future (more than 1 day away)
      if (diffDays > 1) {
        // Get the Monday of the current week
        const currentDayOfWeek = today.getDay();
        const daysToMonday = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek; // Handle Sunday
        const currentWeekMonday = new Date(today);
        currentWeekMonday.setDate(today.getDate() + daysToMonday);
        
        // Get the Sunday of the current week
        const currentWeekSunday = new Date(currentWeekMonday);
        currentWeekSunday.setDate(currentWeekMonday.getDate() + 6);
        
        // Check if start date is within this week
        if (startDateOnly >= currentWeekMonday && startDateOnly <= currentWeekSunday) {
          // User starts this week! Show the day name
          const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
          const startDayName = daysOfWeek[startDate.getDay()];
          return `See you on ${startDayName}, ${userName}! 👋`;
        } else {
          // Start date is more than a week away, show the full date
          const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                         'July', 'August', 'September', 'October', 'November', 'December'];
          const monthName = months[startDate.getMonth()];
          const day = startDate.getDate();
          return `See you on ${monthName} ${day}, ${userName}! 👋`;
        }
      }
    }
    
    // Default: Welcome back for users who already started
    return `Welcome back, ${userName}! 👋`;
  };

  const calculatePredictedEndDate = () => {
    if (!ojtStartDate || !ojtHours) return null;
    
    const totalHours = ojtHours || 0;
    const hoursPerDay = 8;
    const requiredDays = Math.ceil(totalHours / hoursPerDay);
    
    const startDate = new Date(ojtStartDate);
    let currentDate = new Date(startDate);
    let workDaysAdded = 0;
    
    // Add weekdays only (Monday-Friday)
    while (workDaysAdded < requiredDays) {
      currentDate.setDate(currentDate.getDate() + 1);
      const dayOfWeek = currentDate.getDay();
      
      // Skip weekends (0 = Sunday, 6 = Saturday)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        workDaysAdded++;
      }
    }
    
    return currentDate;
  };

  const formatPredictedEndDate = () => {
    const endDate = calculatePredictedEndDate();
    if (!endDate) return 'Not set';
    
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December'];
    const monthName = months[endDate.getMonth()];
    const day = endDate.getDate();
    const year = endDate.getFullYear();
    
    return `${monthName} ${day}, ${year}`;
  };

  // Calculate completed hours based on current ojtStartDate
  const calculateCompletedHours = () => {
    if (!ojtStartDate) return 0;
    return calculateCompletedHoursFromDate(ojtStartDate);
  };

  const handleEditClick = () => {
    setEditedHours(ojtHours || 0);
    setIsEditing(true);
  };

  const handleSaveHours = async () => {
    if (!user) return;
    
    const hours = parseInt(editedHours);
    if (isNaN(hours) || hours < 0) {
      alert('Please enter a valid number of hours');
      return;
    }

    setIsSaving(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        ojtHours: hours
      });
      setOjtHours(hours);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating OJT hours:', error);
      alert('Failed to update hours. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedHours('');
  };

  const handleAddTask = async () => {
    if (!user || !taskTitle.trim() || !taskDeadline) {
      alert('Please fill in all fields');
      return;
    }

    setIsSaving(true);
    try {
      const tasksRef = collection(db, 'users', user.uid, 'tasks');
      const newTask = {
        title: taskTitle.trim(),
        deadline: taskDeadline,
        description: taskDescription.trim(),
        createdAt: new Date().toISOString(),
        completed: false
      };
      
      const docRef = await addDoc(tasksRef, newTask);
      
      // Add to recent tasks state
      setRecentTasks([{ id: docRef.id, ...newTask }, ...recentTasks].slice(0, 5));
      
      // Reset and close modal
      setTaskTitle('');
      setTaskDeadline('');
      setTaskDescription('');
      setShowModal(false);
    } catch (error) {
      console.error('Error adding task:', error);
      alert('Failed to add task. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const formatTaskDeadline = (deadline) => {
    const date = new Date(deadline);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthName = months[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();
    
    return `${monthName} ${day}, ${year}`;
  };

  const handleDeleteClick = (task) => {
    setTaskToDelete(task);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!user || !taskToDelete) return;

    setIsDeleting(true);
    try {
      const taskRef = doc(db, 'users', user.uid, 'tasks', taskToDelete.id);
      await deleteDoc(taskRef);
      
      // Remove from recent tasks state
      setRecentTasks(recentTasks.filter(task => task.id !== taskToDelete.id));
      
      // Close modal and reset
      setShowDeleteModal(false);
      setTaskToDelete(null);
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Failed to delete task. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setTaskToDelete(null);
  };

  const handleEditTaskClick = (task) => {
    setTaskToEdit(task);
    setEditTaskTitle(task.title || '');
    setEditTaskDeadline(task.deadline || '');
    setEditTaskDescription(task.description || '');
    setShowEditModal(true);
  };

  const handleUpdateTask = async () => {
    if (!user || !taskToEdit || !editTaskTitle.trim() || !editTaskDeadline) {
      alert('Please fill in all required fields');
      return;
    }

    setIsUpdating(true);
    try {
      const taskRef = doc(db, 'users', user.uid, 'tasks', taskToEdit.id);
      await updateDoc(taskRef, {
        title: editTaskTitle.trim(),
        deadline: editTaskDeadline,
        description: editTaskDescription.trim(),
        updatedAt: new Date().toISOString()
      });
      
      // Update recent tasks state
      setRecentTasks(recentTasks.map(task => 
        task.id === taskToEdit.id 
          ? { ...task, title: editTaskTitle.trim(), deadline: editTaskDeadline, description: editTaskDescription.trim() }
          : task
      ));
      
      // Close modal and reset
      setShowEditModal(false);
      setTaskToEdit(null);
      setEditTaskTitle('');
      setEditTaskDeadline('');
      setEditTaskDescription('');
    } catch (error) {
      console.error('Error updating task:', error);
      alert('Failed to update task. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelTaskEdit = () => {
    setShowEditModal(false);
    setTaskToEdit(null);
    setEditTaskTitle('');
    setEditTaskDeadline('');
    setEditTaskDescription('');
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
          <h1 className="text-2xl font-bold text-gray-800">Please sign in to view your dashboard</h1>
        </div>
      </main>
    );
  }

  // Show Narrative Reports view if selected
  if (currentView === 'narrative') {
    return (
      <div>
        <NarrativeReports />
        <div className="fixed bottom-6 right-6 z-40">
          <button
            onClick={() => setCurrentView('dashboard')}
            className="bg-cyan-600 text-white px-6 py-3 rounded-lg shadow-lg hover:bg-cyan-700 transition-colors flex items-center gap-2 font-semibold"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-cyan-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-6 md:py-8 max-w-6xl">
        {/* Welcome Section */}
        <section className="mb-8 md:mb-12 flex items-center justify-center">
          <div className="bg-white rounded-3xl shadow-xl p-8 md:p-10 border border-cyan-100/50 text-center backdrop-blur-sm bg-white/95 hover:shadow-2xl transition-all duration-300">
            <h1 className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent mb-3">
              {getGreetingMessage()}
            </h1>
            <p className="text-gray-600 text-lg font-medium">
              Ready to track your internship progress?
            </p>
          </div>
        </section>

        {/* Stats Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 mb-8 md:mb-10">
          {/* Total OJT Hours Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-cyan-100/50 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center backdrop-blur-sm bg-white/95">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 to-cyan-200 rounded-xl flex items-center justify-center mb-4 shadow-md">
              <svg className="w-8 h-8 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-gray-600 text-sm font-semibold mb-1">Total OJT Hours Required</h3>
            
            {!isEditing ? (
              <>
                <div className="relative inline-block mt-1">
                  <p className="text-3xl font-bold text-cyan-600">{ojtHours || 0}</p>
                  <button
                    onClick={handleEditClick}
                    className="absolute -top-0 -right-4 opacity-60 hover:opacity-100 transition-opacity p-0 bg-transparent border-0"
                    title="Edit hours"
                  >
                    <svg className="w-3.5 h-3.5 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Hours to complete</p>
              </>
            ) : (
              <div className="w-full mt-2">
                <input
                  type="number"
                  value={editedHours}
                  onChange={(e) => setEditedHours(e.target.value)}
                  className="w-full px-3 py-2 border border-cyan-300 rounded-lg text-center text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  min="0"
                  autoFocus
                />
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={handleSaveHours}
                    disabled={isSaving}
                    className="flex-1 bg-cyan-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-1"
                  >
                    {isSaving ? (
                      <>
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span>Save</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    disabled={isSaving}
                    className="flex-1 bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Completed Hours Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-green-100/50 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center backdrop-blur-sm bg-white/95">
            <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-200 rounded-xl flex items-center justify-center mb-4 shadow-md">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-gray-600 text-sm font-semibold mb-1">Completed Hours</h3>
            <p className="text-3xl font-bold text-green-600">{completedHours}</p>
            <p className="text-xs text-gray-500 mt-2">
              {completedHours > 0 ? 'Great progress!' : 'Start tracking!'}
            </p>
          </div>

          {/* Remaining Hours Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-orange-100/50 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center backdrop-blur-sm bg-white/95">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-amber-200 rounded-xl flex items-center justify-center mb-4 shadow-md">
              <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <h3 className="text-gray-600 text-sm font-semibold mb-1">Remaining Hours</h3>
            <p className="text-3xl font-bold text-orange-600">
              {Math.max(0, (ojtHours || 0) - completedHours)}
            </p>
            <p className="text-xs text-gray-500 mt-2">
              {(ojtHours || 0) - completedHours > 0 ? 'Keep going!' : 'All done!'}
            </p>
          </div>

          {/* Predicted End Date Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-purple-100/50 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center backdrop-blur-sm bg-white/95">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-violet-200 rounded-xl flex items-center justify-center mb-4 shadow-md">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-gray-600 text-sm font-semibold mb-1">Predicted End Date</h3>
            <p className="text-lg font-bold text-purple-600">{formatPredictedEndDate()}</p>
            <p className="text-xs text-gray-500 mt-2">Based on 8hrs/day</p>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6 mb-8">
          {/* Add Entry */}
          <button 
            onClick={() => setShowModal(true)}
            className="bg-white rounded-2xl shadow-lg p-6 md:p-7 border border-cyan-100/50 hover:shadow-2xl hover:-translate-y-1 hover:border-cyan-300 transition-all duration-300 text-center group flex flex-col items-center justify-center backdrop-blur-sm bg-white/95"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-100 to-cyan-200 rounded-xl flex items-center justify-center mb-4 group-hover:from-cyan-200 group-hover:to-cyan-300 transition-all duration-300 shadow-md group-hover:scale-110">
              <svg className="w-8 h-8 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Add Entry</h3>
            <p className="text-sm text-gray-600">Log your daily activities</p>
          </button>

          {/* View Reports */}
          <button className="bg-white rounded-2xl shadow-lg p-6 md:p-7 border border-blue-100/50 hover:shadow-2xl hover:-translate-y-1 hover:border-blue-300 transition-all duration-300 text-center group flex flex-col items-center justify-center backdrop-blur-sm bg-white/95">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center mb-4 group-hover:from-blue-200 group-hover:to-blue-300 transition-all duration-300 shadow-md group-hover:scale-110">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">View Reports</h3>
            <p className="text-sm text-gray-600">See your progress</p>
          </button>

          {/* Narrative Reports */}
          <button 
            onClick={() => setCurrentView('narrative')}
            className="bg-white rounded-2xl shadow-lg p-6 md:p-7 border border-purple-100/50 hover:shadow-2xl hover:-translate-y-1 hover:border-purple-300 transition-all duration-300 text-center group flex flex-col items-center justify-center backdrop-blur-sm bg-white/95"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-violet-200 rounded-xl flex items-center justify-center mb-4 group-hover:from-purple-200 group-hover:to-violet-300 transition-all duration-300 shadow-md group-hover:scale-110">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Narrative Reports</h3>
            <p className="text-sm text-gray-600">Document experiences</p>
          </button>
        </section>

        {/* Recent Activity */}
        <section className="mt-6 md:mt-8">
          <div className="bg-white rounded-3xl shadow-xl p-6 md:p-8 border border-cyan-100/50 backdrop-blur-sm bg-white/95">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Activity</h2>
            {recentTasks.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-gray-600">No recent activity yet. Start tracking your internship!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentTasks.map((task) => (
                  <div 
                    key={task.id}
                    className="flex items-center justify-between p-4 md:p-5 bg-gradient-to-r from-gray-50 to-gray-50/50 rounded-xl border border-gray-200/50 hover:shadow-md hover:border-cyan-300 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div className="flex items-center gap-3 md:gap-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-br from-cyan-100 to-cyan-200 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                        <svg className="w-5 h-5 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-gray-900 font-semibold truncate">{task.title}</h3>
                        <p className="text-sm text-gray-500">Deadline: {formatTaskDeadline(task.deadline)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleEditTaskClick(task)}
                        className="p-2 bg-cyan-600 text-white hover:bg-cyan-700 rounded-lg transition-colors"
                        title="Edit task"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(task)}
                        className="p-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors"
                        title="Delete task"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => {
            setShowModal(false);
            setTaskTitle('');
            setTaskDeadline('');
            setTaskDescription('');
          }}>
            <div 
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Task</h2>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Task Title
                  </label>
                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Enter your task..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={taskDeadline}
                    onChange={(e) => setTaskDeadline(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={taskDescription}
                    onChange={(e) => setTaskDescription(e.target.value)}
                    placeholder="Enter task description..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleAddTask}
                  disabled={isSaving}
                  className="flex-1 bg-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSaving ? 'Adding...' : 'Add Task'}
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setTaskTitle('');
                    setTaskDeadline('');
                    setTaskDescription('');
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

        {/* Delete Confirmation Modal */}
        {showDeleteModal && taskToDelete && (
          <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={handleCancelDelete}>
            <div 
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">Delete Task?</h2>
                  <p className="text-sm text-gray-600 mt-1">This action cannot be undone.</p>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <p className="text-sm text-gray-600 mb-1">Task:</p>
                <p className="text-gray-900 font-semibold">{taskToDelete.title}</p>
                {taskToDelete.deadline && (
                  <p className="text-sm text-gray-500 mt-2">Deadline: {formatTaskDeadline(taskToDelete.deadline)}</p>
                )}
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex-1 bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {isDeleting ? (
                    <>
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      <span>Delete</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleCancelDelete}
                  disabled={isDeleting}
                  className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Task Modal */}
        {showEditModal && taskToEdit && (
          <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={handleCancelTaskEdit}>
            <div 
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Task</h2>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Task Title
                  </label>
                  <input
                    type="text"
                    value={editTaskTitle}
                    onChange={(e) => setEditTaskTitle(e.target.value)}
                    placeholder="Enter your task..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={editTaskDeadline}
                    onChange={(e) => setEditTaskDeadline(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={editTaskDescription}
                    onChange={(e) => setEditTaskDescription(e.target.value)}
                    placeholder="Enter task description..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent resize-none"
                  />
                </div>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleUpdateTask}
                  disabled={isUpdating}
                  className="flex-1 bg-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isUpdating ? 'Updating...' : 'Update Task'}
                </button>
                <button
                  onClick={handleCancelTaskEdit}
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

export default Dashboard;