import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Contact() {
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const formRef = useRef();

    const sendEmail = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        const formData = new FormData(formRef.current);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('http://localhost:3000/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                setSuccess(true);
                toast.success('Email sent successfully!');
                formRef.current.reset();
            } else {
                setError('Failed to send email. Please try again.');
                toast.error('Failed to send email. Please try again.');
            }
        } catch (err) {
            setError('Failed to send email. Please try again.');
            toast.error('Failed to send email. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.7 }}
            className="max-w-5xl mx-4 my-6 md:mx-auto md:my-12 bg-white rounded-xl shadow-lg animate-fade-in p-4 md:p-12"
        >
            <ToastContainer
                position="top-center"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                toastClassName={() =>
                    "relative flex p-4 min-h-10 rounded-md justify-between overflow-hidden cursor-pointer bg-white shadow-lg border border-cyan-200 md:max-w-md w-full mx-auto my-2"
                }
                bodyClassName={() =>
                    "text-gray-800 text-sm font-medium flex items-center"
                }
                closeButton={false}
            />
            <div className="flex flex-col md:flex-row">
                {/* Contact Us Info: on mobile, appears at top; on desktop, left or right depending on order */}
                <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-center items-center text-center relative">
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-12 md:h-12 bg-cyan-500 rounded-full flex items-center justify-center text-white font-extrabold text-2xl sm:text-3xl md:text-2xl shadow mb-4">O</div>
                        <h1 className="text-4xl md:text-5xl font-bold text-cyan-700 mb-2">Contact Us</h1>
                        <div className="h-1 w-16 bg-cyan-400 mx-auto mb-6 rounded-full" />
                        <p className="text-gray-600 max-w-xs mx-auto mb-4 md:mb-0">
                            Feel free to use this system as you wish! If you have ideas for new features or improvements, or if you'd like a custom system like this built for you, don't hesitate to send me a message.
                        </p>
                        <div className="mt-6 space-y-2">
                            <div className="text-cyan-700 font-semibold">Phone: <span className="font-normal text-gray-700">(63+) 947-4774584</span></div>
                            <div className="text-cyan-700 font-semibold">Email: <span className="font-normal text-gray-700">jc6690304@gmail.com</span></div>
                        </div>
                    </div>
                    {/* Optional: Add a subtle background shape for style */}
                    <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
                        <svg width="260" height="260" viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-10">
                            <path d="M60,40 Q130,10 200,60 Q250,130 180,200 Q110,250 60,180 Q10,110 60,40 Z" fill="#06b6d4" />
                        </svg>
                    </div>
                </div>
                {/* Form: on mobile, appears at bottom; on desktop, left or right depending on order */}
                <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-center">
                    {success ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-green-100 text-green-800 p-4 rounded mb-4 text-center"
                        >
                            Thank you for your feedback!
                        </motion.div>
                    ) : (
                        <form ref={formRef} onSubmit={sendEmail} className="space-y-6">
                            <div>
                                <label className="block text-gray-700 mb-1" htmlFor="name">Your Name <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    id="name"
                                    name="user_name"
                                    required
                                    className="w-full px-3 py-2 border-b border-gray-300 focus:border-cyan-500 bg-transparent outline-none transition-colors"
                                    autoComplete="name"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 mb-1" htmlFor="email">Your Email <span className="text-red-500">*</span></label>
                                <input
                                    type="email"
                                    id="email"
                                    name="user_email"
                                    required
                                    className="w-full px-3 py-2 border-b border-gray-300 focus:border-cyan-500 bg-transparent outline-none transition-colors"
                                    autoComplete="email"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 mb-1" htmlFor="message">Share your thoughts <span className="text-red-500">*</span></label>
                                <textarea
                                    id="message"
                                    name="message"
                                    required
                                    rows={4}
                                    className="w-full px-3 py-2 border-b border-gray-300 focus:border-cyan-500 bg-transparent outline-none transition-colors resize-none"
                                />
                            </div>
                            {error && <div className="text-red-600 text-sm">{error}</div>}
                            <motion.button
                                whileTap={{ scale: 0.97 }}
                                whileHover={{ scale: 1.03 }}
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-cyan-600 text-white font-semibold py-2 px-4 rounded shadow hover:bg-cyan-700 transition-colors disabled:opacity-60 mt-2"
                            >
                                {submitting ? 'Sending...' : 'SHARE YOUR FEEDBACK'}
                            </motion.button>
                        </form>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

export default Contact;