import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/MainLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { CodeSnippet } from "@/components/CodeSnippet";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { COURSES, type CourseLesson } from "@/data/courses";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Code2,
  Compass,
  CreditCard,
  Eye,
  EyeOff,
  Lightbulb,
  Loader2,
  Lock,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface CourseProgressState {
  isEnrolled: boolean;
  paymentId: string | null;
  paidAt: string | null;
  completedLessons: Record<number, number>; // lessonId -> best score
  studentName: string;
  certificateId: string;
  issuedAt: string | null;
}

const DEFAULT_PROGRESS: CourseProgressState = {
  isEnrolled: false,
  paymentId: null,
  paidAt: null,
  completedLessons: {},
  studentName: "",
  certificateId: "",
  issuedAt: null,
};

function renderFormattedText(text: string): ReactNode {
  // Renders inline `code` pills and **bold** spans safely without HTML injection
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-100 border border-slate-200 text-blue-700 font-mono text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function generateCertId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 8; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `SF-PY-${suffix}`;
}

function getStorageKey(courseId: number) {
  return `skyforger_course_progress_${courseId}`;
}

function loadProgress(courseId: number): CourseProgressState {
  try {
    const raw = localStorage.getItem(getStorageKey(courseId));
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      isEnrolled: Boolean(parsed.isEnrolled),
      paymentId: parsed.paymentId || null,
      paidAt: parsed.paidAt || null,
      completedLessons: parsed.completedLessons || {},
      studentName: parsed.studentName || "",
      certificateId: parsed.certificateId || "",
      issuedAt: parsed.issuedAt || null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function CourseView() {
  const { id } = useParams();
  const course = COURSES.find((c) => c.id === Number(id));
  const { toast } = useToast();

  const { data: currentUser } = useQuery<{ fullName?: string; email?: string }>({
    queryKey: ["/api/user"],
    retry: false,
  });

  const [progress, setProgress] = useState<CourseProgressState>(() =>
    course ? loadProgress(course.id) : DEFAULT_PROGRESS
  );
  const [activeLessonId, setActiveLessonId] = useState<number>(1);
  const [viewMode, setViewMode] = useState<"lesson" | "certificate">("lesson");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Sync state when course changes
  useEffect(() => {
    if (!course) return;
    const saved = loadProgress(course.id);
    setProgress(saved);
    const firstIncomplete = course.lessonItems.find(
      (l) => saved.completedLessons[l.id] === undefined
    );
    if (saved.isEnrolled && !firstIncomplete) {
      setActiveLessonId(course.lessonItems[0].id);
      setViewMode("certificate");
    } else if (firstIncomplete) {
      setActiveLessonId(saved.isEnrolled ? firstIncomplete.id : course.lessonItems[0].id);
      setViewMode("lesson");
    }
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setConfirmReset(false);
    setShowHint(false);
    setShowSolution(false);
  }, [course?.id]);

  // Pre-fill student name from logged-in profile if empty
  useEffect(() => {
    if (currentUser?.fullName && !progress.studentName && course) {
      setProgress((prev) => {
        const next = { ...prev, studentName: currentUser.fullName! };
        localStorage.setItem(getStorageKey(course.id), JSON.stringify(next));
        return next;
      });
    }
  }, [currentUser?.fullName, progress.studentName, course]);

  const saveProgress = (next: CourseProgressState) => {
    setProgress(next);
    if (course) {
      localStorage.setItem(getStorageKey(course.id), JSON.stringify(next));
    }
  };

  if (!course) {
    return (
      <MainLayout>
        <div className="container mx-auto px-6 py-24 text-center space-y-4">
          <h2 className="text-3xl font-bold text-slate-900">Course not found</h2>
          <p className="text-slate-600">
            This course may have been removed. Explore our available certification below.
          </p>
          <Link href="/courses">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Browse Courses
            </Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const totalLessons = course.lessonItems.length;
  const completedCount = course.lessonItems.filter(
    (l) => progress.completedLessons[l.id] !== undefined
  ).length;
  const progressPercent = Math.round((completedCount / totalLessons) * 100);
  const certificateUnlocked = progress.isEnrolled && completedCount === totalLessons;

  const isLessonUnlocked = (lessonIndex: number) => {
    if (lessonIndex === 0) return true;
    if (!progress.isEnrolled) return false;
    const prevLesson = course.lessonItems[lessonIndex - 1];
    return progress.completedLessons[prevLesson.id] !== undefined;
  };

  const activeLessonIndex = Math.max(
    0,
    course.lessonItems.findIndex((l) => l.id === activeLessonId)
  );
  const activeLesson: CourseLesson = course.lessonItems[activeLessonIndex];
  const passThreshold = Math.ceil((activeLesson.quiz.length * 2) / 3); // 2 of 3

  const totalQuestions = course.lessonItems.reduce((sum, l) => sum + l.quiz.length, 0);
  const totalBestScore = course.lessonItems.reduce(
    (sum, l) => sum + (progress.completedLessons[l.id] ?? 0),
    0
  );

  const quizScore = activeLesson.quiz.reduce((score, q) => {
    return score + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const allAnswered = activeLesson.quiz.every((q) => selectedAnswers[q.id] !== undefined);
  const lessonAlreadyCompleted = progress.completedLessons[activeLesson.id] !== undefined;

  const scrollToElement = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handlePayAndEnroll = async () => {
    if (!window.Razorpay) {
      toast({
        title: "Payment System Unavailable",
        description: "Razorpay Checkout failed to load. Please refresh the page and try again.",
        variant: "destructive",
      });
      return;
    }

    setIsPaying(true);
    try {
      const orderRes = await apiRequest("POST", "/api/payments/certification/create-order", {
        courseId: course.id,
      });
      const orderData = await orderRes.json();

      if (!orderData?.key) {
        throw new Error("Razorpay key is not configured.");
      }

      const options: Record<string, any> = {
        key: orderData.key,
        amount: orderData.amount || course.priceAmount * 100,
        currency: orderData.currency || "INR",
        name: "SkyForger Technologies",
        description: `${course.title} (5 Lessons + Certificate)`,
        image: "/logo.png",
        handler: async (response: any) => {
          try {
            const verifyRes = await apiRequest("POST", "/api/payments/certification/verify", {
              courseId: course.id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            const verifyData = await verifyRes.json();

            if (!verifyData.success) {
              throw new Error(verifyData.message || "Payment verification failed");
            }

            saveProgress({
              ...progress,
              isEnrolled: true,
              paymentId: verifyData.paymentId || response.razorpay_payment_id,
              paidAt: new Date().toISOString(),
            });

            toast({
              title: "Enrollment Successful!",
              description: `Payment received (${response.razorpay_payment_id}). All MCQ quizzes & lessons are now unlocked!`,
            });
          } catch (err: any) {
            toast({
              title: "Payment Verification Failed",
              description: err?.message || "Could not verify payment. Please contact support.",
              variant: "destructive",
            });
          } finally {
            setIsPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsPaying(false);
            toast({
              title: "Payment Cancelled",
              description: "You closed the Razorpay window. No charges were made.",
            });
          },
          escape: true,
          backdropclose: false,
        },
        prefill: {
          name: progress.studentName || currentUser?.fullName || "",
          email: currentUser?.email || "",
          contact: "",
        },
        notes: {
          course_id: String(course.id),
          course_title: course.title,
        },
        theme: {
          color: "#2563eb",
        },
      };

      if (orderData.order_id) {
        options.order_id = orderData.order_id;
      }

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response: any) => {
        setIsPaying(false);
        toast({
          title: "Payment Failed",
          description: response?.error?.description || "Payment failed. Please try again.",
          variant: "destructive",
        });
      });

      rzp.open();
    } catch (err: any) {
      setIsPaying(false);
      toast({
        title: "Unable to Start Payment",
        description: err?.message || "Please try again in a moment.",
        variant: "destructive",
      });
    }
  };

  const selectLesson = (lessonId: number, idx: number) => {
    if (!progress.isEnrolled && idx > 0) {
      toast({
        title: "Enrollment Required",
        description: `Enroll for ${course.price} via Razorpay to unlock Lessons 2–5, MCQs, and the Certificate.`,
      });
      return;
    }
    if (!isLessonUnlocked(idx)) {
      toast({
        title: "Lesson Locked",
        description: `Complete Lesson ${idx} and pass its MCQ quiz to unlock this lesson.`,
      });
      return;
    }
    setActiveLessonId(lessonId);
    setViewMode("lesson");
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setShowHint(false);
    setShowSolution(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitQuiz = () => {
    if (!progress.isEnrolled) {
      toast({
        title: "Enroll to Submit Quiz",
        description: `Pay ${course.price} via Razorpay to unlock graded MCQs and certification.`,
        variant: "destructive",
      });
      return;
    }
    if (!allAnswered) {
      toast({
        title: "Answer all questions",
        description: "Please select an option for every MCQ before submitting.",
        variant: "destructive",
      });
      return;
    }

    setQuizSubmitted(true);
    const passed = quizScore >= passThreshold;

    if (passed) {
      const prevBest = progress.completedLessons[activeLesson.id] ?? 0;
      const updatedCompleted = {
        ...progress.completedLessons,
        [activeLesson.id]: Math.max(prevBest, quizScore),
      };
      const willUnlockCert = course.lessonItems.every(
        (l) => updatedCompleted[l.id] !== undefined
      );

      saveProgress({
        ...progress,
        completedLessons: updatedCompleted,
        certificateId:
          willUnlockCert && !progress.certificateId
            ? generateCertId()
            : progress.certificateId,
        issuedAt:
          willUnlockCert && !progress.issuedAt
            ? new Date().toISOString()
            : progress.issuedAt,
      });

      toast({
        title: willUnlockCert
          ? "Congratulations! Certificate Unlocked"
          : `Lesson ${activeLesson.id} Completed!`,
        description: willUnlockCert
          ? "You passed all 5 lessons. Your Python Certificate is ready!"
          : `You scored ${quizScore}/${activeLesson.quiz.length}. Next lesson is now unlocked.`,
      });
    } else {
      toast({
        title: "Keep Trying!",
        description: `You scored ${quizScore}/${activeLesson.quiz.length}. Score at least ${passThreshold}/${activeLesson.quiz.length} to pass.`,
        variant: "destructive",
      });
    }
  };

  const handleRetryQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const handleGoNext = () => {
    if (activeLessonIndex < totalLessons - 1) {
      const next = course.lessonItems[activeLessonIndex + 1];
      setActiveLessonId(next.id);
      setViewMode("lesson");
      setSelectedAnswers({});
      setQuizSubmitted(false);
      setShowHint(false);
      setShowSolution(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (certificateUnlocked) {
      setViewMode("certificate");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleResetProgress = () => {
    saveProgress({
      ...progress,
      completedLessons: {},
      certificateId: "",
      issuedAt: null,
    });
    setActiveLessonId(course.lessonItems[0].id);
    setViewMode("lesson");
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setConfirmReset(false);
    setShowHint(false);
    setShowSolution(false);
    toast({
      title: "Lesson Progress Reset",
      description: "Your enrollment stays active. You can retake Lesson 1 anytime.",
    });
  };

  const handleOpenCertificate = () => {
    setViewMode("certificate");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const issuedDateFormatted = progress.issuedAt
    ? new Date(progress.issuedAt).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
    : new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  return (
    <MainLayout>
      {/* Print Styles so only the certificate prints neatly */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-certificate, #printable-certificate * {
            visibility: visible;
          }
          #printable-certificate {
            position: fixed;
            inset: 0;
            width: 100%;
            margin: 0;
            padding: 24px;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            z-index: 9999;
          }
        }
      `}</style>

      {/* Top Course Banner */}
      <section className="bg-slate-900 text-white py-10 border-b border-slate-800">
        <div className="container mx-auto px-6 md:px-12">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 text-sm text-blue-300 hover:text-white transition-colors mb-3"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Courses
              </Link>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl md:text-4xl font-extrabold">{course.title}</h1>
                {progress.isEnrolled ? (
                  <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Enrolled
                  </Badge>
                ) : (
                  <Badge className="bg-blue-600 hover:bg-blue-600 text-white">
                    {course.price} • Razorpay
                  </Badge>
                )}
              </div>
              <p className="text-slate-300 text-sm mt-1.5">{course.subtitle}</p>
            </div>

            <div className="w-full sm:w-80 bg-slate-800/80 border border-slate-700 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider mb-2">
                <span className="text-slate-300">Course Progress</span>
                <span className="text-emerald-400">
                  {completedCount} / {totalLessons} Lessons
                </span>
              </div>
              <Progress value={progressPercent} className="h-2.5 bg-slate-700" />
              <div className="flex items-center justify-between mt-2.5 text-xs">
                <span className="text-slate-400">{progressPercent}% complete</span>
                {certificateUnlocked ? (
                  <button
                    onClick={handleOpenCertificate}
                    className="inline-flex items-center gap-1 font-semibold text-amber-300 hover:text-amber-200"
                  >
                    <Award className="w-3.5 h-3.5" />
                    Certificate Unlocked
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                    Certificate Locked
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Learning Layout */}
      <section className="py-10 bg-slate-50 min-h-[70vh]">
        <div className="container mx-auto px-6 md:px-12">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Sidebar: Enrollment Card + 5 Lessons + Certificate */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
              {/* Enrollment / Razorpay Card */}
              {!progress.isEnrolled ? (
                <Card className="border-blue-200 shadow-md overflow-hidden bg-white">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 text-white">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-blue-100">
                      One-Time Certification Fee
                    </p>
                    <div className="flex items-baseline gap-2.5 mt-1">
                      <span className="text-3xl font-extrabold">{course.price}</span>
                      {course.originalPrice && (
                        <span className="text-sm text-blue-200 line-through">
                          {course.originalPrice}
                        </span>
                      )}
                      <Badge className="bg-amber-400 hover:bg-amber-400 text-slate-900 text-[10px] font-bold ml-auto">
                        80% OFF
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-5 space-y-4">
                    <ul className="space-y-2 text-xs text-slate-700">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        5 step-by-step lessons with cheat sheets
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        IDE code snippets, outputs &amp; mini challenges
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        MCQ assessments &amp; SkyForger Certificate
                      </li>
                    </ul>

                    <div>
                      <label
                        htmlFor="enroll-name"
                        className="text-xs font-semibold text-slate-600 block mb-1.5"
                      >
                        Your Full Name (for Certificate)
                      </label>
                      <Input
                        id="enroll-name"
                        placeholder="e.g. Aarav Sharma"
                        value={progress.studentName}
                        onChange={(e) =>
                          saveProgress({ ...progress, studentName: e.target.value })
                        }
                        className="text-sm"
                      />
                    </div>

                    <Button
                      onClick={handlePayAndEnroll}
                      disabled={isPaying}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 font-bold gap-2"
                    >
                      {isPaying ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Opening Razorpay...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4" />
                          Pay {course.price} via Razorpay
                        </>
                      )}
                    </Button>
                    <p className="text-[11px] text-center text-slate-500 flex items-center justify-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      UPI, Cards, Netbanking &amp; Wallets accepted
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-emerald-200 bg-emerald-50/70 shadow-sm">
                  <CardContent className="p-4 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-emerald-900">
                        Enrolled • Paid {course.price}
                      </p>
                      {progress.paymentId && (
                        <p className="text-[11px] text-emerald-700 font-mono truncate mt-0.5">
                          Payment ID: {progress.paymentId}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Curriculum List */}
              <Card className="border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 bg-white border-b border-slate-100">
                  <h2 className="font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-600" />
                    Curriculum ({totalLessons} Lessons)
                  </h2>
                </div>
                <CardContent className="p-3 space-y-2 bg-white">
                  {course.lessonItems.map((lesson, idx) => {
                    const unlocked = isLessonUnlocked(idx);
                    const completedScore = progress.completedLessons[lesson.id];
                    const isCompleted = completedScore !== undefined;
                    const isActive =
                      viewMode === "lesson" && activeLessonId === lesson.id;
                    const isPreview = !progress.isEnrolled && idx === 0;

                    return (
                      <button
                        key={lesson.id}
                        onClick={() => selectLesson(lesson.id, idx)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${isActive
                            ? "bg-blue-50 border-blue-500 ring-1 ring-blue-500/20"
                            : unlocked
                              ? "bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                              : "bg-slate-50 border-slate-200/70 opacity-75"
                          }`}
                      >
                        <div className="mt-0.5 flex-shrink-0">
                          {isCompleted ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : unlocked ? (
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${isActive
                                  ? "bg-blue-600 text-white"
                                  : "bg-slate-200 text-slate-700"
                                }`}
                            >
                              {lesson.id}
                            </div>
                          ) : (
                            <Lock className="w-5 h-5 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                              Lesson {lesson.id}
                            </span>
                            {isCompleted ? (
                              <Badge className="bg-emerald-100 hover:bg-emerald-100 text-emerald-700 text-[10px] px-1.5 py-0">
                                {completedScore}/{lesson.quiz.length} MCQ
                              </Badge>
                            ) : isPreview ? (
                              <Badge className="bg-blue-100 hover:bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0">
                                Preview
                              </Badge>
                            ) : null}
                          </div>
                          <p
                            className={`text-sm font-semibold leading-snug mt-0.5 ${isActive ? "text-blue-700" : "text-slate-900"
                              }`}
                          >
                            {lesson.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {lesson.duration} • {lesson.quiz.length} MCQs
                          </p>
                        </div>
                      </button>
                    );
                  })}

                  {/* Certificate Item */}
                  <button
                    onClick={handleOpenCertificate}
                    className={`w-full text-left p-3.5 rounded-xl border-2 transition-all flex items-start gap-3 mt-3 ${viewMode === "certificate"
                        ? certificateUnlocked
                          ? "bg-amber-50 border-amber-500"
                          : "bg-slate-100 border-slate-400"
                        : certificateUnlocked
                          ? "bg-gradient-to-r from-amber-50 to-emerald-50 border-amber-400 hover:border-amber-500"
                          : "bg-slate-50 border-dashed border-slate-300 hover:border-slate-400"
                      }`}
                  >
                    <div className="mt-0.5 flex-shrink-0">
                      {certificateUnlocked ? (
                        <Award className="w-5 h-5 text-amber-600" />
                      ) : (
                        <Lock className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Final Reward
                        </span>
                        <Badge
                          className={
                            certificateUnlocked
                              ? "bg-emerald-600 hover:bg-emerald-600 text-white text-[10px] px-1.5 py-0"
                              : "bg-slate-200 hover:bg-slate-200 text-slate-600 text-[10px] px-1.5 py-0"
                          }
                        >
                          {certificateUnlocked ? "Unlocked" : `${completedCount}/5`}
                        </Badge>
                      </div>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        Python Certificate
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {certificateUnlocked
                          ? "Click to view & download"
                          : progress.isEnrolled
                            ? "Complete all 5 lessons to unlock"
                            : `Enroll (${course.price}) & finish 5 lessons`}
                      </p>
                    </div>
                  </button>
                </CardContent>
              </Card>

              {/* Reset Lesson Progress */}
              {completedCount > 0 && (
                <div className="flex justify-end">
                  {!confirmReset ? (
                    <button
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Lesson Progress
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 text-xs bg-white border border-red-200 rounded-lg px-3 py-1.5">
                      <span className="text-slate-700">Reset quiz progress?</span>
                      <button
                        onClick={handleResetProgress}
                        className="font-bold text-red-600 hover:underline"
                      >
                        Yes
                      </button>
                      <button
                        onClick={() => setConfirmReset(false)}
                        className="text-slate-500 hover:underline"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              )}
            </aside>

            {/* Right Main Panel */}
              <div className="lg:col-span-8 space-y-6">
                {viewMode === "lesson" ? (
                  <>
                    {/* Lesson Header + Learning Goals + Step Navigator */}
                    <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
                        <div className="px-6 md:px-8 pt-7 pb-6 bg-gradient-to-br from-blue-50 via-indigo-50/40 to-white border-b border-slate-100">
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <Badge className="bg-blue-600 hover:bg-blue-600 text-white">
                              Lesson {activeLesson.id} of {totalLessons}
                            </Badge>
                            <Badge
                              variant="outline"
                              className="border-slate-300 bg-white text-slate-600 gap-1"
                            >
                              <Clock className="w-3 h-3" />
                              {activeLesson.duration}
                            </Badge>
                            <Badge
                              variant="outline"
                              className="border-slate-300 bg-white text-slate-600"
                            >
                              {activeLesson.sections.length} Steps
                            </Badge>
                            {!progress.isEnrolled && activeLesson.id === 1 && (
                              <Badge className="bg-indigo-100 hover:bg-indigo-100 text-indigo-700">
                                Free Reading Preview
                              </Badge>
                            )}
                            {lessonAlreadyCompleted && (
                              <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Completed
                              </Badge>
                            )}
                          </div>
                          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                            {activeLesson.title}
                          </h2>
                          <p className="text-slate-600 mt-2 leading-relaxed">
                            {activeLesson.summary}
                          </p>

                          {/* What You'll Learn Box */}
                          <div className="mt-5 p-4 rounded-xl bg-white border border-blue-100 shadow-sm">
                            <p className="text-xs font-bold uppercase tracking-wider text-blue-700 mb-2.5 flex items-center gap-1.5">
                              <Target className="w-4 h-4" />
                              What You'll Learn in This Lesson
                            </p>
                            <div className="grid sm:grid-cols-2 gap-2">
                              {activeLesson.goals.map((goal, gIdx) => (
                                <div
                                  key={gIdx}
                                  className="flex items-start gap-2 text-xs text-slate-700"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 flex-shrink-0" />
                                  <span>{goal}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Quick Step-by-Step Jump Pills */}
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {activeLesson.sections.map((section, sIdx) => (
                              <button
                                key={sIdx}
                                type="button"
                                onClick={() => scrollToElement(`step-${activeLesson.id}-${sIdx}`)}
                                className="text-xs font-medium px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-700 text-slate-600 transition-colors"
                              >
                                {section.stepLabel || `Step ${sIdx + 1}`}
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() => scrollToElement("lesson-challenge")}
                              className="text-xs font-medium px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 hover:border-indigo-400 text-indigo-700 transition-colors"
                            >
                              Mini Challenge
                            </button>
                            <button
                              type="button"
                              onClick={() => scrollToElement("lesson-quiz")}
                              className="text-xs font-medium px-3 py-1 rounded-full bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                            >
                              MCQ Quiz
                            </button>
                          </div>
                        </div>
                    </Card>

                        {/* Step-by-Step Reading Cards */ }
                        {
                          activeLesson.sections.map((section, idx) => {
                            const paragraphs = section.body.split("\n\n");

                                  return (
                                  <Card
                                    key={idx}
                                    id={`step-${activeLesson.id}-${idx}`}
                                    className="border-slate-200 shadow-sm bg-white overflow-hidden scroll-mt-24"
                                  >
                                    <div className="px-6 md:px-8 pt-6 pb-4 border-b border-slate-100 flex items-start gap-4">
                                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-extrabold text-sm flex items-center justify-center flex-shrink-0 shadow-sm">
                                        {idx + 1}
                                      </div>
                                      <div>
                                        <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600">
                                          {section.stepLabel || `Step ${idx + 1}`} of{" "}
                                          {activeLesson.sections.length}
                                        </span>
                                        <h3 className="text-xl font-bold text-slate-900 leading-snug">
                                          {section.heading}
                                        </h3>
                          </div>
                                      </div>

                                      <CardContent className="px-6 md:px-8 py-6 space-y-5">
                                        {/* Prose Paragraphs */}
                                        <div className="space-y-3">
                                          {paragraphs.map((para, pIdx) => (
                                            <p
                                              key={pIdx}
                                              className="text-slate-700 leading-relaxed text-[15px]"
                                            >
                                              {renderFormattedText(para)}
                                            </p>
                                          ))}
                                        </div>

                                        {/* Real-Life Analogy Box */}
                                        {section.analogy && (
                                          <div className="flex items-start gap-3 p-4 rounded-xl bg-indigo-50/80 border border-indigo-200 text-indigo-950 text-sm">
                                            <Compass className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
                                            <div>
                                              <span className="font-bold text-indigo-700">
                                                Real-Life Analogy:{" "}
                                              </span>
                                              {renderFormattedText(section.analogy)}
                                            </div>
                                          </div>
                                        )}

                                        {/* Scannable Bullet Points */}
                                        {section.bulletPoints && (
                                          <div className="grid sm:grid-cols-2 gap-3">
                                            {section.bulletPoints.map((bp, bIdx) => (
                                <div
                                  key={bIdx}
                                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                                >
                                  <p className="text-sm font-bold text-slate-900 mb-0.5">
                                    {bp.label}
                                  </p>
                                  <p className="text-xs text-slate-600 leading-relaxed">
                                    {renderFormattedText(bp.desc)}
                                  </p>
                                </div>
                                        ))}
                                    </div>
                          )}

                                          {/* Cheat-Sheet / Comparison Table */}
                                          {section.table && (
                                            <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                                              {section.table.caption && (
                                <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                                  {section.table.caption}
                                </div>
                                              )}
                                              <div className="overflow-x-auto">
                                                <table className="w-full text-left border-collapse text-sm">
                                                  <thead>
                                                    <tr className="bg-slate-50 border-b border-slate-200">
                                                      {section.table.headers.map((header, hIdx) => (
                                                        <th
                                                          key={hIdx}
                                                          className="px-4 py-2.5 font-bold text-slate-800 whitespace-nowrap text-xs uppercase tracking-wide"
                                                        >
                                                          {header}
                                                        </th>
                                                      ))}
                                                    </tr>
                                                  </thead>
                                                  <tbody>
                                                    {section.table.rows.map((row, rIdx) => (
                                                      <tr
                                                        key={rIdx}
                                                        className="border-b border-slate-100 last:border-0 even:bg-slate-50/50"
                                                      >
                                                        {row.map((cell, cIdx) => (
                                                          <td
                                                            key={cIdx}
                                                            className={`px-4 py-2.5 text-slate-700 ${cIdx === 0
                                                                ? "font-mono font-semibold text-blue-700 whitespace-nowrap"
                                                                : ""
                                                              }`}
                                                          >
                                                            {cell}
                                                          </td>
                                                        ))}
                                                      </tr>
                                                    ))}
                                                  </tbody>
                                                </table>
                                              </div>
                                            </div>
                                          )}

                                              {/* IDE Code Snippet + Terminal Output */}
                                              {section.code && (
                                                <CodeSnippet
                                                  title={section.codeTitle}
                                                  code={section.code}
                                                  output={section.codeOutput}
                                                />
                                              )}

                                              {/* Pro Tip Callout */}
                                              {section.tip && (
                                                <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                                                  <Lightbulb className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                                  <div>
                                                    <span className="font-bold">Pro Tip: </span>
                                                    {renderFormattedText(section.tip)}
                                                  </div>
                                                </div>
                                              )}

                                                  {/* Common Mistake Callout */}
                                                  {section.mistake && (
                                                    <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm">
                                                      <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                                                      <div>
                                                        <span className="font-bold">Common Mistake: </span>
                                                        {renderFormattedText(section.mistake)}
                                                      </div>
                                                </div>
                                              )}
                                            </CardContent>
                      </Card>
                                        );
                  })}

                                          {/* Try It Yourself Mini Challenge */}
                                          <Card
                                            id="lesson-challenge"
                                            className="border-indigo-200 shadow-sm bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/50 overflow-hidden scroll-mt-24"
                                          >
                                            <CardContent className="px-6 md:px-8 py-6 space-y-4">
                                              <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center flex-shrink-0">
                                                  <Code2 className="w-5 h-5" />
                                                </div>
                                                <div>
                                                  <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-600">
                                                    Hands-On Practice
                                                  </span>
                                                  <h3 className="text-lg font-bold text-slate-900">
                                                    {activeLesson.challenge.title}
                                                  </h3>
                                                </div>
                                              </div>

                                              <p className="text-sm text-slate-700 leading-relaxed">
                                                {renderFormattedText(activeLesson.challenge.prompt)}
                                              </p>

                                              <div className="flex flex-wrap gap-2">
                                                <Button
                                                  type="button"
                                                  variant="outline"
                                                  size="sm"
                                                  onClick={() => setShowHint((prev) => !prev)}
                                                  className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 gap-1.5"
                                                >
                                                  <Lightbulb className="w-4 h-4" />
                                                  {showHint ? "Hide Hint" : "Show Hint"}
                                                  {showHint ? (
                                                    <ChevronUp className="w-3.5 h-3.5" />
                                                  ) : (
                                                    <ChevronDown className="w-3.5 h-3.5" />
                                                  )}
                                                </Button>

                                                <Button
                                                  type="button"
                                                  size="sm"
                                                  onClick={() => setShowSolution((prev) => !prev)}
                                                  className="bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5"
                                                >
                                                  {showSolution ? (
                                                    <>
                                                      <EyeOff className="w-4 h-4" />
                                                      Hide Solution
                                                    </>
                                                  ) : (
                                                    <>
                                                      <Eye className="w-4 h-4" />
                                                      Reveal Solution
                                                    </>
                                                  )}
                                                </Button>
                                              </div>

                                              {showHint && (
                                                <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                                                  <span className="font-bold">Hint: </span>
                                                  {renderFormattedText(activeLesson.challenge.hint)}
                                                </div>
                                              )}

                                              {showSolution && (
                                                <CodeSnippet
                                                  title="solution.py"
                                                  code={activeLesson.challenge.solutionCode}
                                                  output={activeLesson.challenge.solutionOutput}
                                                />
                                              )}
                                            </CardContent>
                                          </Card>

                                          {/* Key Takeaways Summary Card */}
                                          <Card className="border-emerald-200 bg-emerald-50/50 shadow-sm">
                                            <CardContent className="px-6 md:px-8 py-6">
                                              <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                                                <Sparkles className="w-4 h-4 text-emerald-600" />
                                                Lesson {activeLesson.id} Key Takeaways
                                              </h4>
                                              <ul className="space-y-2">
                                                {activeLesson.keyTakeaways.map((point, idx) => (
                                                  <li
                                                    key={idx}
                                                    className="flex items-start gap-2.5 text-sm text-slate-700"
                                                  >
                                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                                                    <span>{renderFormattedText(point)}</span>
                                                  </li>
                                                ))}
                                              </ul>
                                            </CardContent>
                                          </Card>

                                          {/* Lesson MCQ Quiz Card */}
                                          <Card
                                            id="lesson-quiz"
                                            className="border-slate-200 shadow-sm bg-white overflow-hidden scroll-mt-24"
                                          >
                                            <div className="px-6 md:px-8 py-5 border-b border-slate-100 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
                                              <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                                                  {progress.isEnrolled ? (
                                                    <ClipboardCheck className="w-5 h-5 text-white" />
                                                  ) : (
                                                    <Lock className="w-5 h-5 text-white" />
                                                  )}
                                                </div>
                                                <div>
                                                  <h3 className="text-lg font-bold">
                                                    Lesson {activeLesson.id} MCQ Checkpoint
                                                  </h3>
                                                  <p className="text-xs text-slate-300">
                                                    {progress.isEnrolled
                                                      ? `Score at least ${passThreshold}/${activeLesson.quiz.length} to complete this lesson and unlock the next step.`
                                                      : `Enroll for ${course.price} via Razorpay to unlock MCQs, Lessons 2–5, and your Certificate.`}
                                                  </p>
                                                </div>
                                              </div>
                                              {lessonAlreadyCompleted && (
                                                <Badge className="bg-emerald-500 hover:bg-emerald-500 text-white">
                                                  Best Score: {progress.completedLessons[activeLesson.id]}/
                                                  {activeLesson.quiz.length}
                                                </Badge>
                                              )}
                                            </div>

                                            {!progress.isEnrolled ? (
                                              <CardContent className="px-6 md:px-8 py-10 text-center space-y-4">
                                                <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto">
                                                  <Lock className="w-7 h-7 text-blue-600" />
                                                </div>
                                                <div className="space-y-1.5">
                                                  <h4 className="text-xl font-bold text-slate-900">
                                                    Ready to Earn Your Python Certificate?
                                                  </h4>
                                                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                                                    Unlock Lesson 1–5 MCQ quizzes, detailed explanations, progress tracking, and your verified SkyForger certificate for a one-time fee of{" "}
                                                    <span className="font-bold text-slate-900">{course.price}</span>.
                                                  </p>
                                                </div>
                                                <Button
                                                  onClick={handlePayAndEnroll}
                                                  disabled={isPaying}
                                                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-5 font-bold gap-2"
                                                >
                                                  {isPaying ? (
                                                    <>
                                                      <Loader2 className="w-4 h-4 animate-spin" />
                                                      Opening Razorpay...
                                                    </>
                                                  ) : (
                                                    <>
                                                      <CreditCard className="w-4 h-4" />
                                                      Enroll &amp; Pay {course.price} via Razorpay
                                                    </>
                                                  )}
                                                </Button>
                                              </CardContent>
                                            ) : (
                                              <CardContent className="px-6 md:px-8 py-7 space-y-6">
                                                {activeLesson.quiz.map((q, qIdx) => {
                                                  const chosen = selectedAnswers[q.id];
                                                  const isCorrect = chosen === q.correctIndex;

                                                  return (
                                                    <div
                                                      key={q.id}
                                                      className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                                                    >
                                                      <p className="font-semibold text-slate-900">
                                                        <span className="text-blue-600 mr-1.5">
                                                          Q{qIdx + 1}.
                                                        </span>
                                                        {q.question}
                                                      </p>

                                                      <div className="grid gap-2.5">
                                                        {q.options.map((opt, optIdx) => {
                                                          const isSelected = chosen === optIdx;
                                                          const isRightOption = optIdx === q.correctIndex;

                                                          let optionClasses =
                                                            "bg-white border-slate-200 hover:border-blue-400 text-slate-800";

                                                          if (quizSubmitted) {
                                                            if (isRightOption) {
                                                              optionClasses =
                                                                "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium";
                                                            } else if (isSelected && !isRightOption) {
                                                              optionClasses =
                                                                "bg-red-50 border-red-400 text-red-900";
                                                            } else {
                                                              optionClasses =
                                                                "bg-white border-slate-200 text-slate-500 opacity-75";
                                                            }
                                                          } else if (isSelected) {
                                                            optionClasses =
                                                              "bg-blue-50 border-blue-600 text-blue-900 font-medium ring-1 ring-blue-600/20";
                                                          }

                                                          return (
                                                            <button
                                                              key={optIdx}
                                                              type="button"
                                                              disabled={quizSubmitted}
                                                              onClick={() =>
                                                                setSelectedAnswers((prev) => ({
                                                                  ...prev,
                                                                  [q.id]: optIdx,
                                                                }))
                                                              }
                                                              className={`w-full text-left px-4 py-3 rounded-lg border transition-all flex items-center justify-between gap-3 text-sm ${optionClasses} ${quizSubmitted ? "cursor-default" : ""
                                                                }`}
                                                            >
                                                              <span className="flex items-center gap-3">
                                                                <span className="w-6 h-6 rounded-full border border-current/30 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                                                  {String.fromCharCode(65 + optIdx)}
                                                                </span>
                                                                <span>{opt}</span>
                                                              </span>

                                                              {quizSubmitted && isRightOption && (
                                                                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                                              )}
                                                              {quizSubmitted && isSelected && !isRightOption && (
                                                                <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                                                              )}
                                                            </button>
                                                          );
                                                        })}
                                                      </div>

                                                      {quizSubmitted && (
                                                        <div
                                                          className={`p-3 rounded-lg text-xs leading-relaxed ${isCorrect
                                                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                                              : "bg-amber-50 text-amber-900 border border-amber-200"
                                                            }`}
                                                        >
                                                          <span className="font-bold">
                                                            {isCorrect ? "Correct! " : "Explanation: "}
                                                          </span>
                                                          {q.explanation}
                                                        </div>
                                                      )}
                                                    </div>
                                                  );
                                                })}

                                                {/* Quiz Result Banner & Actions */}
                                                {quizSubmitted ? (
                                                  <div
                                                    className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${quizScore >= passThreshold
                                                        ? "bg-emerald-50 border-emerald-300"
                                                        : "bg-red-50 border-red-200"
                                                      }`}
                                                  >
                                                    <div>
                                                      <p
                                                        className={`text-lg font-bold ${quizScore >= passThreshold
                                                            ? "text-emerald-800"
                                                            : "text-red-800"
                                                          }`}
                                                      >
                                                        {quizScore >= passThreshold
                                                          ? `Passed! You scored ${quizScore}/${activeLesson.quiz.length}`
                                                          : `Score: ${quizScore}/${activeLesson.quiz.length} — Try Again`}
                                                      </p>
                                                      <p className="text-sm text-slate-600 mt-0.5">
                                                        {quizScore >= passThreshold
                                                          ? activeLessonIndex < totalLessons - 1
                                                            ? `Lesson ${activeLesson.id + 1} is now unlocked.`
                                                            : "All 5 lessons complete! Your Python Certificate is unlocked."
                                                          : `You need at least ${passThreshold}/${activeLesson.quiz.length} correct answers to pass.`}
                                                      </p>
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                      <Button
                                                        variant="outline"
                                                        onClick={handleRetryQuiz}
                                                        className="gap-1.5"
                                                      >
                                                        <RotateCcw className="w-4 h-4" />
                                                        Retake
                                                      </Button>
                                                      {quizScore >= passThreshold && (
                                                        <Button
                                                          onClick={handleGoNext}
                                                          className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                                                        >
                                                          {activeLessonIndex < totalLessons - 1 ? (
                                                            <>
                                                              Next Lesson
                                                              <ArrowRight className="w-4 h-4" />
                                                            </>
                                                          ) : (
                                                            <>
                                                              <Award className="w-4 h-4" />
                                                              View Certificate
                                                            </>
                                                          )}
                                                        </Button>
                                                      )}
                                                    </div>
                                                  </div>
                                                ) : (
                                                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                                                    <span className="text-sm text-slate-500">
                                                      {Object.keys(selectedAnswers).length} of{" "}
                                                      {activeLesson.quiz.length} answered
                                                    </span>
                                                    <div className="flex flex-wrap gap-2">
                                                      {lessonAlreadyCompleted && (
                                                        <Button
                                                          variant="outline"
                                                          onClick={handleGoNext}
                                                          className="gap-1.5"
                                                        >
                                                          {activeLessonIndex < totalLessons - 1
                                                            ? "Go to Next Lesson"
                                                            : "View Certificate"}
                                                          <ArrowRight className="w-4 h-4" />
                                                        </Button>
                                                      )}
                                                      <Button
                                                        onClick={handleSubmitQuiz}
                                                        disabled={!allAnswered}
                                                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 gap-2"
                                                      >
                                                        Submit Quiz
                                                        <Check className="w-4 h-4" />
                                                      </Button>
                                                    </div>
                                                  </div>
                                                )}
                                              </CardContent>
                                            )}
                                          </Card>
                                        </>
                                        ) : (
                                        /* Certificate View */
                                        <>
                                          {!certificateUnlocked ? (
                                            <Card className="border-slate-200 shadow-sm bg-white">
                                              <CardContent className="p-10 text-center space-y-5">
                                                <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center mx-auto">
                                                  <Lock className="w-9 h-9 text-slate-400" />
                                                </div>
                                                <div className="space-y-2">
                                                  <h2 className="text-2xl font-bold text-slate-900">
                                                    Certificate Locked
                                                  </h2>
                                                  <p className="text-slate-600 max-w-md mx-auto">
                                                    {progress.isEnrolled
                                                      ? "Complete all 5 lessons and pass the MCQ quiz after each lesson to unlock your verified Python Certification."
                                                      : `Enroll for ${course.price} via Razorpay, then complete all 5 lessons and MCQs to unlock your certificate.`}
                                                  </p>
                                                </div>

                                                {!progress.isEnrolled ? (
                                                  <Button
                                                    onClick={handlePayAndEnroll}
                                                    disabled={isPaying}
                                                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-5 font-bold gap-2"
                                                  >
                                                    {isPaying ? (
                                                      <>
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        Opening Razorpay...
                                                      </>
                                                    ) : (
                                                      <>
                                                        <CreditCard className="w-4 h-4" />
                                                        Pay {course.price} via Razorpay
                                                      </>
                                                    )}
                                                  </Button>
                                                ) : (
                                                  <>
                                                    <div className="max-w-sm mx-auto space-y-2 pt-2">
                                                      <div className="flex justify-between text-xs font-semibold text-slate-600">
                                                        <span>Progress</span>
                                                        <span>
                                                          {completedCount} / {totalLessons} Lessons
                                                        </span>
                                                      </div>
                                                      <Progress value={progressPercent} className="h-2.5" />
                                                    </div>

                                                    <div className="flex flex-wrap justify-center gap-2 pt-4">
                                                      {course.lessonItems.map((l, idx) => {
                                                        const done = progress.completedLessons[l.id] !== undefined;
                                                        const unlocked = isLessonUnlocked(idx);
                                                        return (
                                                          <Button
                                                            key={l.id}
                                                            variant={done ? "outline" : unlocked ? "default" : "outline"}
                                                            disabled={!unlocked}
                                                            onClick={() => selectLesson(l.id, idx)}
                                                            className={
                                                              done
                                                                ? "border-emerald-400 text-emerald-700 bg-emerald-50"
                                                                : unlocked
                                                                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                                                                  : ""
                                                            }
                                                          >
                                                            {done ? (
                                                              <CheckCircle2 className="w-4 h-4 mr-1.5" />
                                                            ) : unlocked ? (
                                                              <BookOpen className="w-4 h-4 mr-1.5" />
                                                            ) : (
                                                              <Lock className="w-4 h-4 mr-1.5" />
                                                            )}
                                                            Lesson {l.id}
                                                          </Button>
                                                        );
                                                      })}
                                                    </div>
                                                  </>
                                                )}
                                              </CardContent>
                                            </Card>
                                          ) : (
                                            <div className="space-y-6">
                                              {/* Unlocked Celebration & Controls */}
                                              <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-amber-50 shadow-sm">
                                                <CardContent className="p-6 space-y-4">
                                                  <div className="flex flex-wrap items-center justify-between gap-4">
                                                    <div className="flex items-center gap-3">
                                                      <div className="w-12 h-12 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center">
                                                        <Award className="w-6 h-6 text-amber-600" />
                                                      </div>
                                                      <div>
                                                        <h2 className="text-xl font-bold text-slate-900">
                                                          Congratulations! Your Certificate Is Unlocked
                                                        </h2>
                                                        <p className="text-sm text-slate-600">
                                                          You passed all 5 lessons with a total MCQ score of{" "}
                                                          <span className="font-semibold text-emerald-700">
                                                            {totalBestScore}/{totalQuestions}
                                                          </span>
                                                          .
                                                        </p>
                                                      </div>
                                                    </div>
                                                    <Button
                                                      onClick={() => window.print()}
                                                      className="bg-blue-600 hover:bg-blue-700 text-white gap-2"
                                                    >
                                                      <Printer className="w-4 h-4" />
                                                      Download / Print
                                                    </Button>
                                                  </div>

                                                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-200/70">
                                                    <label
                                                      htmlFor="cert-name"
                                                      className="text-sm font-semibold text-slate-700 whitespace-nowrap"
                                                    >
                                                      Name on Certificate:
                                                    </label>
                                                    <Input
                                                      id="cert-name"
                                                      placeholder="Enter your full name"
                                                      value={progress.studentName}
                                                      onChange={(e) =>
                                                        saveProgress({
                                                          ...progress,
                                                          studentName: e.target.value,
                                                        })
                                                      }
                                                      className="bg-white max-w-sm"
                                                    />
                                                  </div>
                                                </CardContent>
                                              </Card>

                                              {/* Certificate Preview */}
                                              <Card
                                                id="printable-certificate"
                                                className="bg-white text-slate-800 overflow-hidden shadow-xl border border-slate-200"
                                              >
                                                <div className="p-6 md:p-10 bg-gradient-to-br from-blue-50 via-white to-slate-50">
                                                  <div className="border-2 border-blue-200 p-6 md:p-10 bg-white relative">
                                                    <div className="flex justify-between items-start gap-4 mb-6">
                                                      <div className="text-left">
                                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                                                          Overall Score
                                                        </p>
                                                        <p className="text-sm font-bold text-emerald-700">
                                                          {totalBestScore} / {totalQuestions} MCQs Passed
                                                        </p>
                                                      </div>
                                                      <div className="text-right">
                                                        <p className="text-[10px] text-blue-600 font-bold uppercase tracking-[0.2em] mb-0.5">
                                                          Certificate ID
                                                        </p>
                                                        <p className="font-mono text-slate-900 font-bold text-sm border-b border-blue-200 pb-0.5">
                                                          {progress.certificateId || "SF-PY-VERIFIED"}
                                                        </p>
                                                      </div>
                                                    </div>

                                                    <div className="flex flex-col items-center text-center mb-8">
                                                      <img
                                                        src="/logo.png"
                                                        alt="SkyForger Logo"
                                                        className="h-16 w-16 mb-3 object-contain"
                                                      />
                                                      <h3 className="text-2xl font-bold tracking-tight text-slate-900 font-display">
                                                        SkyForger
                                                      </h3>
                                                      <div className="w-40 h-px bg-gradient-to-r from-transparent via-blue-400 to-transparent my-3" />
                                                      <p className="text-blue-600 font-bold tracking-[0.35em] text-xs uppercase">
                                                        Certificate of Completion
                                                      </p>
                                                    </div>

                                                    <div className="text-center space-y-5 my-10">
                                                      <p className="text-base text-slate-600">
                                                        This certifies that
                                                      </p>
                                                      <div className="relative py-2">
                                                        <p className="text-3xl md:text-5xl font-bold text-slate-900 font-display">
                                                          {progress.studentName.trim() || "Your Name Here"}
                                                        </p>
                                                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2/3 h-0.5 bg-gradient-to-r from-transparent via-blue-300 to-transparent" />
                                                      </div>
                                                      <p className="text-base text-slate-600">
                                                        has successfully completed all 5 lessons and MCQ assessments of the
                                                      </p>
                                                      <div>
                                                        <p className="text-2xl md:text-3xl font-bold text-slate-900 font-display">
                                                          {course.title}
                                                        </p>
                                                        <p className="text-xs font-bold text-blue-600 mt-1.5 tracking-[0.2em] uppercase">
                                                          SkyForger Academy
                                                        </p>
                                                      </div>
                                                    </div>

                                                    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 items-end gap-6 text-center">
                                                      <div className="flex flex-col items-center">
                                                        <div className="h-12 flex items-end justify-center mb-1">
                                                          <p className="text-xl text-slate-800 font-display">
                                                            Darshan T
                                                          </p>
                                                        </div>
                                                        <div className="w-full h-px bg-slate-300" />
                                                        <p className="text-[11px] font-bold uppercase mt-2 tracking-widest text-slate-600">
                                                          Authorized Signatory
                                                        </p>
                                                        <p className="text-[11px] font-bold uppercase text-blue-600">
                                                          Founder, SkyForger
                                                        </p>
                                                      </div>

                                                      <div className="flex justify-center order-first md:order-none">
                                                        <div className="w-24 h-24 rounded-full bg-blue-100 p-1 shadow-md">
                                                          <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center border-2 border-blue-300">
                                                            <CheckCircle2 className="h-9 w-9 text-blue-600" />
                                                            <span className="text-[9px] font-bold uppercase tracking-wider text-blue-700">
                                                              Verified
                                                            </span>
                                                          </div>
                                                        </div>
                                                      </div>

                                                      <div className="flex flex-col items-center">
                                                        <div className="h-12 flex items-end justify-center mb-1">
                                                          <p className="text-sm font-bold text-slate-900">
                                                            {issuedDateFormatted}
                                                          </p>
                                                        </div>
                                                        <div className="w-full h-px bg-slate-300" />
                                                        <p className="text-[11px] font-bold uppercase mt-2 tracking-widest text-slate-600">
                                                          Date of Issue
                                                        </p>
                                                        <p className="text-[11px] font-bold uppercase text-blue-600">
                                                          Karnataka, India
                                                        </p>
                                                      </div>
                                                    </div>
                                                  </div>
                                                </div>
                                              </Card>
                                            </div>
                                          )}
                                        </>
              )}
                                      </div>
          </div>
                              </div>
      </section>
                  </MainLayout>
                );
}
