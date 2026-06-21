import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Leaf,
  Users,
  Trophy,
  Sparkles,
  Calculator,
  CheckSquare,
  Zap,
  ChevronRight,
  Globe,
  TreePine,
  Droplets,
  Wind,
  ArrowRight
} from 'lucide-react';

const features = [
  {
    icon: Calculator,
    title: 'Smart Carbon Calculator',
    description: 'Track emissions from transport, energy, food, and waste with precision.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Insights',
    description: 'Get personalized recommendations to reduce your environmental impact.',
  },
  {
    icon: CheckSquare,
    title: 'Daily Habit Tracker',
    description: 'Build eco-friendly habits with rewards and streak tracking.',
  },
  {
    icon: Zap,
    title: 'Carbon Twin',
    description: 'See your future environmental impact and alternative scenarios.',
  },
  {
    icon: Users,
    title: 'Carbon Battle',
    description: 'Compete with friends and teams to become a Climate Champion.',
  },
  {
    icon: Trophy,
    title: 'Rewards & Challenges',
    description: 'Earn Green Points, complete challenges, and unlock achievements.',
  },
];

const stats = [
  { value: '50K+', label: 'Active Users', icon: Users },
  { value: '2.5M', label: 'kg CO₂ Saved', icon: Leaf },
  { value: '100K', label: 'Trees Equivalent', icon: TreePine },
];

const tiers = [
  {
    name: 'Bronze Planet Protector',
    icon: '🥉',
    color: 'from-amber-600/20 to-amber-700/20',
    borderColor: 'border-amber-600/30',
    textColor: 'text-amber-400',
  },
  {
    name: 'Silver Earth Guardian',
    icon: '🥈',
    color: 'from-gray-400/20 to-gray-500/20',
    borderColor: 'border-gray-400/30',
    textColor: 'text-gray-300',
  },
  {
    name: 'Gold Climate Champion',
    icon: '🥇',
    color: 'from-yellow-400/20 to-yellow-600/20',
    borderColor: 'border-yellow-500/30',
    textColor: 'text-yellow-400',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #022c22 50%, #0a0a0a 100%)' }}>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: 360, scale: 1.1 }}
                transition={{ duration: 0.5 }}
                className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center shadow-glow"
              >
                <Leaf className="w-6 h-6 text-white" />
              </motion.div>
              <span className="font-display font-bold text-xl gradient-text">CarbonWise</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/auth" className="nav-link">
                Sign In
              </Link>
              <Link to="/auth" className="btn-primary flex items-center gap-2">
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-sm text-emerald-400 font-medium">AI-Powered Sustainability Platform</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-display text-5xl md:text-7xl font-bold mb-6"
            >
              <span className="text-white">Small Actions.</span>
              <br />
              <span className="gradient-text">Big Impact.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-gray-400 max-w-2xl mx-auto mb-10"
            >
              Understand, track, and reduce your carbon footprint through personalized insights,
              healthy competition, and habit building. Join the movement for a greener future.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/auth" className="btn-primary text-lg px-8 py-4 flex items-center gap-2">
                Start Your Journey
                <ChevronRight className="w-5 h-5" />
              </Link>
              <a href="#features" className="btn-secondary text-lg px-8 py-4">
                Learn More
              </a>
            </motion.div>
          </div>

          {/* Floating Elements */}
          <div className="relative mt-20 h-[400px]">
            <motion.div
              animate={{ y: [-10, 10, -10] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-10 top-10 glass-card p-6"
            >
              <Globe className="w-12 h-12 text-emerald-400 mb-3" />
              <p className="text-2xl font-bold text-white">2.5t</p>
              <p className="text-sm text-gray-400">CO₂ Saved</p>
            </motion.div>

            <motion.div
              animate={{ y: [10, -10, 10] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute right-10 top-20 glass-card p-6"
            >
              <TreePine className="w-12 h-12 text-green-400 mb-3" />
              <p className="text-2xl font-bold text-white">127</p>
              <p className="text-sm text-gray-400">Trees Planted</p>
            </motion.div>

            <motion.div
              animate={{ y: [-5, 15, -5] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-1/2 -translate-x-1/2 bottom-0 glass-card p-8"
            >
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <Wind className="w-10 h-10 text-cyan-400 mx-auto mb-2" />
                  <p className="text-lg font-semibold text-white">Clean Air</p>
                </div>
                <div className="text-center">
                  <Droplets className="w-10 h-10 text-blue-400 mx-auto mb-2" />
                  <p className="text-lg font-semibold text-white">Clean Water</p>
                </div>
                <div className="text-center">
                  <Leaf className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <p className="text-lg font-semibold text-white">Green Life</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 border-t border-white/5">
        <div className="container mx-auto max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <stat.icon className="w-10 h-10 mx-auto mb-4 text-emerald-400" />
                <p className="text-4xl md:text-5xl font-bold gradient-text mb-2">{stat.value}</p>
                <p className="text-gray-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Everything You Need to Go Green
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              A complete toolkit designed to help you understand and reduce your environmental impact.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="stat-card group"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-6 h-6 text-emerald-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tiers Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
              Rise Through the Ranks
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Compete with others and earn recognition for your environmental efforts.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tiers.map((tier, index) => (
              <motion.div
                key={tier.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`glass-card p-8 text-center bg-gradient-to-br ${tier.color} border ${tier.borderColor}`}
              >
                <div className="text-6xl mb-4">{tier.icon}</div>
                <h3 className={`text-xl font-semibold ${tier.textColor} mb-2`}>{tier.name}</h3>
                <p className="text-gray-400 text-sm">Complete weekly challenges and reduce emissions to climb the leaderboard.</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card p-12 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-transparent to-teal-500/10" />
            <div className="relative z-10">
              <Leaf className="w-16 h-16 mx-auto mb-6 text-emerald-400" />
              <h2 className="font-display text-4xl font-bold text-white mb-4">
                Ready to Make a Difference?
              </h2>
              <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
                Join thousands of eco-warriors making real impact every day. Your journey to a sustainable lifestyle starts now.
              </p>
              <Link to="/auth" className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-2">
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-white/5">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
                <Leaf className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-semibold text-white">CarbonWise</span>
            </div>
            <p className="text-sm text-gray-500">
              Small Actions. Big Impact. © 2026 CarbonWise
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
