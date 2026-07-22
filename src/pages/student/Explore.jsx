import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { Search, Filter, MapPin, Clock, Building, Bookmark, Sparkles, ArrowRight } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Explore = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [filterType, setFilterType] = useState(searchParams.get('category') || 'all');
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [locationFilter, setLocationFilter] = useState('');
  const [stipendFilter, setStipendFilter] = useState(''); // 'paid', 'unpaid', or ''
  const { currentUser } = useAuth();

  const handleSaveOpportunity = async (opp) => {
    if (!currentUser) return;
    try {
      const { doc, setDoc } = await import('firebase/firestore');
      const savedDocId = `${currentUser.uid}_${opp.id}`;
      await setDoc(doc(db, 'savedOpportunities', savedDocId), {
        userId: currentUser.uid,
        opportunityId: opp.id,
        title: opp.title,
        organization: opp.organization,
        category: opp.category,
        deadline: opp.deadline || new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // fallback 5 days from now
        savedAt: new Date().toISOString()
      });
      alert('Opportunity saved successfully!');
    } catch (error) {
      console.error("Error saving opportunity:", error);
      alert('Failed to save opportunity');
    }
  };

  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        const q = query(collection(db, 'opportunities'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        let opps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Auto-seed sample opportunities if database is empty or missing jobs
        if (opps.length === 0 || !opps.some(o => o.category === 'job')) {
          console.log("Database missing jobs. Seeding sample opportunities...");
          const { addDoc, serverTimestamp } = await import('firebase/firestore');
          
          const samples = [
            {
              title: "Frontend Web Developer Intern",
              organization: "Google",
              location: "Remote / Hybrid",
              category: "internship",
              description: "Work on Google Cloud console interfaces. Build clean, interactive React dashboards and participate in UI/UX research. Ideal for students with React/JS skills.",
              stipend: "$4,500/mo",
              applicationURL: "https://careers.google.com",
              deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days from now (urgent)
              createdAt: new Date().toISOString()
            },
            {
              title: "Software Engineering Intern",
              organization: "Microsoft",
              location: "Bangalore, India",
              category: "internship",
              description: "Collaborate on developer tools and SDKs. Write clean, reliable code in TypeScript or C++ and test features for Azure cloud platforms.",
              stipend: "₹60,000/mo",
              applicationURL: "https://careers.microsoft.com",
              deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days from now
              createdAt: new Date().toISOString()
            },
            {
              title: "Smart India Hackathon 2025",
              organization: "Govt of India",
              location: "National Venues",
              category: "hackathon",
              description: "A nationwide initiative to provide students with a platform to solve some of the pressing problems we face in our daily lives.",
              stipend: "₹1,00,000 Prize",
              applicationURL: "https://sih.gov.in",
              deadline: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago (overdue)
              createdAt: new Date().toISOString()
            },
            {
              title: "Global AI Buildathon 2025",
              organization: "OpenAI & Firebase",
              location: "Online",
              category: "hackathon",
              description: "Build innovative AI agents, chatbots, and tools using next-gen models. Bring your custom idea to life and compete for global prizes.",
              stipend: "$15,000 Prize",
              applicationURL: "https://openai.com",
              createdAt: new Date().toISOString()
            },
            {
              title: "Full Stack Software Engineer",
              organization: "Meta",
              location: "London, UK",
              category: "job",
              description: "Design and implement highly scalable backend systems and responsive frontends for millions of users. Require strong React and Node.js skills.",
              stipend: "$120,000/yr",
              applicationURL: "https://metacareers.com",
              createdAt: new Date().toISOString()
            },
            {
              title: "Data Scientist",
              organization: "Amazon",
              location: "Seattle, WA",
              category: "job",
              description: "Build machine learning models to improve customer experience. Analyze massive datasets and deploy production-ready AI solutions.",
              stipend: "$130,000/yr",
              applicationURL: "https://amazon.jobs",
              createdAt: new Date().toISOString()
            },
            {
              title: "AI/ML Research Fellow",
              organization: "IIT Madras",
              location: "Chennai, India",
              category: "research",
              description: "Analyze large-scale neural datasets under supervision. Assist in research papers on deep learning optimizations and NLP modeling.",
              stipend: "₹35,000/mo",
              applicationURL: "https://iitm.ac.in",
              createdAt: new Date().toISOString()
            }
          ];

          const seededOpps = [];
          for (const sample of samples) {
            const docRef = await addDoc(collection(db, 'opportunities'), sample);
            seededOpps.push({ id: docRef.id, ...sample });
          }
          opps = seededOpps;
        }

        setOpportunities(opps);
      } catch (error) {
        console.error("Error fetching opportunities", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOpportunities();
  }, []);

  const filteredOpps = opportunities.filter(opp => {
    const matchesSearch = opp.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          opp.organization?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || opp.category === filterType;
    
    const matchesLocation = locationFilter === '' || opp.location?.toLowerCase().includes(locationFilter.toLowerCase());
    const oppStipendLower = (opp.stipend || opp.stipendOrSalary || '').toLowerCase();
    const isPaid = oppStipendLower && !oppStipendLower.includes('unpaid');
    
    let matchesStipend = true;
    if (stipendFilter === 'paid') matchesStipend = isPaid;
    if (stipendFilter === 'unpaid') matchesStipend = !isPaid;

    return matchesSearch && matchesType && matchesLocation && matchesStipend;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Explore Opportunities</h1>
          <p className="text-slate-500 text-sm">Discover internships, jobs, and hackathons.</p>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <Input 
              placeholder="Search by role, company, or keyword..." 
              leftIcon={<Search className="w-5 h-5" />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
            {['all', 'internship', 'job', 'hackathon', 'research'].map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  filterType === type 
                    ? 'bg-violet-100 text-violet-700 border border-violet-200' 
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
            <Button 
              variant="outline" 
              leftIcon={<Filter className="w-4 h-4" />} 
              onClick={() => setShowMoreFilters(!showMoreFilters)}
              className={showMoreFilters ? 'bg-slate-100' : ''}
            >
              More Filters
            </Button>
          </div>
        </div>

        {/* Advanced Filters Panel */}
        {showMoreFilters && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col md:flex-row gap-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Location</label>
              <Input 
                placeholder="e.g. Remote, Bangalore, London..." 
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Compensation</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setStipendFilter('')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${stipendFilter === '' ? 'bg-violet-100 text-violet-700 border-violet-200' : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
                >
                  Any
                </button>
                <button
                  onClick={() => setStipendFilter('paid')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${stipendFilter === 'paid' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
                >
                  Paid
                </button>
                <button
                  onClick={() => setStipendFilter('unpaid')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${stipendFilter === 'unpaid' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'}`}
                >
                  Unpaid
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : (
        <>
          <div className="text-sm font-medium text-slate-500">
            Showing {filteredOpps.length} results
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredOpps.map(opp => (
              <div key={opp.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col h-full hover:shadow-md transition-shadow group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center">
                      <Building className="w-6 h-6 text-slate-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 leading-tight group-hover:text-violet-700 transition-colors line-clamp-1">{opp.title}</h3>
                      <p className="text-sm text-slate-500">{opp.organization}</p>
                    </div>
                  </div>
                  <button onClick={() => handleSaveOpportunity(opp)} className="text-slate-400 hover:text-violet-600 transition-colors">
                    <Bookmark className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 mb-4 mt-auto">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
                    <MapPin className="w-3 h-3 mr-1" />
                    {opp.location || opp.workMode}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600 capitalize">
                    <Clock className="w-3 h-3 mr-1" />
                    {opp.category}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div className="text-xs font-medium text-slate-500">
                    <span className="text-slate-900 font-semibold">{opp.stipendOrSalary || 'Unpaid'}</span>
                  </div>
                  <Link to={`/student/opportunities/${opp.id}`} className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center">
                    View <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
          
          {filteredOpps.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900">No opportunities found</h3>
              <p className="text-slate-500 mt-1">Try adjusting your search or filters.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Explore;
