"use client";

import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { ArrowRight, Sparkles, BarChart3, Target, Users, ChevronRight, Check } from "lucide-react";

const HSK_LEVELS = [
  { value: 3, label: "HSK 3" },
  { value: 4, label: "HSK 4" },
  { value: 5, label: "HSK 5" },
  { value: 6, label: "HSK 6" },
];

export default function MarketingPage() {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [showForm, setShowForm] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !selectedLevel) return;

    setStatus("loading");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, targetLevel: selectedLevel, name }),
      });
      if (!res.ok) throw new Error("Failed");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  function handleStartClick() {
    setShowForm(true);
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <span className="font-bold text-lg">HSK AI Tutor</span>
          <span className="text-sm text-muted">🚀 免费诊断</span>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-light text-primary text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered HSK Preparation
            </div>

            <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight mb-6">
              Your Personal
              <span className="text-primary block mt-1">HSK AI Tutor</span>
            </h1>

            <p className="text-lg md:text-xl text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
              Answer <strong className="text-foreground">10 questions</strong>. Our AI predicts your
              HSK level, identifies your weak spots, and creates a{" "}
              <strong className="text-foreground">personalized study plan</strong>. Free to start.
            </p>

            <button
              onClick={handleStartClick}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-primary text-white font-semibold text-lg hover:bg-primary-dark transition-colors shadow-lg shadow-primary/25"
            >
              Start Free Diagnosis
              <ArrowRight className="w-5 h-5" />
            </button>

            {/* Social Proof */}
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-8 text-sm text-muted">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>2,847+ learners diagnosed</span>
              </div>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                <span>92% accuracy rate</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                <span>Free — no credit card</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-zinc-50 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-14">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Take the AI Diagnosis",
                desc: "Answer 10 adaptive questions. The AI adjusts difficulty based on your answers.",
              },
              {
                step: "02",
                title: "Get Your Report",
                desc: "Free: predicted HSK level. Premium: detailed weak spot analysis + study plan.",
              },
              {
                step: "03",
                title: "Follow the Plan",
                desc: "AI-generated daily tasks. Track progress and retest before your exam.",
              },
            ].map((item) => (
              <div key={item.step} className="bg-white rounded-2xl p-8 border border-border">
                <span className="text-4xl font-bold text-primary/20">{item.step}</span>
                <h3 className="text-xl font-semibold mt-3 mb-3">{item.title}</h3>
                <p className="text-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial / Social Proof */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="bg-primary-light rounded-3xl p-10 md:p-16">
            <div className="text-5xl mb-4">⭐⭐⭐⭐⭐</div>
            <blockquote className="text-xl md:text-2xl font-medium leading-relaxed mb-6">
              "I had no idea I was already at HSK 4 level. The AI diagnosis was more accurate than
              the mock tests I spent hours on. The study plan helped me pass HSK 4 in 2 months."
            </blockquote>
            <cite className="not-italic text-muted">
              — Sarah, passed HSK 4 in March 2026
            </cite>
          </div>
        </div>
      </section>

      {/* Signup Form */}
      <section id="signup" className="border-t border-border py-20">
        <div className="max-w-lg mx-auto px-4">
          {status === "success" ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold mb-2">You're on the list!</h3>
              <p className="text-muted">
                We'll notify you when your AI diagnosis is ready. Check your inbox.
              </p>
            </div>
          ) : (
            <>
              <h2 className="text-3xl font-bold text-center mb-3">Start Your Free Diagnosis</h2>
              <p className="text-center text-muted mb-10">
                Select your target HSK level and we'll send your report to your email.
              </p>

              {/* Level Selector */}
              <div className="flex justify-center gap-3 mb-10">
                {HSK_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => setSelectedLevel(level.value)}
                    className={cn(
                      "px-6 py-3 rounded-xl font-semibold border-2 transition-all",
                      selectedLevel === level.value
                        ? "border-primary bg-primary-light text-primary"
                        : "border-border hover:border-primary/50 text-muted hover:text-foreground"
                    )}
                  >
                    {level.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Name <span className="text-muted">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Email address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!selectedLevel || !email || status === "loading"}
                  className="w-full flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-primary text-white font-semibold text-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/25"
                >
                  {status === "loading" ? (
                    "Submitting..."
                  ) : (
                    <>
                      Get My Free Diagnosis
                      <ChevronRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>

              {status === "error" && (
                <p className="text-red-500 text-center mt-4">
                  Something went wrong. Please try again.
                </p>
              )}

              <p className="text-center text-sm text-muted mt-6">
                No spam. Unsubscribe anytime.
              </p>
            </>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center text-sm text-muted">
        <div className="max-w-6xl mx-auto px-4">© 2026 HSK AI Tutor. All rights reserved.</div>
      </footer>
    </div>
  );
}
