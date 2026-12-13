import React, { useEffect, useRef, useState } from 'react';
import { Star, MessageSquare, Plus, CheckCircle, ThumbsUp, X } from 'lucide-react';
import { apiRequest, ApiClientError } from '@/lib/api';

interface ApiPatientReview {
  id: string;
  patientName: string;
  rating: number;
  specialty: string;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

interface Review {
  id: string;
  name: string;
  rating: number;
  procedure: string;
  doctor?: string;
  date: string;
  comment: string;
  helpfulCount: number;
}

const initialReviews: Review[] = [
  {
    id: "rev-1",
    name: "Rajesh Shah",
    rating: 5,
    procedure: "Therapeutic ERCP",
    doctor: "Dr. Jitendra Mistry",
    date: "2 weeks ago",
    comment: "Dr. Jitendra Mistry performed ERCP for my father's bile duct stone obstruction. The procedure was smooth, minimal discomfort, and he recovered completely within 2 days. Best gastroenterologist in Vadodara!",
    helpfulCount: 24
  },
  {
    id: "rev-2",
    name: "Pooja Patel",
    rating: 5,
    procedure: "Laparoscopic Cholecystectomy",
    doctor: "Dr. Saurabh Dey",
    date: "1 month ago",
    comment: "I underwent laparoscopic gallbladder removal by Dr. Saurabh Dey. Minimal pain and tiny incisions. The hospital staff, nursing team, and OT care were exceptionally supportive.",
    helpfulCount: 19
  },
  {
    id: "rev-3",
    name: "Amit Varma",
    rating: 5,
    procedure: "GERD & Endoscopy",
    doctor: "Dr. Deepali Mistry",
    date: "1 month ago",
    comment: "Best gastroenterology hospital in Vadodara. The AI chatbot helped me understand my symptoms and book Dr. Deepali Mistry instantly without waiting in long queues.",
    helpfulCount: 15
  },
  {
    id: "rev-4",
    name: "Kiran Solanki",
    rating: 5,
    procedure: "HPB Surgery",
    doctor: "Dr. Himani Patel",
    date: "2 months ago",
    comment: "Dr. Himani Patel performed liver resection for my brother. Highly skilled, patient in explaining risks, and excellent post-operative ICU care.",
    helpfulCount: 31
  }
];

const ALL_TREATMENTS_FILTER = '__ALL_TREATMENTS__';

export default function ReviewSystem() {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [selectedFilter, setSelectedFilter] = useState(ALL_TREATMENTS_FILTER);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  // New review form states
  const [newName, setNewName] = useState("");
  const [newProcedure, setNewProcedure] = useState("Medical Gastroenterology");
  const [newRating, setNewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [newComment, setNewComment] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<{ reviews: ApiPatientReview[] }>('/reviews')
      .then((res) => {
        if (!active || !res.reviews.length) return;
        const dbReviews: Review[] = res.reviews.map((r) => ({
          id: r.id,
          name: r.patientName,
          rating: r.rating,
          procedure: r.specialty,
          date: new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
          comment: r.comment,
          helpfulCount: 0
        }));
        setReviews((prev) => {
          const existingIds = new Set(prev.map((item) => item.id));
          const uniqueDb = dbReviews.filter((item) => !existingIds.has(item.id));
          return [...uniqueDb, ...prev];
        });
      })
      .catch(() => {
        // Keep initial curated reviews if API is offline
      });
    return () => {
      active = false;
    };
  }, []);
  
  // Interactive star rating state for review cards
  const [userCardRatings, setUserCardRatings] = useState<Record<string, number>>({});
  const [hoverCardStar, setHoverCardStar] = useState<{ id: string; star: number } | null>(null);

  const handleRateCard = (id: string, star: number) => {
    setUserCardRatings(prev => ({ ...prev, [id]: star }));
    setReviews(prev => prev.map(r => r.id === id ? { ...r, rating: star } : r));
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const closeReviewModal = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setSubmitSuccess(false);
    setReviewError(null);
    setIsModalOpen(false);
  };

  const filterOptions: Array<{ value: string; label: string }> = [
    { value: ALL_TREATMENTS_FILTER, label: "All" },
    ...Array.from(
      new Set(
        reviews
          .map((r) => r.procedure.trim())
          .filter((proc) => proc.length > 0)
      )
    ).map((proc) => ({ value: proc, label: proc }))
  ];

  const filteredReviews = selectedFilter === ALL_TREATMENTS_FILTER
    ? reviews
    : reviews.filter(r => r.procedure === selectedFilter);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setReviewError(null);
    setIsSubmittingReview(true);
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          patientName: newName.trim(),
          rating: newRating,
          specialty: newProcedure.trim(),
          comment: newComment.trim()
        })
      });
      setNewName("");
      setNewComment("");
      setSubmitSuccess(true);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setSubmitSuccess(false);
        setIsModalOpen(false);
      }, 2000);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setReviewError(err.message);
      } else {
        setReviewError('Unable to submit review right now. Please try again.');
      }
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const [votedReviews, setVotedReviews] = useState<Set<string>>(new Set());

  const handleHelpful = (id: string) => {
    if (votedReviews.has(id)) return;
    setVotedReviews(prev => new Set(prev).add(id));
    setReviews(prev => prev.map(r => r.id === id ? { ...r, helpfulCount: r.helpfulCount + 1 } : r));
  };

  return (
    <section className="bg-white border border-[#A9C3C9] rounded-3xl p-6 sm:p-8 shadow-md hover:shadow-2xl space-y-8 text-[#1E293B] hover:bg-[#0B2E28] hover:border-[#3A9D8F] hover:text-white transition-all duration-500 group/review-sec">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 group-hover/review-sec:border-[#164E43] pb-6 transition-colors">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full pastel-teal-badge text-xs font-bold uppercase tracking-wider mb-2">
            <Star className="w-4 h-4 text-amber-500 fill-current" />
            <span>Verified Patient Experience &amp; Google Reviews</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] group-hover/review-sec:text-white transition-colors tracking-tight">
            Patient Ratings &amp; <span className="font-serif italic font-normal text-[#164E43] group-hover/review-sec:text-[#5EEAD4]">Clinical Feedback</span> System<span className="text-[#2E7D72] group-hover/review-sec:text-[#5EEAD4]">.</span>
          </h2>
          <p className="text-xs text-[#475569] group-hover/review-sec:text-[#A7F3D0] mt-1 font-medium transition-colors">
            Real reviews from patients treated at Mission Gastrocare Vadodara.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-white pastel-emerald-gradient font-bold text-xs hover:opacity-95 transition-all shadow-md active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Write a Patient Review</span>
        </button>
      </div>

      {/* Trust Rating Summary Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-[#FAFBFB] border border-[#A9C3C9] group-hover/review-sec:bg-[#061815] group-hover/review-sec:border-[#2E7D72] p-6 rounded-2xl items-center transition-all duration-500">
        
        {/* Overall Score */}
        <div className="md:col-span-4 text-center md:border-r border-slate-200 group-hover/review-sec:border-[#164E43] pr-0 md:pr-6 space-y-2 transition-colors">
          <div className="text-4xl sm:text-5xl font-extrabold text-[#0F172A] group-hover/review-sec:text-white transition-colors">
            4.8 <span className="text-lg text-slate-400 group-hover/review-sec:text-emerald-300/70 font-bold">/ 5</span>
          </div>
          <div className="flex justify-center text-amber-500 gap-1">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-current" />)}
          </div>
          <p className="text-xs font-bold text-[#1D5E54] group-hover/review-sec:text-[#5EEAD4] transition-colors">
            500+ Verified Patient Reviews on Google
          </p>
        </div>

        {/* Breakdown Bars */}
        <div className="md:col-span-8 space-y-2 text-xs font-medium">
          <div className="flex items-center gap-3">
            <span className="w-12 text-[#334155] group-hover/review-sec:text-[#E2E8F0] font-bold transition-colors">5 Stars</span>
            <div className="flex-grow h-2.5 bg-slate-200 group-hover/review-sec:bg-[#164E43] rounded-full overflow-hidden transition-colors">
              <div className="h-full bg-emerald-400 w-[92%]"></div>
            </div>
            <span className="w-10 text-right text-slate-500 group-hover/review-sec:text-[#A7F3D0] font-bold transition-colors">92%</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-12 text-[#334155] group-hover/review-sec:text-[#E2E8F0] font-bold transition-colors">4 Stars</span>
            <div className="flex-grow h-2.5 bg-slate-200 group-hover/review-sec:bg-[#164E43] rounded-full overflow-hidden transition-colors">
              <div className="h-full bg-emerald-400 w-[6%]"></div>
            </div>
            <span className="w-10 text-right text-slate-500 group-hover/review-sec:text-[#A7F3D0] font-bold transition-colors">6%</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-12 text-[#334155] group-hover/review-sec:text-[#E2E8F0] font-bold transition-colors">3 Stars</span>
            <div className="flex-grow h-2.5 bg-slate-200 group-hover/review-sec:bg-[#164E43] rounded-full overflow-hidden transition-colors">
              <div className="h-full bg-amber-400 w-[2%]"></div>
            </div>
            <span className="w-10 text-right text-slate-500 group-hover/review-sec:text-[#A7F3D0] font-bold transition-colors">2%</span>
          </div>
        </div>

      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[#334155] group-hover/review-sec:text-[#A7F3D0] mr-2 transition-colors">Filter by Treatment:</span>
        {filterOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setSelectedFilter(opt.value)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              selectedFilter === opt.value
                ? 'bg-[#1D5E54] group-hover/review-sec:bg-[#3A9D8F] text-white shadow-sm'
                : 'bg-[#EBF0F5] group-hover/review-sec:bg-[#164E43]/80 text-[#334155] group-hover/review-sec:text-[#E2E8F0] hover:bg-[#DEE7F0]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Reviews Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredReviews.map((rev) => (
          <div 
            key={rev.id} 
            className="bg-[#FAFBFB] border border-[#A9C3C9] group-hover/review-sec:bg-[#061815] group-hover/review-sec:border-[#2E7D72] p-6 rounded-2xl space-y-4 shadow-sm flex flex-col justify-between transition-all duration-500"
          >
            <div className="space-y-3">
              
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#E1F2EE] group-hover/review-sec:bg-[#164E43] border border-[#BDE3DB] group-hover/review-sec:border-[#3A9D8F] flex items-center justify-center text-[#1D5E54] group-hover/review-sec:text-white font-extrabold text-sm transition-colors">
                    {rev.name[0]}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-[#0F172A] group-hover/review-sec:text-white transition-colors">{rev.name}</h3>
                    {rev.doctor && (
                      <p className="text-[11px] text-[#1D5E54] group-hover/review-sec:text-[#5EEAD4] font-bold transition-colors">{rev.doctor}</p>
                    )}
                  </div>
                </div>

                <div 
                  className="flex flex-col items-end gap-1"
                  onMouseLeave={() => setHoverCardStar(null)}
                >
                  <div className="flex text-amber-400 gap-0.5 items-center" title="Click stars to rate or endorse this review">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const activeRating = userCardRatings[rev.id] || rev.rating;
                      const isHovered = hoverCardStar?.id === rev.id && hoverCardStar.star >= star;
                      const isFilled = isHovered || (hoverCardStar?.id !== rev.id && activeRating >= star);

                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => handleRateCard(rev.id, star)}
                          onMouseEnter={() => setHoverCardStar({ id: rev.id, star })}
                          aria-label={`Rate ${star} stars`}
                          className="p-0.5 hover:scale-125 transition-transform cursor-pointer focus:outline-none"
                        >
                          <Star 
                            className={`w-3.5 h-3.5 transition-colors ${
                              isFilled 
                                ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.5)]' 
                                : 'text-slate-300 fill-slate-100 group-hover/review-sec:text-slate-600 group-hover/review-sec:fill-slate-800'
                            }`} 
                          />
                        </button>
                      );
                    })}
                  </div>
                  {userCardRatings[rev.id] && (
                    <span className="text-[10px] font-bold text-emerald-600 group-hover/review-sec:text-emerald-300 animate-in fade-in">
                      You rated: {userCardRatings[rev.id]}★
                    </span>
                  )}
                </div>
              </div>

              <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#1D5E54] group-hover/review-sec:text-[#A7F3D0] bg-[#E1F2EE] group-hover/review-sec:bg-[#164E43] px-2.5 py-0.5 rounded border border-[#BDE3DB] group-hover/review-sec:border-[#2E7D72] transition-colors">
                {rev.procedure}
              </span>

              <p className="text-xs text-[#475569] group-hover/review-sec:text-[#E2E8F0] leading-relaxed font-medium transition-colors">
                &quot;{rev.comment}&quot;
              </p>

            </div>

            <div className="pt-3 border-t border-slate-200 group-hover/review-sec:border-[#164E43] flex items-center justify-between text-[11px] text-slate-400 group-hover/review-sec:text-[#A7F3D0]/70 font-medium transition-colors">
              <span>{rev.date}</span>
              <button
                onClick={() => handleHelpful(rev.id)}
                className="flex items-center gap-1.5 text-xs font-bold text-[#1D5E54] group-hover/review-sec:text-[#5EEAD4] hover:text-[#164E43] transition-colors"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Helpful ({rev.helpfulCount})</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Write Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#A9C3C9] rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-extrabold text-lg text-[#0F172A]">
                <MessageSquare className="w-5 h-5 text-[#2E7D72]" />
                <span>Write Patient Review</span>
              </div>
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={closeReviewModal}
                aria-label="Close review dialog"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                <h3 className="text-lg font-bold text-[#0F172A]">Thank You for Your Feedback!</h3>
                <p className="text-xs text-[#475569]">Your review has been saved to Mission Gastrocare for clinic verification.</p>
              </div>
            ) : (
              <form onSubmit={handleAddReview} className="space-y-4 text-xs font-medium">
                <div>
                  <label className="block text-[#334155] font-bold mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    disabled={isSubmittingReview}
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Ramesh Patel"
                    className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl p-3 text-[#1E293B] focus:outline-none focus:border-[#2E7D72] disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-[#334155] font-bold mb-1">Star Rating</label>
                  <div 
                    className="flex items-center gap-1.5 p-2 bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl"
                    onMouseLeave={() => setHoverRating(null)}
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                        const isFilled = (hoverRating !== null ? hoverRating >= star : newRating >= star);
                        return (
                          <button
                            key={star}
                            type="button"
                            disabled={isSubmittingReview}
                            onClick={() => setNewRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                            className="p-1 hover:scale-125 active:scale-95 transition-transform cursor-pointer focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            <Star
                              className={`w-5 h-5 transition-all ${
                                isFilled
                                  ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                                  : 'text-slate-300 fill-slate-100'
                              }`}
                            />
                          </button>
                        );
                      })}
                      <span className="ml-2 text-[11px] font-bold text-[#1D5E54]">
                        {hoverRating !== null ? (
                          hoverRating === 5 ? "5 Stars (Excellent)" :
                          hoverRating === 4 ? "4 Stars (Very Good)" :
                          hoverRating === 3 ? "3 Stars (Good)" :
                          hoverRating === 2 ? "2 Stars (Fair)" : "1 Star (Needs Improvement)"
                        ) : (
                          newRating === 5 ? "5 Stars (Excellent)" :
                          newRating === 4 ? "4 Stars (Very Good)" :
                          newRating === 3 ? "3 Stars (Good)" :
                          newRating === 2 ? "2 Stars (Fair)" : "1 Star (Needs Improvement)"
                        )}
                      </span>
                    </div>
                  </div>

                <div>
                  <label className="block text-[#334155] font-bold mb-1">Procedure / Treatment Received</label>
                  <input
                    type="text"
                    required
                    disabled={isSubmittingReview}
                    value={newProcedure}
                    onChange={(e) => setNewProcedure(e.target.value)}
                    placeholder="e.g. Therapeutic ERCP / Laparoscopic Surgery"
                    className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl p-3 text-[#1E293B] focus:outline-none focus:border-[#2E7D72] disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-[#334155] font-bold mb-1">Review Comments</label>
                  <textarea
                    rows={4}
                    required
                    disabled={isSubmittingReview}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share your experience with our doctors, hospital facilities, nursing staff, or emergency response..."
                    className="w-full bg-[#FAFBFB] border border-[#A9C3C9] rounded-xl p-3 text-[#1E293B] focus:outline-none focus:border-[#2E7D72] disabled:opacity-60"
                  ></textarea>
                </div>

                {reviewError && (
                  <p className="text-xs text-red-600 font-semibold bg-red-50 border border-red-200 rounded-xl p-2.5">
                    {reviewError}
                  </p>
                )}

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    disabled={isSubmittingReview}
                    onClick={closeReviewModal}
                    className="px-5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="px-6 py-2.5 rounded-xl text-white pastel-emerald-gradient font-bold shadow-md disabled:opacity-60"
                  >
                    {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </section>
  );
}
