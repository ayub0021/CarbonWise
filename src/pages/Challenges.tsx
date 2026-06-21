import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { Challenge, UserChallenge } from '../lib/supabase';
import {
  Target,
  Trophy,
  Clock,
  CheckCircle2,
  Zap,
  Leaf,
  Bus,
  Package,
  Recycle,
  Droplets,
  Flame,
  Star,
  ChevronRight,
  Calendar,
  X,
  Play
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  leaf: <Leaf className="w-6 h-6" />,
  bus: <Bus className="w-6 h-6" />,
  recycle: <Recycle className="w-6 h-6" />,
  zap: <Zap className="w-6 h-6" />,
  droplet: <Droplets className="w-6 h-6" />,
  package: <Package className="w-6 h-6" />,
};

export function Challenges() {
  const { user, profile, updateProfile } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [userChallenges, setUserChallenges] = useState<(UserChallenge & { challenge: Challenge })[]>([]);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [challengesRes, userChallengesRes] = await Promise.all([
        supabase.from('challenges').select('*').eq('is_active', true).order('difficulty'),
        supabase.from('user_challenges').select(`*, challenge:challenges(*)`).eq('user_id', user?.id).order('started_at', { ascending: false }),
      ]);

      setChallenges(challengesRes.data || []);
      setUserChallenges(userChallengesRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  const joinChallenge = async (challengeId: string) => {
    if (!user) return;

    const { error } = await supabase.from('user_challenges').insert({
      user_id: user.id,
      challenge_id: challengeId,
      status: 'active',
      progress: 0,
    });

    if (!error) {
      fetchData();
      setSelectedChallenge(null);
    }
  };

  const updateProgress = async (userChallengeId: string, newProgress: number) => {
    const challenge = userChallenges.find(uc => uc.id === userChallengeId);
    if (!challenge) return;

    const isCompleted = newProgress >= 100;

    const { error } = await supabase.from('user_challenges').update({
      progress: Math.min(newProgress, 100),
      status: isCompleted ? 'completed' : 'active',
      completed_at: isCompleted ? new Date().toISOString() : null,
    }).eq('id', userChallengeId);

    if (!error && isCompleted && challenge.challenge) {
      // Award points
      const newPoints = (profile?.green_points || 0) + (challenge.challenge.points_reward || 0);
      await updateProfile({ green_points: newPoints });
    }

    fetchData();
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'hard':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const activeChallenges = userChallenges.filter(uc => uc.status === 'active');
  const completedChallenges = userChallenges.filter(uc => uc.status === 'completed');

  const filteredChallenges = filter === 'all'
    ? challenges
    : filter === 'active'
    ? challenges.filter(c => activeChallenges.some(uc => uc.challenge_id === c.id))
    : challenges.filter(c => completedChallenges.some(uc => uc.challenge_id === c.id));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-display font-bold text-white mb-2"
        >
          Eco Challenges
        </motion.h1>
        <p className="text-gray-400">Take on challenges to earn Green Points and make a bigger impact.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
              <Target className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Active</p>
              <p className="text-2xl font-bold text-white">{activeChallenges.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Completed</p>
              <p className="text-2xl font-bold text-white">{completedChallenges.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Points Earned</p>
              <p className="text-2xl font-bold text-white">
                {completedChallenges.reduce((sum, uc) => sum + (uc.challenge?.points_reward || 0), 0)}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              <Star className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Available</p>
              <p className="text-2xl font-bold text-white">{challenges.length}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Active Challenges */}
      {activeChallenges.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-400" />
            Active Challenges ({activeChallenges.length})
          </h2>

          <div className="space-y-4">
            {activeChallenges.map((uc) => (
              <div
                key={uc.id}
                className="p-4 rounded-xl bg-white/5 border border-white/10"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center text-emerald-400">
                      {iconMap[uc.challenge?.icon || 'leaf']}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{uc.challenge?.name}</h3>
                      <p className="text-sm text-gray-400 flex items-center gap-2">
                        <Calendar className="w-3 h-3" />
                        Day {Math.min(
                          Math.ceil((new Date().getTime() - new Date(uc.started_at).getTime()) / (1000 * 60 * 60 * 24)) + 1,
                          uc.challenge?.duration_days || 30
                        )} of {uc.challenge?.duration_days}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-emerald-400 font-semibold">{uc.progress}%</p>
                    <p className="text-xs text-gray-500">{uc.challenge?.points_reward} pts</p>
                  </div>
                </div>

                <div className="progress-bar mb-3">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${uc.progress}%` }}
                    className="progress-bar-fill"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className={`text-sm px-2 py-1 rounded-full border ${getDifficultyColor(uc.challenge?.difficulty || 'medium')}`}>
                    {uc.challenge?.difficulty}
                  </span>
                  <button
                    onClick={() => updateProgress(uc.id, uc.progress + 10)}
                    className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    Update Progress <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* All Challenges */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            All Challenges
          </h2>
          <div className="flex gap-2">
            {['all', 'active', 'completed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as typeof filter)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                  filter === f
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChallenges.map((challenge, index) => {
            const userChallenge = userChallenges.find(uc => uc.challenge_id === challenge.id);
            const isJoined = !!userChallenge;
            const isCompleted = userChallenge?.status === 'completed';

            return (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`glass-card p-6 hover:border-emerald-500/30 transition-all ${
                  isCompleted ? 'opacity-70' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center text-emerald-400">
                    {iconMap[challenge.icon || 'leaf']}
                  </div>
                  {isCompleted && (
                    <div className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Done
                    </div>
                  )}
                </div>

                <h3 className="font-semibold text-white mb-2">{challenge.name}</h3>
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                  {challenge.description}
                </p>

                <div className="flex items-center gap-2 mb-4">
                  <span className="flex items-center gap-1 text-sm text-gray-400">
                    <Clock className="w-4 h-4" />
                    {challenge.duration_days} days
                  </span>
                  <span className={`text-sm px-2 py-0.5 rounded-full border ${getDifficultyColor(challenge.difficulty)}`}>
                    {challenge.difficulty}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <Trophy className="w-4 h-4" />
                    {challenge.points_reward} pts
                  </span>

                  {isJoined ? (
                    <span className="text-sm text-gray-400 flex items-center gap-1">
                      {isCompleted ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Clock className="w-4 h-4" />}
                      {isCompleted ? 'Completed' : 'In Progress'}
                    </span>
                  ) : (
                    <button
                      onClick={() => setSelectedChallenge(challenge)}
                      className="text-sm px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-all flex items-center gap-1"
                    >
                      <Play className="w-4 h-4" />
                      Start
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {filteredChallenges.length === 0 && (
          <div className="glass-card p-12 text-center">
            <Target className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400">No challenges found matching your filter.</p>
          </div>
        )}
      </div>

      {/* Challenge Detail Modal */}
      <AnimatePresence>
        {selectedChallenge && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setSelectedChallenge(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center text-emerald-400">
                  {iconMap[selectedChallenge.icon || 'leaf']}
                </div>
                <button onClick={() => setSelectedChallenge(null)} className="p-1 rounded-lg hover:bg-white/10">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <h3 className="text-xl font-semibold text-white mb-2">{selectedChallenge.name}</h3>
              <p className="text-gray-400 mb-6">{selectedChallenge.description}</p>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center p-3 rounded-lg bg-white/5">
                  <Clock className="w-5 h-5 mx-auto mb-1 text-gray-400" />
                  <p className="text-white font-medium">{selectedChallenge.duration_days} days</p>
                  <p className="text-xs text-gray-500">Duration</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-white/5">
                  <Trophy className="w-5 h-5 mx-auto mb-1 text-yellow-400" />
                  <p className="text-white font-medium">{selectedChallenge.points_reward}</p>
                  <p className="text-xs text-gray-500">Points</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-white/5">
                  <Target className="w-5 h-5 mx-auto mb-1 text-emerald-400" />
                  <p className="text-white font-medium capitalize">{selectedChallenge.difficulty}</p>
                  <p className="text-xs text-gray-500">Level</p>
                </div>
              </div>

              <button
                onClick={() => joinChallenge(selectedChallenge.id)}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Start Challenge
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
