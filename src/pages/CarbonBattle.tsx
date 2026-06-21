import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import type { Team, Friendship, Profile, WeeklyLeaderboard } from '../lib/supabase';
import {
  Users,
  Trophy,
  Medal,
  Crown,
  Star,
  UserPlus,
  Search,
  ChevronRight,
  TrendingUp,
  Flame,
  X,
  Send
} from 'lucide-react';

export function CarbonBattle() {
  const { user, profile } = useAuth();
  const [teams, setTeams] = useState<Team[]>([]);
  const [friends, setFriends] = useState<(Friendship & { profile: Profile })[]>([]);
  const [leaderboard, setLeaderboard] = useState<(WeeklyLeaderboard & { profile: Profile })[]>([]);
  const [searchEmail, setSearchEmail] = useState('');
  const [searchResult, setSearchResult] = useState<Profile | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'teams' | 'friends'>('leaderboard');

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [teamsRes, friendsRes, leaderboardRes] = await Promise.all([
        supabase.from('teams').select('*').order('total_points', { ascending: false }).limit(20),
        supabase.from('friendships').select('*').or(`requester_id.eq.${user?.id},addressee_id.eq.${user?.id}`).eq('status', 'accepted'),
        supabase.from('weekly_leaderboard').select(`*, profile:profiles(*)`).order('rank', { ascending: true }).limit(20),
      ]);

      setTeams(teamsRes.data || []);
      setLeaderboard(leaderboardRes.data || []);

      // Fetch friend profiles
      if (friendsRes.data && friendsRes.data.length > 0) {
        const friendIds = friendsRes.data.map(f =>
          f.requester_id === user?.id ? f.addressee_id : f.requester_id
        );
        const { data: profiles } = await supabase
          .from('profiles')
          .select('*')
          .in('id', friendIds);

        const friendsWithProfiles = friendsRes.data.map(f => {
          const friendId = f.requester_id === user?.id ? f.addressee_id : f.requester_id;
          const friendProfile = profiles?.find(p => p.id === friendId);
          return { ...f, profile: friendProfile } as Friendship & { profile: Profile };
        }).filter(f => f.profile);

        setFriends(friendsWithProfiles);
      }
    } finally {
      setLoading(false);
    }
  };

  const searchFriend = async () => {
    if (!searchEmail.trim()) return;

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', user?.id)
      .ilike('full_name', `%${searchEmail}%`)
      .limit(5);

    setSearchResult(data?.[0] || null);
  };

  const sendFriendRequest = async (friendId: string) => {
    await supabase.from('friendships').insert({
      requester_id: user?.id,
      addressee_id: friendId,
      status: 'pending',
    });
    setSearchResult(null);
    setSearchEmail('');
  };

  const createTeam = async () => {
    const teamName = prompt('Enter team name:');
    if (!teamName?.trim()) return;

    const { data: team } = await supabase.from('teams').insert({
      name: teamName,
      created_by: user?.id,
    }).select().single();

    if (team) {
      await supabase.from('team_members').insert({
        team_id: team.id,
        user_id: user?.id,
        role: 'admin',
      });
      fetchData();
    }
  };

  const joinTeam = async (teamId: string) => {
    await supabase.from('team_members').insert({
      team_id: teamId,
      user_id: user?.id,
      role: 'member',
    });
    fetchData();
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'platinum':
        return <Crown className="w-6 h-6 text-cyan-400" />;
      case 'gold':
        return <Medal className="w-6 h-6 text-yellow-400" />;
      case 'silver':
        return <Medal className="w-6 h-6 text-gray-300" />;
      default:
        return <Medal className="w-6 h-6 text-amber-600" />;
    }
  };

  const getTierClass = (tier: string) => {
    switch (tier) {
      case 'platinum':
        return 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400';
      case 'gold':
        return 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400';
      case 'silver':
        return 'bg-gray-400/20 border-gray-400/30 text-gray-300';
      default:
        return 'bg-amber-600/20 border-amber-600/30 text-amber-400';
    }
  };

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
          Carbon Battle
        </motion.h1>
        <p className="text-gray-400">Compete with friends and teams to become a Climate Champion.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {['leaderboard', 'teams', 'friends'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as typeof activeTab)}
            className={`px-4 py-2 rounded-xl capitalize transition-all ${
              activeTab === tab
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Your Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
              <Trophy className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Your Points</p>
              <p className="text-2xl font-bold text-white">{profile?.green_points || 0}</p>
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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Global Rank</p>
              <p className="text-2xl font-bold text-white">#{leaderboard.findIndex(l => l.user_id === user?.id) + 1 || '-'}</p>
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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center">
              <Flame className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Friends</p>
              <p className="text-2xl font-bold text-white">{friends.length}</p>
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
              <Users className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Teams</p>
              <p className="text-2xl font-bold text-white">{teams.length}</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Leaderboard Tab */}
      {activeTab === 'leaderboard' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6"
        >
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            Weekly Leaderboard
          </h2>

          {/* Top 3 Podium */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {leaderboard.slice(0, 3).map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`text-center p-6 rounded-2xl ${
                  index === 0
                    ? 'bg-gradient-to-br from-yellow-500/20 to-amber-500/20 border border-yellow-500/30'
                    : index === 1
                    ? 'bg-gradient-to-br from-gray-400/20 to-gray-500/20 border border-gray-400/30'
                    : 'bg-gradient-to-br from-amber-600/20 to-orange-600/20 border border-amber-600/30'
                }`}
              >
                <div className="relative mb-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-2xl text-white font-bold">
                    {entry.profile?.full_name?.charAt(0) || 'U'}
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center text-sm font-bold text-black">
                    {index + 1}
                  </div>
                </div>
                <p className="font-semibold text-white mb-1">{entry.profile?.full_name || 'Unknown'}</p>
                <p className="text-emerald-400 font-medium">{entry.total_points} pts</p>
                <div className={`mt-2 tier-badge ${getTierClass(entry.tier)}`}>
                  {entry.tier}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Full Leaderboard */}
          <div className="space-y-2">
            {leaderboard.slice(3).map((entry, index) => (
              <div
                key={entry.id}
                className={`flex items-center justify-between p-4 rounded-xl ${
                  entry.user_id === user?.id
                    ? 'bg-emerald-500/20 border border-emerald-500/30'
                    : 'bg-white/5 border border-white/10'
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="w-8 text-center text-gray-400 font-medium">{index + 4}</span>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-medium">
                    {entry.profile?.full_name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="font-medium text-white">{entry.profile?.full_name || 'Unknown'}</p>
                    <p className="text-sm text-gray-400">{entry.total_emission_saved?.toFixed(1)} kg saved</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {getTierIcon(entry.tier)}
                  <p className="text-emerald-400 font-semibold">{entry.total_points} pts</p>
                </div>
              </div>
            ))}
          </div>

          {leaderboard.length === 0 && (
            <div className="text-center py-12">
              <Trophy className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p className="text-gray-400">No leaderboard entries yet. Start tracking to compete!</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Teams Tab */}
      {activeTab === 'teams' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              Teams
            </h2>
            <button onClick={createTeam} className="btn-primary flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              Create Team
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map((team, index) => (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card p-6 hover:border-emerald-500/30 transition-all cursor-pointer"
                onClick={() => setSelectedTeam(team)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center">
                    <Users className="w-6 h-6 text-emerald-400" />
                  </div>
                  {index === 0 && (
                    <div className="px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-medium flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      Top Team
                    </div>
                  )}
                </div>
                <h3 className="font-semibold text-white mb-1">{team.name}</h3>
                <p className="text-sm text-gray-400 mb-4">
                  {team.description || 'No description'}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-400 font-medium">{team.total_points} pts</span>
                  <ChevronRight className="w-5 h-5 text-gray-500" />
                </div>
              </motion.div>
            ))}
          </div>

          {teams.length === 0 && (
            <div className="glass-card p-12 text-center">
              <Users className="w-12 h-12 mx-auto mb-4 text-gray-600" />
              <p className="text-gray-400 mb-4">No teams yet. Create one to start competing!</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Friends Tab */}
      {activeTab === 'friends' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Add Friend */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-emerald-400" />
              Add Friend
            </h3>
            <div className="flex gap-3">
              <input
                type="text"
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="Search by name..."
                className="input-field flex-1"
              />
              <button onClick={searchFriend} className="btn-secondary flex items-center gap-2">
                <Search className="w-4 h-4" />
                Search
              </button>
            </div>

            {searchResult && (
              <div className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-medium">
                    {searchResult.full_name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="font-medium text-white">{searchResult.full_name}</p>
                    <p className="text-sm text-gray-400">{searchResult.green_points} points</p>
                  </div>
                </div>
                <button
                  onClick={() => sendFriendRequest(searchResult.id)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Add
                </button>
              </div>
            )}
          </div>

          {/* Friends List */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Your Friends ({friends.length})</h3>

            <div className="space-y-3">
              {friends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-medium">
                      {friend.profile?.full_name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="font-medium text-white">{friend.profile?.full_name}</p>
                      <p className="text-sm text-gray-400">
                        {friend.profile?.current_streak || 0} day streak • {friend.profile?.green_points || 0} pts
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Rank</p>
                      <p className="text-emerald-400 font-medium">
                        #{leaderboard.findIndex(l => l.user_id === friend.profile?.id) + 1 || '-'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {friends.length === 0 && (
              <div className="text-center py-8">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-600" />
                <p className="text-gray-400">No friends yet. Add some to start competing!</p>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Team Members Modal */}
      <AnimatePresence>
        {selectedTeam && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setSelectedTeam(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-white">{selectedTeam.name}</h3>
                <button onClick={() => setSelectedTeam(null)} className="p-1 rounded-lg hover:bg-white/10">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <p className="text-gray-400 mb-6">{selectedTeam.description || 'No description'}</p>

              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-gray-400">Total Points</p>
                  <p className="text-2xl font-bold text-emerald-400">{selectedTeam.total_points}</p>
                </div>
                <button
                  onClick={() => { joinTeam(selectedTeam.id); setSelectedTeam(null); }}
                  className="btn-primary"
                >
                  Join Team
                </button>
              </div>

              <div className="text-sm text-gray-400">
                Created {new Date(selectedTeam.created_at).toLocaleDateString()}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
