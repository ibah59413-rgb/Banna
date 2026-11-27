import { useMemo, useState } from 'react';
import { ConsoleLayout } from '../components/console/ConsoleLayout';
import {
  Badge,
  DemoFootnote,
  EmptyState,
  PageHeader,
  Panel,
  SearchField,
} from '../components/console/ui';
import { MemberStatus, TEAM } from '../data/operations';
import { loadSettings } from '../data/settings';
import { formatDateTime, initialsFor } from '../utils/format';

const STATUS_TONES: Record<MemberStatus, 'green' | 'blue' | 'amber'> = {
  active: 'green',
  invited: 'blue',
  away: 'amber',
};

const STATUS_LABELS: Record<MemberStatus, string> = {
  active: 'Active',
  invited: 'Invited',
  away: 'Away',
};

const AVATAR_TONES = [
  'bg-[#FDE8D7] text-[#9A3412]',
  'bg-[#E7E2D8] text-[#44403C]',
  'bg-[#E8F0EA] text-[#047857]',
  'bg-[#E6E9F0] text-[#1D4ED8]',
  'bg-[#FDF2D0] text-[#B45309]',
];

export function UsersPage() {
  const settings = useMemo(() => loadSettings(), []);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [teamFilter, setTeamFilter] = useState('all');

  const roles = useMemo(
    () => Array.from(new Set(TEAM.map((member) => member.role))).sort(),
    []
  );
  const teams = useMemo(
    () => Array.from(new Set(TEAM.map((member) => member.team))).sort(),
    []
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return TEAM.filter((member) => {
      if (roleFilter !== 'all' && member.role !== roleFilter) return false;
      if (teamFilter !== 'all' && member.team !== teamFilter) return false;
      if (!needle) return true;
      return [member.name, member.email, member.role, member.team]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [query, roleFilter, teamFilter]);

  const activeCount = TEAM.filter((member) => member.status === 'active').length;
  const invitedCount = TEAM.filter((member) => member.status === 'invited').length;
  const awayCount = TEAM.filter((member) => member.status === 'away').length;

  return (
    <ConsoleLayout>
      <PageHeader
        eyebrow="People"
        title="User directory"
        description="Everyone working across the Civic Almanac programme, with their role, team, and current availability."
        actions={<Badge tone="terracotta">{TEAM.length} members</Badge>}
      />

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { label: 'Active', value: activeCount },
          { label: 'Invited', value: invitedCount },
          { label: 'Away', value: awayCount },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-sm border border-[#E7E2D8] bg-[#FFFFFF] px-4 py-3"
          >
            <p className="text-[11px] uppercase tracking-widest text-[#78716C]">{stat.label}</p>
            <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[#1C1917]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="user-role-filter">
            Filter by role
          </label>
          <select
            id="user-role-filter"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A3412] focus:outline-none focus:ring-1 focus:ring-[#9A3412]"
          >
            <option value="all">All roles</option>
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="user-team-filter">
            Filter by team
          </label>
          <select
            id="user-team-filter"
            value={teamFilter}
            onChange={(event) => setTeamFilter(event.target.value)}
            className="rounded-sm border border-[#D6CEBE] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1917] focus:border-[#9A3412] focus:outline-none focus:ring-1 focus:ring-[#9A3412]"
          >
            <option value="all">All teams</option>
            {teams.map((team) => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
        </div>

        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search name, email, role"
          label="Search team members"
        />
      </div>

      <Panel className="mt-5">
        {filtered.length === 0 ? (
          <EmptyState
            title="No team members found"
            description="Try a different role or team, or clear the search to see the full directory."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setRoleFilter('all');
                  setTeamFilter('all');
                }}
                className="cursor-pointer rounded-sm bg-[#1C1917] px-4 py-2 text-sm font-medium text-[#FBF9F5] hover:bg-[#9A3412]"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[840px] text-sm">
              <caption className="sr-only">Team directory</caption>
              <thead>
                <tr className="bg-[#FBF9F5] text-left text-[11px] uppercase tracking-widest text-[#78716C]">
                  <th className="px-5 py-3 font-medium">Member</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Team</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Last active</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((member, index) => (
                  <tr
                    key={member.id}
                    className="border-t border-[#E7E2D8] transition-colors hover:bg-[#FBF9F5]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            AVATAR_TONES[
                              (member.name.charCodeAt(0) + index) % AVATAR_TONES.length
                            ]
                          }`}
                        >
                          {initialsFor(member.name)}
                        </span>
                        <div>
                          <p className="font-medium text-[#1C1917]">{member.name}</p>
                          <p className="text-xs text-[#78716C]">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[#44403C]">{member.role}</td>
                    <td className="px-5 py-3.5 text-xs text-[#57534E]">{member.team}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={STATUS_TONES[member.status]}>
                        {STATUS_LABELS[member.status]}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-[#57534E]">
                      {formatDateTime(member.lastActive, settings.timezone)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <div className="mt-4">
        <DemoFootnote>
          Showing {filtered.length} of {TEAM.length} members. Directory entries are managed by the
          workspace administrator; times are shown in {settings.timezone.replace('_', ' ')}.
        </DemoFootnote>
      </div>
    </ConsoleLayout>
  );
}
