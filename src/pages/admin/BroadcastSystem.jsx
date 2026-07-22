import React, { useState, useEffect } from 'react';
import { Send, MessageSquare, AlertCircle, CheckCircle } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { db } from '../../firebase/config';

const BroadcastSystem = () => {
  const [platforms, setPlatforms] = useState(['whatsapp']); // Holds multiple active platforms (e.g. ['whatsapp', 'email'])
  const [target, setTarget] = useState('all');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [students, setStudents] = useState([]);

  // Fetch student list from Firestore
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { collection, getDocs, query, where } = await import('firebase/firestore');
        const q = query(collection(db, 'users'), where('role', '==', 'student'));
        const snapshot = await getDocs(q);
        const list = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }));
        setStudents(list);
      } catch (error) {
        console.error("Error fetching students:", error);
      }
    };
    fetchStudents();
  }, []);

  const togglePlatform = (p) => {
    setPlatforms(prev => 
      prev.includes(p) 
        ? prev.filter(x => x !== p) 
        : [...prev, p]
    );
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (platforms.length === 0) {
      alert("Please select at least one delivery channel (WhatsApp or Email).");
      return;
    }
    setIsSending(true);

    try {
      // Find selected student details if not targeting 'all'
      const selectedStudent = students.find(s => s.uid === target);
      const recipientEmail = selectedStudent ? selectedStudent.email : '';
      const recipientPhone = selectedStudent ? selectedStudent.phone : '';

      // Save notification to Firestore client-side
      const { collection, addDoc } = await import('firebase/firestore');
      await addDoc(collection(db, 'notifications'), {
        title: selectedStudent ? `Personal Alert: ${platforms.map(p => p.toUpperCase()).join(' & ')}` : `Broadcast: ${platforms.map(p => p.toUpperCase()).join(' & ')}`,
        message: message,
        platform: platforms, // array e.g. ['whatsapp', 'email']
        targetAudience: target, // 'all', department, or specific student uid
        createdAt: new Date().toISOString(),
        readBy: []
      });

      const response = await fetch('http://localhost:5000/api/admin/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          platform: platforms,
          targetAudience: target
        })
      });

      if (!response.ok) throw new Error('Failed to send broadcast');
      
      // Trigger native browser integrations for all selected platforms
      if (platforms.includes('whatsapp')) {
        const cleanPhone = recipientPhone.replace(/[^0-9+]/g, '');
        const waUrl = cleanPhone 
          ? `https://api.whatsapp.com/send?phone=${encodeURIComponent(cleanPhone)}&text=${encodeURIComponent(message)}`
          : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank');
      }
      
      if (platforms.includes('email')) {
        const mailtoUrl = recipientEmail 
          ? `mailto:${recipientEmail}?subject=${encodeURIComponent("Important Alert from OpportunityPilot AI")}&body=${encodeURIComponent(message)}`
          : `mailto:?subject=${encodeURIComponent("Important Alert from OpportunityPilot AI")}&body=${encodeURIComponent(message)}`;
        // Delay slightly to prevent browser blocking if WhatsApp also opened a tab
        setTimeout(() => {
          window.location.href = mailtoUrl;
        }, 300);
      }

      setStatus('sent');
      setMessage('');
      setTimeout(() => setStatus(null), 3000);
    } catch (error) {
      console.error(error);
      alert('Error sending broadcast: ' + error.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <Send className="w-6 h-6 mr-2 text-violet-600" />
          Broadcast System
        </h1>
        <p className="text-slate-500 text-sm mt-1">Send targeted alerts to students via WhatsApp or Email.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <form onSubmit={handleSend} className="space-y-6">
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Platform (Select one or both)</label>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => togglePlatform('whatsapp')} className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center transition-colors ${platforms.includes('whatsapp') ? 'bg-emerald-50 border-emerald-500 text-emerald-700 font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                    WhatsApp
                  </button>
                  <button type="button" onClick={() => togglePlatform('email')} className={`p-3 rounded-lg border text-sm font-medium flex items-center justify-center transition-colors ${platforms.includes('email') ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                    Email
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Target Audience</label>
                <select 
                  value={target} 
                  onChange={(e) => setTarget(e.target.value)}
                  className="w-full h-[50px] rounded-lg border border-slate-300 bg-white px-3 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                >
                  <optgroup label="Broadcast Options">
                    <option value="all">All Active Students</option>
                    <option value="cs">Computer Science Dept</option>
                    <option value="ece">Electrical & Electronics Dept</option>
                    <option value="mech">Mechanical Engineering Dept</option>
                    <option value="mba">Business Administration Dept</option>
                    <option value="biotech">Bio-Technology Dept</option>
                    <option value="final_year">Final Year Students</option>
                  </optgroup>
                  <optgroup label="Individual Students">
                    {students.map(s => (
                      <option key={s.uid} value={s.uid}>{s.fullName} ({s.email})</option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 flex justify-between">
                Message Content
                <span className="text-xs text-slate-400">{message.length}/1000</span>
              </label>
              <textarea 
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full h-40 rounded-lg border border-slate-300 p-3 text-sm focus:ring-2 focus:ring-violet-500 outline-none resize-none"
                placeholder="Write your broadcast message here..."
              ></textarea>
            </div>

            {status === 'sent' && (
              <div className="bg-emerald-50 text-emerald-700 p-4 rounded-lg flex items-center text-sm border border-emerald-100">
                <CheckCircle className="w-5 h-5 mr-2" /> Broadcast queued successfully!
              </div>
            )}

            <div className="flex justify-end pt-4 border-t border-slate-100">
              <Button type="submit" isLoading={status === 'sending'} rightIcon={<Send className="w-4 h-4" />}>
                Send Broadcast
              </Button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 opacity-20 rounded-full blur-3xl"></div>
            <h3 className="font-bold mb-4 relative z-10 flex items-center">
              <MessageSquare className="w-5 h-5 mr-2 text-emerald-400" />
              Live Preview
            </h3>
            
            <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/10 relative z-10">
              <div className="flex items-center mb-3 pb-2 border-b border-white/10">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center mr-2">OP</div>
                <div>
                  <div className="text-xs font-semibold text-emerald-300">OpportunityPilot</div>
                  <div className="text-[10px] text-slate-400">Verified Business</div>
                </div>
              </div>
              <p className="text-sm text-slate-200 whitespace-pre-wrap break-words">
                {message || "Your message will appear here..."}
              </p>
              <div className="text-right mt-2 text-[10px] text-slate-400">11:15 AM</div>
            </div>
          </div>
          
          <div className="bg-amber-50 rounded-2xl border border-amber-100 p-5">
            <h4 className="text-amber-800 font-semibold flex items-center mb-2">
              <AlertCircle className="w-4 h-4 mr-2" /> Important Note
            </h4>
            <p className="text-xs text-amber-700 leading-relaxed">
              WhatsApp broadcasts are sent via the Twilio API. Ensure your template matches approved guidelines to prevent spam blocking.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default BroadcastSystem;
