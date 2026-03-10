import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { ArrowRight, BarChart3, Shield, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Background glow effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        <div className="max-w-3xl mx-auto text-center">
          {/* Logo */}
          <div className="mb-8 flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-orange-400 rounded-2xl flex items-center justify-center shadow-2xl shadow-cyan-500/50">
              <span className="text-black font-bold text-2xl">CEO</span>
            </div>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 gradient-text leading-tight">
            CEO AI
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-slate-300 mb-8 leading-relaxed">
            Autonomous Financial Management for South African Small Businesses
          </p>

          {/* Description */}
          <p className="text-slate-400 text-lg mb-12 max-w-2xl mx-auto">
            Take control of your finances with real-time dashboards, automated transaction tracking, compliance reminders, and strategic financial insights—all in one powerful platform.
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg p-6 hover:border-cyan-500/50 transition-all duration-300">
              <BarChart3 className="w-8 h-8 text-cyan-400 mx-auto mb-4" />
              <h3 className="font-semibold text-white mb-2">Real-Time Insights</h3>
              <p className="text-slate-400 text-sm">Monitor revenue, expenses, and cash flow with interactive dashboards</p>
            </div>

            <div className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg p-6 hover:border-orange-500/50 transition-all duration-300">
              <Zap className="w-8 h-8 text-orange-400 mx-auto mb-4" />
              <h3 className="font-semibold text-white mb-2">Automated Tracking</h3>
              <p className="text-slate-400 text-sm">Effortlessly manage transactions and categorize expenses</p>
            </div>

            <div className="bg-gradient-to-br from-slate-900/60 to-slate-800/60 backdrop-blur-md border border-slate-700/40 rounded-lg p-6 hover:border-cyan-500/50 transition-all duration-300">
              <Shield className="w-8 h-8 text-cyan-400 mx-auto mb-4" />
              <h3 className="font-semibold text-white mb-2">Compliance Ready</h3>
              <p className="text-slate-400 text-sm">Never miss SARS or CIPC deadlines with smart reminders</p>
            </div>
          </div>

          {/* CTA Button */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={getLoginUrl()}>
              <Button className="btn-primary gap-2 px-8 py-6 text-lg h-auto">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Button>
            </a>
            <Button
              variant="outline"
              className="px-8 py-6 text-lg h-auto border-slate-700 text-slate-300 hover:bg-slate-800/50"
            >
              Learn More
            </Button>
          </div>

          {/* Footer Text */}
          <p className="text-slate-500 text-sm mt-12">
            Secure • Fast • Reliable
          </p>
        </div>
      </div>
    </div>
  );
}
