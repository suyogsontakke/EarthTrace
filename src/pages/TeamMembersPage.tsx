import PageContainer from '../components/PageContainer';
import TeamMembersSection from '../components/TeamMembersSection';

export default function TeamMembersPage() {
  return (
    <PageContainer
      title="Team 404 Err"
      subtitle="The five people who built EarthTrace for the NASA Space Apps Challenge 2026"
    >
      <div className="pb-16">
        <TeamMembersSection hideHeader />
      </div>
    </PageContainer>
  );
}
