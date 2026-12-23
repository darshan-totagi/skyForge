import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Star, BookOpen, Users, Award, CheckCircle2, ArrowRight } from "lucide-react";
import { COURSES } from "@/data/courses";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function CourseList() {
  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="container mx-auto px-6 md:px-12 text-center">
          <p className="text-blue-300 text-sm mb-3 tracking-wide uppercase">
            Home &gt; Courses
          </p>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            Python Certification
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-lg">
            Complete 5 reading lessons and pass the MCQ quiz after each lesson to unlock your certificate.
          </p>
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-16 bg-slate-50">
        <div className="container mx-auto px-6 md:px-12">
          <div className="max-w-4xl mx-auto space-y-8">
            {COURSES.map((course, idx) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <Card className="overflow-hidden border border-slate-200 rounded-2xl shadow-lg bg-white grid md:grid-cols-5">
                  <div className="relative md:col-span-2 min-h-[240px] overflow-hidden">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
                      <Badge className="bg-blue-600 hover:bg-blue-600 text-white text-xs px-2.5 py-1">
                        {course.category}
                      </Badge>
                      <Badge className="bg-white/90 hover:bg-white/90 text-slate-900 text-xs px-2.5 py-1">
                        {course.level}
                      </Badge>
                    </div>
                  </div>

                  <div className="md:col-span-3 flex flex-col">
                    <CardHeader className="pb-3 pt-6 px-6">
                      <p className="text-xs font-bold uppercase tracking-widest text-blue-600 mb-1">
                        {course.subtitle}
                      </p>
                      <h2 className="text-2xl font-bold text-slate-900 leading-snug">
                        {course.title}
                      </h2>
                      <p className="text-slate-600 text-sm leading-relaxed mt-2">
                        {course.description}
                      </p>
                    </CardHeader>

                    <CardContent className="px-6 pb-4 flex-grow space-y-4">
                      <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                        <span className="flex items-center gap-1.5">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                          <span className="font-semibold text-slate-900">{course.rating}</span>
                          <span>({course.reviews} reviews)</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-blue-600" />
                          <span>{course.lessons} Lessons</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-blue-600" />
                          <span>{course.students.toLocaleString()} Learners</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-emerald-600" />
                          <span>Certificate Included</span>
                        </span>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-2 pt-2">
                        {course.highlights.map((item, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>

                    <CardFooter className="px-6 py-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 bg-slate-50/70">
                      <div>
                        <span className="text-xs uppercase tracking-wider text-slate-500 block">
                          Certification Fee • Razorpay
                        </span>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-extrabold text-slate-900">
                            {course.price}
                          </span>
                          {course.originalPrice && (
                            <span className="text-sm text-slate-400 line-through">
                              {course.originalPrice}
                            </span>
                          )}
                        </div>
                      </div>
                      <Link href={`/course/${course.id}`}>
                        <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-5 rounded-lg font-semibold gap-2">
                          View &amp; Enroll ({course.price})
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </CardFooter>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
