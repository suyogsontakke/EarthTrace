import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Users, ArrowRight } from 'lucide-react';
import memberSuyogImg from '../../photos/Suyog.jpg';
import memberSudhanshuImg from '../../photos/Sudhanshu.JPG.jpeg';
import memberChitrasenImg from '../../photos/Chitrasen.JPG.jpeg';
import memberNishantImg from '../../photos/Nishant.JPG.jpeg';
import memberShreyImg from '../assets/images/member_shrey_patle_1794716012599.jpg';

function Instagram({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export interface TeamMember {
  id: string;
  name: string;
  instaHandle: string;
  photoUrl: string;
}

export const TEAM_404_MEMBERS: TeamMember[] = [
  {
    id: 'member-suyog-sontakke',
    name: 'Suyog Sontakke',
    instaHandle: '@suyog_sontakke',
    photoUrl: memberSuyogImg
  },
  {
    id: 'member-sudhanshu-dangre',
    name: 'Sudhanshu Dangre',
    instaHandle: '@sudhanshu_d13',
    photoUrl: memberSudhanshuImg
  },
  {
    id: 'member-chitrasen-gautam',
    name: 'Chitrasen Gautam',
    instaHandle: '@chitrasen.in',
    photoUrl: memberChitrasenImg
  },
  {
    id: 'member-nishant-gaikwad',
    name: 'Nishant Gaikwad',
    instaHandle: '@nishant_stories',
    photoUrl: memberNishantImg
  },
  {
    id: 'member-shrey-patle',
    name: 'Shrey Patle',
    instaHandle: '@_ishrey',
    photoUrl: memberShreyImg
  }
];

function formatInstagramUrl(handle: string): string {
  const clean = handle
    .trim()
    .replace(/^@+/, '')
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/\/+$/, '');
  return `https://instagram.com/${clean || 'nasa'}`;
}

interface TeamMembersSectionProps {
  compact?: boolean;
  hideHeader?: boolean;
  showDedicatedPageLink?: boolean;
}

export default function TeamMembersSection({
  compact = false,
  hideHeader = false,
  showDedicatedPageLink = false
}: TeamMembersSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-8">
      {!hideHeader && (
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className={compact ? "text-xl font-medium text-[#F0EBDD]" : "text-[32px] sm:text-[40px] leading-[1.1] font-medium text-[#F0EBDD] tracking-[-0.02em]"}>
            Team 404 Err
          </h2>
          <p className="mt-2 text-base text-[#A3A9B8] max-w-xl leading-relaxed">
            The five people who built EarthTrace for the NASA Space Apps Challenge 2026.
          </p>
        </div>

        {showDedicatedPageLink && (
          <Link
            to="/members"
            className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg text-sm text-[#A3A9B8] hover:text-[#F0EBDD] hover:bg-[#11141C] transition-colors whitespace-nowrap shrink-0"
          >
            All members
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        )}
      </div>

      )}

      {/* 5-Member Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5">
        {TEAM_404_MEMBERS.map((member, index) => {
          const imgFailed = Boolean(failedImages[member.id]);
          const instaUrl = formatInstagramUrl(member.instaHandle);

          return (
            <article
              key={member.id}
              className="bg-[#11141C] border border-[#1B1F28] hover:border-[#343A47] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors group"
            >
              <div>
                {/* 1:1 Portrait Container */}
                <div className="relative aspect-square w-full bg-[#0E1118] overflow-hidden border-b border-[#252A35]">
                  {!imgFailed && member.photoUrl ? (
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages(prev => ({ ...prev, [member.id]: true }))
                      }
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#0E1118] text-[#A6B7D4] p-6 text-center">
                      <Users className="w-12 h-12 mb-2 opacity-75" />
                      <span className="text-base font-medium text-[#F0EBDD]">
                        {member.name}
                      </span>
                    </div>
                  )}

                  {/* Measured Contrast Scrim at Bottom of Portrait */}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B0D14]/95 via-[#0B0D14]/40 to-transparent pointer-events-none" />

                  {/* Bottom-Left Editorial Index & Name Overlay */}
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 pointer-events-none">
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-[#A3A9B8]">
                        0{index + 1}
                      </div>
                      <h3 className="text-base sm:text-lg font-medium text-[#F0EBDD] leading-tight truncate">
                        {member.name}
                      </h3>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer: Clickable Instagram Handle */}
              <div className="px-4 py-3 border-t border-[#1B1F28] flex items-center justify-between gap-2">
                <a
                  href={instaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-mono text-[#A3A9B8] hover:text-[#F0EBDD] transition-colors min-w-0 group/insta"
                >
                  <Instagram className="w-4 h-4 text-[#A3A9B8] shrink-0" />
                  <span className="truncate">{member.instaHandle}</span>
                  <ExternalLink className="w-3 h-3 text-[#7A8296] group-hover/insta:text-[#A3A9B8] shrink-0 transition-colors" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
